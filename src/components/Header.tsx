import { Sigma, Moon, Sun, RotateCcw, HelpCircle, BookOpen } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useExplorer } from '../store/useExplorer';
import { Button, IconButton } from './ui';
import { InlineMath } from 'react-katex';
import { continuous, discrete } from '../lib/math';

export function Header() {
  const { theme, setTheme, reset, setShowHelp, P0, r, n, tMax } = useExplorer();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  // 实时终值（t = tMax 时当前 n 与极限的值）
  const { yCurrent, yLimit, relErrPct } = useMemo(() => {
    const a = discrete(P0, r, n, tMax);
    const b = continuous(P0, r, tMax);
    return {
      yCurrent: a,
      yLimit: b,
      relErrPct: b > 0 ? ((b - a) / b) * 100 : 0,
    };
  }, [P0, r, n, tMax]);

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-panel/60 backdrop-blur-xl">
      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        {/* Left: brand + formula */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent via-accent-2 to-limit flex items-center justify-center shadow-glow shrink-0">
            <Sigma className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[15px] font-semibold leading-tight truncate">
              离散 → 连续增长 · 极限可视化探索器
            </h1>
            <div className="text-xs text-muted leading-tight mt-0.5 flex items-center gap-1.5 flex-wrap">
              <InlineMath math={`P_0\\!\\left(1+\\tfrac{r}{n}\\right)^{nt}`} />
              <span className="opacity-60">
                当 <InlineMath math={`n\\to\\infty`} /> 收敛到
              </span>
              <span className="text-limit">
                <InlineMath math={`P_0 e^{rt}`} />
              </span>
            </div>
          </div>
        </div>

        {/* Center: live KPI strip */}
        <div className="hidden md:flex items-center gap-1.5 px-1.5 py-1 rounded-xl bg-panel-2/70 border border-border">
          <KPI label={`当前 (t=${tMax}, n=${n})`} value={yCurrent.toFixed(3)} color="accent" />
          <div className="w-px h-7 bg-border" />
          <KPI label="极限 e^(rt)" value={yLimit.toFixed(3)} color="limit" />
          <div className="w-px h-7 bg-border" />
          <KPI
            label="相对误差"
            value={`${relErrPct.toFixed(2)}%`}
            color={Math.abs(relErrPct) < 1 ? 'ok' : 'muted'}
          />
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-2">
          <IconButton onClick={() => setShowHelp(true)} title="快捷键 (?)">
            <HelpCircle className="w-4 h-4" />
          </IconButton>
          <IconButton
            onClick={() => window.open('https://en.wikipedia.org/wiki/E_(mathematical_constant)#Compound_interest', '_blank')}
            title="参考资料"
          >
            <BookOpen className="w-4 h-4" />
          </IconButton>
          <Button variant="ghost" size="sm" onClick={reset} title="重置参数 (R)">
            <RotateCcw className="w-4 h-4" />
            <span className="hidden sm:inline">重置</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title="切换主题 (D)"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span className="hidden sm:inline">{theme === 'dark' ? '亮色' : '暗色'}</span>
          </Button>
        </div>
      </div>
    </header>
  );
}

function KPI({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: 'accent' | 'limit' | 'ok' | 'muted';
}) {
  const colorCls =
    color === 'accent' ? 'text-accent' :
    color === 'limit' ? 'text-limit' :
    color === 'ok' ? 'text-ok' : 'text-muted';
  return (
    <div className="px-2.5 py-0.5 min-w-[128px]">
      <div className="text-[10px] uppercase tracking-wider text-muted leading-tight">{label}</div>
      <div className={`kpi-num font-mono text-[13px] leading-tight ${colorCls}`}>{value}</div>
    </div>
  );
}
