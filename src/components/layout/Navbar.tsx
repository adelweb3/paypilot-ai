"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Power, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useTreasury } from "@/context/TreasuryContext";
import { PayPilotLogo } from "@/components/ui/icons";
import { StatusDot } from "@/components/ui/primitives";
import { WalletButton } from "@/components/layout/WalletButton";
import { cn } from "@/lib/format";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/product", label: "Product" },
  { href: "/about", label: "About" },
];

export function AgentStatusPill() {
  const { isAgentPaused } = useTreasury();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
        isAgentPaused ? "border-rose-500/40 bg-rose-500/10 text-rose-300" : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
      )}
      aria-live="polite"
    >
      <StatusDot tone={isAgentPaused ? "rose" : "emerald"} />
      {isAgentPaused ? "Paused" : "Agent Active"}
    </span>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAgentPaused, toggleAgentPaused } = useTreasury();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b backdrop-blur-xl transition-colors duration-300",
        scrolled ? "border-white/10 bg-obsidian/80" : "border-transparent bg-obsidian/40",
      )}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8" aria-label="Main">
        <Link href="/" className="group flex items-center gap-2.5" aria-label="PayPilot AI home">
          <PayPilotLogo className="h-8 w-8 transition-transform duration-300 group-hover:scale-105" />
          <span className="text-[15px] font-semibold tracking-tight text-white">
            PayPilot <span className="text-gradient">AI</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] p-1 md:flex">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                  active ? "text-white" : "text-slate-400 hover:text-slate-200",
                )}
                aria-current={active ? "page" : undefined}
              >
                {active ? (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-full border border-emerald-500/30 bg-emerald-500/10"
                    transition={{ type: "spring", stiffness: 500, damping: 38 }}
                  />
                ) : null}
                <span className="relative">{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <AgentStatusPill />
          <WalletButton />
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-white/10 p-2 text-slate-200 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-drawer"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-drawer"
            className="overflow-hidden border-t border-white/10 bg-obsidian/95 backdrop-blur-xl md:hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="space-y-1 px-4 py-4">
              {NAV.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium",
                      active ? "border border-emerald-500/30 bg-emerald-500/10 text-white" : "text-slate-300 hover:bg-white/[0.04]",
                    )}
                  >
                    {item.label}
                    {active ? <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> : null}
                  </Link>
                );
              })}
              <div className="flex items-center justify-between gap-3 px-1 pt-4">
                <AgentStatusPill />
                <button
                  type="button"
                  onClick={toggleAgentPaused}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold",
                    isAgentPaused ? "border-emerald-500/40 text-emerald-300" : "border-rose-500/40 text-rose-300",
                  )}
                >
                  <Power className="h-3.5 w-3.5" />
                  {isAgentPaused ? "Resume" : "Kill-Switch"}
                </button>
              </div>
              <div className="px-1 pt-3">
                <WalletButton full />
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
