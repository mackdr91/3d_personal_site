/**
 * Author: Domonick Mack
 * Date: 2026-12-23
 * Description: North wall exhibit — paginated framed artworks (3 per page, sized to each image's
 *              proportions) with a 3D pager, plus the featured piece on the studio easel.
 */

import { useState } from 'react';
import { Text, useCursor } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { DIGITAL_DRAWINGS } from '../../data/artworks';
import artManifest from '../../data/artManifest.json';
import { useArtworkTexture } from '../../hooks/useArtworkTexture';
import { ActiveModalPayload, ArtManifestEntry, ResolvedArtwork } from '../../types/portfolio';
import { fitToSlot, paginate, resolveArtwork, splitEaselAndWall } from '../../utils/artwork';

type Vec3 = [number, number, number];

interface DrawingsWallProps {
  onOpenModal: (payload: ActiveModalPayload) => void;
  onFocusCamera: (position: Vec3, target: Vec3) => void;
}

// ---- Layout constants (scene units) ----
const WALL_Z = -7.78;
const SLOT_CENTER_Y = 3.1;
/** Three wall slots per page: x position and the max frame box (artwork area, excluding moulding). */
const WALL_SLOTS: { x: number; maxWidth: number; maxHeight: number }[] = [
  { x: -5.6, maxWidth: 2.6, maxHeight: 2.9 },
  { x: 0, maxWidth: 3.6, maxHeight: 2.9 },
  { x: 5.6, maxWidth: 2.6, maxHeight: 2.9 },
];
const PAGE_SIZE = WALL_SLOTS.length;
const EASEL_POSITION: Vec3 = [-2.65, 1.92, -5.5];
const EASEL_CANVAS_MAX: [number, number] = [1.6, 1.95];
/** Height of the easel shelf's top surface in easel-local space. */
const EASEL_SHELF_TOP = -0.78;
const PAGER_POSITION: Vec3 = [0, 0.62, -7.72];
/** Kept compact so the PREV button stays clear of the easel from the overview camera. */
const PAGER_BUTTON_OFFSET = 1.5;
/** Camera offset (relative to the easel) used when focusing the easel study. */
const EASEL_FOCUS_OFFSET: Vec3 = [1.1, 0.18, 2.8];
/** Camera distance in front of a wall-hung frame when focusing it. */
const FRAME_FOCUS_DISTANCE = 4.8;
/** Surface colour shown while an artwork image is still loading. */
const LOADING_SURFACE = '#ECE6DC';

// Resolve once at module load so artwork object identity is stable across renders.
const RESOLVED = DIGITAL_DRAWINGS.map((d) =>
  resolveArtwork(d, artManifest as Record<string, ArtManifestEntry | undefined>),
);
const { easel: EASEL_ART, wall: WALL_ART } = splitEaselAndWall(RESOLVED);

/** Shared hover/cursor wiring for clickable 3D groups. */
function useHoverHandlers() {
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);
  return {
    hovered,
    handlers: {
      onPointerOver: (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(true);
      },
      onPointerOut: () => setHovered(false),
    },
  };
}

/** The artwork surface: real image texture, neutral surface while loading, or placeholder. */
function ArtworkSurface({ art, width, height, z, hovered }: {
  art: ResolvedArtwork;
  width: number;
  height: number;
  z: number;
  hovered: boolean;
}) {
  const { texture } = useArtworkTexture(art);
  return (
    <mesh position={[0, 0, z]}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial
        key={texture ? texture.uuid : 'loading'}
        map={texture}
        color={texture ? '#ffffff' : LOADING_SURFACE}
        roughness={0.32}
        metalness={0.04}
        emissive={hovered ? '#ffffff' : '#000000'}
        emissiveMap={hovered ? texture : null}
        emissiveIntensity={hovered ? 0.18 : 0}
      />
    </mesh>
  );
}

interface WallFrameProps {
  art: ResolvedArtwork;
  position: Vec3;
  maxWidth: number;
  maxHeight: number;
  onSelect: (art: ResolvedArtwork, position: Vec3) => void;
}

