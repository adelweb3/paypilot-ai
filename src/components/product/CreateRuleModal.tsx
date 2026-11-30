"use client";

import { Plus, Shuffle, Workflow } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { useTreasury } from "@/context/TreasuryContext";
import type { ConnectorId, Rule } from "@/types";
import { CONNECTOR_LABELS } from "@/data/scenarios";
import { connectorStepsFor } from "@/lib/policyEngine";
import { cn, formatInt, isLikelySolanaAddress, mockAddress, uid } from "@/lib/format";

const CONNECTOR_OPTIONS: Exclude<ConnectorId, "guardrail" | "webhook">[] = ["github", "discord", "drive", "gitbook", "solana"];

const ICON_FOR: Record<(typeof CONNECTOR_OPTIONS)[number], Rule["icon"]> = {
  github: "shield",
  discord: "message",
  drive: "film",
  gitbook: "languages",
  solana: "link",
};

interface FormState {
  title: string;
  recipientName: string;
  connector: (typeof CONNECTOR_OPTIONS)[number];
  wallet: string;
  amount: string;
  condition: string;
  walletStatus: "whitelisted" | "new";
}

const EMPTY: FormState = {
  title: "",
  recipientName: "",
  connector: "github",
  wallet: "",
  amount: "",
  condition: "",
  walletStatus: "whitelisted",
};

