import JSZip from 'jszip';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ItemSketchArt, PortraitArt } from '../components/PortraitArt';
import { ROOMS } from '../data/chapters';
import { exportRoomMapImage } from './mapExporter';
import { drawAmbientNpc, drawRoomScenery } from './sceneryRenderer';
import {
  AmbientNpcDef,
  GameStateSnapshot,
  InventoryItem,
  PortraitId,
  PortraitMood,
  RoomDef,
  RoomId,
  SceneryPropDef,
} from '../types/game';

export const TEXTURE_PACK_FILENAME = 'ngon-lua-duoi-tro-tan-textures.zip';

export const ROOM_ORDER: RoomId[] = [
  'ch1_gac_tro',
  'ch1_pho_dem',
  'ch1_ngo_cho',
  'ch2_rap_hat',
  'ch2_pho_noi_thanh',
  'ch2_xuong_may',
  'ch2_cho_hom',
  'ch2_truong_hoc',
  'ch2_nha_hat_lon',
  'ch3_xuat_quan',
  'ch3_trang_tien',
  'ch3_bao_an_binh',
  'ch3_phu_kham_sai',
  'ch3_dem_19_8',
  'ch3_ba_dinh',
];

const CHARACTER_IDS = [
  'player_minh_nam',
  'player_minh_nu_ao_dai',
  'player_minh_ch3_armband',
  'player_minh_breath_hold',
  'guard_nhat',
  'guard_bao_an',
  'guard_mat_tham',
  'npc_chi_hanh',
  'npc_leader',
  'npc_civilian_default',
  'npc_civilian_fear',
  'ambient_civilian',
  'ambient_worker',
  'ambient_vendor',
  'ambient_student',
  'ambient_crowd_flag',
  'ambient_poor',
] as const;

const OBJECT_IDS = [
  'house_dark',
  'house_lit',
  'stall',
  'crates',
  'poor_corner',
  'tree_night',
  'tree_day',
  'forest',
  'river_night',
  'river_day',
  'pole',
  'lamp_lit',
  'lamp_off',
  'rickshaw',
  'banner',
  'crowd_cluster',
  'chalk_clue',
  'door_forward',
  'door_forward_locked',
  'door_back',
  'save_lamp',
  'flag_stack',
  'flagpole',
  'secret_item',
  'poster_brick',
  'poster_plaster',
  'poster_moss',
  'poster_posted',
  'shadow_zone',
  'chum_hide',
  'alley_hide',
  'hazard_puddle',
  'hazard_gravel',
  'hazard_corpse',
  'bab_tanks',
] as const;

const PORTRAIT_IDS: PortraitId[] = [
  'minh',
  'chi_hanh',
  'ba_tu',
  'nguoi_doi',
  'cau_be_bao',
  'ke_dom_ngo',
  'linh_gac',
  'bac_tho_in',
  'dien_gia',
  'bac_tho_ca',
  'ba_ba',
  'hoc_sinh',
  'can_bo',
  'em_be',
  'linh_nhat',
  'narrator',
];

const ITEM_SKETCH_TYPES: InventoryItem['sketchType'][] = [
  'leaflets',
  'paste',
  'newspaper',
  'id_card',
  'taro',
  'armband',
  'matches',
  'satchel',
  'flag',
];

const TILE_IDS = [
  'floor_lantern',
  'floor_tunnel',
  'floor_dusk',
  'floor_day',
  'floor_sunlit',
  'wall_night',
  'wall_day',
] as const;

export interface TexturePackManifest {
  maps: string[];
  characters: string[];
  objects: string[];
  portraits: string[];
  items: string[];
  tiles: string[];
}

export function listTexturePackManifest(): TexturePackManifest {
  return {
    maps: ROOM_ORDER.map(
      (id, idx) => `maps/map_${String(idx + 1).padStart(2, '0')}_${id}.png`
    ),
    characters: CHARACTER_IDS.map((id) => `characters/${id}.png`),
    objects: OBJECT_IDS.map((id) => `objects/${id}.png`),
    portraits: PORTRAIT_IDS.flatMap((id) => [
      `portraits/${id}.svg`,
      `portraits/${id}.png`,
    ]),
    items: ITEM_SKETCH_TYPES.flatMap((id) => [
      `items/${id}.svg`,
      `items/${id}.png`,
    ]),
    tiles: TILE_IDS.map((id) => `tiles/${id}.png`),
  };
}

function createCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Không thể khởi tạo Canvas để xuất tài nguyên.');
  }
  return { canvas, ctx };
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function canvasToPngBytes(canvas: HTMLCanvasElement): Uint8Array {
  return dataUrlToUint8Array(canvas.toDataURL('image/png'));
}

function normalizeStandaloneSvg(rawSvg: string, size: number, bgHex?: string): string {
  let svg = rawSvg.trim();
  if (!svg.includes('xmlns="http://www.w3.org/2000/svg"')) {
    svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
  }
  svg = svg.replace(/\sclass="[^"]*"/g, '');
  if (!/\bwidth=/.test(svg)) {
    svg = svg.replace('<svg ', `<svg width="${size}" height="${size}" `);
  }
  if (bgHex) {
    const closeTag = svg.indexOf('>');
    if (closeTag !== -1) {
      const vbMatch = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
      const vbW = vbMatch ? vbMatch[1] : String(size);
      const vbH = vbMatch ? vbMatch[2] : String(size);
      svg = `${svg.slice(0, closeTag + 1)}<rect width="${vbW}" height="${vbH}" fill="${bgHex}"/>${svg.slice(closeTag + 1)}`;
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n${svg}`;
}

async function svgToPngBytes(svgMarkup: string, size: number): Promise<Uint8Array | null> {
  return new Promise((resolve) => {
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    const timer = window.setTimeout(() => {
      URL.revokeObjectURL(url);
      resolve(null);
    }, 2500);
    img.onload = () => {
      window.clearTimeout(timer);
      try {
        const { canvas, ctx } = createCanvas(size, size);
        ctx.drawImage(img, 0, 0, size, size);
        URL.revokeObjectURL(url);
        resolve(canvasToPngBytes(canvas));
      } catch {
        URL.revokeObjectURL(url);
        resolve(null);
      }
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

function renderCharacterSprite(id: (typeof CHARACTER_IDS)[number]): Uint8Array {
  const { canvas, ctx } = createCanvas(128, 128);
  const scale = 2.6;
  ctx.save();
  ctx.translate(64, 70);
  ctx.scale(scale, scale);

  if (id.startsWith('player_minh')) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = id === 'player_minh_nu_ao_dai' ? '#EAE2D0' : '#2C2A27';
    ctx.fillRect(-8, -6, 16, 17);
    if (id === 'player_minh_ch3_armband') {
      ctx.fillStyle = '#B8251E';
      ctx.fillRect(4, -2, 5, 5);
    }
    ctx.fillStyle = '#EAE2D0';
    ctx.beginPath();
    ctx.arc(0, -12, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0B0A09';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (id === 'player_minh_breath_hold') {
      ctx.strokeStyle = '#D6342A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (id.startsWith('guard_')) {
    const isSpy = id === 'guard_mat_tham';
    const isBaoAn = id === 'guard_bao_an';
    // Subtle flashlight cone preview
    const cone = ctx.createRadialGradient(0, 0, 4, 0, 0, 22);
    cone.addColorStop(0, 'rgba(245, 224, 165, 0.32)');
    cone.addColorStop(1, 'rgba(212, 155, 66, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 22, -Math.PI * 0.25, Math.PI * 0.25);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = isSpy ? '#4C4338' : isBaoAn ? '#3D4231' : '#333829';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#B8251E';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = isSpy ? '#EAE2D0' : '#B8251E';
    ctx.beginPath();
    ctx.arc(5, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (id.startsWith('npc_')) {
    const isLeader = id === 'npc_chi_hanh' || id === 'npc_leader';
    const isFear = id === 'npc_civilian_fear';
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isLeader ? '#B8251E' : '#C9BEA8';
    ctx.fillRect(-8, -6, 16, 18);
    ctx.fillStyle = '#EAE2D0';
    ctx.beginPath();
    ctx.arc(0, -12, 8, 0, Math.PI * 2);
    ctx.fill();
    if (isFear) {
      ctx.strokeStyle = 'rgba(180, 210, 230, 0.85)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-12, -14);
      ctx.lineTo(-14, -10);
      ctx.moveTo(12, -14);
      ctx.lineTo(14, -10);
      ctx.stroke();
    }
  } else {
    const mapRole: Record<string, { role: AmbientNpcDef['role']; color: string; hasRedFlag?: boolean }> = {
      ambient_civilian: { role: 'civilian', color: '#8D8272' },
      ambient_worker: { role: 'worker', color: '#6C645A' },
      ambient_vendor: { role: 'vendor', color: '#8B7966' },
      ambient_student: { role: 'student', color: '#EAE2D0' },
      ambient_crowd_flag: { role: 'crowd', color: '#9C8D77', hasRedFlag: true },
      ambient_poor: { role: 'poor', color: '#4A4137' },
    };
    const cfg = mapRole[id] || { role: 'civilian', color: '#8D8272' };
    const def: AmbientNpcDef = {
      id,
      label: id,
      role: cfg.role,
      waypoints: [{ x: 0, y: 0 }],
      speed: 0,
      color: cfg.color,
      hasRedFlag: cfg.hasRedFlag,
    };
    drawAmbientNpc(ctx, { x: 0, y: 0 }, def, 0, { timeSec: 0, phase: 0 });
  }

  ctx.restore();
  return canvasToPngBytes(canvas);
}

function renderObjectTexture(id: (typeof OBJECT_IDS)[number]): Uint8Array {
  const sceneryMap: Partial<Record<(typeof OBJECT_IDS)[number], { item: SceneryPropDef; isNight: boolean; pad?: number }>> = {
    house_dark: { item: { id, x: 16, y: 16, w: 180, h: 120, kind: 'house', lit: false }, isNight: true, pad: 16 },
    house_lit: { item: { id, x: 16, y: 16, w: 180, h: 120, kind: 'house', lit: true }, isNight: true, pad: 16 },
    stall: { item: { id, x: 16, y: 16, w: 120, h: 64, kind: 'stall' }, isNight: false, pad: 16 },
    crates: { item: { id, x: 16, y: 16, w: 84, h: 56, kind: 'crates' }, isNight: true, pad: 16 },
    poor_corner: { item: { id, x: 20, y: 20, w: 48, h: 40, kind: 'poor' }, isNight: true, pad: 20 },
    tree_night: { item: { id, x: 20, y: 20, w: 72, h: 72, kind: 'tree' }, isNight: true, pad: 20 },
    tree_day: { item: { id, x: 20, y: 20, w: 72, h: 72, kind: 'tree' }, isNight: false, pad: 20 },
    forest: { item: { id, x: 16, y: 16, w: 160, h: 112, kind: 'forest' }, isNight: false, pad: 16 },
    river_night: { item: { id, x: 12, y: 12, w: 220, h: 96, kind: 'river' }, isNight: true, pad: 12 },
    river_day: { item: { id, x: 12, y: 12, w: 220, h: 96, kind: 'river' }, isNight: false, pad: 12 },
    pole: { item: { id, x: 24, y: 24, w: 32, h: 32, kind: 'pole' }, isNight: true, pad: 24 },
    lamp_lit: { item: { id, x: 56, y: 56, w: 24, h: 24, kind: 'lamp', lit: true }, isNight: true, pad: 56 },
    lamp_off: { item: { id, x: 24, y: 24, w: 24, h: 24, kind: 'lamp', lit: false }, isNight: true, pad: 24 },
    rickshaw: { item: { id, x: 16, y: 16, w: 96, h: 56, kind: 'rickshaw' }, isNight: true, pad: 16 },
    banner: { item: { id, x: 16, y: 16, w: 168, h: 36, kind: 'banner', label: 'VIỆT MINH' }, isNight: false, pad: 16 },
    crowd_cluster: { item: { id, x: 16, y: 16, w: 128, h: 80, kind: 'crowd_cluster' }, isNight: false, pad: 16 },
    chalk_clue: { item: { id, x: 12, y: 24, w: 108, h: 24, kind: 'chalk_clue' }, isNight: true, pad: 12 },
  };

  const entry = sceneryMap[id];
  if (entry) {
    const pad = entry.pad ?? 16;
    const { canvas, ctx } = createCanvas(entry.item.w + pad * 2, entry.item.h + pad * 2);
    drawRoomScenery(ctx, [entry.item], entry.isNight, 0);
    return canvasToPngBytes(canvas);
  }

  const { canvas, ctx } = createCanvas(128, 128);
  const cx = 64;
  const cy = 64;

  if (id === 'door_forward' || id === 'door_forward_locked' || id === 'door_back') {
    const locked = id === 'door_forward_locked';
    const isBack = id === 'door_back';
    ctx.fillStyle = locked ? '#422624' : isBack ? '#343A40' : '#664E2D';
    ctx.fillRect(20, 38, 88, 52);
    ctx.strokeStyle = locked ? '#B8251E' : isBack ? '#9EABB8' : '#D49B42';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 38, 88, 52);
    ctx.fillStyle = locked ? '#D6342A' : isBack ? '#C9D2DC' : '#F2D07B';
    ctx.font = 'bold 26px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(isBack ? '←' : '→', cx, cy + 9);
  } else if (id === 'save_lamp') {
    ctx.fillStyle = '#574832';
    ctx.fillRect(36, 36, 56, 56);
    ctx.strokeStyle = '#9E9382';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, 56, 56);
    ctx.fillStyle = '#D49B42';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 18);
    ctx.lineTo(cx + 15, cy);
    ctx.lineTo(cx, cy + 18);
    ctx.lineTo(cx - 15, cy);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'flag_stack' || id === 'flagpole') {
    ctx.fillStyle = '#B8251E';
    ctx.fillRect(28, 34, 72, 60);
    ctx.fillStyle = '#E8C547';
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'secret_item') {
    ctx.fillStyle = '#362D23';
    ctx.fillRect(34, 38, 60, 52);
    ctx.strokeStyle = '#D49B42';
    ctx.lineWidth = 3;
    ctx.strokeRect(34, 38, 60, 52);
  } else if (id.startsWith('poster_')) {
    const posted = id === 'poster_posted';
    ctx.fillStyle = posted ? '#B8251E' : id === 'poster_moss' ? '#43543F' : '#736658';
    ctx.fillRect(22, 40, 84, 48);
    ctx.strokeStyle = posted ? '#EAE2D0' : '#D49B42';
    ctx.lineWidth = 3;
    ctx.strokeRect(22, 40, 84, 48);
    if (posted) {
      ctx.fillStyle = '#EAE2D0';
      ctx.fillRect(42, 50, 44, 28);
      ctx.fillStyle = '#B8251E';
      ctx.fillRect(48, 56, 32, 7);
    }
  } else if (id === 'shadow_zone' || id === 'chum_hide' || id === 'alley_hide') {
    ctx.fillStyle = 'rgba(4, 4, 5, 0.78)';
    ctx.fillRect(14, 20, 100, 88);
    ctx.strokeStyle = 'rgba(158, 147, 130, 0.6)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(14, 20, 100, 88);
    ctx.setLineDash([]);
    if (id === 'chum_hide') {
      ctx.fillStyle = '#4A3A2C';
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#9E9382';
      ctx.stroke();
    }
  } else if (id === 'hazard_puddle') {
    ctx.fillStyle = 'rgba(110, 140, 155, 0.58)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 44, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(170, 205, 220, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (id === 'hazard_gravel') {
    ctx.fillStyle = 'rgba(170, 155, 130, 0.75)';
    for (let k = 0; k < 10; k++) {
      ctx.fillRect(36 + ((k * 13) % 52), 42 + ((k * 9) % 40), 7, 7);
    }
  } else if (id === 'hazard_corpse') {
    ctx.fillStyle = '#2B2622';
    ctx.fillRect(30, 48, 68, 30);
    ctx.strokeStyle = '#6A5F52';
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 48, 68, 30);
  } else if (id === 'bab_tanks') {
    ctx.fillStyle = '#383B2E';
    ctx.fillRect(36, 18, 66, 36);
    ctx.fillRect(36, 74, 66, 36);
    ctx.fillStyle = '#1E1F18';
    ctx.fillRect(10, 32, 36, 8);
    ctx.fillRect(10, 88, 36, 8);
  }

  return canvasToPngBytes(canvas);
}

function renderTileTexture(id: (typeof TILE_IDS)[number]): Uint8Array {
  const { canvas, ctx } = createCanvas(96, 96);
  const floorBg: Record<RoomDef['lightingMode'], string> = {
    lantern: '#1D1813',
    tunnel: '#12100E',
    dusk: '#2B241D',
    day: '#3C3326',
    sunlit: '#4A3F2D',
  };

  if (id.startsWith('floor_')) {
    const mode = id.replace('floor_', '') as RoomDef['lightingMode'];
    ctx.fillStyle = floorBg[mode];
    ctx.fillRect(0, 0, 96, 96);
    ctx.strokeStyle = 'rgba(234,226,208,0.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, 47, 47);
    ctx.strokeRect(48.5, 0.5, 47, 47);
    ctx.strokeRect(0.5, 48.5, 47, 47);
    ctx.strokeRect(48.5, 48.5, 47, 47);
  } else {
    const isNight = id === 'wall_night';
    ctx.fillStyle = isNight ? '#24201B' : '#322C24';
    ctx.fillRect(0, 0, 96, 96);
    ctx.strokeStyle = isNight ? '#6A5F52' : '#7C7062';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 94, 94);
    ctx.strokeStyle = 'rgba(234,226,208,0.08)';
    ctx.lineWidth = 1;
    for (let y = 16; y < 96; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(96, y);
      ctx.stroke();
    }
  }
  return canvasToPngBytes(canvas);
}

function buildReadmeText(): string {
  return [
    'GÓI TÀI NGUYÊN ĐỒ HỌA (TEXTURES) — NGỌN LỬA DƯỚI TRO TÀN (HÀ NỘI, 1945)',
    '=========================================================================',
    '',
    'Cấu trúc thư mục:',
    '- maps/        : Toàn bộ 15 bản đồ đầy đủ kích thước gốc (PNG).',
    '- characters/  : Sprite nhân vật chính, lính tuần, NPC chức năng & dân thường (PNG nền trong suốt).',
    '- objects/     : Kiến trúc nhà cửa, cây xanh, mương nước, rừng cây, cửa, đèn dầu, biểu ngữ, ổ nấp & chướng ngại vật (PNG nền trong suốt).',
    '- portraits/   : 16 chân dung nhân vật khắc gỗ (SVG vector + PNG 256x256).',
    '- items/       : 9 phác họa vật phẩm túi vải gai (SVG vector + PNG 192x192).',
    '- tiles/       : Ô nền & tường liền mạch 96x96 cho 5 chế độ ánh sáng (PNG).',
    '',
    'Toàn bộ tài nguyên được trích xuất trực tiếp từ bộ dựng Canvas2D và SVG của trò chơi.',
  ].join('\n');
}

export async function addAllTexturesToZip(options: {
  zip: JSZip;
  gameState: GameStateSnapshot;
  basePath?: string;
  onProgress?: (done: number, total: number, label: string) => void;
  totalOverride?: number;
  startDone?: number;
}): Promise<{ fileCount: number; done: number }> {
  const { zip, gameState, basePath = '', onProgress } = options;
  const prefix = basePath ? `${basePath.replace(/\/+$/, '')}/` : '';

  const ownTotal =
    ROOM_ORDER.length +
    CHARACTER_IDS.length +
    OBJECT_IDS.length +
    PORTRAIT_IDS.length +
    ITEM_SKETCH_TYPES.length +
    TILE_IDS.length;
  const total = options.totalOverride ?? ownTotal;
  let done = options.startDone ?? 0;
  let fileCount = 0;

  const tick = async (label: string) => {
    done += 1;
    onProgress?.(done, total, label);
    await new Promise<void>((r) => window.setTimeout(r, 0));
  };

  // 1. All 15 full rendered maps
  for (let i = 0; i < ROOM_ORDER.length; i++) {
    const roomId = ROOM_ORDER[i];
    const room = ROOMS[roomId];
    const { dataUrl } = exportRoomMapImage({
      room,
      gameState: { ...gameState, roomId },
      playerPos: room.defaultSpawn,
    });
    const path = `${prefix}maps/map_${String(i + 1).padStart(2, '0')}_${roomId}.png`;
    zip.file(path, dataUrlToUint8Array(dataUrl));
    fileCount += 1;
    await tick(`Bản đồ ${i + 1}/${ROOM_ORDER.length}: ${room.title}`);
  }

  // 2. Characters
  for (const id of CHARACTER_IDS) {
    zip.file(`${prefix}characters/${id}.png`, renderCharacterSprite(id));
    fileCount += 1;
    await tick(`Nhân vật: ${id}`);
  }

  // 3. Objects & scenery
  for (const id of OBJECT_IDS) {
    zip.file(`${prefix}objects/${id}.png`, renderObjectTexture(id));
    fileCount += 1;
    await tick(`Vật thể: ${id}`);
  }

  // 4. Portraits (SVG + PNG)
  const moodForPortrait: Partial<Record<PortraitId, PortraitMood>> = {
    linh_gac: 'stern',
    linh_nhat: 'hostile',
    ke_dom_ngo: 'hostile',
    chi_hanh: 'hopeful',
    narrator: 'hopeful',
  };
  for (const id of PORTRAIT_IDS) {
    const rawSvg = renderToStaticMarkup(
      React.createElement(PortraitArt, {
        portrait: id,
        mood: moodForPortrait[id] ?? 'neutral',
        gender: gameState.gender,
      })
    );
    const svgText = normalizeStandaloneSvg(rawSvg, 256, '#13110F');
    zip.file(`${prefix}portraits/${id}.svg`, svgText);
    fileCount += 1;
    const pngBytes = await svgToPngBytes(svgText, 256);
    if (pngBytes) {
      zip.file(`${prefix}portraits/${id}.png`, pngBytes);
      fileCount += 1;
    }
    await tick(`Chân dung: ${id}`);
  }

  // 5. Inventory item sketches (SVG + PNG)
  for (const sketchType of ITEM_SKETCH_TYPES) {
    const rawSvg = renderToStaticMarkup(
      React.createElement(ItemSketchArt, { sketchType })
    );
    const svgText = normalizeStandaloneSvg(rawSvg, 192, '#181512');
    zip.file(`${prefix}items/${sketchType}.svg`, svgText);
    fileCount += 1;
    const pngBytes = await svgToPngBytes(svgText, 192);
    if (pngBytes) {
      zip.file(`${prefix}items/${sketchType}.png`, pngBytes);
      fileCount += 1;
    }
    await tick(`Vật phẩm: ${sketchType}`);
  }

  // 6. Ground & wall tiles
  for (const id of TILE_IDS) {
    zip.file(`${prefix}tiles/${id}.png`, renderTileTexture(id));
    fileCount += 1;
    await tick(`Ô nền/tường: ${id}`);
  }

  return { fileCount, done };
}

export async function exportAllTexturesZip(options: {
  gameState: GameStateSnapshot;
  onProgress?: (done: number, total: number, label: string) => void;
}): Promise<{ blob: Blob; filename: string; fileCount: number }> {
  const { gameState, onProgress } = options;
  const zip = new JSZip();

  const total =
    ROOM_ORDER.length +
    CHARACTER_IDS.length +
    OBJECT_IDS.length +
    PORTRAIT_IDS.length +
    ITEM_SKETCH_TYPES.length +
    TILE_IDS.length +
    1;

  const { fileCount: texCount } = await addAllTexturesToZip({
    zip,
    gameState,
    onProgress,
    totalOverride: total,
    startDone: 0,
  });

  // README
  zip.file('README_textures.txt', buildReadmeText());
  onProgress?.(total, total, 'Đang nén gói tài nguyên (.zip)...');
  await new Promise<void>((r) => window.setTimeout(r, 0));

  const blob = await zip.generateAsync({ type: 'blob' });
  return { blob, filename: TEXTURE_PACK_FILENAME, fileCount: texCount + 1 };
}
