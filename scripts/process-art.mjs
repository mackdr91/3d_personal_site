/**
 * Author: Domonick Mack
 * Date: 2026-12-23
 * Description: Artwork pipeline. Converts originals in art-source/ into web-optimised
 *              WebP files in public/art/ (wall + full sizes), extracts a 4-colour palette
 *              per piece, and writes src/data/artManifest.json. Unchanged files are skipped.
 *
 * Usage: npm run art            (incremental)
 *        npm run art -- --force (reprocess everything)
 */

import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE_DIR = path.join(ROOT, 'art-source');
const OUTPUT_DIR = path.join(ROOT, 'public', 'art');
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'artManifest.json');

const SUPPORTED_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.tif', '.tiff', '.avif', '.gif']);
const VARIANTS = {
  wall: { longSide: 1600, quality: 82 },
  full: { longSide: 3200, quality: 88 },
};
/** Transparent pixels are composited onto gallery-white so frames never show black voids. */
const FLATTEN_BACKGROUND = '#ffffff';
const PALETTE_SIZE = 4;
/** Bump when output format/logic changes so cached entries are regenerated. */
const PIPELINE_VERSION = 1;

/** Converts a file name into a URL-safe slug, e.g. "Untitled_Artwork.PNG" -> "untitled-artwork". */
export function slugify(fileName) {
  return path
    .parse(fileName)
    .name.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'artwork';
}

/**
 * Assigns a unique slug per source file. Files that would collide (same name, different
 * extension) get their extension appended, e.g. "untitled-artwork-jpg" / "untitled-artwork-png".
 */
export function assignSlugs(fileNames) {
  const groups = new Map();
  for (const name of fileNames) {
    const base = slugify(name);
    groups.set(base, [...(groups.get(base) ?? []), name]);
  }
  const result = new Map();
  for (const [base, names] of groups) {
    if (names.length === 1) {
      result.set(names[0], base);
      continue;
    }
    for (const name of names) {
      const ext = path.extname(name).slice(1).toLowerCase() || 'file';
      result.set(name, `${base}-${ext}`);
    }
  }
  return result;
}

const toHex = (rgb) => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
const colorDistance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/**
 * Extracts dominant colours from raw RGB pixels: pixels are bucketed at 4 bits/channel,
 * buckets ranked by population, and colours picked greedily while skipping near-duplicates.
 * The distinctness threshold relaxes until PALETTE_SIZE colours are found.
 */
export function extractPalette(rgbPixels, size = PALETTE_SIZE) {
  const buckets = new Map();
  for (let i = 0; i + 2 < rgbPixels.length; i += 3) {
    const r = rgbPixels[i];
    const g = rgbPixels[i + 1];
    const b = rgbPixels[i + 2];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const bucket = buckets.get(key) ?? { count: 0, sum: [0, 0, 0] };
    bucket.count += 1;
    bucket.sum[0] += r;
    bucket.sum[1] += g;
    bucket.sum[2] += b;
    buckets.set(key, bucket);
  }

  const ranked = [...buckets.values()]
    .sort((a, b) => b.count - a.count)
    .map(({ count, sum }) => sum.map((s) => s / count));

  if (ranked.length === 0) return Array(size).fill('#888888');

  for (const threshold of [110, 80, 56, 36, 18, 0]) {
    const picked = [];
    for (const color of ranked) {
      if (picked.every((p) => colorDistance(p, color) > threshold)) picked.push(color);
      if (picked.length === size) return picked.map(toHex);
    }
  }
  // Fewer unique colours than requested (e.g. a flat single-colour image): repeat the last.
  const unique = ranked.slice(0, size);
  while (unique.length < size) unique.push(unique[unique.length - 1]);
  return unique.map(toHex);
}

async function hashFile(filePath) {
  const data = await readFile(filePath);
  return createHash('sha256').update(data).update(String(PIPELINE_VERSION)).digest('hex').slice(0, 16);
}

async function loadManifest() {
  try {
    return JSON.parse(await readFile(MANIFEST_PATH, 'utf8'));
  } catch {
    return {};
  }
}

