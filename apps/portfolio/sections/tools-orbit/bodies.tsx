"use client";

import { useTexture } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { type ReactNode, Suspense, useEffect, useMemo } from "react";
import { MeshStandardMaterial, SRGBColorSpace } from "three";
import { play } from "../../lib/audio";
import { AssetBoundary } from "./error-boundary";

/**
 * Starts fetching and decoding every texture before any mesh asks for one.
 * useTexture (R3F's useLoader) caches by URL, so each file is fetched and
 * decoded once for the life of the page and every later lookup is a cache hit.
 */
export function preloadTextures(urls: readonly (string | undefined)[]) {
  for (const url of urls) if (url) useTexture.preload(url);
}

function TexturedMaterial({ url }: { url: string }) {
  const map = useTexture(url); // cached per URL
  // One material per texture, built once. Texture settings are idempotent, applied once per texture.
  const material = useMemo(() => {
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    map.needsUpdate = true;
    return new MeshStandardMaterial({ map, roughness: 1, metalness: 0 });
  }, [map]);
  // The material is ours to free; the texture stays in the loader cache for reuse.
  useEffect(() => () => material.dispose(), [material]);
  return <primitive object={material} attach="material" />;
}

/** The texture at `url`, or a plain token colour while loading or if the file is missing. */
export function BodyMaterial({ url, color }: { url: string | undefined; color: string }) {
  const plain = <meshStandardMaterial color={color} roughness={1} metalness={0} />;
  if (!url) return plain;
  return (
    <AssetBoundary fallback={plain}>
      <Suspense fallback={plain}>
        <TexturedMaterial url={url} />
      </Suspense>
    </AssetBoundary>
  );
}

/** Clears the hand cursor a hovered body set. */
export function resetCursor() {
  document.body.style.cursor = "";
}

/**
 * A clickable sphere. Shows a pointer cursor on hover. Clicks stop propagation
 * so they do not also count as a click on empty space.
 */
export function Body({
  radius,
  onSelect,
  children,
}: {
  radius: number;
  onSelect: () => void;
  children: ReactNode;
}) {
  // pointerout never fires if the canvas is covered or unmounted mid-hover.
  useEffect(() => () => resetCursor(), []);
  const setCursor = (event: ThreeEvent<PointerEvent>, value: boolean) => {
    event.stopPropagation();
    document.body.style.cursor = value ? "pointer" : "";
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: an R3F mesh, not DOM. The HTML buttons in OrbitClient are the accessible route.
    <mesh
      onClick={(event) => {
        event.stopPropagation();
        play("planetClick");
        onSelect();
      }}
      onPointerOver={(event) => setCursor(event, true)}
      onPointerOut={(event) => setCursor(event, false)}
    >
      <sphereGeometry args={[radius, 64, 64]} />
      {children}
    </mesh>
  );
}
