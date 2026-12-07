"use client";

import { CameraControls, type CameraControlsImpl } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type { Group } from "three";
import { bootTask, isSettled, settle } from "../../lib/boot";
import { useBootSnapshot } from "../../lib/client-hooks";
import { readToken } from "../../lib/tokens";
import { Body, BodyMaterial, preloadTextures, resetCursor } from "./bodies";
import { FirstFrame, Settle, TextureReady } from "./boot-signals";
import {
  earthDomePose,
  moonFocusPose,
  orbitPosition,
  overviewPose,
  type Pose,
  type Sphere,
} from "./camera";
import {
  EARTH_RADIUS,
  EARTH_RING_RADIUS,
  EARTH_SPIN,
  FOV,
  MOON_RADIUS,
  ORBITS,
  RING_RADIUS,
} from "./constants";
import { EquatorRing, FontWarmup, fillRing } from "./equator-ring";
import type { Focus, OrbitAssets, OrbitGroup } from "./types";

/**
 * Everything the overview must keep in frame: Earth, and each orbit sampled all
 * the way round, each sized to its title ring so the equator text never clips.
 */
const ORBIT_SAMPLES = 48;
const systemSpheres: Sphere[] = [
  { center: [0, 0, 0], radius: EARTH_RING_RADIUS },
  ...ORBITS.flatMap((orbit) =>
    Array.from({ length: ORBIT_SAMPLES }, (_, i) => ({
      center: orbitPosition(((i / ORBIT_SAMPLES) * 2 * Math.PI) / orbit.speed, orbit),
      radius: RING_RADIUS,
    })),
  ),
];

export type SceneProps = {
  assets: OrbitAssets;
  groups: OrbitGroup[];
  focus: Focus;
  onSelect: (focus: Focus) => void;
  reducedMotion: boolean;
  /** Earth's equator title in the overview. */
  earthLabel: string;
  /** False while the section is off screen: the render loop stops. */
  active: boolean;
};

/** Earth with three moons. Loaded lazily by OrbitClient, client only. */
export default function Scene(props: SceneProps) {
  const { focus, onSelect, active, assets } = props;

  // Warm every texture once, as soon as the scene chunk runs, into the loader
  // cache. Later focus changes reuse them. (The ring font is warmed by <FontWarmup>.)
  const textures = useMemo(() => {
    const urls = [assets.earth, ...Object.values(assets.moons)].filter(
      (url): url is string => url !== undefined,
    );
    preloadTextures(urls);
    return [...new Set(urls)];
  }, [assets]);

  // Until the first frame is built, keep rendering even off screen: the loading screen waits on it.
  useBootSnapshot();
  const built = isSettled(bootTask.sceneFrame);

  return (
    <Canvas
      aria-hidden
      dpr={[1, 2]}
      frameloop={active || !built ? "always" : "never"}
      camera={{ fov: FOV, near: 0.05, far: 200, position: [0, 5, 21] }}
      onPointerMissed={() => {
        if (focus !== null) onSelect(null);
      }}
    >
      <ambientLight intensity={0.45} />
      <directionalLight position={[6, 4, 5]} intensity={2.4} />
      <System {...props} />
      {assets.ringFont && (
        <FontWarmup
          font={assets.ringFont}
          onReady={() => settle(bootTask.ringFont)}
          fallback={<Settle name={bootTask.ringFont} />}
        />
      )}
      {textures.map((url) => (
        <TextureReady key={url} url={url} />
      ))}
      <FirstFrame textures={textures} />
    </Canvas>
  );
}

