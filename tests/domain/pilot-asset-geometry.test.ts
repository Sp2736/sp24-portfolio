import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  BEDROOM_OBJECT_IDS,
  computePartBounds,
  computeProceduralModelBounds,
  getProceduralModelMetrics,
  PILOT_OBJECT_DESCRIPTORS,
  PILOT_OBJECT_IDS,
  PILOT_PROCEDURAL_SPECS,
} from "../../src/lib/experience/renderer/assets";

const BEDROOM_SET = new Set<string>(BEDROOM_OBJECT_IDS);

const TOL = 1e-6;

function assertClose(actual: number, expected: number, label: string): void {
  assert.ok(
    Math.abs(actual - expected) <= TOL,
    `${label}: expected ${expected}, got ${actual}`,
  );
}

describe("pilot-asset-geometry", () => {
  it("derives exact positive descriptor bounds directly from single-source primitive specs", () => {
    for (const id of PILOT_OBJECT_IDS) {
      if (BEDROOM_SET.has(id)) continue;
      const spec = PILOT_PROCEDURAL_SPECS[id as keyof typeof PILOT_PROCEDURAL_SPECS];
      const descriptor = PILOT_OBJECT_DESCRIPTORS[id];
      const computed = computeProceduralModelBounds(spec.parts);
      const metrics = getProceduralModelMetrics(id as keyof typeof PILOT_PROCEDURAL_SPECS);

      assert.equal(spec.mount, "floor", `${id} must be floor-mounted`);
      assert.equal(descriptor.mount, "floor", `${id} descriptor must be floor-mounted`);
      assert.ok(spec.parts.length > 0, `${id} must have primitive parts`);

      for (const part of spec.parts) {
        if (part.kind === "box") {
          assert.ok(part.size.every((n) => Number.isFinite(n) && n > 0));
        } else {
          assert.ok(Number.isFinite(part.radius) && part.radius > 0);
          assert.ok(Number.isFinite(part.height) && part.height > 0);
          assert.ok(Number.isInteger(part.radialSegments) && part.radialSegments >= 6);
        }
      }

      // Grounded bottom-center pivot: minY === 0 exactly
      assertClose(computed.min[1], 0, `${id}.minY`);
      assertClose(descriptor.normalizedBounds.min[1], 0, `${id}.descriptor.minY`);

      // Exact agreement between computed part union bounds and descriptor
      for (let axis = 0; axis < 3; axis += 1) {
        assertClose(computed.min[axis], descriptor.normalizedBounds.min[axis], `${id}.min[${axis}]`);
        assertClose(computed.max[axis], descriptor.normalizedBounds.max[axis], `${id}.max[${axis}]`);
        assertClose(metrics.dimensions[axis], descriptor.dimensions[axis], `${id}.dim[${axis}]`);
      }
    }
  });

  it("verifies structural floor-to-body contact for freestanding whiteboard, bed pillow, and dumbbells", () => {
    // Whiteboard freestanding stand: feet Y=0->0.04, uprights Y=0.04->1.88, frame Y=0.95->1.90
    const wb = PILOT_PROCEDURAL_SPECS.whiteboard.parts;
    const footL = computePartBounds(wb.find((p) => p.id === "foot-l")!);
    const uprightL = computePartBounds(wb.find((p) => p.id === "upright-l")!);
    const frame = computePartBounds(wb.find((p) => p.id === "frame")!);
    const tray = computePartBounds(wb.find((p) => p.id === "marker-tray")!);
    assertClose(footL.min[1], 0, "wb.footL.minY");
    assertClose(uprightL.min[1], footL.max[1], "wb.uprightL rests on footL");
    assert.ok(frame.min[1] >= uprightL.min[1] && frame.min[1] <= uprightL.max[1]);
    assert.ok(tray.max[2] <= 0.2, "wb.tray must stay inside declared D=0.40 footprint");

    // Bed pillow seated flush on mattress top (0.46)
    const bed = PILOT_PROCEDURAL_SPECS.bed.parts;
    const mattress = computePartBounds(bed.find((p) => p.id === "mattress")!);
    const pillow = computePartBounds(bed.find((p) => p.id === "pillow")!);
    assertClose(pillow.min[1], mattress.max[1], "bed.pillow rests flush on mattress");

    // Weights grounded flush at Y=0 (no 5mm float)
    const weights = PILOT_PROCEDURAL_SPECS.weights.parts;
    const plate = computePartBounds(weights.find((p) => p.id === "dl-plate-l")!);
    assertClose(plate.min[1], 0, "weights.plate rests flush on floor");

    // Classroom desk integrated bench rests on side tie bars
    const desk = PILOT_PROCEDURAL_SPECS["classroom-desk"].parts;
    const tieL = computePartBounds(desk.find((p) => p.id === "tie-l")!);
    const benchLeg = computePartBounds(desk.find((p) => p.id === "bench-leg-fl")!);
    const benchSeat = computePartBounds(desk.find((p) => p.id === "bench-seat")!);
    assertClose(tieL.min[1], 0, "desk.tieL.minY");
    assertClose(benchLeg.min[1], tieL.max[1], "desk.benchLeg rests on tieL");
    assertClose(benchSeat.min[1], benchLeg.max[1], "desk.benchSeat rests on benchLeg");

    // Lab monitor stand rests on monitor base flush on desktop
    const lab = PILOT_PROCEDURAL_SPECS["lab-workstation"].parts;
    const desktop = computePartBounds(lab.find((p) => p.id === "desktop")!);
    const monBase = computePartBounds(lab.find((p) => p.id === "monitor-base")!);
    const monStand = computePartBounds(lab.find((p) => p.id === "monitor-stand")!);
    assertClose(monBase.min[1], desktop.max[1], "lab.monBase on desktop");
    assertClose(monStand.min[1], monBase.max[1], "lab.monStand on monBase");
  });

  it("stays strictly within conservative furniture mesh and triangle budgets", () => {
    for (const id of PILOT_OBJECT_IDS) {
      if (BEDROOM_SET.has(id)) continue;
      const m = getProceduralModelMetrics(id as keyof typeof PILOT_PROCEDURAL_SPECS);
      assert.ok(m.meshCount <= 16, `${id} meshCount ${m.meshCount} unexpectedly high`);
      assert.ok(m.triangleCount <= 1000, `${id} triangleCount ${m.triangleCount} unexpectedly high`);
    }
  });

  it("detects floating or oversized synthetic part bounds via computeProceduralModelBounds", () => {
    const floating = computeProceduralModelBounds([
      {
        id: "float-box",
        kind: "box",
        size: [0.5, 0.5, 0.5],
        position: [0, 0.5, 0],
        rotation: [0, 0, 0],
        materialRole: "wood",
      },
    ]);
    assert.ok(floating.min[1] > 0.2, "floating synthetic part must report minY > 0");
  });
});
