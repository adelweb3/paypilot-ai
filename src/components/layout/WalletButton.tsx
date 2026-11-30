"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Copy, LogOut, Wallet } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTreasury } from "@/context/TreasuryContext";
import { cn, truncateAddress } from "@/lib/format";

const KIND_LABEL = { phantom: "Phantom", solflare: "Solflare", demo: "Demo Vault" } as const;

export function WalletButton({ full = false }: { full?: boolean }) {
  const { walletState, setWalletModalOpen, disconnectWallet } = useTreasury();
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setMenuOpen(false);
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [menuOpen]);

  if (!walletState.connected || !walletState.address) {
    return (
      <button
        type="button"
        onClick={() => setWalletModalOpen(true)}
        className={cn("btn-primary !py-2 !text-[13px]", full && "w-full !py-3")}
      >
        <Wallet className="h-4 w-4" />
        {walletState.connecting ? "Connecting…" : "Connect Wallet"}
      </button>
    );
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(walletState.address ?? "");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div ref={ref} className={cn("relative", full && "w-full")}>
      <button
        type="button"
        onClick={() => setMenuOpen((o) => !o)}
        className={cn(
          "inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.08] py-1.5 pl-2 pr-3 text-[13px] font-medium text-white transition-colors hover:border-emerald-500/50",
          full && "w-full justify-between py-2.5",
        )}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
      >
        <span className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 text-[10px] font-bold text-obsidian">
            {KIND_LABEL[walletState.kind ?? "demo"].charAt(0)}
          </span>
          <span className="font-mono">{truncateAddress(walletState.address)}</span>
          <span className="rounded-md border border-cyan-400/30 bg-cyan-400/10 px-1.5 py-px font-mono text-[10px] font-semibold text-cyan-300">
            USDC
          </span>
        </span>
        <ChevronDown className={cn("h-3.5 w-3.5 text-slate-400 transition-transform", menuOpen && "rotate-180")} />
      </button>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className={cn(
              "absolute right-0 z-[60] mt-2 w-72 overflow-hidden rounded-xl border border-white/10 bg-surface/95 p-1.5 shadow-2xl backdrop-blur-xl",
              full && "left-0 w-full",
            )}
          >
            <div className="px-3 py-2.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">
                Connected via {KIND_LABEL[walletState.kind ?? "demo"]}
              </p>
              <p className="mt-1 break-all font-mono text-xs text-slate-200">{walletState.address}</p>
              <p className="mt-2 text-[11px] text-emerald-300/90">Role: Founder Multisig Signer (1 of 2)</p>
            </div>
            <div className="my-1 h-px bg-white/[0.06]" />
            <button type="button" role="menuitem" onClick={copy} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-slate-300 hover:bg-white/[0.05]">
              {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              {copied ? "Address copied" : "Copy address"}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                void disconnectWallet();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-rose-300 hover:bg-rose-500/10"
            >
              <LogOut className="h-4 w-4" />
              Disconnect
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
