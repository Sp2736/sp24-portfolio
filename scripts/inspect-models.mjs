#!/usr/bin/env node
/**
 * inspect-models.mjs — Bounded offline GLB structural & integrity audit.
 * Uses Node.js standard library only; zero external dependencies.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const GLB_MAGIC = 0x46546c67; // "glTF"
const CHUNK_JSON = 0x4e4f534a; // "JSON"
const CHUNK_BIN = 0x004e4942; // "BIN\0"

const DEFAULT_MAX_BYTES = 1024 * 1024; // 1 MiB hard ceiling
const DEFAULT_MAX_TRIANGLES = 30000;
const DEFAULT_MAX_JSON_BYTES = 2 * 1024 * 1024;
const DISALLOWED_EXTENSIONS = new Set([
  "KHR_draco_mesh_compression",
  "EXT_meshopt_compression",
  "KHR_texture_basisu",
  "KHR_lights_punctual",
]);

/**
 * Inspects a single GLB binary buffer and returns structured issues + metrics.
 * @param {Buffer} buffer
 * @param {{ expectedSha256?: string, maxBytes?: number, maxTriangles?: number }} [options]
 */
export function auditGlbBuffer(buffer, options = {}) {
  const issues = [];
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES;
  const maxTriangles = options.maxTriangles ?? DEFAULT_MAX_TRIANGLES;

  if (!Buffer.isBuffer(buffer) || buffer.length < 20) {
    return {
      ok: false,
      issues: [{ code: "GLB_TOO_SMALL", message: "Buffer is smaller than minimum 20-byte GLB header." }],
      metrics: null,
    };
  }

  if (buffer.length > maxBytes) {
    issues.push({
      code: "GLB_OVER_BUDGET",
      message: `File size ${buffer.length} bytes exceeds hard ceiling of ${maxBytes} bytes.`,
    });
  }

  const sha256 = crypto.createHash("sha256").update(buffer).digest("hex").toUpperCase();
  if (options.expectedSha256 && sha256 !== options.expectedSha256.toUpperCase()) {
    issues.push({
      code: "GLB_HASH_MISMATCH",
      message: `SHA-256 mismatch: expected ${options.expectedSha256}, got ${sha256}.`,
    });
  }

  const magic = buffer.readUInt32LE(0);
  const version = buffer.readUInt32LE(4);
  const declaredLength = buffer.readUInt32LE(8);

  if (magic !== GLB_MAGIC) {
    issues.push({ code: "GLB_BAD_MAGIC", message: `Invalid GLB magic 0x${magic.toString(16)}.` });
  }
  if (version !== 2) {
    issues.push({ code: "GLB_BAD_VERSION", message: `Unsupported GLB version ${version}; expected 2.` });
  }
  if (declaredLength !== buffer.length) {
    issues.push({
      code: "GLB_LENGTH_MISMATCH",
      message: `Declared length ${declaredLength} does not match actual buffer length ${buffer.length}.`,
    });
  }

  if (issues.some((i) => i.code === "GLB_BAD_MAGIC" || i.code === "GLB_BAD_VERSION" || i.code === "GLB_LENGTH_MISMATCH")) {
    return { ok: false, issues, metrics: null };
  }

  // Parse chunks
  let offset = 12;
  const chunks = [];
  while (offset < buffer.length) {
    if (offset + 8 > buffer.length) {
      issues.push({ code: "GLB_TRUNCATED_CHUNK_HEADER", message: `Truncated chunk header at offset ${offset}.` });
      return { ok: false, issues, metrics: null };
    }
    const chunkLength = buffer.readUInt32LE(offset);
    const chunkType = buffer.readUInt32LE(offset + 4);
    offset += 8;

    if (chunkLength % 4 !== 0) {
      issues.push({ code: "GLB_UNALIGNED_CHUNK", message: `Chunk length ${chunkLength} is not 4-byte aligned.` });
    }
    if (offset + chunkLength > buffer.length) {
      issues.push({ code: "GLB_TRUNCATED_CHUNK", message: `Chunk extends past EOF at offset ${offset}.` });
      return { ok: false, issues, metrics: null };
    }
    chunks.push({ type: chunkType, data: buffer.subarray(offset, offset + chunkLength) });
    offset += chunkLength;
  }

  if (chunks.length === 0 || chunks[0].type !== CHUNK_JSON) {
    issues.push({ code: "GLB_MISSING_JSON_CHUNK", message: "First GLB chunk must be JSON." });
    return { ok: false, issues, metrics: null };
  }
  if (chunks.length > 2) {
    issues.push({ code: "GLB_UNSUPPORTED_CHUNKS", message: `Expected at most 2 chunks (JSON + optional BIN), got ${chunks.length}.` });
  }
  if (chunks.length === 2 && chunks[1].type !== CHUNK_BIN) {
    issues.push({ code: "GLB_BAD_SECOND_CHUNK", message: "Second GLB chunk must be BIN." });
  }

  const jsonChunk = chunks[0].data;
  if (jsonChunk.length > DEFAULT_MAX_JSON_BYTES) {
    issues.push({ code: "GLB_JSON_TOO_LARGE", message: "JSON chunk exceeds maximum allowed size." });
    return { ok: false, issues, metrics: null };
  }

  let gltf;
  try {
    gltf = JSON.parse(jsonChunk.toString("utf8").replace(/\0+$/, "").trim());
  } catch (err) {
    issues.push({ code: "GLB_INVALID_JSON", message: `JSON parse failed: ${err instanceof Error ? err.message : String(err)}` });
    return { ok: false, issues, metrics: null };
  }

  if (gltf?.asset?.version !== "2.0") {
    issues.push({ code: "GLTF_BAD_VERSION", message: "glTF asset.version must be '2.0'." });
  }

  const requiredExtensions = Array.isArray(gltf?.extensionsRequired) ? gltf.extensionsRequired : [];
  for (const ext of requiredExtensions) {
    if (DISALLOWED_EXTENSIONS.has(ext)) {
      issues.push({ code: "GLTF_UNSUPPORTED_EXTENSION", message: `Disallowed required extension "${ext}".` });
    }
  }

  for (const key of ["skins", "animations", "cameras"]) {
    if (Array.isArray(gltf?.[key]) && gltf[key].length > 0) {
      issues.push({ code: "GLTF_FORBIDDEN_FEATURE", message: `Pilot GLBs must not contain "${key}".` });
    }
  }

  const binLength = chunks[1]?.data.length ?? 0;
  const buffers = Array.isArray(gltf?.buffers) ? gltf.buffers : [];
  buffers.forEach((buf, idx) => {
    if (buf?.uri) {
      issues.push({ code: "GLTF_EXTERNAL_URI", message: `buffers[${idx}] contains external/data URI; only embedded BIN allowed.` });
    }
    if (typeof buf?.byteLength !== "number" || buf.byteLength < 0 || buf.byteLength > binLength) {
      issues.push({ code: "GLTF_INVALID_BUFFER", message: `buffers[${idx}] byteLength exceeds BIN chunk size.` });
    }
  });

  const images = Array.isArray(gltf?.images) ? gltf.images : [];
  images.forEach((img, idx) => {
    if (img?.uri) {
      issues.push({ code: "GLTF_EXTERNAL_URI", message: `images[${idx}] contains external/data URI; embed via bufferView.` });
    }
  });

  const bufferViews = Array.isArray(gltf?.bufferViews) ? gltf.bufferViews : [];
  bufferViews.forEach((bv, idx) => {
    const start = bv?.byteOffset ?? 0;
    const len = bv?.byteLength ?? -1;
    if (len < 0 || start < 0 || start + len > binLength) {
      issues.push({ code: "GLTF_INVALID_BUFFERVIEW", message: `bufferViews[${idx}] is out of bounds.` });
    }
  });

  const accessors = Array.isArray(gltf?.accessors) ? gltf.accessors : [];
  accessors.forEach((acc, idx) => {
    if (acc?.bufferView !== undefined && (acc.bufferView < 0 || acc.bufferView >= bufferViews.length)) {
      issues.push({ code: "GLTF_INVALID_ACCESSOR", message: `accessors[${idx}] references invalid bufferView.` });
    }
  });

  const scenes = Array.isArray(gltf?.scenes) ? gltf.scenes : [];
  const meshes = Array.isArray(gltf?.meshes) ? gltf.meshes : [];
  if (scenes.length === 0) {
    issues.push({ code: "GLTF_NO_SCENE", message: "glTF must define at least one scene." });
  }
  if (meshes.length === 0) {
    issues.push({ code: "GLTF_NO_MESH", message: "glTF must define at least one mesh." });
  }

  let primitiveCount = 0;
  let triangleCount = 0;
  for (const mesh of meshes) {
    const primitives = Array.isArray(mesh?.primitives) ? mesh.primitives : [];
    for (const prim of primitives) {
      primitiveCount += 1;
      const mode = prim?.mode ?? 4;
      if (mode !== 4) {
        issues.push({ code: "GLTF_UNSUPPORTED_TOPOLOGY", message: `Primitive mode ${mode} is not TRIANGLES (4).` });
        continue;
      }
      const posIdx = prim?.attributes?.POSITION;
      if (typeof posIdx !== "number" || posIdx < 0 || posIdx >= accessors.length) {
        issues.push({ code: "GLTF_MISSING_POSITION", message: "Primitive missing valid POSITION accessor." });
        continue;
      }
      if (typeof prim?.indices === "number") {
        const idxAcc = accessors[prim.indices];
        if (!idxAcc || typeof idxAcc.count !== "number") {
          issues.push({ code: "GLTF_INVALID_ACCESSOR", message: "Primitive indices accessor invalid." });
        } else {
          triangleCount += Math.floor(idxAcc.count / 3);
        }
      } else {
        const posAcc = accessors[posIdx];
        triangleCount += Math.floor((posAcc?.count ?? 0) / 3);
      }
    }
  }

  if (triangleCount > maxTriangles) {
    issues.push({
      code: "GLTF_OVER_TRIANGLE_BUDGET",
      message: `Triangle count ${triangleCount} exceeds ceiling ${maxTriangles}.`,
    });
  }

  return {
    ok: issues.length === 0,
    issues,
    metrics: {
      bytes: buffer.length,
      sha256,
      meshes: meshes.length,
      primitives: primitiveCount,
      triangles: triangleCount,
      materials: Array.isArray(gltf?.materials) ? gltf.materials.length : 0,
      images: images.length,
    },
  };
}

