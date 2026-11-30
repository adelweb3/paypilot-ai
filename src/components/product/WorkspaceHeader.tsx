"use client";

import { motion } from "framer-motion";
import { Activity, CalendarClock, Landmark, RotateCcw, ShieldAlert, Wallet } from "lucide-react";
import { useTreasury } from "@/context/TreasuryContext";
import { AnimatedNumber, ProgressBar, StatusDot } from "@/components/ui/primitives";
import { KillSwitchToggle } from "@/components/shared/KillSwitchToggle";
import { VAULT_PDA } from "@/data/initialState";
import { cn, formatInt, formatUSDC, truncateAddress } from "@/lib/format";

export function WorkspaceHeader() {
  const {
    vaultBalance,
    weeklySpent,
    policy,
    executedCount,
    executedVolume,
    blockedCount,
    isAgentPaused,
    walletState,
    setWalletModalOpen,
    resetWeeklyWindow,
    resetDemo,
  } = useTreasury();
  const pct = Math.min(100, Math.round((weeklySpent / policy.weeklyAutoLimit) * 100));

  return (
    <section className="relative overflow-hidden border-b border-white/[0.06]">
      <div className="pointer-events-none absolute inset-0">
        <div className="tech-grid absolute inset-0 opacity-60" />
        <div className="absolute left-1/3 top-[-14rem] h-[28rem] w-[48rem] rounded-full bg-[radial-gradient(closest-side,rgba(16,185,129,0.14),transparent_70%)] blur-2xl" />
      </div>
      <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "pill font-mono tracking-wider",
                  isAgentPaused ? "border-rose-500/40 bg-rose-500/10 text-rose-300" : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
                )}
              >
                <StatusDot tone={isAgentPaused ? "rose" : "emerald"} className="mr-0.5" />
                {isAgentPaused ? "FROZEN — KILL-SWITCH ACTIVE" : "AGENT ACTIVE"}
              </span>
              <span className="pill border-white/10 bg-white/[0.03] font-mono text-slate-400">
                Vault PDA {truncateAddress(VAULT_PDA, 6, 4)}
              </span>
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Treasury Workspace</h1>
            <p className="mt-2 max-w-xl text-sm text-slate-400 sm:text-base">
              Govern every autonomous payout: tune hard policy limits, manage verified rules, monitor connectors and audit each decision.
            </p>
          </motion.div>

          <div className="flex flex-wrap items-center gap-2">
            {!walletState.connected ? (
              <button type="button" onClick={() => setWalletModalOpen(true)} className="btn-secondary !py-2 !text-xs">
                <Wallet className="h-3.5 w-3.5 text-emerald-400" /> Connect signer wallet
              </button>
            ) : (
              <span className="pill border-emerald-500/30 bg-emerald-500/10 py-1 font-mono text-emerald-200">
                Signer {truncateAddress(walletState.address ?? "")}
              </span>
            )}
            <button type="button" onClick={resetWeeklyWindow} className="btn-secondary !py-2 !text-xs" title="Simulate the start of a new weekly budget window">
              <CalendarClock className="h-3.5 w-3.5" /> New weekly epoch
            </button>
            <button type="button" onClick={resetDemo} className="btn-secondary !py-2 !text-xs" title="Restore the demo treasury to its initial state">
              <RotateCcw className="h-3.5 w-3.5" /> Reset demo
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className={cn("glass-card p-5", isAgentPaused ? "border-rose-500/30" : "glass-card-hover")}>
            <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-widest text-slate-500">
              <Landmark className="h-3.5 w-3.5 text-emerald-400" /> Vault Balance
            </p>
            <p className="mt-3 font-mono text-2xl font-semibold text-white">
              $<AnimatedNumber value={vaultBalance} />
            </p>
            <p className="mt-1 text-xs text-slate-500">USDC • non-custodial PDA</p>
          </div>

          <div className="glass-card glass-card-hover p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-widest text-slate-500">Weekly Auto-Budget</p>
              <span className={cn("font-mono text-xs font-semibold", pct >= 90 ? "text-rose-300" : pct >= 70 ? "text-amber-300" : "text-emerald-300")}>
                {pct}% used
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-semibold text-white">
              $<AnimatedNumber value={weeklySpent} />
              <span className="text-base text-slate-500"> / ${formatInt(policy.weeklyAutoLimit)}</span>
            </p>
            <ProgressBar value={weeklySpent} max={policy.weeklyAutoLimit} className="mt-3" />
            <p className="mt-2 text-xs text-slate-500">
              ${formatUSDC(Math.max(0, policy.weeklyAutoLimit - weeklySpent))} USDC remaining before automatic halt
            </p>
          </div>

          <div className="glass-card glass-card-hover p-5">
            <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-widest text-slate-500">
              <Activity className="h-3.5 w-3.5 text-cyan-400" /> Executed
            </p>
            <p className="mt-3 font-mono text-2xl font-semibold text-white">
              <AnimatedNumber value={executedCount} format={(v) => formatInt(v)} />
            </p>
            <p className="mt-1 font-mono text-xs text-slate-500">${formatUSDC(executedVolume)} settled</p>
          </div>

          <div className="glass-card p-5 hover:border-rose-500/40">
            <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-widest text-slate-500">
              <ShieldAlert className="h-3.5 w-3.5 text-rose-400" /> Blocked Threats
            </p>
            <p className="mt-3 font-mono text-2xl font-semibold text-rose-300">
              <AnimatedNumber value={blockedCount} format={(v) => formatInt(v)} />
            </p>
            <p className="mt-1 text-xs text-slate-500">0 USDC lost • 100% locked</p>
          </div>
        </div>

        <div className={cn("glass-card mt-3 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between", isAgentPaused && "border-rose-500/40 bg-rose-950/30")}>
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-white">Global Emergency Control</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Freezing the agent instantly blocks every scenario, rule check and custom simulation across Home and Workspace. Funds stay locked in
              the vault until a founder resumes it.
            </p>
          </div>
          <KillSwitchToggle className="sm:w-64" />
        </div>
      </div>
    </section>
  );
}
