/**
 * Cold-start progress: counts loading tasks done out of total.
 *
 * Plain module state (no React), so the 3D scene, the timeline and the loading
 * screen can all report into it. A task counts as done whether it succeeds or
 * fails: a broken asset must never hold the page hostage.
 */

export type BootSnapshot = {
  done: number;
  total: number;
  /** True once the loading screen has started to lift: intro animations may begin. */
  lifted: boolean;
};

const tasks = new Map<string, boolean>();
const listeners = new Set<() => void>();
let snap: BootSnapshot = { done: 0, total: 0, lifted: false };
let anonymous = 0;
let lifted = false;

function emit() {
  let done = 0;
  for (const finished of tasks.values()) if (finished) done++;
  snap = { done, total: tasks.size, lifted };
  for (const listener of listeners) listener();
}

/** Adds a task finished elsewhere by `settle(name)`. Expecting the same name twice is a no-op. */
export function expectTask(name: string) {
  if (tasks.has(name)) return;
  tasks.set(name, false);
  emit();
}

/**
 * Marks a task done. A name settled before it was expected is remembered as
 * done, so a fast asset can never leave the loading screen waiting on it.
 */
export function settle(name: string) {
  if (tasks.get(name) === true) return;
  tasks.set(name, true);
  emit();
}

/** Adds a task that is done when `promise` settles, either way. */
export function track(promise: Promise<unknown>, name = `task:${anonymous++}`) {
  expectTask(name);
  promise.then(
    () => settle(name),
    () => settle(name),
  );
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Stable between changes, for useSyncExternalStore. */
export function snapshot(): BootSnapshot {
  return snap;
}

/** True once at least one task exists and every task is done. */
export function isBooted(s: BootSnapshot = snap) {
  return s.total > 0 && s.done === s.total;
}

/** Called by the loading screen as it starts to fade out. */
export function markLifted() {
  if (lifted) return;
  lifted = true;
  emit();
}

/** Test helper: forget every task. */
export function resetBoot() {
  tasks.clear();
  anonymous = 0;
  lifted = false;
  emit();
}

/** True once the named task is done. */
export function isSettled(name: string) {
  return tasks.get(name) === true;
}

/** Task names shared by the loading screen (which registers them) and the 3D scene (which settles them). */
export const bootTask = {
  texture: (url: string) => `texture:${url}`,
  ringFont: "ring-font",
  sceneFrame: "scene-frame",
} as const;
