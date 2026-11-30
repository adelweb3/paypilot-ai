import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { GithubIcon, PayPilotLogo } from "@/components/ui/icons";

const PLATFORM = [
  { href: "/", label: "Home" },
  { href: "/product", label: "Product Workspace" },
  { href: "/about", label: "Architecture & Security" },
];

const CONNECTORS = ["GitHub API", "Discord Bot", "Google Drive & Media AI", "GitBook / Notion", "Solana On-Chain RPC"];

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-white/[0.08] bg-obsidian">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <PayPilotLogo className="h-8 w-8" />
            <span className="text-[15px] font-semibold text-white">
              PayPilot <span className="text-gradient">AI</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Autonomous USDC payroll and treasury automation for Web3 teams — verified by AI, enforced by deterministic on-chain policy.
          </p>
          <p className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.05] p-3 text-xs leading-relaxed text-emerald-200/80">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
            Non-custodial by design: the AI never holds private keys and funds never leave your Solana vault without passing policy.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-widest text-slate-500">Platform</h4>
          <ul className="mt-4 space-y-2.5">
            {PLATFORM.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-sm text-slate-300 transition-colors hover:text-emerald-300">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-widest text-slate-500">Verification Connectors</h4>
          <ul className="mt-4 space-y-2.5">
            {CONNECTORS.map((c) => (
              <li key={c} className="flex items-center gap-2 text-sm text-slate-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {c}
                <span className="font-mono text-[10px] text-slate-500">read-only</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-widest text-slate-500">Developer</h4>
          <a
            href="https://github.com/adelweb3"
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3 transition-colors hover:border-emerald-500/40"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06]">
              <GithubIcon className="h-5 w-5 text-white" />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-semibold text-white">Built by adelweb3</span>
              <span className="block font-mono text-xs text-slate-400">github.com/adelweb3</span>
            </span>
            <ArrowUpRight className="h-4 w-4 text-slate-500 transition-colors group-hover:text-emerald-300" />
          </a>
          <a
            href="https://github.com/adelweb3"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-emerald-300"
          >
            View source & other projects <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </div>

      <div className="border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>Simulation &amp; Non-Custodial Architecture Showcase • Powered by Solana</p>
          <p className="font-mono">© 2026 PayPilot AI · adelweb3</p>
        </div>
      </div>
    </footer>
  );
}
