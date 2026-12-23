/**
 * Author: Domonick Mack
 * Date: 2026-12-23
 * Description: Shared TypeScript types for zones, waypoints, artworks, repositories, resume entries and modal payloads.
 */

export type ZoneId = 'overview' | 'drawings' | 'projects' | 'resume' | 'contact';

export interface CameraWaypoint {
  id: ZoneId;
  label: string;
  subtitle: string;
  position: [number, number, number];
  target: [number, number, number];
  /** World-space width that should stay visible at the target; the camera dollies back on narrow screens. */
  fitWidth?: number;
}

export type Palette = [string, string, string, string];

/** Styles available for the procedurally painted placeholder/fallback canvas. */
export type ArtMotif = 'solstice' | 'cyber-botanical' | 'architectural-dream' | 'nocturne-tide';

/** An artwork entry as authored in `src/data/artworks.ts`. */
export interface DigitalDrawing {
  id: string;
  title: string;
  subtitle: string;
  medium: string;
  year: string;
  description: string;
  /** Slug of a processed image in `artManifest.json` (run `npm run art`). */
  image?: string;
  /** Shows this piece on the studio easel instead of the paginated north wall. */
  featuredOnEasel?: boolean;
  /** Optional overrides; otherwise derived from the processed image. */
  palette?: Palette;
  dimensions?: string;
  /** Placeholder painting style used when no image is set or the image fails to load. */
  motif?: ArtMotif;
  /** Placeholder width:height ratio when no image is set (defaults to 4:5 portrait). */
  aspectRatio?: number;
}

/** One processed image size, as written by `scripts/process-art.mjs`. */
export interface ArtImageVariant {
  src: string;
  width: number;
  height: number;
}

/** Manifest record for a processed artwork image. */
export interface ArtManifestEntry {
  source: string;
  sourceHash: string;
  width: number;
  height: number;
  palette: string[];
  wall: ArtImageVariant;
  full: ArtImageVariant;
}

/** Artwork with every display field resolved from overrides, manifest data and defaults. */
export interface ResolvedArtwork extends Omit<DigitalDrawing, 'palette' | 'dimensions' | 'aspectRatio'> {
  palette: Palette;
  dimensions: string;
  aspectRatio: number;
  /** Optimised image for the 3D frame texture. */
  wallSrc?: string;
  /** High-resolution image for the detail lightbox. */
  fullSrc?: string;
}

export interface GitHubRepoItem {
  id: number | string;
  name: string;
  description: string;
  language: string;
  languageColor: string;
  stars: number;
  forks: number;
  url: string;
  homepage?: string;
  topics: string[];
  updatedAt: string;
  architectureNote?: string;
}

export interface ResumeMilestone {
  id: string;
  category: 'experience' | 'education' | 'exhibition';
  role: string;
  organization: string;
  period: string;
  location: string;
  highlights: string[];
  accentColor: string;
}

export interface SkillCluster {
  category: string;
  items: string[];
}

export interface ContactProfile {
  artistName: string;
  tagline: string;
  location: string;
  email: string;
  githubUsername: string;
  githubUrl: string;
  linkedinUrl: string;
  artstationUrl: string;
  instagramHandle: string;
  availability: string;
}

export type ActiveModalPayload =
  | { type: 'drawing'; item: ResolvedArtwork }
  | { type: 'project'; item: GitHubRepoItem }
  | { type: 'resume'; milestone?: ResumeMilestone }
  | { type: 'contact' }
  | null;
