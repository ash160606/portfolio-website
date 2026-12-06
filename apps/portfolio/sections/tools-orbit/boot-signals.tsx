"use client";

import { useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { Suspense, useEffect } from "react";
import { bootTask, isSettled, settle } from "../../lib/boot";
import { useBootSnapshot } from "../../lib/client-hooks";
import { AssetBoundary } from "./error-boundary";

/** Settles a cold-start task when mounted. Used as the fallback of anything that can fail. */
export function Settle({ name }: { name: string }) {
  useEffect(() => settle(name), [name]);
  return null;
}

function TextureSignal({ url }: { url: string }) {
  useTexture(url); // same loader cache as BodyMaterial: no second fetch or decode
  return <Settle name={bootTask.texture(url)} />;
}

/** Reports one texture as loaded (or failed) to the loading screen. Renders nothing. */
export function TextureReady({ url }: { url: string }) {
  const done = <Settle name={bootTask.texture(url)} />;
  return (
    <AssetBoundary fallback={done}>
      <Suspense fallback={null}>
        <TextureSignal url={url} />
      </Suspense>
    </AssetBoundary>
  );
}

/**
 * Once every texture is in, compiles every shader and renders one frame, so the
 * first frame the visitor sees is fully built. Then tells the loading screen.
 */
export function FirstFrame({ textures }: { textures: readonly string[] }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  useBootSnapshot(); // re-render as tasks settle
  const ready = textures.every((url) => isSettled(bootTask.texture(url)));

  useEffect(() => {
    if (!ready) return;
    let frame = 0;
    // Two frames: the textured materials replace the plain ones in the commit after the textures resolve.
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        gl.compile(scene, camera);
        gl.render(scene, camera); // uploads the textures to the GPU
        settle(bootTask.sceneFrame);
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [ready, gl, scene, camera]);

  return null;
}
