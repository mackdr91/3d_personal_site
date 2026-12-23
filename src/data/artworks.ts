/**
 * Author: Domonick Mack
 * Date: 2026-12-23
 * Description: Artwork entries shown on the north gallery wall and studio easel.
 *
 * To add a piece:
 *   1. Drop the original file into `art-source/`.
 *   2. Run `npm run art` — it prints each piece's slug (file name, lowercased with dashes).
 *   3. Add an entry below with `image: '<slug>'`.
 * Frame shape, colour swatches and pixel dimensions are filled in automatically.
 * The wall shows 3 pieces per page in list order; the piece with `featuredOnEasel` sits on the easel.
 */

import { DigitalDrawing } from '../types/portfolio';

export const DIGITAL_DRAWINGS: DigitalDrawing[] = [
  {
    id: 'kicks-and-critters',
    title: 'Kicks & Critters',
    subtitle: 'Pop Illustration',
    medium: 'Digital illustration',
    year: '2021',
    description:
      'A classic high-top hovers in a sunburst of mint and gold while a trio of googly-eyed critters looks on in awe.',
    image: 'img-0079',
    motif: 'solstice',
  },
  {
    id: 'spilled-spirits',
    title: 'Spilled Spirits',
    subtitle: 'Flash Illustration',
    medium: 'Digital ink & colour',
    year: '2022',
    description:
      'A melting zombie head tumbles out of a red party cup in a pour of bubblegum pink — bold linework in a tattoo-flash style.',
    image: 'img-0112',
    motif: 'cyber-botanical',
  },
  {
    id: 'traditional-rose',
    title: 'Traditional Rose',
    subtitle: 'Flash Illustration',
    medium: 'Digital ink & colour',
    year: '2021',
    description:
      'An American-traditional rose framed by thorned leaves, rendered with heavy outlines and saturated flat colour.',
    image: 'untitled-artwork-png',
    motif: 'architectural-dream',
  },
  {
    id: 'steam-pressure',
    title: 'Steam Pressure',
    subtitle: 'Glitch Character Study',
    medium: 'Digital painting',
    year: '2025',
    description:
      'A furious grainy emoji blows off steam against a void-black ground, smeared with chromatic glitch streaks.',
    image: 'img-0081',
    motif: 'nocturne-tide',
  },
  {
    id: 'all-seeing-eye',
    title: 'All-Seeing Eye',
    subtitle: 'Blackwork Flash',
    medium: 'Digital ink & stipple',
    year: '2025',
    description:
      'A watchful eye radiating stippled rays — a monochrome blackwork design balancing crisp line and soft dotwork shading.',
    image: 'img-2634',
    motif: 'solstice',
  },
  {
    id: 'study-of-an-eye',
    title: 'Study of an Eye',
    subtitle: 'Studio Easel Featured Study',
    medium: 'Digital graphite sketch',
    year: '2021',
    description:
      'A signed realism study of a human eye — layered graphite-style shading, fine lashes and a glinting iris.',
    image: 'untitled-artwork-jpg',
    motif: 'nocturne-tide',
    featuredOnEasel: true,
  },
];
