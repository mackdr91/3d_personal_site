/**
 * Author: Domonick Mack
 * Date: 2026-12-23
 * Description: Loads an artwork's optimised wall image as a three.js texture, with a shared
 *              cache and a procedurally painted placeholder when no image exists or loading fails.
 */

import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { ResolvedArtwork } from '../types/portfolio';
import { getOrCreateArtworkAsset } from '../utils/proceduralArt';

export type ArtworkTextureStatus = 'loading' | 'ready' | 'fallback';

/** One in-flight/settled load per URL, shared across frames and pager remounts. */
const textureCache = new Map<string, Promise<THREE.Texture>>();
const loader = new THREE.TextureLoader();

function loadTexture(url: string): Promise<THREE.Texture> {
  let pending = textureCache.get(url);
  if (!pending) {
    pending = loader.loadAsync(url).then((texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      texture.needsUpdate = true;
      return texture;
    });
    // Drop failed loads so a later mount can retry (e.g. after re-running `npm run art`).
    pending.catch(() => textureCache.delete(url));
    textureCache.set(url, pending);
  }
  return pending;
}

interface LoadState {
  url: string;
  texture: THREE.Texture | null;
  failed: boolean;
}

/**
 * Returns the texture to display for an artwork plus its load status.
 * While the real image loads, `texture` is null so the frame can show a neutral surface
 * instead of flashing the placeholder painting.
 */
export function useArtworkTexture(art: ResolvedArtwork): {
  texture: THREE.Texture | null;
  status: ArtworkTextureStatus;
} {
  const url = art.wallSrc;
  const [state, setState] = useState<LoadState | null>(null);

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    loadTexture(url).then(
      (texture) => !cancelled && setState({ url, texture, failed: false }),
      () => !cancelled && setState({ url, texture: null, failed: true }),
    );
    return () => {
      cancelled = true;
    };
  }, [url]);

  const current = url && state?.url === url ? state : null;
  const needsFallback = !url || current?.failed === true;
  const placeholder = useMemo(() => (needsFallback ? getOrCreateArtworkAsset(art).texture : null), [needsFallback, art]);

  if (needsFallback) return { texture: placeholder, status: 'fallback' };
  if (current?.texture) return { texture: current.texture, status: 'ready' };
  return { texture: null, status: 'loading' };
}
