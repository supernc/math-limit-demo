import { create } from 'zustand';

export type Theme = 'light' | 'dark';
export type YScale = 'linear' | 'log';

interface State {
  // 模型参数
  P0: number;
  r: number;
  n: number;              // 当前主 n 值
  tMax: number;           // 画图 t 上限
  nList: number[];        // 叠加对比的 n 值（保留字段，默认空）
  showLimit: boolean;
  // 图表设置
  yScale: YScale;
  // 动画
  playing: boolean;
  speed: number;          // 0.5x / 1x / 2x / 4x
  // UI
  theme: Theme;
  showHelp: boolean;
  // actions
  setP0: (v: number) => void;
  setR: (v: number) => void;
  setN: (v: number) => void;
  setTMax: (v: number) => void;
  addN: (v: number) => void;
  removeN: (v: number) => void;
  clearNList: () => void;
  toggleLimit: () => void;
  setYScale: (v: YScale) => void;
  setPlaying: (v: boolean) => void;
  setSpeed: (v: number) => void;
  setTheme: (t: Theme) => void;
  setShowHelp: (v: boolean) => void;
  reset: () => void;
}

function detectTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export const useExplorer = create<State>((set) => ({
  P0: 1,
  r: 0.5,
  n: 1,
  tMax: 10,
  nList: [],
  showLimit: false,
  yScale: 'linear',
  playing: false,
  speed: 1,
  theme: detectTheme(),
  showHelp: false,

  setP0: (v) => set({ P0: v }),
  setR: (v) => set({ r: v }),
  setN: (v) => set({ n: v }),
  setTMax: (v) => set({ tMax: v }),
  addN: (v) =>
    set((s) =>
      s.nList.includes(v) ? s : { nList: [...s.nList, v].sort((a, b) => a - b) },
    ),
  removeN: (v) => set((s) => ({ nList: s.nList.filter((x) => x !== v) })),
  clearNList: () => set({ nList: [] }),
  toggleLimit: () => set((s) => ({ showLimit: !s.showLimit })),
  setYScale: (v) => set({ yScale: v }),
  setPlaying: (v) => set({ playing: v }),
  setSpeed: (v) => set({ speed: v }),
  setTheme: (t) => set({ theme: t }),
  setShowHelp: (v) => set({ showHelp: v }),
  reset: () =>
    set({
      P0: 1,
      r: 0.5,
      n: 1,
      tMax: 10,
      nList: [],
      showLimit: false,
      yScale: 'linear',
      playing: false,
      speed: 1,
    }),
}));
