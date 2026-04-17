// n 值映射到颜色：冷→暖，n 越大越暖，最终极限是 limit 色（在别处处理）
// 使用 HSL 插值
const PALETTE = [
  '#6366F1', // indigo
  '#22D3EE', // cyan
  '#34D399', // emerald
  '#A3E635', // lime
  '#FBBF24', // amber
  '#FB923C', // orange
];

export function colorForIndex(i: number, total: number): string {
  if (total <= 1) return PALETTE[0];
  const t = i / (total - 1); // 0..1
  const idx = t * (PALETTE.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.min(PALETTE.length - 1, lo + 1);
  const f = idx - lo;
  return mixHex(PALETTE[lo], PALETTE[hi], f);
}

function mixHex(a: string, b: string, t: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const r = Math.round(ca[0] + (cb[0] - ca[0]) * t);
  const g = Math.round(ca[1] + (cb[1] - ca[1]) * t);
  const bl = Math.round(ca[2] + (cb[2] - ca[2]) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

function hexToRgb(hex: string): [number, number, number] {
  const m = hex.replace('#', '');
  return [
    parseInt(m.slice(0, 2), 16),
    parseInt(m.slice(2, 4), 16),
    parseInt(m.slice(4, 6), 16),
  ];
}
