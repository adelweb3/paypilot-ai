"use client";

import { useEffect, useState } from "react";
import type { AuditLog } from "@/types";
import { WorkspaceHeader } from "@/components/product/WorkspaceHeader";
import { PolicyPanel } from "@/components/product/PolicyPanel";
import { RulesManager } from "@/components/product/RulesManager";
import { ConnectorsGrid } from "@/components/product/ConnectorsGrid";
import { AuditLedger } from "@/components/product/AuditLedger";
import { ProofModal } from "@/components/shared/ProofModal";
import { Reveal } from "@/components/ui/primitives";
import { cn } from "@/lib/format";

const SECTIONS = [
  { id: "policy", label: "Policy Engine" },
  { id: "rules", label: "Active Rules" },
  { id: "connectors", label: "Connectors" },
  { id: "ledger", label: "Audit Ledger" },
];

export function ProductWorkspace() {
  const [proof, setProof] = useState<AuditLog | null>(null);
  const [active, setActive] = useState("policy");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-30% 0px -55% 0px" },
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <WorkspaceHeader />

      <div className="sticky top-16 z-30 border-b border-white/[0.06] bg-obsidian/80 backdrop-blur-xl">
        <div className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={cn(
                "shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                active === s.id ? "bg-emerald-500/10 text-emerald-200" : "text-slate-400 hover:text-slate-200",
              )}
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
          <Reveal>
            <PolicyPanel />
          </Reveal>
          <Reveal delay={0.06}>
            <RulesManager onOpenProof={setProof} />
          </Reveal>
        </div>
        <ConnectorsGrid />
        <Reveal>
          <AuditLedger onOpenProof={setProof} />
        </Reveal>
      </div>

      <ProofModal log={proof} onClose={() => setProof(null)} />
    </>
  );
}
