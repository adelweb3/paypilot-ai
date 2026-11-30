"use client";

import { Check, CircleCheck, Copy, FileJson, OctagonX, TriangleAlert, X } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { Modal } from "@/components/ui/Modal";
import type { AuditLog } from "@/types";
import { VAULT_PDA } from "@/data/initialState";
import { cn, formatISO, formatTimestamp, formatUSDC, truncateAddress } from "@/lib/format";

function buildProof(log: AuditLog) {
  const executed = log.status === "EXECUTED";
  const policyStep = log.steps.find((s) => /policy|cap/i.test(s.source));
  return {
    audit_id: log.id,
    timestamp: formatISO(log.timestamp),
    rule: log.ruleTitle,
    origin: log.origin,
    recipient: { name: log.recipientName, wallet: log.recipientWallet },
    amount_usdc: log.amount,
    connector_response: {
      connector: log.connectorLabel,
      scope: "read-only",
      sanitized: true,
      checks: log.steps.map((s) => ({ source: s.source, status: s.status, detail: s.detail })),
    },
    ai_verdict: {
      engine: "pp-verifier-v3 (sandboxed, text-only)",
      confidence: Number((log.confidence / 100).toFixed(3)),
      wallet_access: false,
      private_key_exposure: false,
    },
    policy_check: {
      max_single_payout_usdc: log.policy.maxSinglePayout,
      amount_within_cap: log.amount <= log.policy.maxSinglePayout,
      weekly_limit_usdc: log.policy.weeklyAutoLimit,
      weekly_spent_before_usdc: log.policy.weeklySpentBefore,
      strict_whitelist: log.policy.strictWhitelistOnly,
      cooldown_24h: log.policy.cooldown24h,
      multisig_escalation: log.policy.requireMultisigAboveCap,
      result: policyStep ? policyStep.status.toUpperCase() : executed ? "PASS" : "N/A",
    },
    settlement: executed
      ? {
          status: "FINALIZED",
          network: "solana-mainnet-beta (simulated)",
          vault_pda: VAULT_PDA,
          token: "USDC (EPjFWdd5…Dt1v)",
          signature: log.signature,
        }
      : {
          status: log.escalatedToMultisig ? "ESCALATED_TO_MULTISIG" : "REJECTED",
          funds_moved: false,
          reason: log.reason,
        },
  };
}

function highlightJson(json: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(json)) !== null) {
    if (m.index > last) out.push(json.slice(last, m.index));
    if (m[1]) {
      if (m[2]) {
        out.push(
          <span key={k++} className="text-cyan-300">
            {m[1]}
          </span>,
          m[2],
        );
      } else {
        out.push(
          <span key={k++} className="text-emerald-300">
            {m[1]}
          </span>,
        );
      }
    } else if (m[3]) {
      out.push(
        <span key={k++} className={m[3] === "true" ? "text-emerald-400" : m[3] === "false" ? "text-rose-400" : "text-slate-500"}>
          {m[3]}
        </span>,
      );
    } else if (m[4]) {
      out.push(
        <span key={k++} className="text-amber-300">
          {m[4]}
        </span>,
      );
    }
    last = re.lastIndex;
  }
  if (last < json.length) out.push(json.slice(last));
  return out;
}

export function ProofModal({ log, onClose }: { log: AuditLog | null; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const json = useMemo(() => (log ? JSON.stringify(buildProof(log), null, 2) : ""), [log]);
  const highlighted = useMemo(() => highlightJson(json), [json]);
  const executed = log?.status === "EXECUTED";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <Modal
      open={!!log}
      onClose={onClose}
      size="lg"
      title="Verification Proof"
      subtitle={log ? `${log.ruleTitle} • ${formatTimestamp(log.timestamp, true)}` : undefined}
      icon={<FileJson className="h-4 w-4 text-cyan-400" />}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">Simulated settlement — signatures are illustrative and not broadcast.</p>
          <button type="button" onClick={copy} className="btn-secondary !px-3.5 !py-2 !text-xs">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy JSON"}
          </button>
        </div>
      }
    >
      {log ? (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">Status</p>
              <p className={cn("mt-1 flex items-center gap-1.5 font-mono text-sm font-bold", executed ? "text-emerald-300" : "text-rose-300")}>
                {executed ? <CircleCheck className="h-4 w-4" /> : <OctagonX className="h-4 w-4" />}
                {log.status}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">Amount</p>
              <p className="mt-1 font-mono text-sm font-semibold text-white">{formatUSDC(log.amount)} USDC</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">AI Confidence</p>
              <p className={cn("mt-1 font-mono text-sm font-semibold", log.confidence >= 90 ? "text-emerald-300" : "text-rose-300")}>
                {log.confidence.toFixed(1)}%
              </p>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">Verification trail</p>
            <ol className="space-y-2">
              {log.steps.length === 0 ? (
                <li className="rounded-lg border border-rose-500/30 bg-rose-500/[0.06] p-3 text-sm text-rose-200">
                  No verification executed — Emergency Kill-Switch halted the pipeline before any connector was queried.
                </li>
              ) : (
                log.steps.map((s, i) => (
                  <li key={i} className="flex items-start gap-2.5 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                    {s.status === "pass" ? (
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : s.status === "warn" ? (
                      <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    ) : (
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-100">{s.source}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{s.detail}</p>
                    </div>
                  </li>
                ))
              )}
            </ol>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Audit trail (JSON)</p>
              {log.signature ? <p className="font-mono text-[11px] text-slate-500">sig {truncateAddress(log.signature, 6, 6)}</p> : null}
            </div>
            <pre className="max-h-80 overflow-auto rounded-xl border border-white/[0.08] bg-[#070B16] p-4 font-mono text-[11.5px] leading-relaxed text-slate-300">
              <code>{highlighted}</code>
            </pre>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
