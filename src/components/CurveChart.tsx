import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ComposedChart, Line, Scatter, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { useExplorer } from '../store/useExplorer';
import { sampleCurve, continuous, discrete } from '../lib/math';
import { colorForIndex } from '../lib/colors';
import { Card, StatBadge } from './ui';
import { Activity, Maximize2, Minimize2 } from 'lucide-react';

/**
 * 主图：当前 n 散点（整数 t） + 可选极限曲线（红色实线）
 * - Y 轴上限基于所有可见数据（散点 + 极限曲线每一个采样点）的最大值计算，保证完整显示
 * - Y 轴上限使用 rAF 指数插值平滑过渡，不跳跃
 * - 支持全屏切换（Esc 退出）
 */
export function CurveChart() {
  const { P0, r, n, tMax, nList, showLimit, yScale } = useExplorer();
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [fullscreen, setFullscreen] = useState(false);

  const LIMIT_PTS = 200;

  const sampleAtIntegers = (nn: number) => {
    const pts: { t: number; y: number }[] = [];
    for (let t = 0; t <= tMax; t++) {
      pts.push({ t, y: discrete(P0, r, nn, t) });
    }
    return pts;
  };

  const { scatterSeries, limitData, colorMap, labels, keys, dataYMax } = useMemo(() => {
    const keys: string[] = [];
    const colorMap: Record<string, string> = {};
    const labels: Record<string, string> = {};
    let dataYMax = 0;

    // 对比 n
    const scatterSeries = nList.map((nn, i) => {
      const key = `n${nn}`;
      keys.push(key);
      colorMap[key] = colorForIndex(i, nList.length);
      labels[key] = `n=${nn}`;
      const data = sampleAtIntegers(nn);
      for (const p of data) if (p.y > dataYMax) dataYMax = p.y;
      return { key, color: colorMap[key], data };
    });

    // 当前 n
    const currentKey = 'current';
    keys.push(currentKey);
    colorMap[currentKey] = 'rgb(var(--accent))';
    labels[currentKey] = `当前 n=${n}`;
    const currentData = sampleAtIntegers(n);
    for (const p of currentData) if (p.y > dataYMax) dataYMax = p.y;
    scatterSeries.push({ key: currentKey, color: colorMap[currentKey], data: currentData });

    // 极限曲线（连续实线）
    let limitData: { t: number; limit: number }[] = [];
    if (showLimit && !hidden.has('limit')) {
      keys.push('limit');
      colorMap.limit = 'rgb(var(--limit))';
      labels.limit = '极限 e^(rt)';
      limitData = sampleCurve(P0, r, Infinity, Math.max(tMax, 0.0001), LIMIT_PTS).map((p) => ({
        t: p.t,
        limit: p.y,
      }));
      for (const p of limitData) if (p.limit > dataYMax) dataYMax = p.limit;
    } else if (showLimit) {
      // 即便隐藏也保留 legend 入口
      keys.push('limit');
      colorMap.limit = 'rgb(var(--limit))';
      labels.limit = '极限 e^(rt)';
    }

    return { scatterSeries, limitData, colorMap, labels, keys, dataYMax };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [P0, r, n, tMax, nList, showLimit, hidden]);

  // ===== Y 轴上限平滑过渡 =====
  // 留 15% 顶部 buffer，保证极限曲线尾部和散点都能完整显示
  const yTarget = Math.max(dataYMax * 1.15, P0 * 1.2, 1);
  const [yDisplay, setYDisplay] = useState<number>(yTarget);
  const yDisplayRef = useRef(yDisplay);
  const yTargetRef = useRef(yTarget);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    yTargetRef.current = yTarget;
    if (rafRef.current != null) return;

    const tick = () => {
      const cur = yDisplayRef.current;
      const tgt = yTargetRef.current;
      const diff = tgt - cur;
      if (Math.abs(diff) / Math.max(tgt, 1e-9) < 0.002) {
        yDisplayRef.current = tgt;
        setYDisplay(tgt);
        rafRef.current = null;
        return;
      }
      const next = cur + diff * 0.14;
      yDisplayRef.current = next;
      setYDisplay(next);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [yTarget]);

  useEffect(() => () => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
  }, []);

  // KPIs
  const yCurrent = discrete(P0, r, n, tMax);
  const yLimit = continuous(P0, r, tMax);
  const absErr = Math.abs(yCurrent - yLimit);
  const relErr = yLimit > 0 ? absErr / yLimit : 0;

  const toggleKey = (k: string) => {
    setHidden((prev) => {
      const ns = new Set(prev);
      if (ns.has(k)) ns.delete(k); else ns.add(k);
      return ns;
    });
  };

  // 全屏时 Esc 退出
  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen]);

  // 普通态下也让图表撑满可视区剩余高度（减去 Header + KPI + legend + padding）
  const chartHeight = fullscreen ? 'calc(100vh - 260px)' : 'clamp(380px, calc(100vh - 280px), 720px)';

  const content = (
    <Card
      title="函数图像"
      icon={<Activity className="w-4 h-4 text-accent" />}
      action={
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-muted tnum">
            t ∈ [0, {tMax}] · n = {n}
          </span>
          <button
            onClick={() => setFullscreen((v) => !v)}
            className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-border bg-panel-2 hover:bg-accent/10 hover:border-accent/40 hover:text-accent text-muted transition"
            title={fullscreen ? '退出全屏（Esc）' : '全屏'}
          >
            {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      }
    >
      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
        <StatBadge label={`f(${tMax}) · n=${n}`} value={yCurrent.toFixed(4)} color="accent" />
        <StatBadge label={`P₀·e^(r·t)`} value={yLimit.toFixed(4)} color="limit" />
        <StatBadge label="绝对误差" value={absErr.toExponential(2)} color="muted" />
        <StatBadge
          label="相对误差"
          value={`${(relErr * 100).toFixed(3)}%`}
          color={relErr < 0.01 ? 'ok' : 'muted'}
        />
      </div>

      <div style={{ height: chartHeight }} className="fade-in">
        <ResponsiveContainer>
          <ComposedChart margin={{ top: 16, right: 32, left: 12, bottom: 12 }}>
            <CartesianGrid stroke="rgb(var(--border))" strokeDasharray="3 4" opacity={0.4} />
            <XAxis
              dataKey="t"
              type="number"
              domain={[0, Math.max(tMax, 1)]}
              ticks={Array.from({ length: tMax + 1 }, (_, i) => i)}
              allowDecimals={false}
              tickFormatter={(v) => String(v)}
              stroke="rgb(var(--muted))"
              fontSize={11}
              label={{ value: 't', position: 'insideBottomRight', offset: -2, fill: 'rgb(var(--muted))', fontSize: 11 }}
            />
            <YAxis
              dataKey="y"
              type="number"
              stroke="rgb(var(--muted))"
              fontSize={11}
              scale={yScale}
              domain={
                yScale === 'log'
                  ? [Math.max(P0 * 0.5, 0.01), Math.max(yDisplay, P0 * 2)]
                  : [0, yDisplay]
              }
              allowDataOverflow
              tickFormatter={(v) => formatY(Number(v))}
              label={{ value: 'f(t)', angle: -90, position: 'insideLeft', fill: 'rgb(var(--muted))', fontSize: 11 }}
            />
            <Tooltip
              cursor={{ stroke: 'rgb(var(--accent))', strokeOpacity: 0.3, strokeWidth: 1 }}
              content={<CustomTooltip colorMap={colorMap} labels={labels} />}
            />

            {/* 极限连续曲线（红色实线） */}
            {showLimit && !hidden.has('limit') && limitData.length > 0 && (
              <Line
                data={limitData}
                dataKey="limit"
                type="monotone"
                stroke={colorMap.limit}
                strokeWidth={2.4}
                dot={false}
                isAnimationActive={false}
              />
            )}

            {/* 对比 n 的散点 */}
            {scatterSeries
              .filter((s) => s.key !== 'current')
              .map((s) =>
                hidden.has(s.key) ? null : (
                  <Scatter
                    key={s.key}
                    name={labels[s.key]}
                    data={s.data}
                    fill={s.color}
                    shape="circle"
                    legendType="none"
                    isAnimationActive={false}
                  />
                ),
              )}

            {/* 当前 n 散点 */}
            {!hidden.has('current') && (
              <Scatter
                key="current"
                name={labels.current}
                data={scatterSeries.find((s) => s.key === 'current')?.data ?? []}
                fill={colorMap.current}
                stroke="white"
                strokeWidth={1.4}
                shape="circle"
                legendType="none"
                isAnimationActive={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* legend */}
      {keys.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {keys.map((k) => {
            const off = hidden.has(k);
            const isCurrent = k === 'current';
            const isLimit = k === 'limit';
            return (
              <button
                key={k}
                onClick={() => toggleKey(k)}
                className={`inline-flex items-center gap-1.5 h-6 px-2 rounded-md border text-[11px] font-medium transition ${
                  off
                    ? 'opacity-40 border-border bg-panel-2 text-muted hover:opacity-70'
                    : 'border-border bg-panel-2/70 hover:brightness-110'
                }`}
                style={!off ? { color: colorMap[k], borderColor: `${colorMap[k]}66` } : undefined}
                title={off ? '点击显示' : '点击隐藏'}
              >
                <span
                  className="inline-block w-2 h-2 rounded-full"
                  style={{ background: colorMap[k], opacity: off ? 0.4 : 1 }}
                />
                {labels[k]}
                {isCurrent && <span className="text-[9px] px-1 rounded bg-accent/15 text-accent ml-0.5">活动</span>}
                {isLimit && <span className="text-[9px] px-1 rounded bg-limit/15 text-limit ml-0.5">极限</span>}
              </button>
            );
          })}
        </div>
      )}
    </Card>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-50 bg-bg/95 backdrop-blur-md overflow-auto p-4 sm:p-6">
        <div className="max-w-[1600px] mx-auto">{content}</div>
      </div>
    );
  }
  return content;
}

