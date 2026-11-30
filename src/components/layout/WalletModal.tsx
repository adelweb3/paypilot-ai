"use client";

import { ArrowRight, ExternalLink, Loader2, Lock, ShieldCheck, Vault } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { useTreasury } from "@/context/TreasuryContext";
import type { WalletKind } from "@/types";
import { cn } from "@/lib/format";

const WALLETS: Array<{
  kind: Exclude<WalletKind, "demo">;
  name: string;
  installUrl: string;
  gradient: string;
}> = [
  { kind: "phantom", name: "Phantom", installUrl: "https://phantom.app/download", gradient: "from-violet-500 to-indigo-500" },
  { kind: "solflare", name: "Solflare", installUrl: "https://solflare.com/download", gradient: "from-amber-400 to-orange-500" },
];

export function WalletModal() {
  const { walletModalOpen, setWalletModalOpen, walletState, connectWallet, clearWalletError } = useTreasury();
  const [pending, setPending] = useState<WalletKind | null>(null);

  const close = () => {
    setWalletModalOpen(false);
    clearWalletError();
    setPending(null);
  };

  const handle = async (kind: WalletKind) => {
    setPending(kind);
    const ok = await connectWallet(kind);
    setPending(null);
    if (ok) close();
  };

  return (
    <Modal
      open={walletModalOpen}
      onClose={close}
      size="sm"
      title="Connect a Solana wallet"
      subtitle="Sign in as a founder signer. PayPilot never requests private keys."
      icon={<Lock className="h-4 w-4 text-emerald-400" />}
    >
      <div className="space-y-2.5">
        {WALLETS.map((w) => {
          const available = walletState.available[w.kind];
          const isPending = pending === w.kind;
          return (
            <div
              key={w.kind}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3 transition-colors hover:border-emerald-500/40"
            >
              <div className="flex items-center gap-3">
                <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-sm font-bold text-white", w.gradient)}>
                  {w.name.charAt(0)}
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{w.name}</p>
                  <p className={cn("text-xs", available ? "text-emerald-400" : "text-slate-500")}>
                    {available ? "Detected in browser" : "Extension not detected"}
                  </p>
                </div>
              </div>
              {available ? (
                <button type="button" onClick={() => handle(w.kind)} disabled={pending !== null} className="btn-secondary !px-3.5 !py-2 !text-xs">
                  {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                  {isPending ? "Approve in wallet…" : "Connect"}
                </button>
              ) : (
                <a href={w.installUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                  Install <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          );
        })}
      </div>

      <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-widest text-slate-500">
        <span className="h-px flex-1 bg-white/[0.08]" />
        or
        <span className="h-px flex-1 bg-white/[0.08]" />
      </div>

      <button
        type="button"
        onClick={() => handle("demo")}
        disabled={pending !== null}
        className="group flex w-full items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 p-4 text-left transition-all hover:border-emerald-400/60 hover:shadow-glow"
      >
        <span className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/15">
            <Vault className="h-5 w-5 text-emerald-300" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-white">Continue with Demo Vault Wallet</span>
            <span className="block text-xs text-slate-400">Full experience — no extension required</span>
          </span>
        </span>
        <ArrowRight className="h-4 w-4 text-emerald-300 transition-transform group-hover:translate-x-0.5" />
      </button>

      {walletState.error ? (
        <p className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300" role="alert">
          {walletState.error}
        </p>
      ) : null}

      <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-slate-500">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
        Connecting only shares your public address. Treasury funds remain in a non-custodial PDA vault governed by on-chain policy.
      </p>
    </Modal>
  );
}
