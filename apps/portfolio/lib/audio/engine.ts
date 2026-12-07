/**
 * Site audio on plain HTMLAudioElements: one-shot effects, crossfaded music and
 * a stinger. Module state (no React), like lib/boot.ts. Never throws or logs:
 * a missing file or a blocked autoplay just means silence. Locked until the
 * first gesture, then on unless the visitor muted it before.
 */

import {
  DUCK_LEVEL,
  DUCK_MS,
  FADE_MS,
  FADE_STEP_MS,
  MUTED_KEY,
  type MusicTrack,
  POOL_SIZE,
  type SoundName,
  type SoundSources,
  throttleMs,
  volumes,
} from "./sounds";

export type AudioSnapshot = {
  muted: boolean;
  /** True after the first user gesture. */
  unlocked: boolean;
  /** Toggles mounted inside a modal dialog. While any exist, the page's fixed toggle steps aside. */
  dialogToggles: number;
};

const listeners = new Set<() => void>();
let snap: AudioSnapshot = { muted: false, unlocked: false, dialogToggles: 0 };

let sources: SoundSources = {};
let installed = false;
let muted = false;
let unlocked = false;
let dialogToggles = 0;

/** Elements per sound: index 0 is the main one (tracks); effects rotate through the pool. */
const pools = new Map<SoundName, HTMLAudioElement[]>();
const cursors = new Map<SoundName, number>();
/** Sounds whose file failed to load: never tried again. */
const broken = new Set<SoundName>();
const lastPlayed = new Map<SoundName, number>();
const fades = new Map<SoundName, ReturnType<typeof setInterval>>();

/** The track that should play once sound is allowed. */
let wantedTrack: MusicTrack | null = null;
/** The track that is actually audible (or fading in). */
let currentTrack: MusicTrack | null = null;
let ducked = false;
let releaseStinger: (() => void) | null = null;

function emit() {
  snap = { muted, unlocked, dialogToggles };
  for (const listener of listeners) listener();
}

function canPlay() {
  return unlocked && !muted;
}

function element(name: SoundName, index = 0): HTMLAudioElement | null {
  if (broken.has(name)) return null;
  const src = sources[name];
  if (!src || typeof Audio === "undefined") return null;
  let pool = pools.get(name);
  if (!pool) {
    pool = [];
    pools.set(name, pool);
  }
  let el = pool[index];
  if (!el) {
    try {
      el = new Audio(src);
    } catch {
      broken.add(name);
      return null;
    }
    el.preload = "auto";
    el.addEventListener("error", () => broken.add(name));
    pool[index] = el;
  }
  return el;
}

/** The main element of a sound, if it was ever created. */
function existing(name: SoundName): HTMLAudioElement | undefined {
  return pools.get(name)?.[0];
}

/** Starts playback, swallowing autoplay refusals and load failures. */
function start(el: HTMLAudioElement, onFail?: () => void) {
  try {
    const result = el.play();
    if (result && typeof result.catch === "function") result.catch(() => onFail?.());
  } catch {
    onFail?.();
  }
}

function stop(el: HTMLAudioElement) {
  try {
    el.pause();
  } catch {
    // Already gone.
  }
}

function clampVolume(v: number) {
  return Math.min(1, Math.max(0, v));
}

function cancelFade(name: SoundName) {
  const id = fades.get(name);
  if (id !== undefined) clearInterval(id);
  fades.delete(name);
}

/** Tweens a sound's main element to `target` over `ms`, then calls `done`. */
function fadeTo(name: SoundName, target: number, ms: number, done?: () => void) {
  const el = existing(name);
  if (!el) return;
  cancelFade(name);
  const from = el.volume;
  const steps = Math.max(1, Math.round(ms / FADE_STEP_MS));
  let step = 0;
  const id = setInterval(() => {
    step += 1;
    el.volume = clampVolume(from + ((target - from) * step) / steps);
    if (step < steps) return;
    cancelFade(name);
    done?.();
  }, FADE_STEP_MS);
  fades.set(name, id);
}

function trackLevel(name: MusicTrack) {
  return volumes[name] * (ducked ? DUCK_LEVEL : 1);
}

/** Moves the audible track toward `wantedTrack`: fade the old one out, the new one in. */
function syncTrack() {
  const next = canPlay() ? wantedTrack : null;
  if (next === currentTrack) return;
  const previous = currentTrack;
  if (previous) {
    fadeTo(previous, 0, FADE_MS, () => {
      const el = existing(previous);
      if (el) stop(el);
    });
  }
  currentTrack = null;
  if (!next) return;
  const el = element(next);
  if (!el) return;
  el.loop = true;
  if (el.paused) {
    el.volume = 0;
    start(el);
  }
  currentTrack = next;
  fadeTo(next, trackLevel(next), FADE_MS);
}

