import type { RendererHostEvent, RendererHostState } from "./types";

export function createInitialRendererHostState(): RendererHostState {
  return Object.freeze({
    status: "checking",
    attempt: 0,
  });
}

export function isAttemptCurrent(
  state: RendererHostState,
  eventAttempt: number,
): boolean {
  return eventAttempt === state.attempt;
}

export function reduceRendererHostState(
  state: RendererHostState,
  event: RendererHostEvent,
): RendererHostState {
  switch (event.type) {
    case "START_LOAD": {
      if (!isAttemptCurrent(state, event.attempt)) return state;
      if (state.status === "static" || state.status === "unsupported") {
        return state;
      }
      return Object.freeze({
        status: "loading",
        attempt: state.attempt,
      });
    }
    case "MOUNT_READY": {
      if (!isAttemptCurrent(state, event.attempt)) return state;
      if (
        state.status === "static" ||
        state.status === "unsupported" ||
        state.status === "failed" ||
        state.status === "context-lost"
      ) {
        return state;
      }
      return Object.freeze({
        status: "ready",
        attempt: state.attempt,
      });
    }
    case "MARK_UNSUPPORTED": {
      if (!isAttemptCurrent(state, event.attempt)) return state;
      return Object.freeze({
        status: "unsupported",
        attempt: state.attempt,
        reason: event.reason,
      });
    }
    case "MARK_FAILED": {
      if (!isAttemptCurrent(state, event.attempt)) return state;
      if (state.status === "static") return state;
      return Object.freeze({
        status: "failed",
        attempt: state.attempt,
        reason: event.reason,
      });
    }
    case "CONTEXT_LOST": {
      if (!isAttemptCurrent(state, event.attempt)) return state;
      if (state.status === "static") return state;
      return Object.freeze({
        status: "context-lost",
        attempt: state.attempt,
        reason: event.reason,
      });
    }
    case "SWITCH_STATIC": {
      return Object.freeze({
        status: "static",
        attempt: state.attempt + 1,
      });
    }
    case "RETRY_3D": {
      if (state.status === "unsupported") return state;
      return Object.freeze({
        status: "loading",
        attempt: state.attempt + 1,
      });
    }
  }
}
