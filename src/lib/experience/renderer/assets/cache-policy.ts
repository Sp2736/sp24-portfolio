import type { AssetCacheSnapshot } from "./types";

type InternalEntry<T> = {
  key: string;
  status: "loading" | "ready" | "failed";
  promise?: Promise<T>;
  value?: T;
  error?: string;
  activeInstances: number;
};

export type AssetCacheController<T> = Readonly<{
  acquire: (key: string) => Promise<T>;
  release: (key: string) => void;
  getSnapshot: (key: string) => AssetCacheSnapshot<T> | undefined;
  isDisposed: () => boolean;
  dispose: () => void;
}>;

export function createAssetCacheController<T>(
  loader: (key: string) => Promise<T>,
  onDisposeResource?: (value: T) => void,
): AssetCacheController<T> {
  const entries = new Map<string, InternalEntry<T>>();
  const disposedValues = new Set<T>();
  let disposed = false;

  function disposeValueOnce(value: T): void {
    if (!onDisposeResource || disposedValues.has(value)) return;
    disposedValues.add(value);
    onDisposeResource(value);
  }

  function acquire(key: string): Promise<T> {
    if (disposed) {
      return Promise.reject(new Error("Asset cache has been disposed."));
    }

    const existing = entries.get(key);
    if (existing) {
      existing.activeInstances += 1;
      if (existing.status === "ready" && existing.value !== undefined) {
        return Promise.resolve(existing.value);
      }
      if (existing.status === "failed") {
        return Promise.reject(new Error(existing.error ?? "Asset load failed."));
      }
      if (existing.promise) {
        return existing.promise;
      }
    }

    const entry: InternalEntry<T> = {
      key,
      status: "loading",
      activeInstances: 1,
    };

    const promise = loader(key).then(
      (value) => {
        if (disposed) {
          disposeValueOnce(value);
          throw new Error("Asset cache disposed before load completed.");
        }
        entry.status = "ready";
        entry.value = value;
        entry.promise = undefined;
        return value;
      },
      (err: unknown) => {
        const message = err instanceof Error ? err.message : String(err);
        if (!disposed) {
          entry.status = "failed";
          entry.error = message;
          entry.promise = undefined;
        }
        throw new Error(message);
      },
    );

    entry.promise = promise;
    entries.set(key, entry);
    return promise;
  }

  function release(key: string): void {
    const entry = entries.get(key);
    if (!entry) return;
    if (entry.activeInstances > 0) {
      entry.activeInstances -= 1;
    }
    // Shared resources stay cached for reuse within the renderer attempt
    // until explicit dispose() tears down the attempt.
  }

  function getSnapshot(key: string): AssetCacheSnapshot<T> | undefined {
    const entry = entries.get(key);
    if (!entry) return undefined;
    return Object.freeze({
      key: entry.key,
      status: entry.status,
      value: entry.value,
      error: entry.error,
      activeInstances: entry.activeInstances,
    });
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    for (const entry of entries.values()) {
      if (entry.status === "ready" && entry.value !== undefined) {
        disposeValueOnce(entry.value);
      }
      entry.promise = undefined;
    }
    entries.clear();
  }

  return Object.freeze({
    acquire,
    release,
    getSnapshot,
    isDisposed: () => disposed,
    dispose,
  });
}
