import type { GameAssetKey, GameHudStyle, VisualStyleId } from '../types/lab';

export interface PresetStyleMeta {
  id: VisualStyleId;
  title: string;
  shortDesc: string;
  accentHex: string;
  defaultHudText: string;
  defaultHudAccent: string;
  defaultHudScrim: boolean;
  promptTemplate: string;
}

export const PRESET_STYLES: PresetStyleMeta[] = [
  {
    id: 'ice-tech',
    title: 'Зимний техно-парк',
    shortDesc: 'Светлое морозное небо, геометрические ёлки по краям и бирюзовые огни.',
    accentHex: '#06B8BE',
    defaultHudText: '#182834',
    defaultHudAccent: '#048085',
    defaultHudScrim: false,
    promptTemplate:
      '2D cozy winter New Year game arena background, vertical 5:6 format, light frosted snowy sky and bright open center, geometric pine trees only along bottom left and right edges, subtle teal and gold festive lanterns at top corners, NO characters, NO gifts, NO text.',
  },
  {
    id: 'pixel-party',
    title: 'Новогодняя ночь 8-bit',
    shortDesc: 'Тёмное звёздное небо, пиксельные ёлочки и яркие золотые искорки.',
    accentHex: '#F4C914',
    defaultHudText: '#FFFFFF',
    defaultHudAccent: '#F4C914',
    defaultHudScrim: true,
    promptTemplate:
      '2D retro pixel-art New Year game arena background, vertical 5:6 format, deep starry pine-navy night sky, cozy pixel pine trees at left and right borders, snowy ground strip at the very bottom, clean dark empty middle sky for falling items, NO characters, NO text.',
  },
  {
    id: 'future-signal',
    title: 'Северное сияние',
    shortDesc: 'Глубокий хвойный фон с мягкими дугами сияния и золотыми звёздами.',
    accentHex: '#048085',
    defaultHudText: '#FFFFFF',
    defaultHudAccent: '#F4C914',
    defaultHudScrim: true,
    promptTemplate:
      '2D modern minimalist New Year game background, vertical 5:6 format, deep Nordic pine teal night sky with gentle aurora wave ribbons at the top and snow hill at the bottom, unobstructed calm center area for falling gifts, NO characters, NO text.',
  },
];

