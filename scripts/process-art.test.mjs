/**
 * Author: Domonick Mack
 * Date: 2026-12-23
 * Description: Unit tests for the artwork pipeline's slug assignment and palette extraction.
 */
// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { assignSlugs, extractPalette, slugify } from './process-art.mjs';

describe('slugify', () => {
  it('lowercases and dash-separates file names', () => {
    expect(slugify('Untitled_Artwork.PNG')).toBe('untitled-artwork');
    expect(slugify('  My Piece (Final) v2.jpg')).toBe('my-piece-final-v2');
    expect(slugify('___.png')).toBe('artwork');
  });
});

describe('assignSlugs', () => {
  it('disambiguates same-named files by extension only when they collide', () => {
    const slugs = assignSlugs(['Untitled_Artwork.jpg', 'Untitled_Artwork.png', 'IMG_0079.PNG']);
    expect(slugs.get('Untitled_Artwork.jpg')).toBe('untitled-artwork-jpg');
    expect(slugs.get('Untitled_Artwork.png')).toBe('untitled-artwork-png');
    expect(slugs.get('IMG_0079.PNG')).toBe('img-0079');
  });
});

/** Builds a raw RGB buffer containing `count` pixels of each colour. */
function pixels(spec) {
  return Uint8Array.from(spec.flatMap(([rgb, count]) => Array.from({ length: count }, () => rgb).flat()));
}

describe('extractPalette', () => {
  it('returns four distinct dominant colours ordered by coverage', () => {
    const data = pixels([
      [[255, 255, 255], 500],
      [[228, 228, 228], 400], // separate bucket but near-duplicate of white: skipped
      [[200, 20, 30], 300],
      [[20, 160, 60], 200],
      [[10, 10, 10], 100],
    ]);
    expect(extractPalette(data)).toEqual(['#FFFFFF', '#C8141E', '#14A03C', '#0A0A0A']);
  });

  it('pads flat images to four entries', () => {
    const palette = extractPalette(pixels([[[40, 80, 120], 50]]));
    expect(palette).toHaveLength(4);
    expect(new Set(palette)).toEqual(new Set(['#285078']));
  });
});
