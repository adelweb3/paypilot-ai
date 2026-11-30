"use client";

import { Info, SlidersHorizontal } from "lucide-react";
import { useTreasury } from "@/context/TreasuryContext";
import type { Policy } from "@/types";
import { RangeSlider, Toggle } from "@/components/ui/primitives";
import { DEFAULT_POLICY } from "@/data/initialState";
import { formatInt } from "@/lib/format";

const TOGGLES: Array<{ key: keyof Pick<Policy, "strictWhitelistOnly" | "cooldown24h" | "requireMultisigAboveCap">; title: string; desc: string }> = [
  { key: "strictWhitelistOnly", title: "Strict Whitelist Only", desc: "Only founder-approved recipient wallets can ever receive auto-payouts." },
  { key: "cooldown24h", title: "24-Hour New Wallet Cooldown", desc: "Newly added addresses are time-locked for 24h before they become payable." },
  {
    key: "requireMultisigAboveCap",
    title: "Escalate High-Value Transfers to Founder Multisig",
    desc: "Over-cap or unverified requests are queued for manual multisig signature instead of discarded.",
  },
];

export function PolicyPanel() {
  const { policy, updatePolicy, weeklySpent } = useTreasury();
  const isDefault = (Object.keys(DEFAULT_POLICY) as Array<keyof Policy>).every((k) => DEFAULT_POLICY[k] === policy[k]);

  return (
    <div id="policy" className="glass-card scroll-mt-28 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">
            <SlidersHorizontal className="h-3.5 w-3.5" /> Policy Engine
          </p>
          <h2 className="mt-2 text-xl font-semibold text-white">Guardrails &amp; Spending Limits</h2>
        </div>
        <button type="button" onClick={() => updatePolicy(DEFAULT_POLICY)} disabled={isDefault} className="btn-ghost">
          Restore defaults
        </button>
      </div>

      <div className="mt-6 space-y-7">
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="cap-slider" className="text-sm font-medium text-slate-200">
              Max Single Auto-Payout Cap
            </label>
            <span className="font-mono text-lg font-semibold text-white">
              ${formatInt(policy.maxSinglePayout)} <span className="text-xs text-slate-500">USDC</span>
            </span>
          </div>
          <div className="mt-3">
            <RangeSlider
              id="cap-slider"
              label="Max single auto-payout cap"
              min={100}
              max={1000}
              step={25}
              value={policy.maxSinglePayout}
              onChange={(v) => updatePolicy({ maxSinglePayout: v })}
            />
            <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-600">
              <span>$100</span>
              <span>$1,000</span>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="weekly-slider" className="text-sm font-medium text-slate-200">
              Weekly Global AI Budget
            </label>
            <span className="font-mono text-lg font-semibold text-white">
              ${formatInt(policy.weeklyAutoLimit)} <span className="text-xs text-slate-500">USDC</span>
            </span>
          </div>
          <div className="mt-3">
            <RangeSlider
              id="weekly-slider"
              label="Weekly global AI budget"
              min={500}
              max={5000}
              step={100}
              value={policy.weeklyAutoLimit}
              onChange={(v) => updatePolicy({ weeklyAutoLimit: v })}
            />
            <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-600">
              <span>$500</span>
              <span>$5,000</span>
            </div>
          </div>
          {weeklySpent > policy.weeklyAutoLimit ? (
            <p className="mt-2 text-xs text-rose-300">Already-spent ${formatInt(weeklySpent)} exceeds this budget — all new auto-payouts will block.</p>
          ) : null}
        </div>

        <div className="space-y-2.5">
          {TOGGLES.map((t) => (
            <div key={t.key} className="flex items-start justify-between gap-4 rounded-xl border border-white/[0.07] bg-white/[0.015] p-3.5 transition-colors hover:border-white/[0.12]">
              <div>
                <label htmlFor={`toggle-${t.key}`} className="text-sm font-medium text-slate-100">
                  {t.title}
                </label>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{t.desc}</p>
              </div>
              <Toggle id={`toggle-${t.key}`} label={t.title} checked={policy[t.key]} onChange={(v) => updatePolicy({ [t.key]: v } as Partial<Policy>)} />
            </div>
          ))}
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-cyan-500/20 bg-cyan-500/[0.05] p-3.5 text-xs leading-relaxed text-cyan-100/80">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
          <p>
            <span className="font-semibold text-cyan-200">Live enforcement:</span> changes apply instantly to every scenario on the Home page,
            every rule check below and the custom rule tester. Try dropping the cap to $300 and re-running the 400 USDC bounty.
          </p>
        </div>
      </div>
    </div>
  );
}
