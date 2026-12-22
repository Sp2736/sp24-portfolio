"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  buildRoomPhysicalLayout,
  PERMANENT_ROOM_SPEC,
  resolveRoomCameraFit,
  ROOM_CAMERA_SPEC,
} from "@/lib/experience/renderer";

const PERMANENT_ROOM_LAYOUT = buildRoomPhysicalLayout(PERMANENT_ROOM_SPEC);

function applyRoomCameraFit(
  camera: THREE.Camera,
  width: number,
  height: number,
): boolean {
  if (!(camera instanceof THREE.OrthographicCamera)) return false;

  const fit = resolveRoomCameraFit(
    PERMANENT_ROOM_LAYOUT.bounds,
    width,
    height,
  );
  if (!fit) return false;

  camera.position.set(...ROOM_CAMERA_SPEC.position);
  camera.lookAt(...ROOM_CAMERA_SPEC.target);
  camera.near = fit.near;
  camera.far = fit.far;
  camera.zoom = 1;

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
    if (applyRoomCameraFit(state.camera, size.width, size.height)) {
      state.invalidate();
    }
  }, [get, size.height, size.width]);

  return null;
}
