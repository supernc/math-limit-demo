import { useEffect } from 'react';
import { Header } from './components/Header';
import { ParamPanel } from './components/ParamPanel';
import { CurveChart } from './components/CurveChart';
import { InsightPanel } from './components/InsightPanel';
import { useExplorer } from './store/useExplorer';

export default function App() {
  const { setTheme, theme, setN, n, setPlaying, playing } = useExplorer();

  // 快捷键
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key === ' ') { e.preventDefault(); setPlaying(!playing); }
      else if (e.key === 'ArrowLeft') setN(Math.max(1, n - 1));
      else if (e.key === 'ArrowRight') setN(Math.min(100, n + 1));
      else if (e.key === 'd' || e.key === 'D') setTheme(theme === 'dark' ? 'light' : 'dark');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setN, n, setPlaying, playing, setTheme, theme]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-4 lg:py-5 flex flex-col gap-4">
        <div className="grid grid-cols-1 xl:grid-cols-[300px_minmax(0,1fr)_380px] 2xl:grid-cols-[320px_minmax(0,1fr)_420px] gap-4 lg:gap-5 items-start flex-1">
          <div className="xl:sticky xl:top-4 xl:max-h-[calc(100vh-96px)] xl:overflow-y-auto xl:pr-1 scrollbar-thin">
            <ParamPanel />
          </div>
          <div className="min-w-0">
            <CurveChart />
          </div>
          <div className="xl:sticky xl:top-4 xl:max-h-[calc(100vh-96px)] xl:overflow-y-auto xl:pr-1 scrollbar-thin">
            <InsightPanel />
          </div>
        </div>
        <footer className="text-center text-[11px] text-muted pt-1 pb-2">
          <span className="opacity-60">
            快捷键：Space 播放/暂停 · ←/→ 微调 n · D 切换主题
          </span>
        </footer>
      </main>
    </div>
  );
}