function drawSnowflakeGeometric(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  lineWidth: number,
  alpha: number,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.globalAlpha = alpha;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.58);
    ctx.lineTo(-radius * 0.22, -radius * 0.78);
    ctx.moveTo(0, -radius * 0.58);
    ctx.lineTo(radius * 0.22, -radius * 0.78);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGeometricPine(
  ctx: CanvasRenderingContext2D,
  cx: number,
  bottomY: number,
  width: number,
  height: number,
  colors: [string, string, string],
  alpha: number,
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const tiers = [
    { topY: bottomY - height, baseY: bottomY - height * 0.52, halfW: width * 0.28, color: colors[0] },
    { topY: bottomY - height * 0.72, baseY: bottomY - height * 0.26, halfW: width * 0.4, color: colors[1] },
    { topY: bottomY - height * 0.42, baseY: bottomY, halfW: width * 0.5, color: colors[2] },
  ];
  for (const t of tiers) {
    ctx.beginPath();
    ctx.moveTo(cx, t.topY);
    ctx.lineTo(cx + t.halfW, t.baseY);
    ctx.lineTo(cx - t.halfW, t.baseY);
    ctx.closePath();
    ctx.fillStyle = t.color;
    ctx.fill();
  }
  ctx.fillStyle = '#F4C914';
  ctx.beginPath();
  ctx.arc(cx, bottomY - height - 8, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

const bgCache = new Map<string, string>();
const spriteCache = new Map<string, string>();

export function generatePresetBackground(styleId: VisualStyleId, variant: 'A' | 'B' = 'A'): string {
  const key = `arena-v1-${styleId}-${variant}`;
  const cached = bgCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const W = 900;
  const H = 1080;

  if (styleId === 'ice-tech') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, variant === 'A' ? '#D7EEF6' : '#C9E7F2');
    grad.addColorStop(0.6, '#F4FAFD');
    grad.addColorStop(1, '#DCEEF5');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Snow drift at bottom
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(0, H - 96);
    ctx.quadraticCurveTo(W * 0.3, H - 128, W * 0.58, H - 94);
    ctx.quadraticCurveTo(W * 0.82, H - 68, W, H - 102);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    drawGeometricPine(ctx, 110, H - 78, 155, 220, ['#06B8BE', '#059CA1', '#048085'], 0.34);
    drawGeometricPine(ctx, W - 110, H - 82, 175, 250, ['#06B8BE', '#059CA1', '#048085'], 0.32);

    drawSnowflakeGeometric(ctx, 125, 195, 42, '#06B8BE', 3, 0.3);
    drawSnowflakeGeometric(ctx, W - 125, 210, 46, '#048085', 3, 0.25);
    drawSnowflakeGeometric(ctx, W / 2, 155, 26, '#F4C914', 2.5, 0.4);
  } else if (styleId === 'pixel-party') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, variant === 'A' ? '#13212E' : '#112734');
    grad.addColorStop(0.65, '#1D3344');
    grad.addColorStop(1, '#152836');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Stars
    for (let i = 0; i < 38; i++) {
      const sx = ((i * 197 + 41) % (W - 80)) + 40;
      const sy = ((i * 131 + 29) % (H - 320)) + 60;
      ctx.fillStyle = i % 4 === 0 ? '#F4C914' : '#E5F2F6';
      ctx.globalAlpha = i % 3 === 0 ? 0.65 : 0.32;
      const s = i % 5 === 0 ? 5 : 3;
      ctx.fillRect(sx, sy, s, s);
    }
    ctx.globalAlpha = 1;

    // Snow bottom track
    ctx.fillStyle = '#E5F2F6';
    ctx.fillRect(0, H - 84, W, 84);
    ctx.fillStyle = '#06B8BE';
    ctx.fillRect(0, H - 88, W, 6);

    drawGeometricPine(ctx, 108, H - 84, 145, 205, ['#06B8BE', '#059CA1', '#048085'], 0.72);
    drawGeometricPine(ctx, W - 108, H - 84, 165, 230, ['#06B8BE', '#059CA1', '#048085'], 0.72);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#0F2330');
    grad.addColorStop(0.55, variant === 'A' ? '#173E4D' : '#144956');
    grad.addColorStop(1, '#122937');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Aurora waves
    ctx.save();
    for (let w = 0; w < 3; w++) {
      ctx.strokeStyle = w === 1 ? '#F4C914' : '#06B8BE';
      ctx.lineWidth = 4;
      ctx.globalAlpha = w === 0 ? 0.5 : 0.28;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 12) {
        const y = 165 + w * 28 + Math.sin(x * 0.008 + w) * 24;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = '#E5F2F6';
    ctx.beginPath();
    ctx.moveTo(0, H - 84);
    ctx.quadraticCurveTo(W / 2, H - 114, W, H - 84);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    drawGeometricPine(ctx, 100, H - 80, 140, 200, ['#06B8BE', '#048085', '#182834'], 0.78);
    drawGeometricPine(ctx, W - 100, H - 80, 155, 220, ['#06B8BE', '#048085', '#182834'], 0.78);
  }

  const dataUrl = canvas.toDataURL('image/png');
  bgCache.set(key, dataUrl);
  return dataUrl;
}

