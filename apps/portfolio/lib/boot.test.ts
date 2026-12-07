import { beforeEach, describe, expect, it } from "vitest";
import {
  expectTask,
  isBooted,
  markLifted,
  resetBoot,
  settle,
  snapshot,
  subscribe,
  track,
} from "./boot";

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("boot", () => {
  beforeEach(() => resetBoot());

  it("counts expected tasks and settles them", () => {
    expectTask("a");
    expectTask("b");
    expect(snapshot()).toMatchObject({ done: 0, total: 2 });
    settle("a");
    expect(snapshot()).toMatchObject({ done: 1, total: 2 });
    expect(isBooted()).toBe(false);
    settle("b");
    expect(isBooted()).toBe(true);
  });

  it("is not booted with no tasks", () => {
    expect(isBooted()).toBe(false);
  });

  it("counts a failed promise as done", async () => {
    track(Promise.reject(new Error("missing")));
    track(Promise.resolve());
    expect(snapshot()).toMatchObject({ done: 0, total: 2 });
    await flush();
    expect(snapshot()).toMatchObject({ done: 2, total: 2 });
  });

  it("counts a task once, however often it is expected or settled", () => {
    expectTask("a");
    expectTask("a");
    settle("a");
    settle("a");
    expect(snapshot()).toMatchObject({ done: 1, total: 1 });
  });

  it("remembers a task settled before it was expected", () => {
    settle("early");
    expectTask("early");
    expect(snapshot()).toMatchObject({ done: 1, total: 1 });
  });

  it("keeps the snapshot stable between changes and notifies on change", () => {
    let calls = 0;
    const off = subscribe(() => calls++);
    expectTask("a");
    const first = snapshot();
    expect(snapshot()).toBe(first);
    settle("a");
    expect(snapshot()).not.toBe(first);
    expect(calls).toBe(2);
    off();
    expectTask("b");
    expect(calls).toBe(2);
  });

  it("flags the lift once, in a new snapshot", () => {
    const before = snapshot();
    markLifted();
    expect(snapshot().lifted).toBe(true);
    expect(snapshot()).not.toBe(before);
    const after = snapshot();
    markLifted();
    expect(snapshot()).toBe(after);
  });
});
