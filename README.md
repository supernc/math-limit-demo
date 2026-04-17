# 离散 → 连续增长 · 极限可视化探索器

一个交互式数学教学 Demo，可视化展示当 $n \to \infty$ 时 $\left(1+\dfrac{x}{n}\right)^n \to e^x$ 的收敛过程。

**在线演示**：https://supernc.github.io/math-limit-demo/

## 特性

- 实时调节 $x$、$n$、采样密度等参数，观察离散曲线如何逼近 $e^x$
- 支持自动播放动画、快捷键控制（Space / ← → / D 切换主题）
- 右侧公式区实时渲染 KaTeX 公式与数学洞察
- 三栏横向布局，1440×900 视口下无需纵向滚动
- 深色主题，响应式适配

## 技术栈

- React 19 + TypeScript
- Vite 8
- Tailwind CSS 3
- Recharts（曲线绘制）
- KaTeX + react-katex（公式渲染）
- Zustand（状态管理）

## 本地运行

```bash
npm install
npm run dev
```

默认端口 `5180`。

## 构建

```bash
npm run build       # 产物在 dist/
npm run preview     # 本地预览构建结果
```

## 部署

推送到 `main` 分支后，GitHub Actions 会自动构建并发布到 GitHub Pages（`.github/workflows/deploy.yml`）。

## 快捷键

| 按键 | 功能 |
| --- | --- |
| `Space` | 播放 / 暂停动画 |
| `←` / `→` | 微调 `n` |
| `D` | 切换深 / 浅主题 |

## License

MIT
