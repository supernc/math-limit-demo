import { useEffect, useRef, useState } from 'react';
import { Play, Pause, SlidersHorizontal, Sparkles, Plus, X, Layers } from 'lucide-react';
import { useExplorer } from '../store/useExplorer';
import { Card, NumberInput, Slider, Switch, Button, Segmented, SectionLabel } from './ui';
import { colorForIndex } from '../lib/colors';

export function ParamPanel() {
  const s = useExplorer();
  const [nInput, setNInput] = useState<number>(2);

  const addCompare = (v: number) => {
    const vv = Math.max(1, Math.min(1000, Math.round(v)));
    if (s.nList.length >= 6) return; // 防止图表过挤
    s.addN(vv);
  };

  // 动画：n 从 1 → 100 单向扫描，到 100 停止（不循环）
  const raf = useRef<number | null>(null);
  const startTs = useRef<number>(0);

  useEffect(() => {
    if (!s.playing) {
      if (raf.current) cancelAnimationFrame(raf.current);
      return;
    }
    const minN = 1;
    const maxN = 100;
    // 如果播放时 n 已经在 100，重置到 1 重新开始
    const from = s.n >= maxN ? minN : s.n;
    if (s.n >= maxN) useExplorer.setState({ n: minN });

    const baseDuration = 8000; // 1× 速度下从 1 → 100 共 8s
    const fullDuration = baseDuration / s.speed;
    // 根据起点调整总时长（走剩下的比例）
    const remaining = (maxN - from) / (maxN - minN);
    const duration = fullDuration * Math.max(remaining, 0.05);
    startTs.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTs.current;
      const p = Math.min(1, elapsed / duration);
      const n = Math.round(from + p * (maxN - from));
      useExplorer.setState({ n });
      if (p >= 1) {
        // 到终点停止
        useExplorer.setState({ n: maxN, playing: false });
        raf.current = null;
        return;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.playing, s.speed]);

  return (
    <Card
      title="参数控制"
      icon={<SlidersHorizontal className="w-4 h-4 text-accent" />}
      action={<span className="text-[10px] text-muted tracking-wider">LIVE</span>}
    >
      <div className="space-y-6">
        {/* ===== 模型参数 ===== */}
        <section className="space-y-4">
          <SectionLabel>模型参数</SectionLabel>

          <Field label="初始值 P₀" hint="范围 0.01 – 10000">
            <NumberInput value={s.P0} onChange={s.setP0} min={0.01} max={10000} step={0.1} />
          </Field>

          <Field
            label={
              <span className="flex items-center gap-1.5">
                增长率 <span className="font-mono">r</span>
              </span>
            }
            hint="0.01 – 1.00（年化）"
          >
            <NumberInput value={s.r} onChange={s.setR} min={0.01} max={1} step={0.01} />
          </Field>

          <Field
            label={
              <span>
                时间窗 <span className="font-mono">t</span> ∈{' '}
                <span className="tnum font-semibold text-accent">[0, {s.tMax}]</span>
              </span>
            }
            hint="观察曲线延伸的时间范围（0 – 10）"
          >
            <Slider min={0} max={10} step={1} value={s.tMax} onChange={s.setTMax} />
          </Field>
        </section>

        <div className="divider" />

        {/* ===== 动画扫描 ===== */}
        <section className="space-y-3">
          <SectionLabel icon={<Sparkles className="w-3 h-3" />}>动画扫描</SectionLabel>

          <Field
            label={
              <span className="flex items-center gap-1">
                当前 <span className="font-mono">n</span> ={' '}
                <span className="tnum font-semibold text-accent">{s.n}</span>
              </span>
            }
            hint="整数，1 起步；动画播放时从 1 递增到 100 停止"
          >
            <NumberInput
              value={s.n}
              onChange={(v) => s.setN(Math.max(1, Math.min(100, Math.round(v))))}
              min={1}
              max={100}
              step={1}
            />
          </Field>

          <div className="flex items-center flex-wrap gap-2">
            <Button
              size="sm"
              variant={s.playing ? 'primary' : 'outline'}
              onClick={() => s.setPlaying(!s.playing)}
            >
              {s.playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {s.playing ? '暂停' : s.n >= 100 ? '重放' : '播放'}
            </Button>

            <Segmented
              value={s.speed}
              onChange={(v) => s.setSpeed(v)}
              options={[
                { label: '0.5×', value: 0.5 },
                { label: '1×', value: 1 },
                { label: '2×', value: 2 },
                { label: '4×', value: 4 },
              ]}
            />
          </div>

          <div className="text-[11px] text-muted tnum leading-relaxed">
            n: 1 → 100（单向，到 100 自动停止）
          </div>
        </section>

        <div className="divider" />

        {/* ===== 对比叠加 ===== */}
        <section className="space-y-3">
          <SectionLabel icon={<Layers className="w-3 h-3" />}>
            对比叠加
            {s.nList.length > 0 && (
              <span className="ml-1.5 text-[10px] text-muted tnum">
                ({s.nList.length}/6)
              </span>
            )}
          </SectionLabel>

          {/* 自定义添加 */}
          <div className="flex items-center gap-2">
            <div className="flex-1 min-w-0">
              <NumberInput
                value={nInput}
                onChange={(v) => setNInput(Math.max(1, Math.min(1000, Math.round(v))))}
                min={1}
                max={1000}
                step={1}
              />
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => addCompare(nInput)}
              disabled={s.nList.length >= 6 || s.nList.includes(nInput)}
            >
              <Plus className="w-3.5 h-3.5" />
              添加
            </Button>
          </div>

          {/* 已添加 chips */}
          {s.nList.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {s.nList.map((nn, i) => {
                const color = colorForIndex(i, s.nList.length);
                return (
                  <span
                    key={nn}
                    className="inline-flex items-center gap-1 h-6 pl-2 pr-1 rounded-md border text-[11px] font-medium tnum"
                    style={{ color, borderColor: `${color}66`, background: `${color}14` }}
                  >
                    <span
                      className="inline-block w-1.5 h-1.5 rounded-full"
                      style={{ background: color }}
                    />
                    n={nn}
                    <button
                      onClick={() => s.removeN(nn)}
                      className="inline-flex items-center justify-center w-4 h-4 rounded hover:bg-white/10 transition ml-0.5"
                      title="移除"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                );
              })}
              <button
                onClick={s.clearNList}
                className="h-6 px-2 rounded-md border border-border bg-panel-2 hover:border-limit/40 hover:text-limit text-[11px] text-muted transition"
                title="清空全部对比 n"
              >
                清空
              </button>
            </div>
          ) : (
            <div className="text-[10px] text-muted/80 leading-relaxed">
              添加若干 n 值同时叠加到图中，观察散点如何随 n 增大逐渐贴近红色极限曲线
            </div>
          )}
        </section>

        <div className="divider" />

        {/* ===== 显示设置 ===== */}
        <section className="space-y-3">
          <SectionLabel>显示设置</SectionLabel>

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-medium">极限曲线 e^(r·t)</div>
              <div className="text-xs text-muted">红色实线，收敛目标</div>
            </div>
            <Switch checked={s.showLimit} onChange={s.toggleLimit} />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-medium">Y 轴坐标</div>
              <div className="text-xs text-muted">大 r / 长 t 时切换到 log</div>
            </div>
            <Segmented
              value={s.yScale}
              onChange={(v) => s.setYScale(v)}
              options={[
                { label: 'linear', value: 'linear' },
                { label: 'log', value: 'log' },
              ]}
            />
          </div>
        </section>
      </div>
    </Card>
  );
}

function Field({
  label, hint, children,
}: { label: React.ReactNode; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <label className="text-sm font-medium text-fg">{label}</label>
      </div>
      {children}
      {hint && <div className="text-[10px] text-muted mt-1">{hint}</div>}
    </div>
  );
}
