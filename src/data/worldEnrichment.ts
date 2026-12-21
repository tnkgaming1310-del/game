import { AmbientNpcDef, InteractableProp, NpcEmotion, Rect, RoomDef, RoomId, SceneryPropDef } from '../types/game';
import { segmentIntersectsRect } from '../engine/stealth';

function rectOverlaps(a: Rect, b: Rect, pad = 0): boolean {
  return (
    a.x - pad < b.x + b.w &&
    a.x + a.w + pad > b.x &&
    a.y - pad < b.y + b.h &&
    a.y + a.h + pad > b.y
  );
}

function pointInExpandedRect(x: number, y: number, r: Rect, pad: number): boolean {
  return x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
}

function canPlaceBlock(room: RoomDef, r: Rect, existingWalls: Rect[], extraKeepClear: Rect[] = []): boolean {
  if (r.x < 48 || r.y < 48 || r.x + r.w > room.width - 48 || r.y + r.h > room.height - 48) {
    return false;
  }
  if (pointInExpandedRect(room.defaultSpawn.x, room.defaultSpawn.y, r, 46)) {
    return false;
  }
  for (const w of existingWalls) {
    if (rectOverlaps(r, w, 18)) return false;
  }
  for (const p of room.props) {
    if (rectOverlaps(r, { x: p.x, y: p.y, w: p.w, h: p.h }, p.kind === 'door' ? 68 : 42)) {
      return false;
    }
  }
  for (const s of room.posterSpots) {
    if (rectOverlaps(r, { x: s.x, y: s.y, w: s.w, h: s.h }, 40)) return false;
  }
  for (const sh of room.shadows) {
    if (rectOverlaps(r, { x: sh.x, y: sh.y, w: sh.w, h: sh.h }, 20)) return false;
  }
  for (const g of room.guards) {
    for (let i = 0; i < g.waypoints.length; i++) {
      const wp = g.waypoints[i];
      if (pointInExpandedRect(wp.x, wp.y, r, 36)) return false;
      if (g.waypoints.length > 1) {
        const nextWp = g.waypoints[(i + 1) % g.waypoints.length];
        const expanded: Rect = { x: r.x - 24, y: r.y - 24, w: r.w + 48, h: r.h + 48 };
        if (segmentIntersectsRect(wp, nextWp, expanded) !== null) return false;
      }
    }
  }
  for (const kc of extraKeepClear) {
    if (rectOverlaps(r, kc, 12)) return false;
  }
  return true;
}

function isOpenWalkSpot(room: RoomDef, x: number, y: number, walls: Rect[], pad = 16): boolean {
  if (x < 68 || x > room.width - 68 || y < 68 || y > room.height - 68) return false;
  if (Math.hypot(x - room.defaultSpawn.x, y - room.defaultSpawn.y) < 34) return false;
  for (const w of walls) {
    if (pointInExpandedRect(x, y, w, pad)) return false;
  }
  for (const p of room.props) {
    if (p.kind === 'door' && pointInExpandedRect(x, y, p, 36)) return false;
  }
  return true;
}

