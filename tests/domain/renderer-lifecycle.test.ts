import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createInitialRendererHostState,
  reduceRendererHostState,
} from "../../src/lib/experience/renderer";

describe("renderer lifecycle", () => {
  it("transitions checking -> loading -> ready and supports static mode and retry", () => {
    let state = createInitialRendererHostState();
    assert.equal(state.status, "checking");

    state = reduceRendererHostState(state, { type: "START_LOAD", attempt: 0 });
    assert.equal(state.status, "loading");

    state = reduceRendererHostState(state, { type: "MOUNT_READY", attempt: 0 });
    assert.equal(state.status, "ready");

    state = reduceRendererHostState(state, { type: "SWITCH_STATIC" });
    assert.equal(state.status, "static");
    assert.equal(state.attempt, 1);

    state = reduceRendererHostState(state, { type: "RETRY_3D" });
    assert.equal(state.status, "loading");
    assert.equal(state.attempt, 2);
  });

  it("ignores stale attempt callbacks and preserves failed/context-lost until manual retry", () => {
    let state = createInitialRendererHostState();
    state = reduceRendererHostState(state, {
      type: "CONTEXT_LOST",
      attempt: 0,
      reason: "lost",
    });
    assert.equal(state.status, "context-lost");

    // Stale ready or another attempt callback cannot auto-recover
    const afterStale = reduceRendererHostState(state, {
      type: "MOUNT_READY",
      attempt: 0,
    });
    assert.equal(afterStale.status, "context-lost");

    const afterRetry = reduceRendererHostState(afterStale, { type: "RETRY_3D" });
    assert.equal(afterRetry.status, "loading");
    assert.equal(afterRetry.attempt, 1);

    // Callback from attempt 0 is ignored on attempt 1
    const ignoredOldFail = reduceRendererHostState(afterRetry, {
      type: "MARK_FAILED",
      attempt: 0,
    });
    assert.equal(ignoredOldFail.status, "loading");
  });

  it("keeps unsupported terminal against retry", () => {
    let state = createInitialRendererHostState();
    state = reduceRendererHostState(state, {
      type: "MARK_UNSUPPORTED",
      attempt: 0,
    });
    assert.equal(state.status, "unsupported");
    assert.equal(
      reduceRendererHostState(state, { type: "RETRY_3D" }).status,
      "unsupported",
    );
  });
});
