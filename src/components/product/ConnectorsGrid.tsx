"use client";

import { motion } from "framer-motion";
import { Check, Eye, Loader2, Radio, Zap } from "lucide-react";
import { useState } from "react";
import { useTreasury } from "@/context/TreasuryContext";
import type { ConnectorStatus } from "@/types";
import { ConnectorGlyph } from "@/components/ui/icons";
import { StatusDot } from "@/components/ui/primitives";
import { cn, formatInt, formatTime } from "@/lib/format";

function ConnectorCard({ c, index }: { c: ConnectorStatus; index: number }) {
  const { pingConnector } = useTreasury();
  const [state, setState] = useState<"idle" | "pinging" | "ok">("idle");

  const ping = async () => {
    setState("pinging");
    await pingConnector(c.id);
    setState("ok");
    window.setTimeout(() => setState("idle"), 2200);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="glass-card glass-card-hover flex flex-col p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white">
          <ConnectorGlyph id={c.id} className="h-5 w-5" />
        </span>
        <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
          <StatusDot tone="emerald" /> Connected
        </span>
      </div>
      <p className="mt-4 text-sm font-semibold text-white">{c.name}</p>
      <p className="mt-1 text-xs leading-relaxed text-slate-500">{c.description}</p>

      <dl className="mt-4 grid grid-cols-2 gap-2 text-[11px]">
        <div className="rounded-lg border border-white/[0.06] bg-obsidian/40 p-2">
          <dt className="text-slate-500">Permission</dt>
          <dd className="mt-0.5 flex items-center gap-1 font-medium text-emerald-300">
            <Eye className="h-3 w-3" /> Read-Only
          </dd>
        </div>
        <div className="rounded-lg border border-white/[0.06] bg-obsidian/40 p-2">
          <dt className="text-slate-500">Latency</dt>
          <dd className="mt-0.5 font-mono font-medium text-slate-200">~{c.latencyMs}ms</dd>
        </div>
        <div className="rounded-lg border border-white/[0.06] bg-obsidian/40 p-2">
          <dt className="text-slate-500">Last synced</dt>
          <dd className="mt-0.5 font-mono font-medium text-slate-200">{formatTime(c.lastSynced)}</dd>
        </div>
        <div className="rounded-lg border border-white/[0.06] bg-obsidian/40 p-2">
          <dt className="text-slate-500">Events 24h</dt>
          <dd className="mt-0.5 font-mono font-medium text-slate-200">{formatInt(c.events24h)}</dd>
        </div>
      </dl>
      <p className="mt-3 truncate font-mono text-[10.5px] text-slate-600" title={c.scope}>
        scope: {c.scope}
      </p>

      <button
        type="button"
        onClick={ping}
        disabled={state === "pinging"}
        className={cn(
          "mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors",
          state === "ok" ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" : "border-white/10 bg-white/[0.03] text-slate-200 hover:border-emerald-500/40",
        )}
      >
        {state === "pinging" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : state === "ok" ? <Check className="h-3.5 w-3.5" /> : <Zap className="h-3.5 w-3.5" />}
        {state === "pinging" ? "Pinging endpoint…" : state === "ok" ? `Healthy • ${c.latencyMs}ms` : "Test Connection"}
      </button>
    </motion.div>
  );
}

export function ConnectorsGrid() {
  const { connectors } = useTreasury();
  return (
    <section id="connectors" className="scroll-mt-28">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">
            <Radio className="h-3.5 w-3.5" /> Verification Connectors
          </p>
          <h2 className="mt-2 text-xl font-semibold text-white">Proof sources &amp; health</h2>
        </div>
        <p className="text-xs text-slate-500">All integrations are OAuth-scoped read-only. Write scopes are rejected at install.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {connectors.map((c, i) => (
          <ConnectorCard key={c.id} c={c} index={i} />
        ))}
      </div>
    </section>
  );
}