function setDucked(on: boolean) {
  if (ducked === on) return;
  ducked = on;
  if (currentTrack) fadeTo(currentTrack, trackLevel(currentTrack), DUCK_MS);
}

/** Stops everything at once (mute). The wanted track is remembered. */
function silence() {
  releaseStinger?.();
  for (const [name, pool] of pools) {
    cancelFade(name);
    for (const el of pool) stop(el);
  }
  currentTrack = null;
  ducked = false;
}

/** Starts whatever should be playing now that sound is allowed. */
function resume() {
  syncTrack();
}

function readMuted() {
  try {
    return globalThis.localStorage?.getItem(MUTED_KEY) === "1";
  } catch {
    return false;
  }
}

function writeMuted(value: boolean) {
  try {
    globalThis.localStorage?.setItem(MUTED_KEY, value ? "1" : "0");
  } catch {
    // Private mode or storage full: the choice lasts for this visit only.
  }
}

/**
 * What counts as the first interaction. Browsers only allow audio after a real
 * activation (click, key, tap); a wheel or scroll unlocks the engine, but a
 * sound tried before the first click may still be refused, silently.
 */
const gestureEvents = ["pointerdown", "keydown", "touchend", "wheel", "scroll"] as const;
const gestureOptions = { capture: true, passive: true } as const;

function onGesture() {
  for (const type of gestureEvents) window.removeEventListener(type, onGesture, true);
  if (unlocked) return;
  unlocked = true;
  emit();
  if (!muted) resume();
}

/**
 * Starts the engine in the browser: reads the saved mute choice and waits for
 * the first gesture. Safe to call more than once; later calls only update the
 * sources. A no-op on the server.
 */
export function initAudio(available: SoundSources) {
  sources = { ...sources, ...available };
  if (installed || typeof window === "undefined") return;
  installed = true;
  muted = readMuted();
  for (const type of gestureEvents) window.addEventListener(type, onGesture, gestureOptions);
  emit();
}

/** Plays a one-shot effect, unless the same sound played within its throttle window. */
export function play(name: SoundName) {
  if (!canPlay()) return;
  const now = Date.now();
  const last = lastPlayed.get(name);
  if (last !== undefined && now - last < (throttleMs[name] ?? 0)) return;
  lastPlayed.set(name, now);
  const index = (cursors.get(name) ?? 0) % POOL_SIZE;
  cursors.set(name, index + 1);
  const el = element(name, index);
  if (!el) return;
  el.volume = volumes[name];
  try {
    el.currentTime = 0;
  } catch {
    // Not seekable yet: plays from wherever it is.
  }
  start(el);
}

/** Switches the music with a crossfade. `null` fades the music out. */
export function setTrack(name: MusicTrack | null) {
  wantedTrack = name;
  syncTrack();
}

/** Plays a stinger over the music, ducking the current track until it ends. */
export function stinger(name: "gameOver") {
  if (!canPlay()) return;
  const el = element(name);
  if (!el) return;
  releaseStinger?.();
  const release = () => {
    el.removeEventListener("ended", release);
    el.removeEventListener("error", release);
    if (releaseStinger === release) releaseStinger = null;
    stop(el);
    setDucked(false);
  };
  releaseStinger = release;
  el.addEventListener("ended", release);
  el.addEventListener("error", release);
  el.loop = false;
  el.volume = volumes[name];
  try {
    el.currentTime = 0;
  } catch {
    // Not seekable yet.
  }
  setDucked(true);
  start(el, release);
}

export function setMuted(value: boolean) {
  if (muted === value) return;
  muted = value;
  writeMuted(value);
  emit();
  if (muted) silence();
  else if (unlocked) resume();
}

export function toggleMuted() {
  setMuted(!muted);
}

/** Registers a toggle rendered inside a modal dialog. Returns the matching unregister. */
export function claimDialogToggle() {
  dialogToggles += 1;
  emit();
  return () => {
    dialogToggles = Math.max(0, dialogToggles - 1);
    emit();
  };
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Stable between changes, for useSyncExternalStore. */
export function snapshot(): AudioSnapshot {
  return snap;
}

/** Test helper: forget everything and detach from the window. */
export function resetAudio() {
  silence();
  if (typeof window !== "undefined") {
    for (const type of gestureEvents) window.removeEventListener(type, onGesture, true);
  }
  pools.clear();
  cursors.clear();
  broken.clear();
  lastPlayed.clear();
  sources = {};
  installed = false;
  muted = false;
  unlocked = false;
  dialogToggles = 0;
  wantedTrack = null;
  currentTrack = null;
  emit();
}

/** Test helper: the track that is audible now, if any. */
export function currentMusic(): MusicTrack | null {
  return currentTrack;
}
