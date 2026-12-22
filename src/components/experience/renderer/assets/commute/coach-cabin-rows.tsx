"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { COMMUTE_TEXTURES } from "@/lib/experience/renderer/room/commute-profile";
import {
  COACH_SEAT_SLOTS,
  type CoachSeatSlot,
} from "@/lib/experience/renderer/assets/commute-seat-layout";
import {
  COMMUTE_PASSENGERS,
  getPassengerBySlotId,
} from "@/lib/experience/renderer/assets/commute-passengers";
import {
  sampleAmbientCue,
  type AmbientCueKind,
} from "@/lib/experience/renderer/assets/commute-ambient";
import {
  texturedMaterialProps,
  useLocalTexture,
} from "../use-local-texture";
import { CoachSeat } from "./coach-seat";
import { PassengerFigure } from "./passenger-figure";

export type CoachCabinRowsProps = {
  ambientActive: boolean;
  reducedMotion: boolean;
};

type CueEntry = {
  id: string;
  kind: AmbientCueKind;
  phaseOffsetSec: number;
  basePosition: readonly [number, number, number];
  scaleBase: readonly [number, number];
};

const CUE_ENTRIES: readonly CueEntry[] = Object.freeze([
  // Sleepers (3)
  ...COMMUTE_PASSENGERS.filter((p) => p.activity === "sleeping").map((p) => {
    const slot = COACH_SEAT_SLOTS.find((s) => s.slotId === p.slotId)!;
    return {
      id: `cue-${p.actorId}`,
      kind: "zzz" as const,
      phaseOffsetSec: p.phaseOffsetSec,
      basePosition: [slot.position[0] + 0.08, 1.48, slot.position[2]] as const,
      scaleBase: [0.24, 0.24] as const,
    };
  }),
  // Music listeners (2)
  ...COMMUTE_PASSENGERS.filter((p) => p.activity === "music").map((p) => {
    const slot = COACH_SEAT_SLOTS.find((s) => s.slotId === p.slotId)!;
    return {
      id: `cue-${p.actorId}`,
      kind: "note" as const,
      phaseOffsetSec: p.phaseOffsetSec,
      basePosition: [slot.position[0] + 0.04, 1.5, slot.position[2]] as const,
      scaleBase: [0.22, 0.22] as const,
    };
  }),
  // Group-level HA HA cues (2 total — one per conversation group, not per person!)
  {
    id: "cue-group-a",
    kind: "haha" as const,
    phaseOffsetSec: 0.4,
    basePosition: [1.0, 1.72, 0.56] as const,
    scaleBase: [0.42, 0.21] as const,
  },
  {
    id: "cue-group-b",
    kind: "haha" as const,
    phaseOffsetSec: 2.5,
    basePosition: [0.0, 1.72, -0.56] as const,
    scaleBase: [0.42, 0.21] as const,
  },
]);

function SeatAssembly({
  slot,
  quiltTexture,
}: {
  slot: CoachSeatSlot;
  quiltTexture: THREE.Texture | null;
}) {
  const passenger = getPassengerBySlotId(slot.slotId);
  return (
    <group
      name={`coach-slot-${slot.slotId}`}
      position={[...slot.position]}
      rotation={[0, Math.PI / 2, 0]}
    >
      <CoachSeat quiltTexture={quiltTexture} />
      {passenger ? <PassengerFigure spec={passenger} /> : null}
    </group>
  );
}

/**
 * Renders all 4 rows x 4 seats = 16 reusable coach seats, 13 anonymous posed
 * passengers, and silent subtle world-space ambient cues (ZZZ, HA HA, note).
 * Driven cleanly inside the existing R3F frame loop with zero React state updates.
 */
export function CoachCabinRows({
  ambientActive,
  reducedMotion,
}: CoachCabinRowsProps) {
  const quiltTex = useLocalTexture(COMMUTE_TEXTURES.diamondQuilt, {
    repeatX: 1.4,
    repeatY: 1.4,
  });
  const zzzTex = useLocalTexture(COMMUTE_TEXTURES.glyphZzz);
  const hahaTex = useLocalTexture(COMMUTE_TEXTURES.glyphHaha);
  const noteTex = useLocalTexture(COMMUTE_TEXTURES.glyphNote);

  const spriteRefs = useRef<Map<string, THREE.Sprite>>(new Map());
  const elapsedRef = useRef(0);

  const textureFor = (kind: AmbientCueKind) =>
    kind === "zzz" ? zzzTex : kind === "haha" ? hahaTex : noteTex;

  useFrame((_, delta) => {
    if (!ambientActive || reducedMotion) {
      for (const sprite of spriteRefs.current.values()) {
        sprite.visible = false;
      }
      return;
    }

    // Clamp delta to prevent large backlog jumps after tab switch
    const dt = Math.min(Math.max(delta, 0), 0.1);
    elapsedRef.current += dt;

    for (const cue of CUE_ENTRIES) {
      const sprite = spriteRefs.current.get(cue.id);
      if (!sprite) continue;
      const sample = sampleAmbientCue(
        elapsedRef.current,
        cue.kind,
        cue.phaseOffsetSec,
        reducedMotion,
      );
      sprite.visible = sample.visible;
      sprite.position.set(
        cue.basePosition[0] + sample.offsetX,
        cue.basePosition[1] + sample.offsetY,
        cue.basePosition[2],
      );
      sprite.scale.set(
        cue.scaleBase[0] * sample.scale,
        cue.scaleBase[1] * sample.scale,
        1,
      );
      if (sprite.material instanceof THREE.SpriteMaterial) {
        sprite.material.opacity = sample.opacity;
      }
    }
  });

  return (
    <group name="commute-cabin-rows">
      {COACH_SEAT_SLOTS.map((slot) => (
        <SeatAssembly key={slot.slotId} slot={slot} quiltTexture={quiltTex} />
      ))}

      {/* Silent subtle world-space ambient cue sprites */}
      <group name="commute-ambient-cues">
        {CUE_ENTRIES.map((cue) => {
          const tex = textureFor(cue.kind);
          const spriteMat = texturedMaterialProps(tex, "#F4EFE0");
          return (
            <sprite
              key={cue.id}
              name={cue.id}
              position={[...cue.basePosition]}
              scale={[cue.scaleBase[0], cue.scaleBase[1], 1]}
              visible={false}
              ref={(node) => {
                if (node) spriteRefs.current.set(cue.id, node);
                else spriteRefs.current.delete(cue.id);
              }}
            >
              <spriteMaterial
                key={tex ? `${cue.id}-tex` : `${cue.id}-solid`}
                {...spriteMat}
                transparent
                depthWrite={false}
                opacity={0}
              />
            </sprite>
          );
        })}
      </group>
    </group>
  );
}
