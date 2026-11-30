"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { ArrowUpRight, Check, CircleCheck, Loader2, Lock, OctagonX, ShieldAlert, Siren, Terminal, TriangleAlert, X } from "lucide-react";
import type { AuditLog, VerificationStep } from "@/types";
import type { RunState } from "@/hooks/usePipelineRunner";
import { STEP_MS } from "@/hooks/usePipelineRunner";
import { cn, formatUSDC, truncateAddress } from "@/lib/format";
import { REJECTION_HEADLINE } from "@/lib/policyEngine";

function StepIcon({ status, state }: { status: VerificationStep["status"]; state: "queued" | "running" | "done" }) {
  if (state === "queued") return <span className="mt-[3px] block h-4 w-4 rounded-full border border-white/15" />;
  if (state === "running") return <Loader2 className="mt-[3px] h-4 w-4 animate-spin text-cyan-400" />;
  if (status === "pass")
    return (
      <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-[3px] flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500">
        <Check className="h-3 w-3 text-obsidian" strokeWidth={3.5} />
      </motion.span>
    );
  if (status === "warn")
    return (
      <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-[3px] flex h-4 w-4 items-center justify-center rounded-full bg-amber-400">
        <TriangleAlert className="h-2.5 w-2.5 text-obsidian" strokeWidth={3} />
      </motion.span>
    );
  return (
    <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-[3px] flex h-4 w-4 items-center justify-center rounded-full bg-rose-500">
      <X className="h-3 w-3 text-white" strokeWidth={3.5} />
    </motion.span>
  );
}

