"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Reveal, SectionHeading } from "@/components/ui/primitives";
import { cn } from "@/lib/format";

const FAQ = [
  {
    q: "Can the AI ever drain our treasury or access our private keys?",
    a: [
      "No. The AI layer has no keys, no signing capability and no tool access — it only returns a text verdict (approved / not approved + confidence). Funds sit in a non-custodial Solana PDA vault whose program enforces a per-transaction cap, a weekly budget and a recipient whitelist with integer math.",
      "Even in the worst case — a fully compromised model returning \"approve\" for everything — the most it could ever release is what your policy already allows to whitelisted contributors within the weekly window. Anything else is rejected by the program itself.",
    ],
  },
  {
    q: "What if a malicious contributor hides a prompt injection inside a GitHub PR or Notion doc?",
    a: [
      "All external content passes through an isolated sanitization sandbox before any model sees it. Hidden text, HTML comments, zero-width characters and instruction-like patterns (\"ignore previous instructions\", \"send funds to…\") are stripped or quarantined and the attempt is logged as a blocked threat.",
      "Critically, the verifier cannot change payout parameters. Amount, recipient and conditions come from the founder-signed rule — never from the evidence — so an injected instruction has nothing to manipulate.",
    ],
  },
  {
    q: "How does the weekly security standard check for developers work?",
    a: [
      "Every week PayPilot refreshes its ruleset from current vulnerability advisories (OWASP, Solana program security disclosures, dependency CVEs). When a bounty-linked PR is merged, the diff is scanned against that week's ruleset.",
      "The payout only proceeds when the scan reports zero critical or high findings. Medium and low findings are attached to the audit record so your team can review them without blocking contributor pay.",
    ],
  },
  {
    q: "What happens if a connector API (Discord, GitHub, Drive) goes offline?",
    a: [
      "PayPilot fails closed. If a connector times out, returns an error or produces stale data, the verification step fails and the payout is held — never assumed successful. The rule simply retries on the next scheduled window.",
      "Connector health, latency and last-sync timestamps are visible in the Workspace, and you can test each connection on demand.",
    ],
  },
  {
    q: "Can we pause all automated payouts instantly during an emergency?",
    a: [
      "Yes. The Emergency Kill-Switch flips a global pause flag that the vault program checks before every transfer. One click halts all automated payouts across every rule, in-flight runs included.",
      "Funds remain locked in the vault until a founder explicitly resumes the agent. You can try it right now from the navigation bar or the Workspace header.",
    ],
  },
];

export function FaqAccordion() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Threat Model & Founder FAQ"
          title="The questions founders actually ask"
          description="Straight answers on custody, injection attacks, outages and emergency controls."
        />
        <div className="space-y-3">
          {FAQ.map((item, i) => {
            const isOpen = open === i;
            return (
              <Reveal key={item.q} delay={i * 0.04}>
                <div className={cn("glass-card overflow-hidden transition-colors", isOpen ? "border-emerald-500/30" : "glass-card-hover")}>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${i}`}
                    id={`faq-trigger-${i}`}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                  >
                    <span className="flex items-start gap-3">
                      <span className="mt-0.5 font-mono text-xs text-emerald-400/80">0{i + 1}</span>
                      <span className="text-sm font-semibold text-white sm:text-base">{item.q}</span>
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.2 }}
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border",
                        isOpen ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" : "border-white/10 text-slate-400",
                      )}
                    >
                      <Plus className="h-4 w-4" />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        id={`faq-panel-${i}`}
                        role="region"
                        aria-labelledby={`faq-trigger-${i}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <div className="space-y-3 border-t border-white/[0.06] px-5 pb-5 pt-4 text-sm leading-relaxed text-slate-400 sm:px-6 sm:pl-[3.25rem]">
                          {item.a.map((p) => (
                            <p key={p}>{p}</p>
                          ))}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
