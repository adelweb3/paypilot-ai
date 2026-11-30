"use client";

import { Gauge, Landmark, ShieldCheck } from "lucide-react";
import { useTreasury } from "@/context/TreasuryContext";
import { AnimatedNumber, ProgressBar, StatusDot } from "@/components/ui/primitives";
import { KillSwitchToggle } from "@/components/shared/KillSwitchToggle";
import { cn, formatInt } from "@/lib/format";

export function VaultStrip() {
  const { vaultBalance, weeklySpent, policy, isAgentPaused } = useTreasury();
  const pct = Math.round((weeklySpent / policy.weeklyAutoLimit) * 100);

  return (
    <div
      className={cn(
        "glass-card relative grid gap-px overflow-hidden bg-white/[0.07] p-0 sm:grid-cols-2 lg:grid-cols-[1.25fr_1.25fr_1fr_1fr]",
        isAgentPaused ? "border-rose-500/40" : "glass-card-hover",
      )}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent" />

      <div className="bg-surface/60 p-5">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-widest text-slate-500">
            <Landmark className="h-3.5 w-3.5 text-emerald-400" /> Treasury Vault Balance
          </span>
          <StatusDot tone={isAgentPaused ? "rose" : "emerald"} />
        </div>
        <p className="mt-3 font-mono text-2xl font-semibold text-white sm:text-[28px]">
          $<AnimatedNumber value={vaultBalance} />
          <span className="ml-1.5 text-sm font-medium text-slate-400">USDC</span>
        </p>
        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-emerald-300/80">
          <ShieldCheck className="h-3.5 w-3.5" /> Protected PDA Vault
        </p>
      </div>

      <div className="bg-surface/60 p-5">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-widest text-slate-500">
            <Gauge className="h-3.5 w-3.5 text-cyan-400" /> Weekly AI Auto-Limit
          </span>
          <span className="font-mono text-[11px] text-slate-500">{pct}%</span>
        </div>
        <p className="mt-3 font-mono text-2xl font-semibold text-white sm:text-[28px]">
          $<AnimatedNumber value={weeklySpent} format={(v) => formatInt(v)} />
          <span className="text-slate-500"> / ${formatInt(policy.weeklyAutoLimit)}</span>
          <span className="ml-1.5 text-sm font-medium text-slate-400">USDC</span>
        </p>
        <ProgressBar value={weeklySpent} max={policy.weeklyAutoLimit} className="mt-3" />
      </div>

      <div className="bg-surface/60 p-5">
        <span className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-widest text-slate-500">Max Single Auto-Payout</span>
        <p className="mt-3 font-mono text-2xl font-semibold text-white sm:text-[28px]">
          $<AnimatedNumber value={policy.maxSinglePayout} />
        </p>
        <p className="mt-1.5 text-xs text-slate-500">Hard-coded per-tx cap • USDC</p>
      </div>

      <div className={cn("p-5 transition-colors", isAgentPaused ? "bg-rose-950/40" : "bg-surface/60")}>
        <KillSwitchToggle />
      </div>
    </div>
  );
}
