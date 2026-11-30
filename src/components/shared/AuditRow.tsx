"use client";

import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import type { AuditLog } from "@/types";
import { ConnectorGlyph } from "@/components/ui/icons";
import { cn, formatTimestamp, formatUSDC, truncateAddress } from "@/lib/format";

export function AuditStatusPill({ status }: { status: AuditLog["status"] }) {
  return (
    <span
      className={cn(
        "pill font-mono font-semibold tracking-wider",
        status === "EXECUTED" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" : "border-rose-500/40 bg-rose-500/10 text-rose-300",
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", status === "EXECUTED" ? "bg-emerald-400" : "bg-rose-400")} />
      {status}
    </span>
  );
}

export function AuditRow({ log, onOpen, index = 0 }: { log: AuditLog; onOpen: (log: AuditLog) => void; index?: number }) {
  return (
    <motion.button
      type="button"
      layout
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index, 8) * 0.03 }}
      onClick={() => onOpen(log)}
      className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.015] px-3.5 py-3 text-left transition-colors hover:border-emerald-500/30 hover:bg-white/[0.03] sm:grid-cols-[auto_1.6fr_1fr_auto_auto] sm:gap-4"
    >
      <span
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-lg border",
          log.status === "EXECUTED" ? "border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-300" : "border-rose-500/30 bg-rose-500/[0.08] text-rose-300",
        )}
      >
        <ConnectorGlyph id={log.connector} className="h-4 w-4" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium text-slate-100">{log.ruleTitle}</span>
        <span className="mt-0.5 block truncate text-xs text-slate-500">
          {log.recipientName} • <span className="font-mono">{truncateAddress(log.recipientWallet)}</span>
        </span>
      </span>
      <span className="hidden font-mono text-xs text-slate-500 sm:block">{formatTimestamp(log.timestamp)}</span>
      <span className="text-right">
        <span className={cn("block font-mono text-sm font-semibold", log.status === "EXECUTED" ? "text-white" : "text-rose-300/80 line-through decoration-rose-500/50")}>
          {formatUSDC(log.amount)}
        </span>
        <span className="mt-1 block sm:hidden">
          <AuditStatusPill status={log.status} />
        </span>
      </span>
      <span className="hidden items-center gap-2 sm:flex">
        <AuditStatusPill status={log.status} />
        <ChevronRight className="h-4 w-4 text-slate-600 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-300" />
      </span>
    </motion.button>
  );
}
