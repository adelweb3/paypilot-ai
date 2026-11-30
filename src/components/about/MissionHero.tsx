"use client";

import { motion } from "framer-motion";
import { Globe, Lock, Zap } from "lucide-react";

const PILLARS = [
  { icon: Zap, title: "Speed", text: "Contributors in 40+ countries paid in seconds, not wire-transfer weeks." },
  { icon: Lock, title: "Custody", text: "Founders keep keys. The AI verifies; it never signs or holds funds." },
  { icon: Globe, title: "Determinism", text: "Money moves only when plain math — not model judgment — says yes." },
];

export function MissionHero() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="tech-grid absolute inset-0" />
        <div className="absolute left-1/2 top-[-10rem] h-[34rem] w-[56rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(6,182,212,0.16),rgba(16,185,129,0.06)_50%,transparent_75%)] blur-2xl" />
      </div>
      <div className="relative mx-auto max-w-5xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24 lg:px-8">
        <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="eyebrow justify-center">
          <span className="h-px w-6 bg-emerald-400/60" /> Mission &amp; Architecture
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06, duration: 0.6 }}
          className="mt-5 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl"
        >
          Why Autonomous Treasury Needs <span className="text-gradient">Deterministic Guardrails</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.6 }}
          className="mx-auto mt-6 max-w-3xl text-pretty text-base leading-relaxed text-slate-400 sm:text-lg"
        >
          Web3 teams run on global, async contributors — and paying them still means manual spreadsheets, late-night multisig sessions and
          trust-me invoices. AI agents can verify work at machine speed, but no founder should hand an LLM the treasury keys. PayPilot separates
          the two: AI produces evidence, a Solana program enforces the rules, and your signers stay in control.
        </motion.p>

        <div className="mt-12 grid gap-3 text-left sm:grid-cols-3">
          {PILLARS.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.07, duration: 0.5 }}
              className="glass-card glass-card-hover p-5"
            >
              <p.icon className="h-5 w-5 text-emerald-400" />
              <p className="mt-3 text-sm font-semibold text-white">{p.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-400">{p.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
