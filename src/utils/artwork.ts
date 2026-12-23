/**
 * Author: Domonick Mack
 * Date: 2026-12-23
 * Description: Pure helpers for artwork display: manifest resolution, fit-to-slot frame sizing,
 *              north-wall pagination and placeholder motif selection.
 */

import { ArtManifestEntry, ArtMotif, DigitalDrawing, Palette, ResolvedArtwork } from '../types/portfolio';

/** Neutral gallery palette used when neither an override nor a processed image provides one. */
export const DEFAULT_PALETTE: Palette = ['#1D3557', '#E9C46A', '#F4F1DE', '#2A9D8F'];
/** Default placeholder ratio (4:5 portrait). */
export const DEFAULT_ASPECT_RATIO = 0.8;

const MOTIFS: ArtMotif[] = ['solstice', 'cyber-botanical', 'architectural-dream', 'nocturne-tide'];

/** Deterministically picks a placeholder motif from an id when none is authored. */
export function motifFor(id: string, motif?: ArtMotif): ArtMotif {
  if (motif) return motif;
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return MOTIFS[hash % MOTIFS.length];
}

/** Normalises a manifest palette to exactly four colours. */
function toPalette(colors: string[] | undefined): Palette | undefined {
  if (!colors || colors.length === 0) return undefined;
  const filled = [...colors];
  while (filled.length < 4) filled.push(filled[filled.length - 1]);
  return [filled[0], filled[1], filled[2], filled[3]];
}

/** Merges an authored artwork with its processed-image manifest record and defaults. */
export function resolveArtwork(
  drawing: DigitalDrawing,
  manifest: Record<string, ArtManifestEntry | undefined>,
): ResolvedArtwork {
  const entry = drawing.image ? manifest[drawing.image] : undefined;
  if (drawing.image && !entry && import.meta.env?.DEV) {
    console.warn(`[artworks] "${drawing.id}" references image "${drawing.image}" which is not in artManifest.json — run \`npm run art\`.`);
  }

  const { palette, dimensions, aspectRatio, ...rest } = drawing;
  return {
    ...rest,
    palette: palette ?? toPalette(entry?.palette) ?? DEFAULT_PALETTE,
    dimensions: dimensions ?? (entry ? `${entry.width} × ${entry.height} px` : 'Digital original'),
    aspectRatio: entry && entry.height > 0 ? entry.width / entry.height : aspectRatio ?? DEFAULT_ASPECT_RATIO,
    wallSrc: entry?.wall.src,
    fullSrc: entry?.full.src,
  };
}

/** Largest [width, height] with the given ratio that fits inside a maxWidth × maxHeight box. */
export function fitToSlot(aspectRatio: number, maxWidth: number, maxHeight: number): [number, number] {
  const ratio = aspectRatio > 0 && Number.isFinite(aspectRatio) ? aspectRatio : DEFAULT_ASPECT_RATIO;
  return ratio >= maxWidth / maxHeight ? [maxWidth, maxWidth / ratio] : [maxHeight * ratio, maxHeight];
}

/** Returns the total page count and the items on a given (wrapped) page. */
export function paginate<T>(items: T[], pageSize: number, page: number): { totalPages: number; page: number; items: T[] } {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = ((page % totalPages) + totalPages) % totalPages;
  return { totalPages, page: current, items: items.slice(current * pageSize, (current + 1) * pageSize) };
}

/** Splits artworks into the easel feature (first flagged) and the ordered wall list. */
export function splitEaselAndWall<T extends { featuredOnEasel?: boolean }>(items: T[]): { easel?: T; wall: T[] } {
  const easelIndex = items.findIndex((item) => item.featuredOnEasel);
  if (easelIndex === -1) return { wall: items };
  return { easel: items[easelIndex], wall: items.filter((_, i) => i !== easelIndex) };
}
