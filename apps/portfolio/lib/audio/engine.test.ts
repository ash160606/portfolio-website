import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  currentMusic,
  initAudio,
  play,
  resetAudio,
  setMuted,
  setTrack,
  snapshot,
  stinger,
} from "./engine";
import { DUCK_LEVEL, DUCK_MS, FADE_MS, MUTED_KEY, volumes } from "./sounds";

/** A stand-in for HTMLAudioElement: records plays and tracks paused state. */
class FakeAudio extends EventTarget {
  static all: FakeAudio[] = [];
  src: string;
  volume = 1;
  loop = false;
  preload = "";
  currentTime = 0;
  paused = true;
  ended = false;
  plays = 0;
  constructor(src: string) {
    super();
    this.src = src;
    FakeAudio.all.push(this);
  }
  play() {
    this.paused = false;
    this.plays += 1;
    return Promise.resolve();
  }
  pause() {
    this.paused = true;
  }
}

const sources = {
  click: "/audio/tile-click.mp3",
  hover: "/audio/tile-hover.mp3",
  game: "/audio/game.mp3",
  gameOver: "/audio/game-over.mp3",
};

const byName = (src: string) => FakeAudio.all.filter((a) => a.src === src);
const plays = (src: string) => byName(src).reduce((sum, a) => sum + a.plays, 0);
const main = (src: string) => byName(src)[0];

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, String(value)),
    removeItem: (key: string) => void map.delete(key),
    clear: () => map.clear(),
  };
}

const gesture = () => window.dispatchEvent(new Event("pointerdown"));

describe("audio engine", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    FakeAudio.all = [];
    vi.stubGlobal("Audio", FakeAudio);
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("localStorage", memoryStorage());
    resetAudio();
  });

  afterEach(() => {
    resetAudio();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("stays silent until the first gesture, then plays effects with no music", () => {
    initAudio(sources);
    play("click");
    expect(FakeAudio.all).toHaveLength(0);
    expect(snapshot().unlocked).toBe(false);

    gesture();
    expect(snapshot().unlocked).toBe(true);
    expect(currentMusic()).toBeNull();
    play("click");
    expect(plays(sources.click)).toBe(1);
  });

  it("unlocks on the first scroll too", () => {
    initAudio(sources);
    window.dispatchEvent(new Event("wheel"));
    expect(snapshot().unlocked).toBe(true);
  });

  it("throttles repeats of the same sound", () => {
    initAudio(sources);
    gesture();
    play("hover");
    vi.advanceTimersByTime(50);
    play("hover");
    expect(plays(sources.hover)).toBe(1);
    vi.advanceTimersByTime(30);
    play("hover");
    expect(plays(sources.hover)).toBe(2);
  });

  it("ignores sounds with no file", () => {
    initAudio({});
    gesture();
    expect(() => play("planetClick")).not.toThrow();
    expect(FakeAudio.all).toHaveLength(0);
  });

  it("never retries a sound whose file failed to load", () => {
    initAudio(sources);
    gesture();
    play("hover");
    main(sources.hover)?.dispatchEvent(new Event("error"));
    vi.advanceTimersByTime(100);
    play("hover");
    expect(plays(sources.hover)).toBe(1);
  });

  it("persists the mute choice and restores it on the next visit", () => {
    initAudio(sources);
    gesture();
    setTrack("game");
    setMuted(true);
    expect(localStorage.getItem(MUTED_KEY)).toBe("1");
    expect(main(sources.game)?.paused).toBe(true);
    play("click");
    expect(plays(sources.click)).toBe(0);

    resetAudio();
    initAudio(sources);
    expect(snapshot().muted).toBe(true);
    gesture();
    setTrack("game");
    expect(currentMusic()).toBeNull();

    setMuted(false);
    expect(localStorage.getItem(MUTED_KEY)).toBe("0");
    expect(currentMusic()).toBe("game");
  });

  it("fades a track in and out", () => {
    initAudio(sources);
    gesture();
    setTrack("game");
    expect(currentMusic()).toBe("game");
    const game = main(sources.game);
    expect(game?.paused).toBe(false);
    expect(game?.volume).toBe(0);
    vi.advanceTimersByTime(FADE_MS);
    expect(game?.volume).toBeCloseTo(volumes.game);

    setTrack(null);
    vi.advanceTimersByTime(FADE_MS);
    expect(currentMusic()).toBeNull();
    expect(game?.paused).toBe(true);
  });

  it("ducks the current track under a stinger, then restores it", () => {
    initAudio(sources);
    gesture();
    setTrack("game");
    vi.advanceTimersByTime(FADE_MS);
    const game = main(sources.game);

    stinger("gameOver");
    vi.advanceTimersByTime(DUCK_MS);
    expect(game?.volume).toBeCloseTo(volumes.game * DUCK_LEVEL);

    main(sources.gameOver)?.dispatchEvent(new Event("ended"));
    vi.advanceTimersByTime(DUCK_MS);
    expect(game?.volume).toBeCloseTo(volumes.game);
  });

  it("does nothing on the server", () => {
    vi.stubGlobal("window", undefined);
    vi.stubGlobal("Audio", undefined);
    expect(() => {
      initAudio(sources);
      play("click");
      setTrack("game");
      stinger("gameOver");
    }).not.toThrow();
  });
});
