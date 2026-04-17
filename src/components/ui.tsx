import { clsx } from 'clsx';
import type { HTMLAttributes, ReactNode } from 'react';

/* ---------- Card ---------- */
export function Card({
  title,
  icon,
  action,
  className,
  children,
  subtle,
  ...rest
}: {
  title?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  subtle?: boolean;
  children?: ReactNode;
} & HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...rest}
      className={clsx(
        'rounded-xl2 border shadow-soft transition-colors',
        subtle
          ? 'bg-panel-2/70 border-border/70'
          : 'bg-panel/90 backdrop-blur-xl border-border',
        className,
      )}
    >
      {(title || action) && (
        <div className="flex items-center justify-between px-5 pt-4 pb-2 gap-3">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-fg/90 min-w-0">
            {icon}
            <span className="truncate">{title}</span>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className="px-5 pb-5 pt-2">{children}</div>
    </div>
  );
}

/* ---------- Button ---------- */
export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...rest
}: {
  variant?: 'primary' | 'ghost' | 'outline' | 'danger';
  size?: 'xs' | 'sm' | 'md';
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className={clsx(
        'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-all',
        'active:scale-[.97] disabled:opacity-50 disabled:cursor-not-allowed',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50',
        size === 'xs' && 'h-7 px-2.5 text-[11px]',
        size === 'sm' && 'h-8 px-3 text-xs',
        size === 'md' && 'h-9 px-4 text-sm',
        variant === 'primary' &&
          'bg-gradient-to-br from-accent to-accent-2 text-white shadow-glow hover:brightness-110',
        variant === 'outline' &&
          'border border-border bg-panel hover:bg-panel-2 hover:border-border-strong text-fg',
        variant === 'ghost' && 'hover:bg-panel-2 text-fg/80',
        variant === 'danger' &&
          'border border-border bg-panel hover:bg-limit/10 hover:border-limit/40 text-muted hover:text-limit',
        className,
      )}
    >
      {children}
    </button>
  );
}

/* ---------- Switch ---------- */
export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: ReactNode;
}) {
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
      {label && <span className="text-xs text-muted">{label}</span>}
      <span
        onClick={() => onChange(!checked)}
        className={clsx(
          'relative inline-flex h-5 w-9 rounded-full transition-colors',
          checked ? 'bg-gradient-to-r from-accent to-accent-2' : 'bg-border',
        )}
      >
        <span
          className={clsx(
            'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-4' : 'translate-x-0.5',
          )}
        />
      </span>
    </label>
  );
}

/* ---------- Slider ---------- */
export function Slider({
  min, max, step = 1, value, onChange, className,
}: {
  min: number; max: number; step?: number; value: number;
  onChange: (v: number) => void; className?: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className={clsx('w-full', className)}
      style={{ ['--_v' as string]: `${pct}%` }}
    />
  );
}

/* ---------- NumberInput ---------- */
export function NumberInput({
  value, onChange, min, max, step = 1, suffix,
}: {
  value: number; onChange: (v: number) => void;
  min?: number; max?: number; step?: number; suffix?: ReactNode;
}) {
  return (
    <div className="flex items-center bg-panel-2 border border-border rounded-lg px-2.5 h-9 focus-within:border-accent/60 focus-within:ring-2 focus-within:ring-accent/20 transition">
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => {
          const v = Number(e.target.value);
          if (!Number.isNaN(v)) onChange(v);
        }}
        className="w-full bg-transparent outline-none text-sm tnum text-fg"
      />
      {suffix && <span className="text-xs text-muted ml-1">{suffix}</span>}
    </div>
  );
}

/* ---------- Chip ---------- */
export function Chip({
  color,
  children,
  onRemove,
  active,
  onClick,
}: {
  color?: string;
  children: ReactNode;
  onRemove?: () => void;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <span
      onClick={onClick}
      className={clsx(
        'inline-flex items-center gap-1.5 pl-2 pr-1 h-6 rounded-md text-[11px] font-medium pop-in',
        'border bg-panel-2 cursor-pointer select-none transition-all hover:brightness-110',
        active ? 'ring-2 ring-accent/60' : '',
      )}
      style={color ? { color, borderColor: `${color}66` } : undefined}
    >
      <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: color }} />
      {children}
      {onRemove && (
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="ml-0.5 w-4 h-4 rounded hover:bg-border/60 flex items-center justify-center text-muted hover:text-fg"
        >
          ×
        </button>
      )}
    </span>
  );
}

/* ---------- Segmented control ---------- */
export function Segmented<T extends string | number>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { label: ReactNode; value: T }[];
}) {
  return (
    <div className="seg">
      {options.map((o) => (
        <button
          key={String(o.value)}
          className={clsx(value === o.value && 'active')}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- StatBadge ---------- */
export function StatBadge({
  label,
  value,
  hint,
  color = 'accent',
  mono = true,
}: {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  color?: 'accent' | 'limit' | 'ok' | 'muted';
  mono?: boolean;
}) {
  const colorCls =
    color === 'accent' ? 'text-accent' :
    color === 'limit' ? 'text-limit' :
    color === 'ok' ? 'text-ok' : 'text-fg';
  return (
    <div className="rounded-lg border border-border bg-panel-2/60 px-3 py-2 min-w-0">
      <div className="text-[10px] uppercase tracking-wider text-muted truncate">{label}</div>
      <div className={clsx('kpi-num text-[15px] leading-tight mt-0.5 truncate', colorCls, mono && 'font-mono')}>
        {value}
      </div>
      {hint && <div className="text-[10px] text-muted mt-0.5 truncate">{hint}</div>}
    </div>
  );
}

/* ---------- SectionLabel ---------- */
export function SectionLabel({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex items-center gap-1.5 section-label mb-2">
      {icon}
      <span>{children}</span>
    </div>
  );
}

/* ---------- IconButton ---------- */
export function IconButton({
  className, children, title, ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      title={title}
      className={clsx(
        'inline-flex items-center justify-center w-8 h-8 rounded-lg',
        'border border-border bg-panel hover:bg-panel-2 hover:border-border-strong',
        'text-muted hover:text-fg transition',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50',
        className,
      )}
    >
      {children}
    </button>
  );
}
