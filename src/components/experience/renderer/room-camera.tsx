"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  CALIBRATION_CAMERA_SPEC,
  resolveOrthographicFit,
} from "@/lib/experience/renderer";

function applyOrthographicCameraFit(
  camera: THREE.Camera,
  width: number,
  height: number,
): boolean {
  if (!(camera instanceof THREE.OrthographicCamera)) return false;

  camera.position.set(...CALIBRATION_CAMERA_SPEC.position);
  camera.lookAt(...CALIBRATION_CAMERA_SPEC.target);
  camera.near = CALIBRATION_CAMERA_SPEC.near;
  camera.far = CALIBRATION_CAMERA_SPEC.far;
  camera.zoom = 1;

  const fit = resolveOrthographicFit({
    projectedWidth: CALIBRATION_CAMERA_SPEC.projectedWidth,
    projectedHeight: CALIBRATION_CAMERA_SPEC.projectedHeight,
    viewportWidth: width,
    viewportHeight: height,
    paddingFactor: CALIBRATION_CAMERA_SPEC.paddingFactor,
  });

  if (!fit) return false;

  camera.left = -fit.viewWidth / 2;
  camera.right = fit.viewWidth / 2;
  camera.top = fit.viewHeight / 2;
  camera.bottom = -fit.viewHeight / 2;
  camera.updateProjectionMatrix();
  return true;
}

export function RoomCamera() {
  const get = useThree((state) => state.get);
  const size = useThree((state) => state.size);

  useEffect(() => {
    const state = get();
    if (applyOrthographicCameraFit(state.camera, size.width, size.height)) {
      state.invalidate();
    }
  }, [get, size.height, size.width]);

  return null;
}
