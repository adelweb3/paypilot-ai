"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowRight, BrainCircuit, Database, Filter, Landmark, Pause, Play, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { SectionHeading } from "@/components/ui/primitives";
import { cn } from "@/lib/format";

const STAGES = [
  {
    icon: Database,
    title: "Work Sources",
    sub: "GitHub / Discord / Drive / On-Chain",
    badge: "Read-Only OAuth/Webhooks",
    detail:
      "Connectors subscribe to signed webhooks and poll with read-only OAuth scopes. They can observe merged PRs, delivered files, bot metrics and finalized on-chain events — and nothing else. Write scopes are rejected at install time.",
    io: ["in: webhook / OAuth read", "out: raw evidence payload"],
  },
  {
    icon: Filter,
    title: "Sanitization Sandbox",
    sub: "Isolated ingestion layer",
    badge: "Strips payloads & injections",
    detail:
      "Every payload is normalized into typed evidence. HTML comments, hidden text, zero-width characters, executable content and instruction-like patterns (\"ignore previous…\", \"send funds to…\") are stripped or quarantined before any model sees them.",
    io: ["in: raw evidence", "out: typed, sanitized evidence"],
  },
  {
    icon: BrainCircuit,
    title: "AI Verification Engine",
    sub: "Objective deliverable checks",
    badge: "Text-only verdict • zero wallet access",
    detail:
      "The model answers one narrow question — was the objective condition met? — and returns a structured verdict with a confidence score. It has no tools, no network egress and no ability to construct, sign or route a transaction.",
    io: ["in: sanitized evidence + rule", "out: {verdict, confidence}"],
  },
  {
    icon: Landmark,
    title: "Solana Smart Policy Vault",
    sub: "Deterministic on-chain program",
    badge: "Hard caps • whitelist • 24h cooldown",
    detail:
      "The PDA vault program re-checks everything with plain integer math: per-tx cap, weekly budget, recipient whitelist, new-wallet timelock and the global pause flag. A compromised AI or connector cannot produce a payout the program refuses.",
    io: ["in: verdict + payout intent", "out: approve / reject"],
  },
  {
    icon: ShieldCheck,
    title: "Settlement or Multisig Escalation",
    sub: "Final state",
    badge: "Auto-settle or lock for founder",
    detail:
      "Compliant payouts settle in USDC within seconds and write an audit record. Anything suspicious is locked in the vault and escalated to the founder multisig for a manual signature — funds never move by default.",
    io: ["in: policy decision", "out: tx signature or escalation"],
  },
];

export function SecurityFlow() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return;
    const t = window.setInterval(() => setActive((a) => (a + 1) % STAGES.length), 2600);
    return () => window.clearInterval(t);
  }, [auto]);

  const stage = STAGES[active];

  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Air-Gapped Security Flow"
          title={
            <>
              5 stages. <span className="text-gradient">One-way data flow.</span>
            </>
          }
          description="Evidence flows forward; authority never flows backward. Click any stage to inspect what crosses each boundary."
        />

        <div className="flex flex-col items-stretch gap-2 lg:flex-row lg:items-stretch">
          {STAGES.map((s, i) => {
            const isActive = i === active;
            const passed = i < active;
            return (
              <div key={s.title} className="flex flex-col items-center lg:flex-1 lg:flex-row">
                <motion.button
                  type="button"
                  onClick={() => {
                    setActive(i);
                    setAuto(false);
                  }}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: i * 0.08 }}
                  className={cn(
                    "relative w-full flex-1 rounded-2xl border p-4 text-left transition-all duration-300 lg:min-h-[200px]",
                    isActive
                      ? i === 4
                        ? "border-emerald-400/60 bg-emerald-500/[0.09] shadow-glow"
                        : "border-cyan-400/50 bg-cyan-500/[0.07] shadow-[0_0_0_1px_rgba(6,182,212,0.25),0_8px_40px_-12px_rgba(6,182,212,0.35)]"
                      : passed
                        ? "border-emerald-500/25 bg-surface/80"
                        : "border-white/10 bg-surface/70 hover:border-emerald-500/40",
                  )}
                  aria-pressed={isActive}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-xl border",
                        isActive ? "border-cyan-400/40 bg-cyan-400/10 text-cyan-300" : "border-white/10 bg-white/[0.04] text-slate-300",
                      )}
                    >
                      <s.icon className="h-[18px] w-[18px]" />
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">STAGE {i + 1}</span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-white">{s.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{s.sub}</p>
                  <p
                    className={cn(
                      "mt-3 inline-block rounded-md border px-2 py-1 font-mono text-[10.5px] leading-snug",
                      isActive ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200" : "border-white/[0.08] text-slate-400",
                    )}
                  >
                    {s.badge}
                  </p>
                  {isActive ? (
                    <motion.span layoutId="flow-progress" className="absolute inset-x-4 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" />
                  ) : null}
                </motion.button>

                {i < STAGES.length - 1 ? (
                  <div className="relative flex h-8 w-8 shrink-0 items-center justify-center lg:h-auto lg:w-8">
                    <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/10 lg:inset-x-0 lg:inset-y-auto lg:left-0 lg:top-1/2 lg:h-px lg:w-full lg:translate-x-0" />
                    <motion.span
                      className="absolute h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_2px_rgba(16,185,129,0.6)]"
                      animate={{ opacity: [0, 1, 0] }}
                      transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.3 }}
                    />
                    <ArrowRight className={cn("relative hidden h-4 w-4 lg:block", passed || isActive ? "text-emerald-400" : "text-slate-600")} />
                    <ArrowDown className={cn("relative h-4 w-4 lg:hidden", passed || isActive ? "text-emerald-400" : "text-slate-600")} />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="glass-card mt-6 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="grid gap-5 p-5 sm:p-6 md:grid-cols-[1fr_auto]"
            >
              <div>
                <p className="font-mono text-[11px] text-emerald-400">
                  STAGE {active + 1} / {STAGES.length}
                </p>
                <h3 className="mt-1 text-lg font-semibold text-white">{stage.title}</h3>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">{stage.detail}</p>
              </div>
              <div className="flex flex-col justify-between gap-3 md:w-64">
                <div className="rounded-xl border border-white/[0.08] bg-obsidian/60 p-3 font-mono text-[11px] leading-6 text-slate-400">
                  {stage.io.map((line) => (
                    <p key={line}>
                      <span className="text-emerald-500">›</span> {line}
                    </p>
                  ))}
                </div>
                <button type="button" onClick={() => setAuto((a) => !a)} className="btn-ghost self-start md:self-end">
                  {auto ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  {auto ? "Pause walkthrough" : "Auto-play walkthrough"}
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
