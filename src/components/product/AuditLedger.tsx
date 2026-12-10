"use client";

import { AnimatePresence } from "framer-motion";
import { Download, ScrollText, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { AuditLog } from "@/types";
import { useTreasury } from "@/context/TreasuryContext";
import { AuditRow } from "@/components/shared/AuditRow";
import { cn, formatISO } from "@/lib/format";

type Filter = "ALL" | "EXECUTED" | "BLOCKED";
const PAGE = 10;

export function AuditLedger({ onOpenProof }: { onOpenProof: (log: AuditLog) => void }) {
  const { auditLogs } = useTreasury();
  const [filter, setFilter] = useState<Filter>("ALL");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);

  const counts = useMemo(
    () => ({
      ALL: auditLogs.length,
      EXECUTED: auditLogs.filter((l) => l.status === "EXECUTED").length,
      BLOCKED: auditLogs.filter((l) => l.status === "BLOCKED").length,
    }),
    [auditLogs],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return auditLogs.filter((l) => {
      if (filter !== "ALL" && l.status !== filter) return false;
      if (!q) return true;
      return [l.ruleTitle, l.recipientName, l.recipientWallet, l.connectorLabel, l.signature ?? "", l.reason, String(l.amount)]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [auditLogs, filter, query]);

  const exportCsv = () => {
    const header = ["id", "timestamp", "status", "rule", "recipient", "wallet", "amount_usdc", "connector", "signature", "reason"];
    // Prefix text that starts like a formula (=, +, -, @) so spreadsheet apps show it as text instead of running it.
    const neutralize = (v: string) => (/^[=+\-@\t\r]/.test(v) && !/^-?\d+(\.\d+)?$/.test(v) ? `'${v}` : v);
    const esc = (v: string) => `"${neutralize(v).replace(/"/g, '""')}"`;
    const rows = filtered.map((l) =>
      [l.id, formatISO(l.timestamp), l.status, l.ruleTitle, l.recipientName, l.recipientWallet, l.amount.toFixed(2), l.connectorLabel, l.signature ?? "", l.reason]
        .map((v) => esc(String(v)))
        .join(","),
    );
    const blob = new Blob([[header.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `paypilot-audit-ledger-${filter.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="ledger" className="glass-card scroll-mt-28 p-5 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">
            <ScrollText className="h-3.5 w-3.5" /> Audit Ledger
          </p>
          <h2 className="mt-2 text-xl font-semibold text-white">Every payout decision, verifiable</h2>
          <p className="mt-1 text-xs text-slate-500">Click any entry to inspect its full verification proof.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex rounded-xl border border-white/10 bg-obsidian/60 p-1">
            {(["ALL", "EXECUTED", "BLOCKED"] as Filter[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setFilter(f);
                  setLimit(PAGE);
                }}
                aria-pressed={filter === f}
                className={cn(
                  "flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                  filter === f
                    ? f === "BLOCKED"
                      ? "bg-rose-500/15 text-rose-200"
                      : "bg-emerald-500/15 text-emerald-200"
                    : "text-slate-400 hover:text-slate-200",
                )}
              >
                {f === "ALL" ? "All" : f === "EXECUTED" ? "Executed" : "Blocked"}
                <span className="ml-1.5 font-mono text-[10px] opacity-70">{counts[f]}</span>
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(PAGE);
              }}
              placeholder="Search rule, recipient, tx…"
              aria-label="Search audit ledger"
              className="input-field !py-2 !pl-9 !pr-8 sm:w-64"
            />
            {query ? (
              <button type="button" onClick={() => setQuery("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200" aria-label="Clear search">
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
          <button type="button" onClick={exportCsv} disabled={!filtered.length} className="btn-secondary !py-2 !text-xs">
            <Download className="h-3.5 w-3.5" /> CSV
          </button>
        </div>
      </div>

      <div className="mt-5 hidden grid-cols-[auto_1.6fr_1fr_auto_auto] gap-4 px-3.5 pb-2 text-[10px] font-medium uppercase tracking-widest text-slate-600 sm:grid">
        <span className="w-9" />
        <span>Rule / Recipient</span>
        <span>Timestamp</span>
        <span className="text-right">USDC</span>
        <span className="w-[118px]">Status</span>
      </div>

      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {filtered.slice(0, limit).map((log, i) => (
            <AuditRow key={log.id} log={log} onOpen={onOpenProof} index={i} />
          ))}
        </AnimatePresence>
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 py-12 text-center">
            <p className="text-sm text-slate-400">No audit entries match your filters.</p>
            <button
              type="button"
              onClick={() => {
                setFilter("ALL");
                setQuery("");
              }}
              className="btn-ghost mt-2"
            >
              Clear filters
            </button>
          </div>
        ) : null}
      </div>

      {filtered.length > limit ? (
        <div className="mt-4 flex justify-center">
          <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="btn-secondary !py-2 !text-xs">
            Show more ({filtered.length - limit} remaining)
          </button>
        </div>
      ) : null}
    </section>
  );
}