function formatY(v: number): string {
  if (Math.abs(v) >= 1e6) return v.toExponential(1);
  if (Math.abs(v) >= 100) return v.toFixed(0);
  if (Math.abs(v) >= 10) return v.toFixed(1);
  return v.toFixed(2);
}

function CustomTooltip({ active, payload, colorMap, labels }: any) {
  if (!active || !payload || !payload.length) return null;
  const items = payload
    .filter((p: any) => p.payload != null)
    .map((p: any) => ({
      key: p.name ?? p.dataKey,
      color: colorMap[mapName(p.name)] ?? p.fill ?? p.stroke,
      label: labels[mapName(p.name)] ?? p.name,
      t: p.payload.t,
      y: p.payload.y ?? p.payload.limit,
    }));
  if (!items.length) return null;
  const sorted = items.sort((a: any, b: any) => b.y - a.y);
  const tVal = sorted[0].t;
  return (
    <div className="rounded-xl2 bg-panel/95 backdrop-blur-xl border border-border shadow-soft text-xs p-3 min-w-[200px]">
      <div className="text-muted mb-2 tnum text-[11px] pb-2 border-b border-border">
        t = <span className="font-mono font-medium text-fg">{Number(tVal).toFixed(0)}</span>
      </div>
      <div className="space-y-1">
        {sorted.map((it: any, i: number) => (
          <div key={i} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 min-w-0">
              <span
                className="inline-block w-2 h-2 rounded-full shrink-0"
                style={{ background: it.color }}
              />
              <span className="text-fg/80 text-[11px] truncate">{it.label}</span>
            </span>
            <span
              className="tnum font-medium font-mono text-[11px]"
              style={{ color: it.color }}
            >
              {Number(it.y).toFixed(4)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function mapName(name: string | undefined): string {
  if (!name) return '';
  if (name.startsWith('当前')) return 'current';
  if (name.startsWith('极限')) return 'limit';
  const m = name.match(/n=(\d+)/);
  if (m) return `n${m[1]}`;
  return name;
}
