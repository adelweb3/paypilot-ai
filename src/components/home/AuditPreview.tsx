"use client";

import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import { ArrowRight, ScrollText } from "lucide-react";
import { useState } from "react";
import type { AuditLog } from "@/types";
import { useTreasury } from "@/context/TreasuryContext";
import { AuditRow } from "@/components/shared/AuditRow";
import { ProofModal } from "@/components/shared/ProofModal";
import { Reveal, StatusDot } from "@/components/ui/primitives";
import { formatUSDC } from "@/lib/format";

export function AuditPreview() {
  const { auditLogs, executedVolume, blockedCount, isAgentPaused } = useTreasury();
  const [proof, setProof] = useState<AuditLog | null>(null);
  const recent = auditLogs.slice(0, 5);

  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-start">
          <Reveal>
            <span className="eyebrow">
              <span className="h-px w-6 bg-emerald-400/60" /> Live Audit Log
            </span>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white md:text-4xl">Every decision, provable.</h2>
            <p className="mt-4 text-base leading-relaxed text-slate-400">
              Each payout — executed or blocked — writes an immutable audit record with connector responses, AI confidence, policy math and the
              Solana signature. Run a scenario above and watch it land here instantly.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/10 bg-surface/70 p-4">
                <p className="text-[11px] uppercase tracking-widest text-slate-500">Settled volume</p>
                <p className="mt-1 font-mono text-lg font-semibold text-white">${formatUSDC(executedVolume)}</p>
              </div>
              <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.04] p-4">
                <p className="text-[11px] uppercase tracking-widest text-slate-500">Threats blocked</p>
                <p className="mt-1 font-mono text-lg font-semibold text-rose-300">{blockedCount}</p>
              </div>
            </div>
            <Link href="/product" className="btn-primary mt-7 w-full sm:w-auto">
              View Full Workspace &amp; Policy Engine
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          <Reveal delay={0.08} className="glass-card p-3 sm:p-4">
            <div className="flex items-center justify-between px-2 pb-3 pt-1">
              <p className="flex items-center gap-2 text-sm font-medium text-slate-200">
                <ScrollText className="h-4 w-4 text-emerald-400" /> Recent activity
              </p>
              <span className="flex items-center gap-2 font-mono text-[11px] text-slate-500">
                <StatusDot tone={isAgentPaused ? "rose" : "emerald"} /> {isAgentPaused ? "stream frozen" : "streaming"}
              </span>
            </div>
            <div className="space-y-2">
              <AnimatePresence initial={false}>
                {recent.map((log, i) => (
                  <AuditRow key={log.id} log={log} onOpen={setProof} index={i} />
                ))}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
      <ProofModal log={proof} onClose={() => setProof(null)} />
    </section>
  );
}