function runCli() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  const modelsDir = path.join(repoRoot, "public", "models");

  if (!fs.existsSync(modelsDir)) {
    console.log("Model audit: public/models/ does not exist yet (0 external GLB files shipped; procedural pilot active).");
    process.exit(0);
  }

  const resolvedRoot = fs.realpathSync(modelsDir);
  const entries = fs.readdirSync(modelsDir, { withFileTypes: true });
  const glbFiles = entries.filter((e) => e.isFile() && e.name.toLowerCase().endsWith(".glb"));
  const unexpected = entries.filter((e) => !e.name.toLowerCase().endsWith(".glb"));

  let failed = false;
  for (const item of unexpected) {
    console.error(`[UNEXPECTED_FILE] public/models/${item.name}`);
    failed = true;
  }

  let totalBytes = 0;
  for (const file of glbFiles) {
    const fullPath = path.join(modelsDir, file.name);
    const real = fs.realpathSync(fullPath);
    if (!real.startsWith(resolvedRoot + path.sep)) {
      console.error(`[PATH_ESCAPE] public/models/${file.name}`);
      failed = true;
      continue;
    }
    const buf = fs.readFileSync(fullPath);
    totalBytes += buf.length;
    const res = auditGlbBuffer(buf);
    if (!res.ok) {
      failed = true;
      for (const issue of res.issues) {
        console.error(`[${issue.code}] public/models/${file.name}: ${issue.message}`);
      }
    } else {
      console.log(`[OK] public/models/${file.name} (${res.metrics.bytes} B, ${res.metrics.triangles} tris, sha256:${res.metrics.sha256.slice(0, 12)})`);
    }
  }

  if (totalBytes > 3 * 1024 * 1024) {
    console.error(`[TOTAL_OVER_BUDGET] Total GLB bytes ${totalBytes} exceeds 3 MiB ceiling.`);
    failed = true;
  }

  console.log(`Model audit complete: ${glbFiles.length} GLB file(s), ${totalBytes} bytes total.`);
  process.exit(failed ? 1 : 0);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  runCli();
}
