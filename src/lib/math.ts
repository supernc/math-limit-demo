// 离散 → 连续增长的数学工具
// f_n(t) = P0 * (1 + r/n)^(n*t)
// lim_{n->inf} f_n(t) = P0 * e^(r*t)

export function discrete(P0: number, r: number, n: number, t: number): number {
  if (n <= 0) return P0;
  return P0 * Math.pow(1 + r / n, n * t);
}

export function continuous(P0: number, r: number, t: number): number {
  return P0 * Math.exp(r * t);
}

/** 生成一条连续曲线（n 可为有限数或 Infinity） */
export function sampleCurve(
  P0: number,
  r: number,
  n: number,
  tMax: number,
  samples = 200,
): { t: number; y: number }[] {
  const data: { t: number; y: number }[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * tMax;
    const y = Number.isFinite(n) ? discrete(P0, r, n, t) : continuous(P0, r, t);
    data.push({ t, y });
  }
  return data;
}

/**
 * 离散阶梯数据：在 k/n 的整数时间点上跳变
 * 返回以 t 为 x、y 为阶梯值的序列（用 Recharts type="stepAfter" 渲染）
 */
export function stepSeries(
  P0: number,
  r: number,
  n: number,
  tMax: number,
): { t: number; y: number }[] {
  if (!Number.isFinite(n) || n <= 0) return [];
  const factor = 1 + r / n;
  const totalSteps = Math.ceil(tMax * n);
  const data: { t: number; y: number }[] = [];
  for (let k = 0; k <= totalSteps; k++) {
    const t = Math.min(k / n, tMax);
    data.push({ t, y: P0 * Math.pow(factor, k) });
  }
  // 保证 x 覆盖到 tMax
  if (data[data.length - 1].t < tMax) {
    data.push({ t: tMax, y: data[data.length - 1].y });
  }
  return data;
}

/** 在 [0, tMax] 上 |f_n(t) - P0*e^(rt)| 的最大值（近似） */
export function maxError(P0: number, r: number, n: number, tMax: number, samples = 200): number {
  let m = 0;
  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * tMax;
    const err = Math.abs(discrete(P0, r, n, t) - continuous(P0, r, t));
    if (err > m) m = err;
  }
  return m;
}

/** 生成一组 n 值用于误差 vs n 曲线（对数等距） */
export function logspace(min: number, max: number, count: number): number[] {
  const a = Math.log(min);
  const b = Math.log(max);
  const arr: number[] = [];
  for (let i = 0; i < count; i++) {
    arr.push(Math.exp(a + (i * (b - a)) / (count - 1)));
  }
  return arr;
}

export const PRESET_N = [1, 2, 6, 12, 52, 365];
