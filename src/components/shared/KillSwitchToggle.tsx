"use client";

import { motion } from "framer-motion";
import { Pause, Play, Power } from "lucide-react";
import { useTreasury } from "@/context/TreasuryContext";
import { cn } from "@/lib/format";

export function KillSwitchToggle({ className }: { className?: string }) {
  const { isAgentPaused, toggleAgentPaused } = useTreasury();
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-widest text-slate-500">
        <Power className="h-3.5 w-3.5 text-rose-400" />
        Emergency Kill-Switch
      </div>
      <motion.button
        type="button"
        onClick={toggleAgentPaused}
        whileTap={{ scale: 0.97 }}
        aria-pressed={isAgentPaused}
        className={cn(
          "group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-300",
          isAgentPaused
            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/15"
            : "border-rose-500/50 bg-rose-500/15 text-rose-100 shadow-glow-rose hover:bg-rose-500/25",
        )}
      >
        {isAgentPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        {isAgentPaused ? "Resume AI Agent" : "Pause AI Agent"}
      </motion.button>
      <p className={cn("font-mono text-[10px]", isAgentPaused ? "text-rose-300" : "text-slate-500")}>
        {isAgentPaused ? "FROZEN — KILL-SWITCH ACTIVE" : "Agent live • 1-click global freeze"}
      </p>
    </div>
  );
}