/** A wall-hung frame sized to the artwork's proportions within its slot, with a museum label. */
function WallFrame({ art, position, maxWidth, maxHeight, onSelect }: WallFrameProps) {
  const { hovered, handlers } = useHoverHandlers();
  const [w, h] = fitToSlot(art.aspectRatio, maxWidth, maxHeight);

  return (
    <group
      position={position}
      {...handlers}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(art, position);
      }}
    >
      {/* Track spotlight fixture above frame */}
      <mesh position={[0, h / 2 + 0.55, 0.45]} rotation={[0.5, 0, 0]}>
        <cylinderGeometry args={[0.07, 0.1, 0.24, 16]} />
        <meshStandardMaterial color="#1E1E22" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* Outer gallery frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w + 0.28, h + 0.28, 0.12]} />
        <meshStandardMaterial
          color={hovered ? '#C98A2C' : '#1E1B18'}
          roughness={0.38}
          metalness={hovered ? 0.55 : 0.2}
        />
      </mesh>

      {/* Archival cream mat board */}
      <mesh position={[0, 0, 0.052]}>
        <boxGeometry args={[w + 0.12, h + 0.12, 0.03]} />
        <meshStandardMaterial color="#FAF7F2" roughness={0.85} />
      </mesh>

      <ArtworkSurface art={art} width={w} height={h} z={0.072} hovered={hovered} />

      {/* Museum wall label below the frame's actual bottom edge */}
      <group position={[0, -h / 2 - 0.36, 0.02]}>
        <mesh castShadow>
          <boxGeometry args={[1.85, 0.36, 0.03]} />
          <meshStandardMaterial color={hovered ? '#1F2937' : '#FFFFFF'} roughness={0.6} />
        </mesh>
        <Text
          position={[0, 0.05, 0.022]}
          fontSize={0.095}
          maxWidth={1.75}
          color={hovered ? '#FBBF24' : '#18181B'}
          anchorX="center"
          anchorY="middle"
        >
          {art.title}
        </Text>
        <Text
          position={[0, -0.08, 0.022]}
          fontSize={0.068}
          maxWidth={1.75}
          color={hovered ? '#E5E7EB' : '#6B7280'}
          anchorX="center"
          anchorY="middle"
        >
          {hovered ? 'Click to Open High-Res Lightbox' : `${art.medium} · ${art.year}`}
        </Text>
      </group>
    </group>
  );
}

/** Wooden A-frame easel holding the featured artwork, with a hung title card. */
function EaselArtwork({ art, onSelect }: { art: ResolvedArtwork; onSelect: (art: ResolvedArtwork) => void }) {
  const { hovered, handlers } = useHoverHandlers();
  const [w, h] = fitToSlot(art.aspectRatio, ...EASEL_CANVAS_MAX);
  // Rest the canvas frame on the shelf regardless of its height.
  const canvasCenterY = EASEL_SHELF_TOP + (h + 0.16) / 2;

  return (
    <group
      position={EASEL_POSITION}
      rotation={[0, 0.38, 0]}
      {...handlers}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(art);
      }}
    >
      {/* Easel A-frame legs */}
      <mesh position={[-0.55, -0.35, -0.15]} rotation={[0.08, 0, -0.14]} castShadow>
        <boxGeometry args={[0.08, 2.7, 0.08]} />
        <meshStandardMaterial color="#7C5230" roughness={0.65} />
      </mesh>
      <mesh position={[0.55, -0.35, -0.15]} rotation={[0.08, 0, 0.14]} castShadow>
        <boxGeometry args={[0.08, 2.7, 0.08]} />
        <meshStandardMaterial color="#7C5230" roughness={0.65} />
      </mesh>
      <mesh position={[0, -0.38, -0.65]} rotation={[-0.32, 0, 0]} castShadow>
        <boxGeometry args={[0.08, 2.7, 0.08]} />
        <meshStandardMaterial color="#694426" roughness={0.7} />
      </mesh>
      {/* Easel shelf */}
      <mesh position={[0, -0.82, 0.06]} castShadow>
        <boxGeometry args={[1.8, 0.08, 0.18]} />
        <meshStandardMaterial color="#5E3A1E" roughness={0.6} />
      </mesh>

      {/* Framed canvas resting on the shelf */}
      <group position={[0, canvasCenterY, 0.04]} rotation={[-0.08, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[w + 0.16, h + 0.16, 0.09]} />
          <meshStandardMaterial color={hovered ? '#D97706' : '#231F1D'} metalness={0.35} roughness={0.4} />
        </mesh>
        <ArtworkSurface art={art} width={w} height={h} z={0.05} hovered={hovered} />
      </group>

      {/* Title card hung from the shelf front so it reads cleanly in front of the legs */}
      <group position={[0, -1.03, 0.17]}>
        <mesh castShadow>
          <boxGeometry args={[1.42, 0.3, 0.02]} />
          <meshStandardMaterial color={hovered ? '#1F2937' : '#FAF7F2'} roughness={0.7} />
        </mesh>
        <Text
          position={[0, 0.075, 0.012]}
          fontSize={0.05}
          letterSpacing={0.12}
          color={hovered ? '#FBBF24' : '#8A6A4A'}
          anchorX="center"
          anchorY="middle"
        >
          {hovered ? 'CLICK TO INSPECT' : 'EASEL STUDY'}
        </Text>
        <Text
          position={[0, -0.035, 0.012]}
          fontSize={0.072}
          maxWidth={1.3}
          textAlign="center"
          lineHeight={1.15}
          color={hovered ? '#F9FAFB' : '#2B2623'}
          anchorX="center"
          anchorY="middle"
        >
          {art.title}
        </Text>
      </group>
    </group>
  );
}

