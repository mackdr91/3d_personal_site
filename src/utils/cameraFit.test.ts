/**
 * Author: Domonick Mack
 * Date: 2026-12-23
 * Description: Unit tests for the aspect-aware waypoint framing helper.
 */

import { describe, expect, it } from 'vitest';
import { fitWaypointPosition } from './cameraFit';

const FOV = 46;
const drawings = {
  position: [0, 3.2, 1.8] as [number, number, number],
  target: [0, 2.9, -7.8] as [number, number, number],
  fitWidth: 14.4,
};

const dist = (a: number[], b: number[]) => Math.hypot(...a.map((v, i) => v - b[i]));

describe('fitWaypointPosition', () => {
  it('returns the authored position when no fitWidth is set', () => {
    const wp = { position: drawings.position, target: drawings.target };
    expect(fitWaypointPosition(wp, FOV, 0.5)).toBe(wp.position);
  });

  it('keeps the authored position on wide screens that already fit', () => {
    expect(fitWaypointPosition(drawings, FOV, 2.4)).toBe(drawings.position);
  });

  it('dollies back along the view ray on narrow screens', () => {
    const original = dist(drawings.position, drawings.target);
    const fitted = fitWaypointPosition(drawings, FOV, 1.4);
    const fittedDistance = dist(fitted, drawings.target);
    expect(fittedDistance).toBeGreaterThan(original);
    // Horizontal coverage at the target now equals fitWidth.
    const halfTan = Math.tan((FOV * Math.PI) / 360);
    expect(2 * fittedDistance * halfTan * 1.4).toBeCloseTo(14.4, 5);
    expect(fitted[0]).toBeCloseTo(0);
  });

  it('caps the dolly distance on very narrow screens', () => {
    const fitted = fitWaypointPosition(drawings, FOV, 0.4);
    expect(dist(fitted, drawings.target)).toBeCloseTo(14, 5);
  });
});
