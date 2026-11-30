"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Play, Siren } from "lucide-react";
import { useTreasury } from "@/context/TreasuryContext";

export function KillSwitchBanner() {
  const { isAgentPaused, setAgentPaused } = useTreasury();
  return (
    <AnimatePresence initial={false}>
      {isAgentPaused ? (
        <motion.div
          key="ks-banner"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="sticky top-16 z-40 overflow-hidden border-b border-rose-500/40 bg-gradient-to-r from-rose-950/95 via-rose-900/90 to-rose-950/95 backdrop-blur-xl"
          role="alert"
        >
          <div className="mx-auto flex max-w-7xl flex-col items-start gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/20">
                <span className="absolute inset-0 animate-ping rounded-lg bg-rose-500/30" />
                <Siren className="relative h-4 w-4 text-rose-300" />
              </span>
              <div>
                <p className="font-mono text-xs font-bold tracking-wider text-rose-200">FROZEN — KILL-SWITCH ACTIVE</p>
                <p className="text-xs text-rose-200/70">All automated USDC payouts are halted. Vault funds are locked until the agent is resumed.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAgentPaused(false)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-300/30 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/15"
            >
              <Play className="h-3.5 w-3.5" />
              Resume AI Agent
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
