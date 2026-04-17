import { useMemo } from 'react';
import type { ReactElement } from 'react';
import { BookOpen, TrendingUp, Target, Zap } from 'lucide-react';
import { BlockMath, InlineMath } from 'react-katex';
import { Card } from './ui';
import { useExplorer } from '../store/useExplorer';
import { continuous, discrete } from '../lib/math';

/**
 * 洞察与公式卡：
 * - 显示当前函数与极限函数的数学表达
 * - 根据参数给出动态的「观察提示」：复利频率、误差收敛速度、log 建议等
 */
export function InsightPanel() {
  const { P0, r, n, tMax } = useExplorer();

  const currentFormula = `f(t) = ${fmt(P0)} \\cdot \\left(1 + \\frac{${fmt(r)}}{${n}}\\right)^{${n}\\,t}`;
  const limitFormula = `\\lim_{n \\to \\infty} f(t) = ${fmt(P0)} \\cdot e^{${fmt(r)}\\,t}`;

  const insights = useMemo(() => {
    const yC = discrete(P0, r, n, tMax);
    const yL = continuous(P0, r, tMax);
    const absErr = Math.abs(yC - yL);
    const relErr = yL > 0 ? absErr / yL : 0;

    const list: { icon: ReactElement; title: string; desc: React.ReactNode; tone: 'accent' | 'limit' | 'ok' | 'muted' }[] = [];

    // 收敛程度
    if (relErr < 0.001) {
      list.push({
        icon: <Target className="w-3.5 h-3.5" />,
        title: '已近乎收敛',
        desc: (
          <>
            相对误差 <span className="tnum font-mono text-ok">{(relErr * 100).toFixed(3)}%</span> &lt; 0.1%，离散复利
            <InlineMath math={`n=${n}`} />
            与连续极限
            <InlineMath math="e^{rt}" />
            的差距肉眼几乎不可见。
          </>
        ),
        tone: 'ok',
      });
    } else if (relErr < 0.01) {
      list.push({
        icon: <TrendingUp className="w-3.5 h-3.5" />,
        title: '快速逼近中',
        desc: (
          <>
            相对误差 <span className="tnum font-mono text-accent">{(relErr * 100).toFixed(2)}%</span>，已进入 1% 以内。继续提高 <InlineMath math="n" /> 会呈 <InlineMath math="O(1/n)" /> 速度继续收敛。
          </>
        ),
        tone: 'accent',
      });
    } else {
      list.push({
        icon: <TrendingUp className="w-3.5 h-3.5" />,
        title: '离散误差仍明显',
        desc: (
          <>
            当前 <InlineMath math={`n=${n}`} /> 的离散点与连续极限相差
            <span className="tnum font-mono text-limit"> {(relErr * 100).toFixed(2)}%</span>。播放动画，观察 <InlineMath math="n" /> 增大时散点如何贴合红色极限曲线。
          </>
        ),
        tone: 'limit',
      });
    }

    // 复利语义
    const freq = n === 1 ? '年复利' : n === 2 ? '半年复利' : n === 4 ? '季复利' : n === 12 ? '月复利' : n === 52 ? '周复利' : n === 365 ? '日复利' : `每年 ${n} 次`;
    list.push({
      icon: <Zap className="w-3.5 h-3.5" />,
      title: '复利频率语义',
      desc: (
        <>
          <span className="text-accent font-medium">{freq}</span>：本金
          <InlineMath math={`P_0=${fmt(P0)}`} />、年利率
          <InlineMath math={`r=${fmt(r)}`} />，每期计息 <InlineMath math={`r/n=${fmt(r / n)}`} />。
        </>
      ),
      tone: 'accent',
    });

    // log 建议
    const ratio = yL / Math.max(P0, 1e-9);
    if (ratio > 20) {
      list.push({
        icon: <BookOpen className="w-3.5 h-3.5" />,
        title: '建议切换到 log 轴',
        desc: (
          <>
            末端值
            <InlineMath math={`P_0 e^{rT}\\approx ${yL.toFixed(2)}`} /> 约为初值的
            <span className="tnum font-mono text-accent"> {ratio.toFixed(0)}×</span>，线性轴下前段会被压扁。切到 log 轴可看清前几期的相对增长。
          </>
        ),
        tone: 'muted',
      });
    } else {
      list.push({
        icon: <BookOpen className="w-3.5 h-3.5" />,
        title: '核心恒等式',
        desc: (
          <>
            <InlineMath math="\lim_{n \to \infty} \left(1+\tfrac{r}{n}\right)^{n} = e^{r}" /> —— 这是自然常数
            <InlineMath math="e" /> 与连续复利的起点。
          </>
        ),
        tone: 'muted',
      });
    }

    return list;
  }, [P0, r, n, tMax]);

  return (
    <Card
      title="公式与洞察"
      icon={<BookOpen className="w-4 h-4 text-accent" />}
      action={<span className="text-[10px] text-muted tracking-wider">DYNAMIC</span>}
    >
      <div className="space-y-4">
        {/* 公式区 */}
        <div className="rounded-xl2 bg-gradient-to-br from-panel-2 to-panel-3 border border-border p-3.5 space-y-2.5">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted mb-1">
              当前函数
            </div>
            <div className="overflow-x-auto text-[13px]">
              <BlockMath math={currentFormula} />
            </div>
          </div>
          <div className="pt-2.5 border-t border-border/70">
            <div className="text-[10px] uppercase tracking-wider text-limit mb-1">
              极限（n → ∞）
            </div>
            <div className="overflow-x-auto text-[13px]">
              <BlockMath math={limitFormula} />
            </div>
          </div>
        </div>

        {/* 洞察列表 */}
        <div className="space-y-2">
          {insights.map((it, i) => (
            <div
              key={i}
              className="rounded-lg border border-border bg-panel-2/60 p-2.5 flex gap-2.5 items-start transition hover:border-border-strong"
            >
              <span
                className={`shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-md ${toneBg(
                  it.tone,
                )}`}
              >
                <span className={toneFg(it.tone)}>{it.icon}</span>
              </span>
              <div className="min-w-0 flex-1">
                <div className={`text-[11.5px] font-semibold mb-0.5 ${toneFg(it.tone)}`}>
                  {it.title}
                </div>
                <div className="text-[11.5px] text-fg/75 leading-relaxed">{it.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

function toneBg(t: 'accent' | 'limit' | 'ok' | 'muted') {
  return t === 'accent'
    ? 'bg-accent/10'
    : t === 'limit'
      ? 'bg-limit/10'
      : t === 'ok'
        ? 'bg-ok/10'
        : 'bg-panel-3';
}

function toneFg(t: 'accent' | 'limit' | 'ok' | 'muted') {
  return t === 'accent'
    ? 'text-accent'
    : t === 'limit'
      ? 'text-limit'
      : t === 'ok'
        ? 'text-ok'
        : 'text-muted';
}

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}
