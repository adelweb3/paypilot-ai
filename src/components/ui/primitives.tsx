"use client";

import { animate, motion, useInView, useMotionValue } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";
import { cn, formatUSDC } from "@/lib/format";

/* ------------------------------------------------------------------ */
/* Toggle switch                                                       */
/* ------------------------------------------------------------------ */

export function Toggle({
  checked,
  onChange,
  label,
  tone = "emerald",
  size = "md",
  id,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  tone?: "emerald" | "rose";
  size?: "sm" | "md";
  id?: string;
}) {
  const track = size === "sm" ? "h-5 w-9" : "h-6 w-11";
  const knob = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const travel = size === "sm" ? 16 : 20;
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex shrink-0 items-center rounded-full border p-0.5 transition-colors duration-300",
        track,
        checked
          ? tone === "rose"
            ? "border-rose-400/50 bg-rose-500/80"
            : "border-emerald-400/50 bg-emerald-500/80"
          : "border-white/10 bg-white/10",
      )}
    >
      <motion.span
        initial={false}
        className={cn("rounded-full bg-white shadow-md", knob)}
        animate={{ x: checked ? travel : 0 }}
        transition={{ type: "spring", stiffness: 600, damping: 34 }}
      />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Range slider                                                        */
/* ------------------------------------------------------------------ */

export function RangeSlider({
  value,
  min,
  max,
  step,
  onChange,
  label,
  id,
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  label: string;
  id?: string;
}) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <input
      id={id}
      type="range"
      aria-label={label}
      className="pp-range w-full"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      style={{ ["--fill" as string]: `${fill}%` }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Animated number                                                     */
/* ------------------------------------------------------------------ */

export function AnimatedNumber({
  value,
  format = formatUSDC,
  className,
  duration = 0.9,
}: {
  value: number;
  format?: (v: number) => string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const mv = useMotionValue(value);
  const formatRef = useRef(format);
  formatRef.current = format;

  useEffect(() => {
    const controls = animate(mv, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = formatRef.current(v);
      },
    });
    return () => controls.stop();
  }, [duration, mv, value]);

  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Progress bar                                                        */
/* ------------------------------------------------------------------ */

export function ProgressBar({ value, max, className }: { value: number; max: number; className?: string }) {
  const pct = Math.min(100, Math.max(0, (value / Math.max(max, 1)) * 100));
  const danger = pct >= 90;
  const warn = pct >= 70 && !danger;
  return (
    <div
      className={cn("relative h-2 w-full overflow-hidden rounded-full bg-white/[0.06]", className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
    >
      <motion.div
        className={cn(
          "absolute inset-y-0 left-0 rounded-full",
          danger
            ? "bg-gradient-to-r from-rose-500 to-rose-400"
            : warn
              ? "bg-gradient-to-r from-amber-500 to-amber-300"
              : "bg-gradient-to-r from-emerald-500 to-cyan-400",
        )}
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      />
      <div className="absolute inset-0 animate-shimmer bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.08),transparent)] bg-[length:200%_100%]" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Status dot                                                          */
/* ------------------------------------------------------------------ */

export function StatusDot({ tone, className }: { tone: "emerald" | "rose" | "amber" | "cyan"; className?: string }) {
  const color = {
    emerald: "bg-emerald-400",
    rose: "bg-rose-500",
    amber: "bg-amber-400",
    cyan: "bg-cyan-400",
  }[tone];
  return (
    <span className={cn("relative inline-flex h-2 w-2", className)}>
      <span className={cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-60", color)} />
      <span className={cn("relative inline-flex h-2 w-2 rounded-full", color)} />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Scroll reveal                                                       */
/* ------------------------------------------------------------------ */

export function Reveal({
  children,
  delay = 0,
  className,
  y = 18,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Section heading                                                     */
/* ------------------------------------------------------------------ */

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "left";
}) {
  return (
    <Reveal className={cn("mb-10 max-w-3xl md:mb-14", align === "center" ? "mx-auto text-center" : "")}>
      <span className="eyebrow">
        <span className="h-px w-6 bg-emerald-400/60" />
        {eyebrow}
      </span>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white md:text-4xl">{title}</h2>
      {description ? <p className="mt-4 text-base leading-relaxed text-slate-400 md:text-lg">{description}</p> : null}
    </Reveal>
  );
}
