"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck, Info, ShieldAlert, X } from "lucide-react";
import { useTreasury } from "@/context/TreasuryContext";
import { cn } from "@/lib/format";

export function Toaster() {
  const { toasts, dismissToast } = useTreasury();
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[90] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const Icon = t.tone === "success" ? CircleCheck : t.tone === "danger" ? ShieldAlert : Info;
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 40, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.96 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className={cn(
                "pointer-events-auto flex items-start gap-3 rounded-xl border bg-surface/95 p-3.5 shadow-2xl backdrop-blur-xl",
                t.tone === "success" && "border-emerald-500/30",
                t.tone === "danger" && "border-rose-500/40",
                t.tone === "info" && "border-cyan-500/30",
              )}
            >
              <Icon
                className={cn(
                  "mt-0.5 h-4 w-4 shrink-0",
                  t.tone === "success" && "text-emerald-400",
                  t.tone === "danger" && "text-rose-400",
                  t.tone === "info" && "text-cyan-400",
                )}
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">{t.title}</p>
                {t.description ? <p className="mt-0.5 text-xs text-slate-400">{t.description}</p> : null}
              </div>
              <button type="button" onClick={() => dismissToast(t.id)} className="text-slate-500 hover:text-slate-200" aria-label="Dismiss notification">
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