export function PipelineTerminal({
  state,
  onOpenProof,
  idleTitle = "Select a scenario to run the verification pipeline",
  idleHint = "Every payout flows through read-only proof connectors, an isolated AI verifier and a deterministic on-chain policy check.",
  className,
}: {
  state: RunState;
  onOpenProof?: (log: AuditLog) => void;
  idleTitle?: string;
  idleHint?: string;
  className?: string;
}) {
  const { phase, rule, steps, resolved, booting, evaluation, log } = state;
  const outcome = evaluation?.outcome;
  const scrollRef = useRef<HTMLDivElement>(null);

  // Keep the newest verification output in view as the pipeline progresses.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const t = window.setTimeout(() => el.scrollTo({ top: phase === "running" && resolved === 0 ? 0 : el.scrollHeight, behavior: "smooth" }), 60);
    return () => window.clearTimeout(t);
  }, [phase, resolved, booting, rule]);
  const statusChip =
    phase === "idle"
      ? { label: "IDLE", cls: "border-white/10 text-slate-400" }
      : phase === "running"
        ? { label: "VERIFYING", cls: "border-cyan-400/40 bg-cyan-400/10 text-cyan-300" }
        : outcome === "approved"
          ? { label: "EXECUTED", cls: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300" }
          : outcome === "halted"
            ? { label: "HALTED", cls: "border-rose-400/40 bg-rose-500/15 text-rose-300" }
            : { label: "BLOCKED", cls: "border-rose-400/40 bg-rose-500/15 text-rose-300" };

  return (
    <div className={cn("flex h-full min-h-[460px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#070B16] shadow-card", className)}>
      {/* window chrome */}
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] bg-white/[0.02] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
          </div>
          <span className="hidden items-center gap-1.5 font-mono text-[11px] text-slate-500 sm:flex">
            <Terminal className="h-3 w-3" />
            paypilot-verifier — sandbox://isolated-readonly
          </span>
        </div>
        <span className={cn("pill font-mono tracking-wider", statusChip.cls)}>
          {phase === "running" ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
          {statusChip.label}
        </span>
      </div>

      <div ref={scrollRef} className="relative min-h-0 flex-1 overflow-y-auto p-4 font-mono text-[12.5px] leading-relaxed sm:p-5">
        {phase === "idle" || !rule ? (
          <div className="flex h-full flex-col items-center justify-center px-6 py-12 text-center">
            <div className="relative mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06]">
              <span className="absolute inset-0 animate-pulse rounded-2xl bg-emerald-500/10" />
              <Terminal className="relative h-6 w-6 text-emerald-400" />
            </div>
            <p className="font-sans text-sm font-medium text-slate-200">{idleTitle}</p>
            <p className="mt-2 max-w-sm font-sans text-xs leading-relaxed text-slate-500">{idleHint}</p>
            <p className="mt-6 text-[11px] text-slate-600">
              <span className="text-emerald-500">$</span> awaiting instruction<span className="ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 animate-pulse bg-emerald-500/70" />
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-slate-500">
              <span className="text-emerald-500">$</span> paypilot verify --rule <span className="text-cyan-300">{rule.id}</span> --amount{" "}
              <span className="text-amber-200">{formatUSDC(rule.amount)}</span> --to <span className="text-cyan-300">{truncateAddress(rule.recipientWallet)}</span>
            </div>
            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 font-sans text-[13px] italic leading-relaxed text-slate-300">
              “{rule.condition}”
            </div>

            {outcome === "halted" ? null : (
              <div className="flex items-start gap-2.5 text-slate-400">
                {booting && phase === "running" ? (
                  <Loader2 className="mt-[3px] h-4 w-4 animate-spin text-cyan-400" />
                ) : (
                  <Lock className="mt-[3px] h-4 w-4 text-emerald-500/80" />
                )}
                <span>
                  {booting && phase === "running"
                    ? "Booting isolated read-only sandbox…"
                    : "Sandbox ready • inputs sanitized • wallet permissions: 0 • LLM verdict: text-only"}
                </span>
              </div>
            )}

            <ol className="space-y-2.5">
              {steps.map((step, i) => {
                const st: "queued" | "running" | "done" =
                  i < resolved ? "done" : i === resolved && phase === "running" && !booting ? "running" : "queued";
                const done = st === "done";
                return (
                  <motion.li
                    key={`${rule.id}-${i}`}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: st === "queued" ? 0.35 : 1, x: 0 }}
                    transition={{ duration: 0.25 }}
                    className={cn(
                      "rounded-lg border p-3 transition-colors duration-300",
                      done && step.status === "pass" && "border-emerald-500/25 bg-emerald-500/[0.04]",
                      done && step.status === "warn" && "border-amber-400/30 bg-amber-400/[0.05]",
                      done && step.status === "fail" && "border-rose-500/40 bg-rose-500/[0.07]",
                      st === "running" && "border-cyan-400/30 bg-cyan-400/[0.04]",
                      st === "queued" && "border-white/[0.06]",
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <StepIcon status={step.status} state={st} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-[11px] text-slate-500">STEP {i + 1}</span>
                          <span className={cn("font-semibold", done && step.status === "fail" ? "text-rose-300" : "text-slate-100")}>{step.source}</span>
                          <span className="ml-auto text-[10px] text-slate-600">+{(((i + 1) * STEP_MS) / 1000).toFixed(2)}s</span>
                        </div>
                        <p
                          className={cn(
                            "mt-1 break-words",
                            !done && "text-slate-500",
                            done && step.status === "pass" && "text-emerald-200/90",
                            done && step.status === "warn" && "text-amber-200/90",
                            done && step.status === "fail" && "text-rose-200",
                          )}
                        >
                          {st === "running" ? "Querying source & verifying…" : done ? `${step.detail} ${step.status === "pass" ? "✓" : step.status === "fail" ? "✕" : "⚠"}` : "Queued"}
                        </p>
                        {done && step.trace?.length ? (
                          <div className="mt-1.5 space-y-0.5 text-[11px] text-slate-500">
                            {step.trace.map((t) => (
                              <p key={t}>↳ {t}</p>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </ol>

            <AnimatePresence>
              {phase === "done" && evaluation ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  {outcome === "approved" && log ? (
                    <div className="rounded-xl border border-emerald-500/40 bg-gradient-to-br from-emerald-500/15 to-cyan-500/10 p-4 font-sans shadow-glow">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <CircleCheck className="h-5 w-5 text-emerald-400" />
                          <span className="font-mono text-sm font-bold tracking-wider text-emerald-300">EXECUTED</span>
                        </div>
                        <span className="font-mono text-lg font-semibold text-white">{formatUSDC(rule.amount)} USDC</span>
                      </div>
                      <p className="mt-2 text-xs text-emerald-100/80">
                        Settled on Solana to {rule.recipientName} ({truncateAddress(rule.recipientWallet)}). Vault balance &amp; weekly budget updated, audit entry recorded.
                      </p>
                      {log.signature ? (
                        <button
                          type="button"
                          onClick={() => onOpenProof?.(log)}
                          className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-obsidian/50 px-2.5 py-1.5 font-mono text-xs text-emerald-200 transition-colors hover:border-emerald-300/60 hover:text-white"
                        >
                          Tx {truncateAddress(log.signature)}
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      ) : null}
                    </div>
                  ) : outcome === "halted" ? (
                    <div className="rounded-xl border border-rose-500/50 bg-rose-500/10 p-4 font-sans shadow-glow-rose">
                      <div className="flex items-center gap-2.5">
                        <Siren className="h-5 w-5 text-rose-400" />
                        <span className="font-mono text-sm font-bold tracking-wider text-rose-300">EXECUTION HALTED</span>
                      </div>
                      <p className="mt-2 text-sm text-rose-100/90">{evaluation.reason}</p>
                      {log ? (
                        <button type="button" onClick={() => onOpenProof?.(log)} className="mt-3 text-xs text-rose-200 underline-offset-4 hover:underline">
                          View audit record →
                        </button>
                      ) : null}
                    </div>
                  ) : (
                    <div className="relative overflow-hidden rounded-xl border border-rose-500/60 bg-gradient-to-br from-rose-600/20 to-rose-900/20 p-4 font-sans shadow-glow-rose">
                      <div className="absolute inset-y-0 left-0 w-1 bg-rose-500" />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <OctagonX className="h-5 w-5 text-rose-400" />
                          <span className="font-mono text-[13px] font-bold tracking-wider text-rose-200">SECURITY ALERT</span>
                        </div>
                        <span className="font-mono text-sm text-rose-200 line-through decoration-rose-400/70">{formatUSDC(rule.amount)} USDC</span>
                      </div>
                      <p className="mt-2 font-mono text-[13px] font-semibold text-white">{REJECTION_HEADLINE}</p>
                      <p className="mt-1 text-sm leading-relaxed text-rose-100/85">{evaluation.reason.replace(`${REJECTION_HEADLINE} — `, "")}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="pill border-rose-400/30 bg-rose-500/10 text-rose-200">
                          <Lock className="h-3 w-3" /> Vault untouched
                        </span>
                        {evaluation.escalatedToMultisig ? (
                          <span className="pill border-amber-400/30 bg-amber-400/10 text-amber-200">
                            <ShieldAlert className="h-3 w-3" /> Escalated to Founder Multisig
                          </span>
                        ) : null}
                        {log ? (
                          <button type="button" onClick={() => onOpenProof?.(log)} className="pill border-white/15 text-slate-200 hover:border-white/30">
                            Audit record <ArrowUpRight className="h-3 w-3" />
                          </button>
                        ) : null}
                      </div>
                    </div>
                  )}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