function System({ assets, groups, focus, onSelect, reducedMotion, earthLabel }: SceneProps) {
  const controls = useRef<CameraControlsImpl>(null);
  const earth = useRef<Group>(null);
  const moons = useRef<(Group | null)[]>([]);
  /** Orbit clock in seconds. Only advances in the overview, so a focused moon holds still. */
  const clock = useRef(0);
  const camera = useThree((state) => state.camera);
  const aspect = useThree((state) => state.size.width / state.size.height);

  const colors = useMemo(
    () => ({
      earth: readToken("--pf-color-accent-soft"),
      moon: readToken("--pf-color-surface"),
      ring: readToken("--pf-color-on-image"),
    }),
    [],
  );

  useFrame((_, delta) => {
    if (!reducedMotion && focus === null) clock.current += delta;
    moons.current.forEach((moon, i) => {
      const orbit = ORBITS[i];
      if (!moon || !orbit) return;
      moon.position.set(...orbitPosition(clock.current, orbit));
      // While something is focused, the other moons shrink away so the shot stays clean.
      const shown = focus === null || (focus.kind === "moon" && focus.slug === groups[i]?.slug);
      const target = shown ? 1 : 0.0001;
      const next = reducedMotion
        ? target
        : moon.scale.x + (target - moon.scale.x) * Math.min(1, delta * 6);
      moon.scale.setScalar(next);
      moon.visible = next > 0.001;
    });
    if (earth.current && !reducedMotion) earth.current.rotation.y += delta * EARTH_SPIN;
  });

  // A zoom changes what is under the pointer without a pointerout.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on every focus change.
  useEffect(resetCursor, [focus]);

  // Move the camera whenever the focus or the viewport shape changes.
  useEffect(() => {
    const cameraControls = controls.current;
    if (!cameraControls) return;

    let pose: Pose;
    if (focus === null) {
      pose = overviewPose(systemSpheres, FOV, aspect);
    } else if (focus.kind === "earth") {
      pose = earthDomePose(EARTH_RADIUS, FOV, aspect);
    } else {
      const orbit = ORBITS[groups.findIndex((g) => g.slug === focus.slug)];
      if (!orbit) return;
      const { x, y, z } = camera.position;
      pose = moonFocusPose(
        orbitPosition(clock.current, orbit),
        [x, y, z],
        RING_RADIUS * 1.35, // ring plus its text height and a border, so nothing touches the edges
        FOV,
        aspect,
      );
    }
    void cameraControls.setLookAt(...pose.position, ...pose.target, !reducedMotion);
  }, [focus, aspect, reducedMotion, groups, camera]);

  const earthRing = useMemo(() => fillRing(earthLabel, EARTH_RING_RADIUS), [earthLabel]);
  const moonTitles = useMemo(
    () => groups.map((group) => fillRing(group.title, RING_RADIUS)),
    [groups],
  );

  return (
    <>
      {/* User input is off: the camera only moves through focus changes, and the page keeps its scroll. */}
      <CameraControls ref={controls} enabled={false} smoothTime={0.55} />

      <group ref={earth}>
        <Body radius={EARTH_RADIUS} onSelect={() => onSelect({ kind: "earth" })}>
          <BodyMaterial url={assets.earth} color={colors.earth} />
        </Body>
      </group>
      {/* Earth's title, in the overview only: zoomed in, its equator sits on the frame's bottom edge. */}
      {focus === null && assets.ringFont && (
        <EquatorRing
          labels={earthRing}
          radius={EARTH_RING_RADIUS}
          font={assets.ringFont}
          color={colors.ring}
          reducedMotion={reducedMotion}
        />
      )}

      {groups.map((group, i) => {
        const orbit = ORBITS[i];
        if (!orbit) return null;
        const focused = focus?.kind === "moon" && focus.slug === group.slug;
        return (
          <group
            key={group.slug}
            position={orbitPosition(0, orbit)}
            ref={(node) => {
              moons.current[i] = node;
            }}
          >
            <Body
              radius={MOON_RADIUS}
              onSelect={() => onSelect({ kind: "moon", slug: group.slug })}
            >
              <BodyMaterial url={assets.moons[group.slug]} color={colors.moon} />
            </Body>
            {/* The group's title ORBITS with it; zoomed in, the ring swaps (and grows back in) to its tools. */}
            {assets.ringFont && (focus === null || focused) && (
              <EquatorRing
                key={focused ? "tools" : "title"}
                labels={focused ? group.tools : (moonTitles[i] ?? [])}
                radius={RING_RADIUS}
                font={assets.ringFont}
                color={colors.ring}
                reducedMotion={reducedMotion}
              />
            )}
          </group>
        );
      })}
    </>
  );
}
