/**
 * Author: Domonick Mack
 * Date: 2026-12-23
 * Description: Unit tests for artwork resolution, fit-to-slot sizing, pagination and easel selection.
 */

import { describe, expect, it } from 'vitest';
import { ArtManifestEntry, DigitalDrawing } from '../types/portfolio';
import { DIGITAL_DRAWINGS } from '../data/artworks';
import artManifest from '../data/artManifest.json';
import {
  DEFAULT_ASPECT_RATIO,
  DEFAULT_PALETTE,
  fitToSlot,
  motifFor,
  paginate,
  resolveArtwork,
  splitEaselAndWall,
} from './artwork';

const base: DigitalDrawing = {
  id: 'piece',
  title: 'Piece',
  subtitle: 'Sub',
  medium: 'Digital',
  year: '2026',
  description: 'Desc',
};

const entry: ArtManifestEntry = {
  source: 'piece.png',
  sourceHash: 'abc',
  width: 3000,
  height: 2000,
  palette: ['#111111', '#222222'],
  wall: { src: '/art/piece-wall.webp', width: 1600, height: 1067 },
  full: { src: '/art/piece-full.webp', width: 3000, height: 2000 },
};

describe('resolveArtwork', () => {
  it('derives aspect, dimensions, palette and sources from the manifest', () => {
    const art = resolveArtwork({ ...base, image: 'piece' }, { piece: entry });
    expect(art.aspectRatio).toBeCloseTo(1.5);
    expect(art.dimensions).toBe('3000 × 2000 px');
    expect(art.palette).toEqual(['#111111', '#222222', '#222222', '#222222']);
    expect(art.wallSrc).toBe('/art/piece-wall.webp');
    expect(art.fullSrc).toBe('/art/piece-full.webp');
  });

  it('prefers authored overrides', () => {
    const palette: [string, string, string, string] = ['#a', '#b', '#c', '#d'];
    const art = resolveArtwork({ ...base, image: 'piece', palette, dimensions: 'A3' }, { piece: entry });
    expect(art.palette).toBe(palette);
    expect(art.dimensions).toBe('A3');
  });

  it('falls back to defaults when there is no processed image', () => {
    const art = resolveArtwork(base, {});
    expect(art.palette).toEqual(DEFAULT_PALETTE);
    expect(art.aspectRatio).toBe(DEFAULT_ASPECT_RATIO);
    expect(art.wallSrc).toBeUndefined();
  });
});

describe('fitToSlot', () => {
  it('fills the width for wide images and the height for tall images', () => {
    expect(fitToSlot(2, 2.6, 2.9)).toEqual([2.6, 1.3]);
    const [w, h] = fitToSlot(0.5, 2.6, 2.9);
    expect(h).toBe(2.9);
    expect(w).toBeCloseTo(1.45);
  });

  it('never exceeds the slot and survives invalid ratios', () => {
    for (const ratio of [0.2, 1, 1.4142, 5, 0, Number.NaN]) {
      const [w, h] = fitToSlot(ratio, 3.6, 2.9);
      expect(w).toBeLessThanOrEqual(3.6 + 1e-9);
      expect(h).toBeLessThanOrEqual(2.9 + 1e-9);
    }
  });
});

describe('paginate', () => {
  const items = [1, 2, 3, 4, 5];
  it('splits into pages of the given size and wraps around', () => {
    expect(paginate(items, 3, 0)).toEqual({ totalPages: 2, page: 0, items: [1, 2, 3] });
    expect(paginate(items, 3, 1).items).toEqual([4, 5]);
    expect(paginate(items, 3, 2).page).toBe(0);
    expect(paginate(items, 3, -1).page).toBe(1);
  });

  it('reports a single page for an empty list', () => {
    expect(paginate([], 3, 0)).toEqual({ totalPages: 1, page: 0, items: [] });
  });
});

describe('splitEaselAndWall', () => {
  it('pulls the first featured item onto the easel and keeps wall order', () => {
    const list = [{ id: 'a' }, { id: 'b', featuredOnEasel: true }, { id: 'c', featuredOnEasel: true }];
    const { easel, wall } = splitEaselAndWall(list);
    expect(easel?.id).toBe('b');
    expect(wall.map((i) => i.id)).toEqual(['a', 'c']);
  });
});

describe('motifFor', () => {
  it('is deterministic and respects authored motifs', () => {
    expect(motifFor('x')).toBe(motifFor('x'));
    expect(motifFor('x', 'nocturne-tide')).toBe('nocturne-tide');
  });
});

describe('artwork catalogue', () => {
  it('only references images that exist in the manifest and has unique ids', () => {
    const manifest = artManifest as Record<string, ArtManifestEntry>;
    const ids = new Set<string>();
    for (const d of DIGITAL_DRAWINGS) {
      expect(ids.has(d.id), `duplicate id ${d.id}`).toBe(false);
      ids.add(d.id);
      if (d.image) expect(manifest[d.image], `missing manifest entry for ${d.image}`).toBeDefined();
    }
  });
});
