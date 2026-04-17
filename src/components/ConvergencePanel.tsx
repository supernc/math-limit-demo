import { useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine,
} from 'recharts';
import { useExplorer } from '../store/useExplorer';
import { logspace, maxError } from '../lib/math';
import { Card } from './ui';
import { TrendingDown } from 'lucide-react';

export function ConvergencePanel() {
  const { P0, r, tMax, n } = useExplorer();

  const data = useMemo(() => {
    const ns = logspace(1, 500, 40).map((x) => Math.round(x));
    // 去重
    const uniq = Array.from(new Set(ns));
    return uniq.map((nn) => {
      const err = maxError(P0, r, nn, tMax, 160);
      return {
        n: nn,
        err: err > 1e-12 ? err : 1e-12,
        logN: Math.log10(nn),
        logErr: Math.log10(err > 1e-12 ? err : 1e-12),
      };
    });
  }, [P0, r, tMax]);

  return (
    <Card
      title="收敛速度 · |f_n(t) − e^(rt)| 的最大误差"
      icon={<TrendingDown className="w-4 h-4 text-accent" />}
      action={
        <span className="text-xs text-muted">对数坐标 · 斜率 ≈ −1 表示 O(1/n) 收敛</span>
      }
    >
      <div className="h-[220px]">
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="rgb(var(--border))" strokeDasharray="3 4" opacity={0.4} />
            <XAxis
              dataKey="logN"
              type="number"
              domain={['dataMin', 'dataMax']}
              tickFormatter={(v) => `10^${Number(v).toFixed(1)}`}
              stroke="rgb(var(--muted))"
              fontSize={10}
              label={{ value: 'log₁₀ n', position: 'insideBottomRight', offset: -4, fill: 'rgb(var(--muted))', fontSize: 10 }}
            />
            <YAxis
              dataKey="logErr"
              stroke="rgb(var(--muted))"
              fontSize={10}
              tickFormatter={(v) => `10^${Number(v).toFixed(1)}`}
              label={{ value: 'log₁₀ err', angle: -90, position: 'insideLeft', fill: 'rgb(var(--muted))', fontSize: 10 }}
            />
            <Tooltip
              contentStyle={{ background: 'rgb(var(--panel))', border: '1px solid rgb(var(--border))', borderRadius: 8, fontSize: 12 }}
              formatter={(_v: any, _k: any, p: any) => {
                const row = p.payload;
                return [row.err.toExponential(2), `n=${row.n}`];
              }}
              labelFormatter={() => ''}
            />
            <Line type="monotone" dataKey="logErr" stroke="rgb(var(--accent))" strokeWidth={2} dot={{ r: 2 }} isAnimationActive={false} />
            <ReferenceLine x={Math.log10(n)} stroke="rgb(var(--limit))" strokeDasharray="4 4" label={{ value: `n=${n}`, position: 'top', fill: 'rgb(var(--limit))', fontSize: 10 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