export function CreateRuleModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated?: (rule: Rule) => void }) {
  const { addRule, policy } = useTreasury();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const close = () => {
    setForm(EMPTY);
    setErrors({});
    onClose();
  };

  const amountNum = Number(form.amount);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Partial<Record<keyof FormState, string>> = {};
    if (form.title.trim().length < 3) next.title = "Give the rule a role or title (min. 3 characters).";
    if (!isLikelySolanaAddress(form.wallet)) next.wallet = "Enter a valid Solana address (base58, 32–44 chars).";
    if (!Number.isFinite(amountNum) || amountNum <= 0) next.amount = "Amount must be a positive USDC value.";
    else if (amountNum > 100000) next.amount = "Amount exceeds the maximum configurable rule size (100,000 USDC).";
    if (form.condition.trim().length < 12) next.condition = "Describe the objective, verifiable condition (min. 12 characters).";
    setErrors(next);
    if (Object.keys(next).length) return;

    const rule: Rule = {
      id: uid("rule"),
      title: form.title.trim(),
      tag: CONNECTOR_LABELS[form.connector],
      connector: form.connector,
      recipientName: form.recipientName.trim() || form.title.trim(),
      recipientWallet: form.wallet.trim(),
      amount: Math.round(amountNum * 100) / 100,
      condition: form.condition.trim(),
      verificationSteps: connectorStepsFor(form.connector, form.condition.trim()),
      whitelisted: form.walletStatus === "whitelisted",
      walletAgeHours: form.walletStatus === "whitelisted" ? 720 : 0,
      confidence: 95.4,
      kind: "custom",
      icon: ICON_FOR[form.connector],
      schedule: "On verified event",
    };
    addRule(rule);
    onCreated?.(rule);
    close();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      size="lg"
      title="Create Automated Rule"
      subtitle="Rules only release funds after objective proof AND every on-chain policy check passes."
      icon={<Workflow className="h-4 w-4 text-emerald-400" />}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Current cap: <span className="font-mono text-slate-300">{formatInt(policy.maxSinglePayout)} USDC</span> per payout
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={close} className="btn-secondary !py-2.5">
              Cancel
            </button>
            <button type="submit" form="create-rule-form" className="btn-primary !py-2.5">
              <Plus className="h-4 w-4" /> Create Rule
            </button>
          </div>
        </div>
      }
    >
      <form id="create-rule-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <Field label="Role / Title" error={errors.title} htmlFor="r-title">
          <input id="r-title" className="input-field" placeholder="e.g. Smart Contract Auditor" value={form.title} onChange={(e) => set("title", e.target.value)} />
        </Field>
        <Field label="Recipient name (optional)" htmlFor="r-name">
          <input id="r-name" className="input-field" placeholder="e.g. Yuki" value={form.recipientName} onChange={(e) => set("recipientName", e.target.value)} />
        </Field>

        <div className="sm:col-span-2">
          <p className="mb-2 text-xs font-medium text-slate-300">Verification Connector</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {CONNECTOR_OPTIONS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => set("connector", c)}
                aria-pressed={form.connector === c}
                className={cn(
                  "rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-colors",
                  form.connector === c ? "border-emerald-500/50 bg-emerald-500/10 text-white" : "border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/20",
                )}
              >
                {CONNECTOR_LABELS[c]}
              </button>
            ))}
          </div>
        </div>

        <Field label="Recipient Wallet" error={errors.wallet} htmlFor="r-wallet" className="sm:col-span-2">
          <div className="flex gap-2">
            <input
              id="r-wallet"
              className="input-field font-mono text-[13px]"
              placeholder="Solana address (base58)"
              value={form.wallet}
              onChange={(e) => set("wallet", e.target.value)}
              spellCheck={false}
              autoComplete="off"
            />
            <button type="button" onClick={() => set("wallet", mockAddress())} className="btn-secondary shrink-0 !px-3" title="Generate a demo address">
              <Shuffle className="h-4 w-4" />
              <span className="hidden sm:inline">Demo address</span>
            </button>
          </div>
        </Field>

        <Field label="Amount (USDC)" error={errors.amount} htmlFor="r-amount">
          <input
            id="r-amount"
            className="input-field font-mono"
            inputMode="decimal"
            placeholder="250"
            value={form.amount}
            onChange={(e) => set("amount", e.target.value.replace(/[^\d.]/g, ""))}
          />
          {Number.isFinite(amountNum) && amountNum > policy.maxSinglePayout ? (
            <p className="mt-1.5 text-[11px] text-amber-300">Above the current {formatInt(policy.maxSinglePayout)} USDC cap — runs will be blocked.</p>
          ) : null}
        </Field>

        <div>
          <p className="mb-2 text-xs font-medium text-slate-300">Recipient status</p>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["whitelisted", "Whitelisted", "Existing contributor"],
                ["new", "New wallet", "Added < 24h ago"],
              ] as const
            ).map(([key, label, hint]) => (
              <button
                key={key}
                type="button"
                onClick={() => set("walletStatus", key)}
                aria-pressed={form.walletStatus === key}
                className={cn(
                  "rounded-xl border px-3 py-2 text-left transition-colors",
                  form.walletStatus === key
                    ? key === "new"
                      ? "border-amber-400/50 bg-amber-400/10"
                      : "border-emerald-500/50 bg-emerald-500/10"
                    : "border-white/10 bg-white/[0.02] hover:border-white/20",
                )}
              >
                <span className="block text-xs font-semibold text-white">{label}</span>
                <span className="block text-[11px] text-slate-500">{hint}</span>
              </button>
            ))}
          </div>
        </div>

        <Field label="Condition" error={errors.condition} htmlFor="r-cond" className="sm:col-span-2">
          <textarea
            id="r-cond"
            rows={3}
            className="input-field resize-none"
            placeholder="Release 300 USDC ONLY IF the audit report for vault v2 is merged and has 0 critical findings."
            value={form.condition}
            onChange={(e) => set("condition", e.target.value)}
          />
        </Field>
      </form>
    </Modal>
  );
}

function Field({
  label,
  error,
  htmlFor,
  className,
  children,
}: {
  label: string;
  error?: string;
  htmlFor: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-2 block text-xs font-medium text-slate-300">
        {label}
      </label>
      {children}
      {error ? <p className="mt-1.5 text-[11px] text-rose-300">{error}</p> : null}
    </div>
  );
}
