"use client";

import { motion } from "framer-motion";
import { Eye } from "lucide-react";
import { useTreasury } from "@/context/TreasuryContext";
import { ConnectorGlyph } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/primitives";

export function ConnectorsStrip() {
  const { connectors } = useTreasury();
  return (
    <section className="relative py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-8 flex flex-col items-center gap-2 text-center">
          <span className="eyebrow">
            <span className="h-px w-6 bg-emerald-400/60" /> Connected Proof Sources
          </span>
          <p className="max-w-xl text-sm text-slate-400">
            Every connector is scoped read-only. PayPilot can observe proof of work — it can never write, post, merge or move anything.
          </p>
        </Reveal>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {connectors.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.06 }}
              whileHover={{ y: -3 }}
              className="glass-card glass-card-hover flex flex-col items-start gap-3 p-4 last:col-span-2 sm:last:col-span-1"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-100">
                <ConnectorGlyph id={c.id} className="h-5 w-5" />
              </span>
              <p className="text-sm font-semibold text-white">{c.name}</p>
              <span className="pill border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
                <Eye className="h-3 w-3" /> Read-Only Scope
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
