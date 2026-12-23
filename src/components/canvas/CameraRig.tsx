/**
 * Author: Domonick Mack
 * Date: 2026-12-23
 * Description: Drives camera-controls transitions between the gallery waypoints.
 */

import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { CameraControls } from '@react-three/drei';
import type CameraControlsImpl from 'camera-controls';
import { PerspectiveCamera } from 'three';
import { CAMERA_WAYPOINTS } from '../../data/portfolioData';
import { ZoneId } from '../../types/portfolio';
import { fitWaypointPosition } from '../../utils/cameraFit';

interface CameraRigProps {
  activeZone: ZoneId;
  customTarget: {
    position: [number, number, number];
    target: [number, number, number];
  } | null;
}

export function CameraRig({ activeZone, customTarget }: CameraRigProps) {
  const controlsRef = useRef<CameraControlsImpl>(null);
  const camera = useThree((state) => state.camera);
  // Round the aspect so tiny resize jitter does not retrigger camera moves.
  const aspect = useThree((state) => Math.round((state.size.width / state.size.height) * 100) / 100);
  const fov = camera instanceof PerspectiveCamera ? camera.fov : 46;

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (customTarget) {
      const [px, py, pz] = customTarget.position;
      const [tx, ty, tz] = customTarget.target;
      void controls.setLookAt(px, py, pz, tx, ty, tz, true);
      return;
    }

    const wp = CAMERA_WAYPOINTS[activeZone] || CAMERA_WAYPOINTS.overview;
    const [px, py, pz] = fitWaypointPosition(wp, fov, aspect);
    const [tx, ty, tz] = wp.target;
    void controls.setLookAt(px, py, pz, tx, ty, tz, true);
  }, [activeZone, customTarget, aspect, fov]);

  return (
    <CameraControls
      ref={controlsRef}
      makeDefault
      smoothTime={0.55}
      draggingSmoothTime={0.18}
      minDistance={1.5}
      maxDistance={14.5}
      minPolarAngle={Math.PI * 0.14}
      maxPolarAngle={Math.PI * 0.52}
    />
  );
}
