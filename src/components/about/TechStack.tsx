"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Braces, Code2, Cpu, Landmark, Layers, Webhook } from "lucide-react";
import { GithubIcon } from "@/components/ui/icons";
import { Reveal, SectionHeading } from "@/components/ui/primitives";

const STACK = [
  { icon: Layers, name: "Next.js App Router", desc: "Server-rendered marketing routes with client-side treasury state shared across pages.", tag: "Frontend" },
  { icon: Braces, name: "TypeScript", desc: "Strictly typed rules, policy snapshots and audit records end to end.", tag: "Language" },
  { icon: Landmark, name: "Solana Program Policy Layer", desc: "PDA vault enforcing caps, whitelist, timelock and global pause on-chain.", tag: "On-chain" },
  { icon: Cpu, name: "AI Verification Pipeline", desc: "Sandboxed, tool-less verifiers that emit structured text verdicts only.", tag: "AI" },
  { icon: Webhook, name: "Real-Time Webhooks", desc: "Signed, read-only event ingestion from GitHub, Discord, Drive and RPC.", tag: "Integrations" },
  { icon: Code2, name: "Zero-Dependency Wallet Layer", desc: "Native Phantom & Solflare provider hook — no adapter polyfills, SSR-safe.", tag: "Wallet" },
];

export function TechStack() {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Tech Stack" title="Built like infrastructure, not a demo" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {STACK.map((s, i) => (
            <motion.div
              key={s.name}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.05 }}
              className="glass-card glass-card-hover group p-5"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-emerald-300 transition-colors group-hover:border-emerald-500/40">
                  <s.icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500">{s.tag}</span>
              </div>
              <p className="mt-4 text-sm font-semibold text-white">{s.name}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-400">{s.desc}</p>
            </motion.div>
          ))}
        </div>

        <Reveal className="mt-12">
          <div className="glass-card relative overflow-hidden p-6 sm:p-8">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/20 to-cyan-500/20">
                  <GithubIcon className="h-8 w-8 text-white" />
                </span>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-emerald-400">Builder</p>
                  <p className="mt-1 text-xl font-semibold text-white">adelweb3</p>
                  <p className="mt-1 max-w-md text-sm text-slate-400">
                    Full-stack Web3 product engineer designing secure, non-custodial automation for on-chain teams.
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <a href="https://github.com/adelweb3" target="_blank" rel="noopener noreferrer" className="btn-secondary">
                  <GithubIcon className="h-4 w-4" /> github.com/adelweb3 <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <Link href="/product" className="btn-primary">
                  Open the Workspace <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
