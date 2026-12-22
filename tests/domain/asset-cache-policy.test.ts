import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createAssetCacheController } from "../../src/lib/experience/renderer/assets";

describe("asset cache policy", () => {
  it("deduplicates concurrent requests and caches ready resources across revisits", async () => {
    let loadCalls = 0;
    const disposed: string[] = [];
    let resolveLoad: ((val: { id: string }) => void) | undefined;

    const cache = createAssetCacheController<{ id: string }>(
      (key) => {
        loadCalls += 1;
        return new Promise((resolve) => {
          resolveLoad = () => resolve({ id: key });
        });
      },
      (val) => disposed.push(val.id),
    );

    const p1 = cache.acquire("/models/bed.glb");
    const p2 = cache.acquire("/models/bed.glb");
    assert.equal(loadCalls, 1);
    assert.equal(cache.getSnapshot("/models/bed.glb")?.activeInstances, 2);

    resolveLoad?.({ id: "/models/bed.glb" });
    const [r1, r2] = await Promise.all([p1, p2]);
    assert.strictEqual(r1, r2);

    // Releasing one duplicate keeps shared resource alive
    cache.release("/models/bed.glb");
    assert.deepEqual(disposed, []);
    assert.equal(cache.getSnapshot("/models/bed.glb")?.activeInstances, 1);

    // Revisit does not refetch
    const r3 = await cache.acquire("/models/bed.glb");
    assert.strictEqual(r3, r1);
    assert.equal(loadCalls, 1);

    cache.dispose();
    assert.deepEqual(disposed, ["/models/bed.glb"]);
  });

  it("caches failures to prevent retry storms", async () => {
    let loadCalls = 0;
    const cache = createAssetCacheController<string>(async () => {
      loadCalls += 1;
      throw new Error("Network failure");
    });

    await assert.rejects(() => cache.acquire("/models/missing.glb"));
    await assert.rejects(() => cache.acquire("/models/missing.glb"));
    assert.equal(loadCalls, 1);
    assert.equal(cache.getSnapshot("/models/missing.glb")?.status, "failed");
  });

  it("disposes late in-flight completion if cache is disposed before resolve", async () => {
    const disposed: string[] = [];
    let resolveLate: ((v: string) => void) | undefined;

    const cache = createAssetCacheController<string>(
      () =>
        new Promise((resolve) => {
          resolveLate = resolve;
        }),
      (val) => disposed.push(val),
    );

    const pending = cache.acquire("/models/late.glb");
    cache.dispose();
    resolveLate?.("late-resource");

    await assert.rejects(() => pending);
    assert.deepEqual(disposed, ["late-resource"]);
  });
});