/** A clickable pager button plate. */
function PagerButton({ label, x, onPress }: { label: string; x: number; onPress: () => void }) {
  const { hovered, handlers } = useHoverHandlers();
  return (
    <group
      position={[x, 0, 0]}
      {...handlers}
      onClick={(e) => {
        e.stopPropagation();
        onPress();
      }}
    >
      <mesh castShadow>
        <boxGeometry args={[0.95, 0.32, 0.05]} />
        <meshStandardMaterial color={hovered ? '#D97706' : '#1E293B'} metalness={0.4} roughness={0.3} />
      </mesh>
      <Text
        position={[0, 0, 0.035]}
        fontSize={0.105}
        color={hovered ? '#111827' : '#FFFFFF'}
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  );
}

/** PREV · "EXHIBIT n OF m" · NEXT controls beneath the north-wall frames. */
function WallPager({ page, totalPages, totalWorks, onChange }: {
  page: number;
  totalPages: number;
  totalWorks: number;
  onChange: (delta: number) => void;
}) {
  return (
    <group position={PAGER_POSITION}>
      <PagerButton label="◀ PREV" x={-PAGER_BUTTON_OFFSET} onPress={() => onChange(-1)} />
      <mesh castShadow>
        <boxGeometry args={[1.85, 0.32, 0.04]} />
        <meshStandardMaterial color="#0F172A" roughness={0.6} />
      </mesh>
      <Text position={[0, 0, 0.03]} fontSize={0.092} color="#FBBF24" anchorX="center" anchorY="middle">
        {`EXHIBIT ${page + 1} OF ${totalPages} · ${totalWorks} WORKS`}
      </Text>
      <PagerButton label="NEXT ▶" x={PAGER_BUTTON_OFFSET} onPress={() => onChange(1)} />
    </group>
  );
}

export function DrawingsWall({ onOpenModal, onFocusCamera }: DrawingsWallProps) {
  const [page, setPage] = useState(0);
  const { totalPages, page: currentPage, items } = paginate(WALL_ART, PAGE_SIZE, page);

  const openArtwork = (art: ResolvedArtwork) => onOpenModal({ type: 'drawing', item: art });

  const handleSelectWall = (art: ResolvedArtwork, [x, y, z]: Vec3) => {
    onFocusCamera([x, y, z + FRAME_FOCUS_DISTANCE], [x, y, z]);
    openArtwork(art);
  };

  const handleSelectEasel = (art: ResolvedArtwork) => {
    const [x, y, z] = EASEL_POSITION;
    const [ox, oy, oz] = EASEL_FOCUS_OFFSET;
    onFocusCamera([x + ox, y + oy, z + oz], [x, y + 0.1, z]);
    openArtwork(art);
  };

  return (
    <group>
      {items.map((art, idx) => {
        const slot = WALL_SLOTS[idx];
        return (
          <WallFrame
            key={art.id}
            art={art}
            position={[slot.x, SLOT_CENTER_Y, WALL_Z]}
            maxWidth={slot.maxWidth}
            maxHeight={slot.maxHeight}
            onSelect={handleSelectWall}
          />
        );
      })}

      {totalPages > 1 && (
        <WallPager
          page={currentPage}
          totalPages={totalPages}
          totalWorks={WALL_ART.length}
          onChange={(delta) => setPage(currentPage + delta)}
        />
      )}

      {EASEL_ART && <EaselArtwork art={EASEL_ART} onSelect={handleSelectEasel} />}
    </group>
  );
}
