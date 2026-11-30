"use client";

import { motion } from "framer-motion";
import { Loader2, Play, RotateCcw } from "lucide-react";
import { useState } from "react";
import type { AuditLog, Rule } from "@/types";
import { CORE_RULES } from "@/data/scenarios";
import { useTreasury } from "@/context/TreasuryContext";
import { usePipelineRunner } from "@/hooks/usePipelineRunner";
import { PipelineTerminal } from "@/components/shared/PipelineTerminal";
import { ProofModal } from "@/components/shared/ProofModal";
import { SCENARIO_ICONS } from "@/components/ui/icons";
import { Reveal, SectionHeading } from "@/components/ui/primitives";
import { CustomRuleTester } from "@/components/home/CustomRuleTester";
import { cn, formatInt } from "@/lib/format";

function ScenarioCard({
  rule,
  index,
  active,
  disabled,
  running,
  onRun,
}: {
  rule: Rule;
  index: number;
  active: boolean;
  disabled: boolean;
  running: boolean;
  onRun: () => void;
}) {
  const Icon = SCENARIO_ICONS[rule.icon];
  const danger = rule.connector === "guardrail";
  return (
    <motion.button
      type="button"
      onClick={onRun}
      disabled={disabled}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "group relative w-full overflow-hidden rounded-xl border p-4 text-left transition-all duration-300 disabled:cursor-not-allowed",
        active
          ? danger
            ? "border-rose-500/60 bg-rose-500/[0.08] shadow-glow-rose"
            : "border-emerald-500/60 bg-emerald-500/[0.07] shadow-glow"
          : "border-white/10 bg-surface/70 hover:border-emerald-500/40 hover:bg-surface",
        disabled && !active && "opacity-50",
      )}
      aria-pressed={active}
    >
      {active ? (
        <motion.span
          layoutId="scenario-active"
          className={cn("absolute inset-y-0 left-0 w-[3px]", danger ? "bg-rose-500" : "bg-gradient-to-b from-emerald-400 to-cyan-400")}
        />
      ) : null}
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors",
            danger ? "border-rose-500/30 bg-rose-500/10 text-rose-300" : "border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-300",
          )}
        >
          <Icon className="h-[18px] w-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-semibold leading-snug text-white">
              <span className="mr-1.5 font-mono text-xs text-slate-500">0{index + 1}</span>
              {rule.title}
            </p>
            <span className={cn("shrink-0 font-mono text-sm font-semibold", danger ? "text-rose-300" : "text-white")}>
              {formatInt(rule.amount)}
              <span className="ml-1 text-[10px] text-slate-500">USDC</span>
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="pill border-white/10 bg-white/[0.03] text-slate-300">{rule.tag}</span>
            <span
              className={cn(
                "pill",
                danger ? "border-rose-500/30 bg-rose-500/10 text-rose-300" : "border-emerald-500/25 bg-emerald-500/[0.08] text-emerald-300",
              )}
            >
              {danger ? "Expected: BLOCKED" : "Expected: Auto-Approved"}
            </span>
            <span className="ml-auto flex items-center gap-1 text-[11px] font-medium text-slate-500 transition-colors group-hover:text-emerald-300">
              {running ? <Loader2 className="h-3 w-3 animate-spin" /> : <Play className="h-3 w-3" />}
              {running ? "Running" : "Run"}
            </span>
          </div>
        </div>
      </div>
    </motion.button>
  );
}

export function ScenarioConsole() {
  const { isAgentPaused } = useTreasury();
  const { state, run, reset, isRunning } = usePipelineRunner("scenario");
  const [proof, setProof] = useState<AuditLog | null>(null);

  return (
    <section id="scenarios" className="relative scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Interactive Verification Console"
          title={
            <>
              Test 6 Verifiable <span className="text-gradient">Real-World Scenarios</span>
            </>
          }
          description="See how PayPilot verifies real work before a single cent leaves your vault. Click any real-world scenario below to watch the verification pipeline run live."
        />

        <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <Reveal className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <p className="text-xs font-medium uppercase tracking-widest text-slate-500">Scenario Library</p>
              {state.phase !== "idle" ? (
                <button type="button" onClick={reset} disabled={isRunning} className="btn-ghost">
                  <RotateCcw className="h-3 w-3" /> Clear console
                </button>
              ) : null}
            </div>
            {CORE_RULES.map((rule, i) => (
              <ScenarioCard
                key={rule.id}
                rule={rule}
                index={i}
                active={state.rule?.id === rule.id}
                running={isRunning && state.rule?.id === rule.id}
                disabled={isRunning}
                onRun={() => run(rule)}
              />
            ))}
            {isAgentPaused ? (
              <p className="rounded-lg border border-rose-500/30 bg-rose-500/[0.07] px-3 py-2 text-xs text-rose-300">
                Kill-Switch is active — every scenario will be halted before verification starts.
              </p>
            ) : null}
          </Reveal>

          <Reveal delay={0.1} className="lg:sticky lg:top-24 lg:self-start">
            <PipelineTerminal state={state} onOpenProof={setProof} className="max-h-[720px] lg:h-[calc(100vh-8rem)] lg:max-h-[700px]" />
          </Reveal>
        </div>

        <CustomRuleTester onOpenProof={setProof} />
      </div>

      <ProofModal log={proof} onClose={() => setProof(null)} />
    </section>
  );
}