function hashId(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const CROWD_TARGET_COUNTS: Record<RoomId, number> = {
  ch1_gac_tro: 2,
  ch1_pho_dem: 12,
  ch1_ngo_cho: 10,
  ch2_rap_hat: 18,
  ch2_pho_noi_thanh: 22,
  ch2_xuong_may: 10,
  ch2_cho_hom: 14,
  ch2_truong_hoc: 14,
  ch2_nha_hat_lon: 36,
  ch3_xuat_quan: 36,
  ch3_trang_tien: 32,
  ch3_bao_an_binh: 28,
  ch3_phu_kham_sai: 28,
  ch3_dem_19_8: 18,
  ch3_ba_dinh: 48,
};

const PALETTE_NIGHT = ['#4D453C', '#5C5045', '#42474F', '#614D42', '#3F3A34'];
const PALETTE_DAY = ['#C7B99E', '#8F7A65', '#687C8C', '#B8251E', '#9C8D77', '#5E7052', '#D49B42'];

// Tailored architectural silhouettes are now authored directly from the 13 blueprints in chapters.ts
const EXTRA_ARCHITECTURAL_BLOCKS: Partial<Record<RoomId, Array<{ x: number; y: number; w: number; h: number; scenery?: SceneryPropDef['kind']; lit?: boolean }>>> = {};

function resolvePropEmotion(prop: InteractableProp): NpcEmotion | undefined {
  if (prop.emotion) return prop.emotion;
  const eid = prop.encounterId || '';
  if (
    eid.includes('ba_tu') ||
    eid.includes('nguoi_doi') ||
    eid.includes('beggar') ||
    eid.includes('child') ||
    eid.includes('ba_cu') ||
    eid.includes('watcher')
  ) {
    return 'fear';
  }
  if (
    eid.includes('chi_hanh') ||
    eid.includes('factory') ||
    eid.includes('market') ||
    eid.includes('school') ||
    eid.includes('tho_tre') ||
    eid.includes('co_hoa') ||
    eid.includes('thay_giao') ||
    eid.includes('tu_ve') ||
    eid.includes('leader') ||
    eid.includes('speaker') ||
    eid.includes('bd_bacthoca') ||
    eid.includes('bd_baba') ||
    eid.includes('bd_student')
  ) {
    return 'determined';
  }
  return prop.kind === 'npc' ? 'calm' : undefined;
}

function enrichProps(props: InteractableProp[]): InteractableProp[] {
  return props.map((prop) => {
    const updated: InteractableProp = { ...prop };
    const emo = resolvePropEmotion(prop);
    if (emo) updated.emotion = emo;

    // Blocking guards automatically call player out when attempting to pass
    if (prop.encounterId === 'enc_ch1_checkpoint') {
      updated.autoCallFlag = 'passedCheckpointCh1';
      updated.autoCallRadius = 112;
      updated.autoCallAxis = 'x>';
      updated.autoCallThreshold = 1790;
      updated.autoCallMessage = 'Chốt lính gác quát lớn: "Đứng lại! Giấy tờ đâu?"';
    } else if (prop.encounterId === 'enc_ch1_watcher') {
      updated.autoCallFlag = 'passedWatcherCh1';
      updated.autoCallRadius = 96;
      updated.autoCallMessage = 'Kẻ dòm ngó bước ra chắn lối: "Này cậu kia! Đêm hôm đi đâu đấy?"';
    } else if (prop.encounterId === 'enc_ch3_barracks') {
      updated.autoCallFlag = 'passedBarracksCh3';
      updated.autoCallRadius = 132;
      updated.autoCallAxis = 'x>';
      updated.autoCallThreshold = 956;
      updated.autoCallMessage = 'Toán lính chắn đường giơ súng cản lại trước Trại Bảo an binh!';
    }
    return updated;
  });
}

function generatePoorAndCornerScenery(room: RoomDef, walls: Rect[], existingScenery: SceneryPropDef[]): SceneryPropDef[] {
  const result = [...existingScenery];
  const seed = hashId(room.id);

  // Add non-interactive corner houses/stalls/crates/poor people on outdoor rooms
  if (room.id !== 'ch1_gac_tro' && room.id !== 'ch2_rap_hat') {
    const poorCount = room.chapter === 1 ? 4 : room.chapter === 2 ? 2 : 1;
    const cornerCandidates = [
      { x: 64, y: 64 },
      { x: room.width - 104, y: 64 },
      { x: 64, y: room.height - 104 },
      { x: room.width - 104, y: room.height - 104 },
      { x: Math.round(room.width * 0.25), y: 66 },
      { x: Math.round(room.width * 0.72), y: room.height - 96 },
    ];
    let addedPoor = 0;
    for (let i = 0; i < cornerCandidates.length && addedPoor < poorCount; i++) {
      const c = cornerCandidates[(i + (seed % cornerCandidates.length)) % cornerCandidates.length];
      if (isOpenWalkSpot(room, c.x + 14, c.y + 10, walls, 10)) {
        result.push({
          id: `${room.id}_poor_sc_${addedPoor}`,
          x: c.x,
          y: c.y,
          w: 28,
          h: 22,
          kind: 'poor',
        });
        addedPoor++;
      }
    }

    // Add extra decorative wooden crates & stalls near edges
    const crateSpots = [
      { x: 164, y: 58 },
      { x: room.width - 210, y: room.height - 90 },
      { x: Math.round(room.width * 0.42), y: 58 },
    ];
    for (let k = 0; k < crateSpots.length; k++) {
      const cs = crateSpots[k];
      const box: Rect = { x: cs.x, y: cs.y, w: 46, h: 30 };
      if (canPlaceBlock(room, box, walls, result)) {
        result.push({
          id: `${room.id}_extra_decor_${k}`,
          x: cs.x,
          y: cs.y,
          w: 46,
          h: 30,
          kind: k === 1 && room.chapter === 2 ? 'stall' : 'crates',
        });
      }
    }
  }

  return result;
}

function generateFreeRoamCrowd(room: RoomDef, walls: Rect[], existing: AmbientNpcDef[]): AmbientNpcDef[] {
  const targetCount = CROWD_TARGET_COUNTS[room.id] ?? existing.length;
  const out: AmbientNpcDef[] = existing.map((npc, idx) => ({
    ...npc,
    freeRoam: true,
    emotion:
      npc.emotion ||
      (room.chapter === 1
        ? idx % 2 === 0
          ? 'fear'
          : 'calm'
        : room.id === 'ch3_ba_dinh' ||
          room.id === 'ch2_nha_hat_lon' ||
          room.id === 'ch3_xuat_quan' ||
          room.id === 'ch3_phu_kham_sai'
        ? idx % 3 === 0
          ? 'determined'
          : 'calm'
        : 'calm'),
  }));

  if (out.length >= targetCount) return out;

  const palette = room.isNight ? PALETTE_NIGHT : PALETTE_DAY;
  const seed = hashId(room.id);
  let attempts = 0;

  while (out.length < targetCount && attempts < targetCount * 24) {
    attempts++;
    const idx = out.length;
    const rx = 76 + ((seed + attempts * 137 + idx * 89) % Math.max(80, room.width - 152));
    const ry = 76 + ((seed * 3 + attempts * 97 + idx * 113) % Math.max(80, room.height - 152));

    if (!isOpenWalkSpot(room, rx, ry, walls, 18)) continue;

    // Avoid piling directly on top of another NPC
    if (out.some((o) => Math.hypot((o.waypoints[0]?.x ?? 0) - rx, (o.waypoints[0]?.y ?? 0) - ry) < 24)) {
      continue;
    }

    const isPoor = room.chapter === 1 && idx % 4 === 3;
    const hasFlag =
      !room.isNight &&
      (room.id === 'ch2_nha_hat_lon' ||
        room.id === 'ch3_xuat_quan' ||
        room.id === 'ch3_trang_tien' ||
        room.id === 'ch3_bao_an_binh' ||
        room.id === 'ch3_phu_kham_sai' ||
        room.id === 'ch3_ba_dinh') &&
      idx % 4 === 0;

    const emotion: NpcEmotion = isPoor
      ? 'fear'
      : room.isNight
      ? idx % 2 === 0
        ? 'fear'
        : 'calm'
      : idx % 2 === 0 || hasFlag
      ? 'determined'
      : 'calm';

    out.push({
      id: `${room.id}_crowd_${idx}`,
      label: isPoor ? 'Người nghèo đói' : 'Người dân Hà Nội',
      role: isPoor ? 'poor' : room.chapter === 3 ? 'crowd' : 'civilian',
      waypoints: [{ x: rx, y: ry }],
      speed: isPoor ? 0 : 28 + ((seed + idx * 11) % 28),
      color: palette[(seed + idx) % palette.length],
      hasRedFlag: hasFlag,
      emotion,
      freeRoam: true,
    });
  }

  return out;
}

const STRATEGIC_AMBUSH_ZONES: Partial<Record<RoomId, Rect[]>> = {
  ch1_pho_dem: [
    { x: 420, y: 170, w: 120, h: 90 },
    { x: 1120, y: 260, w: 130, h: 96 },
    { x: 1580, y: 190, w: 120, h: 95 },
  ],
  ch1_ngo_cho: [
    { x: 260, y: 140, w: 110, h: 86 },
    { x: 640, y: 290, w: 120, h: 92 },
  ],
  ch3_bao_an_binh: [
    { x: 340, y: 210, w: 120, h: 88 },
    { x: 740, y: 280, w: 124, h: 90 },
  ],
};

function ensureMinMapContent(
  room: RoomDef,
  walls: Rect[],
  scenery: SceneryPropDef[],
  props: InteractableProp[]
): {
  scenery: SceneryPropDef[];
  props: InteractableProp[];
  posterSpots: RoomDef['posterSpots'];
} {
  const nextScenery = [...scenery];
  const nextProps = [...props];
  const nextPosters = [...room.posterSpots];
  const seed = hashId(room.id);

  // Guarantee at least 3 scenery items in every room
  const candidateKinds: SceneryPropDef['kind'][] =
    room.isNight ? ['crates', 'pole', 'lamp'] : ['tree', 'crates', 'banner'];
  let attempt = 0;
  while (nextScenery.length < 3 && attempt < 36) {
    attempt++;
    const rx = 76 + ((seed + attempt * 131) % Math.max(80, room.width - 170));
    const ry = 76 + ((seed * 5 + attempt * 89) % Math.max(80, room.height - 170));
    const box: Rect = { x: rx, y: ry, w: 40, h: 32 };
    if (canPlaceBlock(room, box, walls, nextScenery)) {
      nextScenery.push({
        id: `${room.id}_auto_sc_${nextScenery.length}`,
        x: rx,
        y: ry,
        w: 40,
        h: 32,
        kind: candidateKinds[nextScenery.length % candidateKinds.length],
        lit: !room.isNight,
      });
    }
  }

  // Guarantee at least 2 interactive/flavor props in every room
  let propAttempt = 0;
  while (nextProps.length < 2 && propAttempt < 28) {
    propAttempt++;
    const px = 84 + ((seed * 7 + propAttempt * 149) % Math.max(80, room.width - 180));
    const py = 84 + ((seed * 11 + propAttempt * 103) % Math.max(80, room.height - 180));
    const box: Rect = { x: px, y: py, w: 36, h: 36 };
    if (canPlaceBlock(room, box, walls, nextScenery)) {
      nextProps.push({
        id: `${room.id}_auto_prop_${nextProps.length}`,
        x: px,
        y: py,
        w: 36,
        h: 36,
        label: 'Dấu vết khu phố Hà Nội 1945',
        kind: 'flavor',
      });
    }
  }

  // Safeguard Chapter 1 street has >= 5 poster spots
  if (room.id === 'ch1_pho_dem') {
    while (nextPosters.length < 5) {
      const idx = nextPosters.length + 1;
      nextPosters.push({
        id: `spot_extra_${idx}`,
        x: 340 + idx * 240,
        y: 120,
        w: 44,
        h: 28,
        label: `Bức tường gạch số ${idx}`,
        surface: 'brick',
        pasteDurationMs: 1200,
      });
    }
  }

  return {
    scenery: nextScenery,
    props: nextProps,
    posterSpots: nextPosters,
  };
}

export function enrichRooms(rawRooms: Record<RoomId, RoomDef>): Record<RoomId, RoomDef> {
  const enriched = {} as Record<RoomId, RoomDef>;

  // Collect all incoming door spawn points per target room so extra blocks never cover them
  const incomingSpawns: Record<string, Rect[]> = {};
  for (const r of Object.values(rawRooms)) {
    for (const p of r.props) {
      if (p.kind === 'door' && p.targetRoom) {
        const target = rawRooms[p.targetRoom];
        const sx = p.spawnX ?? target?.defaultSpawn.x ?? 0;
        const sy = p.spawnY ?? target?.defaultSpawn.y ?? 0;
        if (!incomingSpawns[p.targetRoom]) incomingSpawns[p.targetRoom] = [];
        incomingSpawns[p.targetRoom].push({ x: sx - 28, y: sy - 28, w: 56, h: 56 });
      }
    }
  }

  for (const roomId of Object.keys(rawRooms) as RoomId[]) {
    const room = rawRooms[roomId];
    const nextWalls: Rect[] = [...room.walls];
    const nextScenery: SceneryPropDef[] = [...(room.scenery || [])];
    const keepClear = incomingSpawns[roomId] || [];

    // Add complex projecting house wings / alley recesses / courtyard walls
    const extras = EXTRA_ARCHITECTURAL_BLOCKS[roomId] || [];
    for (let i = 0; i < extras.length; i++) {
      const ex = extras[i];
      const blockRect: Rect = { x: ex.x, y: ex.y, w: ex.w, h: ex.h };
      if (canPlaceBlock(room, blockRect, nextWalls, keepClear)) {
        nextWalls.push(blockRect);
        if (ex.scenery) {
          nextScenery.push({
            id: `${roomId}_arch_${i}`,
            x: ex.x,
            y: ex.y,
            w: ex.w,
            h: ex.h,
            kind: ex.scenery,
            lit: ex.lit,
          });
        }
      }
    }

    const enrichedProps = enrichProps(room.props);
    const enrichedScenery = generatePoorAndCornerScenery(room, nextWalls, nextScenery);
    const ensured = ensureMinMapContent(room, nextWalls, enrichedScenery, enrichedProps);
    const enrichedNpcs = generateFreeRoamCrowd(room, nextWalls, room.ambientNpcs || []);
    const ambushZones = room.ambushZones ?? STRATEGIC_AMBUSH_ZONES[roomId];

    enriched[roomId] = {
      ...room,
      walls: nextWalls,
      props: ensured.props,
      scenery: ensured.scenery,
      posterSpots: ensured.posterSpots,
      ambientNpcs: enrichedNpcs,
      ...(ambushZones ? { ambushZones } : {}),
    };
  }

  return enriched;
}
