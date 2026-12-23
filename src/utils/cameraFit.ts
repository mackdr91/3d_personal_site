/**
 * Author: Domonick Mack
 * Date: 2026-12-23
 * Description: Aspect-aware camera framing helper that dollies waypoints back so key exhibits fit narrow screens.
 */

import { CameraWaypoint } from '../types/portfolio';

type Vec3 = [number, number, number];

/** Furthest a waypoint may be pulled back to fit narrow screens (kept below maxDistance). */
const MAX_FIT_DISTANCE = 14;

/**
 * Returns the waypoint camera position, dollied back along its view ray when the
 * viewport is too narrow to show `fitWidth` world units horizontally at the target.
 */
export function fitWaypointPosition(
  waypoint: Pick<CameraWaypoint, 'position' | 'target' | 'fitWidth'>,
  verticalFovDeg: number,
  aspect: number,
): Vec3 {
  const { position, target, fitWidth } = waypoint;
  if (!fitWidth || aspect <= 0) return position;

  const dir = position.map((p, i) => p - target[i]) as Vec3;
  const distance = Math.hypot(...dir);
  if (distance === 0) return position;

  const halfTan = Math.tan((verticalFovDeg * Math.PI) / 360);
  const required = fitWidth / 2 / (halfTan * aspect);
  const fitted = Math.min(Math.max(distance, required), Math.max(distance, MAX_FIT_DISTANCE));
  if (fitted === distance) return position;

  const scale = fitted / distance;
  return target.map((t, i) => t + dir[i] * scale) as Vec3;
}
