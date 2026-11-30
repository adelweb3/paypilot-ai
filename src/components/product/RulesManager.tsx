"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CalendarClock, ListChecks, Play, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import type { AuditLog, Rule } from "@/types";
import { useTreasury } from "@/context/TreasuryContext";
import { usePipelineRunner } from "@/hooks/usePipelineRunner";
import { Modal } from "@/components/ui/Modal";
import { SCENARIO_ICONS } from "@/components/ui/icons";
import { PipelineTerminal } from "@/components/shared/PipelineTerminal";
import { CreateRuleModal } from "@/components/product/CreateRuleModal";
import { cn, formatUSDC, truncateAddress } from "@/lib/format";

function RunCheckModal({
  rule,
  runner,
  onClose,
  onOpenProof,
}: {
  rule: Rule | null;
  runner: ReturnType<typeof usePipelineRunner>;
  onClose: () => void;
  onOpenProof: (log: AuditLog) => void;
}) {
  const { state, run, isRunning } = runner;

  return (
    <Modal
      open={!!rule}
      onClose={onClose}
      size="xl"
      title={rule ? `Run Check — ${rule.title}` : "Run Check"}
      subtitle="Live verification against current policy limits"
      icon={<ListChecks className="h-4 w-4 text-emerald-400" />}
      footer={
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => rule && run(rule)} disabled={isRunning || !rule} className="btn-secondary !py-2 !text-xs">
            <RotateCcw className="h-3.5 w-3.5" /> Run again
          </button>
          <button type="button" onClick={onClose} className="btn-primary !py-2 !text-xs">
            Done
          </button>
        </div>
      }
    >
      <PipelineTerminal
        state={state}
        className="min-h-[420px]"
        onOpenProof={(log) => {
          onClose();
          onOpenProof(log);
        }}
      />
    </Modal>
  );
}

export function RulesManager({ onOpenProof }: { onOpenProof: (log: AuditLog) => void }) {
  const { activeRules, removeRule, policy } = useTreasury();
  const [createOpen, setCreateOpen] = useState(false);
  const [checking, setChecking] = useState<Rule | null>(null);
  const runner = usePipelineRunner("rule-check");

  const startCheck = (rule: Rule) => {
    setChecking(rule);
    runner.run(rule);
  };

  const closeCheck = () => {
    setChecking(null);
    if (!runner.isRunning) runner.reset();
  };

  return (
    <div id="rules" className="glass-card scroll-mt-28 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">
            <ListChecks className="h-3.5 w-3.5" /> Active Rules
          </p>
          <h2 className="mt-2 text-xl font-semibold text-white">
            Automated Payout Rules <span className="ml-1 font-mono text-sm text-slate-500">({activeRules.length})</span>
          </h2>
        </div>
        <button type="button" onClick={() => setCreateOpen(true)} className="btn-primary !py-2.5 !text-[13px]">
          <Plus className="h-4 w-4" /> Create Automated Rule
        </button>
      </div>

      <div className="mt-5 space-y-2.5">
        <AnimatePresence initial={false}>
          {activeRules.map((rule) => {
            const Icon = SCENARIO_ICONS[rule.icon];
            const danger = rule.connector === "guardrail";
            const overCap = rule.amount > policy.maxSinglePayout;
            return (
              <motion.div
                key={rule.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.25 }}
                className={cn(
                  "group rounded-xl border bg-white/[0.015] p-4 transition-colors",
                  rule.kind === "custom" ? "border-cyan-500/25 hover:border-cyan-400/40" : "border-white/[0.07] hover:border-emerald-500/30",
                )}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <span
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
                        danger ? "border-rose-500/30 bg-rose-500/10 text-rose-300" : "border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-300",
                      )}
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-white">{rule.title}</p>
                        {rule.kind === "custom" ? <span className="pill border-cyan-400/30 bg-cyan-400/10 text-cyan-300">Custom</span> : null}
                        <span className="pill border-white/10 bg-white/[0.03] text-slate-400">{rule.tag}</span>
                        {overCap ? <span className="pill border-amber-400/30 bg-amber-400/10 text-amber-300">Over cap</span> : null}
                        {!rule.whitelisted ? <span className="pill border-rose-400/30 bg-rose-500/10 text-rose-300">Not whitelisted</span> : null}
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">{rule.condition}</p>
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                        <span>
                          → {rule.recipientName} <span className="font-mono">{truncateAddress(rule.recipientWallet)}</span>
                        </span>
                        {rule.schedule ? (
                          <span className="flex items-center gap-1">
                            <CalendarClock className="h-3 w-3" /> {rule.schedule}
                          </span>
                        ) : null}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className={cn("font-mono text-base font-semibold", danger || overCap ? "text-rose-300" : "text-white")}>
                      {formatUSDC(rule.amount)} <span className="text-[10px] text-slate-500">USDC</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      {rule.kind === "custom" ? (
                        <button
                          type="button"
                          onClick={() => removeRule(rule.id)}
                          className="rounded-lg border border-white/10 p-2 text-slate-500 transition-colors hover:border-rose-500/40 hover:text-rose-300"
                          aria-label={`Delete rule ${rule.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                      <button type="button" onClick={() => startCheck(rule)} className="btn-secondary !px-3 !py-2 !text-xs">
                        <Play className="h-3.5 w-3.5 text-emerald-400" /> Run Check
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <CreateRuleModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <RunCheckModal rule={checking} runner={runner} onClose={closeCheck} onOpenProof={onOpenProof} />
    </div>
  );
}