export function generateDefaultSprite(
  key: Exclude<GameAssetKey, 'background'>,
  styleId: VisualStyleId = 'ice-tech',
): string {
  const cacheKey = `sprite-v1-${key}-${styleId}`;
  const cached = spriteCache.get(cacheKey);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 240;
  canvas.height = 240;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.clearRect(0, 0, 240, 240);

  if (key === 'hero') {
    // Festive Snowman-catcher holding a wide gift basket
    // Body
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#182834';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(120, 146, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.beginPath();
    ctx.arc(120, 78, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cozy hat
    ctx.fillStyle = styleId === 'pixel-party' ? '#F4C914' : '#06B8BE';
    ctx.beginPath();
    ctx.moveTo(86, 58);
    ctx.lineTo(120, 16);
    ctx.lineTo(154, 58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(120, 16, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes & carrot nose
    ctx.fillStyle = '#182834';
    ctx.beginPath();
    ctx.arc(107, 75, 4.5, 0, Math.PI * 2);
    ctx.arc(133, 75, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.moveTo(120, 80);
    ctx.lineTo(138, 86);
    ctx.lineTo(120, 91);
    ctx.closePath();
    ctx.fill();

    // Scarf
    ctx.fillStyle = '#E11D48';
    ctx.fillRect(88, 104, 64, 15);
    ctx.strokeRect(88, 104, 64, 15);

    // Wide wooden sled/basket in front for catching gifts
    ctx.fillStyle = '#D97706';
    ctx.beginPath();
    ctx.roundRect(42, 162, 156, 46, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F4C914';
    ctx.fillRect(48, 174, 144, 10);
  } else if (key === 'gift') {
    // Glowing wrapped gift box
    ctx.fillStyle = '#E11D48';
    ctx.strokeStyle = '#182834';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(52, 74, 136, 122, 18);
    ctx.fill();
    ctx.stroke();

    // Lid
    ctx.fillStyle = '#F43F5E';
    ctx.beginPath();
    ctx.roundRect(42, 56, 156, 36, 12);
    ctx.fill();
    ctx.stroke();

    // Gold vertical & horizontal ribbon
    ctx.fillStyle = '#F4C914';
    ctx.fillRect(106, 56, 28, 140);
    ctx.strokeRect(106, 56, 28, 140);
    ctx.fillRect(52, 124, 136, 24);
    ctx.strokeRect(52, 124, 136, 24);

    // Ribbon bow on top
    ctx.beginPath();
    ctx.ellipse(96, 44, 24, 14, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(144, 44, 24, 14, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Sharp frosty ice hazard crystal
    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = '#0F2940';
    ctx.lineWidth = 6;
    ctx.beginPath();
    const spikes = 8;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? 84 : 48;
      const angle = (i * Math.PI) / spikes - Math.PI / 2;
      const x = 120 + Math.cos(angle) * r;
      const y = 120 + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner ice core
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.arc(120, 120, 26, 0, Math.PI * 2);
    ctx.fill();

    // Warning frown/X eyes so kids immediately spot hazard
    ctx.strokeStyle = '#0F2940';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(106, 112);
    ctx.lineTo(115, 120);
    ctx.moveTo(115, 112);
    ctx.lineTo(106, 120);
    ctx.moveTo(125, 112);
    ctx.lineTo(134, 120);
    ctx.moveTo(134, 112);
    ctx.lineTo(125, 120);
    ctx.stroke();
  }

  const dataUrl = canvas.toDataURL('image/png');
  spriteCache.set(cacheKey, dataUrl);
  return dataUrl;
}

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(r: number, g: number, b: number): number {
  const transform = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * transform(r) + 0.7152 * transform(g) + 0.0722 * transform(b);
}

export async function measureTopHudContrast(
  imageDataUrl: string,
  textHex: string,
  overlayScrim = false,
): Promise<{ ratio: number; level: 'good' | 'ok' | 'low' }> {
  const textRgb = hexToRgb(textHex) ?? [255, 255, 255];
  const textLum = relativeLuminance(textRgb[0], textRgb[1], textRgb[2]);

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const sample = document.createElement('canvas');
        sample.width = 90;
        sample.height = 108;
        const ctx = sample.getContext('2d');
        if (!ctx) {
          resolve({ ratio: 7, level: 'good' });
          return;
        }
        ctx.drawImage(img, 0, 0, 90, 108);
        if (overlayScrim) {
          ctx.fillStyle = 'rgba(18, 28, 38, 0.68)';
          ctx.fillRect(0, 0, 90, 26);
        }
        const data = ctx.getImageData(6, 4, 78, 18).data;
        let lumSum = 0;
        let count = 0;
        for (let i = 0; i < data.length; i += 4) {
          lumSum += relativeLuminance(data[i], data[i + 1], data[i + 2]);
          count++;
        }
        const bgLum = count > 0 ? lumSum / count : 0.2;
        const lighter = Math.max(textLum, bgLum);
        const darker = Math.min(textLum, bgLum);
        const ratio = Number(((lighter + 0.05) / (darker + 0.05)).toFixed(1));
        const level = ratio >= 4.5 ? 'good' : ratio >= 3.0 ? 'ok' : 'low';
        resolve({ ratio, level });
      } catch {
        resolve({ ratio: 6.5, level: 'good' });
      }
    };
    img.onerror = () => resolve({ ratio: 5, level: 'ok' });
    img.src = imageDataUrl;
  });
}

export function getStyleMeta(id: VisualStyleId): PresetStyleMeta {
  return PRESET_STYLES.find((s) => s.id === id) ?? PRESET_STYLES[0];
}

export function encodeHudStyleToken(hud: GameHudStyle): string {
  return `NYL:${hud.hudTextColor}|${hud.hudAccentColor}|${hud.hudBgScrim ? '1' : '0'}`;
}

export function decodeHudStyleToken(raw: string): GameHudStyle | null {
  const trimmed = raw.trim();
  if (!trimmed.startsWith('NYL:')) return null;
  const parts = trimmed.slice(4).split('|');
  if (parts.length < 3) return null;
  const [hudTextColor, hudAccentColor, scrim] = parts;
  if (!/^#[0-9a-fA-F]{6}$/.test(hudTextColor) || !/^#[0-9a-fA-F]{6}$/.test(hudAccentColor)) {
    return null;
  }
  return {
    hudTextColor,
    hudAccentColor,
    hudBgScrim: scrim === '1',
  };
}
