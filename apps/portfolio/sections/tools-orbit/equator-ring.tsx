"use client";

import { Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type ReactNode, Suspense, useMemo, useRef } from "react";
import { FrontSide, type Group, MeshBasicMaterial } from "three";
import { ringLayout } from "./camera";
import { AssetBoundary } from "./error-boundary";

const spinSpeed = 0.25; // radians per second
/** Largest label size as a share of the ring radius, so the text grows with the moon. */
const FONT_PER_RADIUS = 0.16;
/** Approximate glyph advance and the gap between labels, in font sizes (matches ringLayout). */
const CHAR_WIDTH = 0.62;
const GAP_CHARS = 3;

/** A single label repeated as many times as fits around the ring, so the equator reads all the way round. */
export function fillRing(label: string, radius: number): string[] {
  const span = (label.length + GAP_CHARS) * CHAR_WIDTH * radius * FONT_PER_RADIUS;
  const copies = Math.max(1, Math.floor((2 * Math.PI * radius) / span));
  return Array.from({ length: copies }, () => label);
}

/**
 * Labels spaced around a sphere's equator (a moon's tool names, or one title
 * repeated by `fillRing`), each curved to the ring, spinning slowly. The moon hides the far side through normal depth testing, so from
 * the focus camera the names rise over the horizon and set behind it.
 */
export function EquatorRing({
  labels,
  radius,
  font,
  color,
  reducedMotion,
}: {
  labels: string[];
  radius: number;
  font: string;
  color: string;
  reducedMotion: boolean;
}) {
  const ring = useRef<Group>(null);
  const layout = useMemo(
    () => ringLayout(labels, radius, { maxFontSize: radius * FONT_PER_RADIUS }),
    [labels, radius],
  );
  // troika's curveRadius is passed through by drei but missing from its types. A negative
  // radius puts the cylinder's axis behind the text: convex, wrapping the moon.
  const curve = { curveRadius: -radius } as Record<string, number>;
  // Front faces only: labels on the far side face away and would show mirrored past the moon's edge.
  const material = useMemo(() => new MeshBasicMaterial({ side: FrontSide, toneMapped: false }), []);

  useFrame((_, delta) => {
    const group = ring.current;
    if (!group) return;
    // Grow in from nothing when the ring appears, then spin.
    const grown = reducedMotion ? 1 : Math.min(1, group.scale.x + delta * 2.5);
    group.scale.setScalar(grown);
    if (!reducedMotion) group.rotation.y += delta * spinSpeed;
  });

  return (
    <AssetBoundary fallback={null}>
      <Suspense fallback={null}>
        <group ref={ring} scale={reducedMotion ? 1 : 0.001}>
          {layout.labels.map(({ text, angle }, i) => (
            <Text
              // biome-ignore lint/suspicious/noArrayIndexKey: a repeated title has the same text at every slot.
              key={i}
              font={font}
              material={material}
              fontSize={layout.fontSize}
              color={color}
              anchorX="center"
              anchorY="middle"
              {...curve}
              position={[Math.sin(angle) * radius, 0, Math.cos(angle) * radius]}
              rotation={[0, angle, 0]}
            >
              {text}
            </Text>
          ))}
        </group>
      </Suspense>
    </AssetBoundary>
  );
}

/**
 * Loads the ring font into troika's cache (and drei's suspend cache, keyed by
 * URL) at scene start, invisibly, so the first focused moon shows its ring
 * without waiting on the font.
 */
export function FontWarmup({
  font,
  onReady,
  fallback = null,
}: {
  font: string;
  /** Called once troika has laid out the glyphs, i.e. the font is parsed and cached. */
  onReady?: () => void;
  /** Rendered instead if the font fails to load. */
  fallback?: ReactNode;
}) {
  return (
    <AssetBoundary fallback={fallback}>
      <Suspense fallback={null}>
        <Text font={font} visible={false} fontSize={0.01} onSync={onReady}>
          .
        </Text>
      </Suspense>
    </AssetBoundary>
  );
}