/** Renders one WebP variant and returns its pixel size. */
async function renderVariant(sourcePath, outPath, { longSide, quality }) {
  const info = await sharp(sourcePath)
    .rotate() // honour EXIF orientation
    .flatten({ background: FLATTEN_BACKGROUND })
    .resize({ width: longSide, height: longSide, fit: 'inside', withoutEnlargement: true })
    .webp({ quality, effort: 5 })
    .toFile(outPath);
  return { width: info.width, height: info.height };
}

async function processFile(fileName, slug) {
  const sourcePath = path.join(SOURCE_DIR, fileName);
  const meta = await sharp(sourcePath).metadata();
  const swapped = (meta.orientation ?? 1) >= 5;
  const width = swapped ? meta.height : meta.width;
  const height = swapped ? meta.width : meta.height;

  const wallFile = `${slug}-wall.webp`;
  const fullFile = `${slug}-full.webp`;
  const wall = await renderVariant(sourcePath, path.join(OUTPUT_DIR, wallFile), VARIANTS.wall);
  const full = await renderVariant(sourcePath, path.join(OUTPUT_DIR, fullFile), VARIANTS.full);

  const { data } = await sharp(sourcePath)
    .rotate()
    .flatten({ background: FLATTEN_BACKGROUND })
    .resize(64, 64, { fit: 'inside' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  return {
    source: fileName,
    sourceHash: await hashFile(sourcePath),
    width,
    height,
    palette: extractPalette(data),
    wall: { src: `/art/${wallFile}`, ...wall },
    full: { src: `/art/${fullFile}`, ...full },
  };
}

async function main() {
  const force = process.argv.includes('--force');
  if (!existsSync(SOURCE_DIR)) {
    await mkdir(SOURCE_DIR, { recursive: true });
    console.log(`Created ${path.relative(ROOT, SOURCE_DIR)}/ — drop your artwork files there and re-run.`);
  }
  await mkdir(OUTPUT_DIR, { recursive: true });

  const entries = await readdir(SOURCE_DIR, { withFileTypes: true });
  const files = entries
    .filter((e) => e.isFile() && SUPPORTED_EXTENSIONS.has(path.extname(e.name).toLowerCase()))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b));
  const skipped = entries.filter(
    (e) => e.isFile() && !e.name.startsWith('.') && !SUPPORTED_EXTENSIONS.has(path.extname(e.name).toLowerCase()),
  );
  for (const e of skipped) console.warn(`  ! skipped unsupported file: ${e.name}`);

  const previous = await loadManifest();
  const slugs = assignSlugs(files);
  const next = {};
  let processed = 0;
  let failed = 0;

  for (const fileName of files) {
    const slug = slugs.get(fileName);
    const prior = previous[slug];
    try {
      const hash = await hashFile(path.join(SOURCE_DIR, fileName));
      const outputsExist =
        prior && existsSync(path.join(ROOT, 'public', prior.wall.src)) && existsSync(path.join(ROOT, 'public', prior.full.src));
      if (!force && prior && prior.sourceHash === hash && prior.source === fileName && outputsExist) {
        next[slug] = prior;
        console.log(`  = ${slug} (unchanged)`);
        continue;
      }
      next[slug] = await processFile(fileName, slug);
      processed += 1;
      console.log(`  + ${slug}  ${next[slug].width}×${next[slug].height}  ${next[slug].palette.join(' ')}`);
    } catch (error) {
      failed += 1;
      console.error(`  x ${fileName}: ${error instanceof Error ? error.message : error}`);
    }
  }

  // Remove outputs for artworks whose source file was deleted or renamed.
  const keep = new Set(Object.values(next).flatMap((e) => [path.basename(e.wall.src), path.basename(e.full.src)]));
  for (const file of await readdir(OUTPUT_DIR)) {
    if (file.endsWith('.webp') && !keep.has(file)) {
      await rm(path.join(OUTPUT_DIR, file));
      console.log(`  - removed stale ${file}`);
    }
  }

  await writeFile(MANIFEST_PATH, `${JSON.stringify(next, null, 2)}\n`);
  console.log(
    `\nArt manifest: ${Object.keys(next).length} artwork(s), ${processed} processed, ${failed} failed → ${path.relative(ROOT, MANIFEST_PATH)}`,
  );
  console.log('Reference a piece in src/data/artworks.ts with:  image: \'<slug>\'');
  if (failed > 0) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
