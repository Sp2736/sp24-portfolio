import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import {
  PILOT_OBJECT_DESCRIPTORS,
  PILOT_OBJECT_IDS,
  RENDERER_MODEL_CATALOG,
} from "../../src/lib/experience/renderer/assets";

describe("asset manifest and offline GLB auditor", () => {
  it("defines unique, consistent descriptors for every pilot object", () => {
    assert.equal(new Set(PILOT_OBJECT_IDS).size, PILOT_OBJECT_IDS.length);
    for (const id of PILOT_OBJECT_IDS) {
      const desc = PILOT_OBJECT_DESCRIPTORS[id];
      assert.equal(desc.objectId, id);
      assert.equal(desc.fallbackKey, id);
      assert.ok(desc.dimensions.every((n) => n > 0 && Number.isFinite(n)));
    }
    assert.equal(Object.keys(RENDERER_MODEL_CATALOG).length, 0);
  });

  it("passes valid synthetic GLB and rejects corrupt/disallowed GLB fixtures", () => {
    const scriptPath = resolve(process.cwd(), "scripts/inspect-models.mjs")
      .replace(/\\/g, "/");
    const testCode = `
      import assert from "node:assert/strict";
      import { auditGlbBuffer } from "file:///${scriptPath}";

      function makeGlb(gltfObj, binBytes = 0) {
        const jsonBuf = Buffer.from(JSON.stringify(gltfObj), "utf8");
        const pad = (4 - (jsonBuf.length % 4)) % 4;
        const jsonPadded = Buffer.concat([jsonBuf, Buffer.alloc(pad, 0x20)]);
        const binPad = (4 - (binBytes % 4)) % 4;
        const binBuf = Buffer.alloc(binBytes + binPad);
        const total = 12 + 8 + jsonPadded.length + (binBytes > 0 ? 8 + binBuf.length : 0);
        const out = Buffer.alloc(total);
        out.writeUInt32LE(0x46546c67, 0);
        out.writeUInt32LE(2, 4);
        out.writeUInt32LE(total, 8);
        out.writeUInt32LE(jsonPadded.length, 12);
        out.writeUInt32LE(0x4e4f534a, 16);
        jsonPadded.copy(out, 20);
        if (binBytes > 0) {
          const o = 20 + jsonPadded.length;
          out.writeUInt32LE(binBuf.length, o);
          out.writeUInt32LE(0x004e4942, o + 4);
          binBuf.copy(out, o + 8);
        }
        return out;
      }

      const validGltf = {
        asset: { version: "2.0" },
        scenes: [{ nodes: [0] }],
        nodes: [{ mesh: 0 }],
        buffers: [{ byteLength: 36 }],
        bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 36 }],
        accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: "VEC3" }],
        meshes: [{ primitives: [{ attributes: { POSITION: 0 }, mode: 4 }] }],
      };
      const ok = auditGlbBuffer(makeGlb(validGltf, 36));
      assert.equal(ok.ok, true);
      assert.equal(ok.metrics.triangles, 1);

      const badMagic = Buffer.from(makeGlb(validGltf, 36));
      badMagic.writeUInt32LE(0x12345678, 0);
      assert.equal(auditGlbBuffer(badMagic).ok, false);

      const extUri = makeGlb({ ...validGltf, buffers: [{ byteLength: 36, uri: "foo.bin" }] }, 36);
      assert.ok(auditGlbBuffer(extUri).issues.some((i) => i.code === "GLTF_EXTERNAL_URI"));

      const draco = makeGlb({ ...validGltf, extensionsRequired: ["KHR_draco_mesh_compression"] }, 36);
      assert.ok(auditGlbBuffer(draco).issues.some((i) => i.code === "GLTF_UNSUPPORTED_EXTENSION"));

      const hashFail = auditGlbBuffer(makeGlb(validGltf, 36), { expectedSha256: "0".repeat(64) });
      assert.ok(hashFail.issues.some((i) => i.code === "GLB_HASH_MISMATCH"));

      console.log("GLB_AUDIT_FIXTURES_OK");
    `;

    const out = execFileSync(process.execPath, ["--input-type=module", "-e", testCode], {
      encoding: "utf8",
    });
    assert.ok(out.includes("GLB_AUDIT_FIXTURES_OK"));
  });
});
