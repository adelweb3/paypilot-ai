# PayPilot AI

**Autonomous stablecoin payroll, guarded by strict on-chain rules.**

PayPilot AI is a showcase of an autonomous AI treasury and USDC payout platform on Solana. Founders describe payout conditions in plain English. Read-only connectors collect proof of work, an isolated AI verifier returns a text-only verdict, and a deterministic policy layer (hard caps, whitelist, 24h cooldown, global kill-switch) decides whether funds move.

> Simulation and non-custodial architecture showcase. Settlements and transaction signatures are simulated in the browser. No funds move and no transactions are broadcast.

Built by **[adelweb3](https://github.com/adelweb3)**.

---

## Features

| Route | What it does |
| --- | --- |
| `/` | Landing page with the live vault and kill-switch strip, an interactive console with 6 real-world scenarios (animated step-by-step verification), a custom natural-language rule tester, a 4-layer security bento, connector strip and a live audit-log preview. |
| `/product` | Treasury workspace: KPI header, policy engine (sliders and toggles wired to global state), active rules manager with **Run Check** and **Create Automated Rule**, connector health grid with **Test Connection**, and a filterable, searchable audit ledger with a JSON **Verification Proof** modal and CSV export. |
| `/about` | Mission, an interactive 5-stage air-gapped security flow, a threat-model FAQ accordion, the tech stack and the builder profile. |

### Shared global state

`src/context/TreasuryContext.tsx` wraps the root layout, so state carries across all pages and is saved to `localStorage`:

- `vaultBalance` (starts at 24,500 USDC) goes down on every executed payout.
- `weeklySpent` (starts at 320 USDC) goes up on every executed payout.
- `policy` holds `maxSinglePayout`, `weeklyAutoLimit`, `strictWhitelistOnly`, `cooldown24h` and `requireMultisigAboveCap`.
- `isAgentPaused` is the Emergency Kill-Switch. It shows a global red banner and halts every pipeline.
- `auditLogs` holds the seeded history plus every run.
- `activeRules` holds the 6 core rules plus any rules the visitor creates.
- `walletState` holds the Phantom / Solflare / Demo Vault connection.

## Architecture

```
src/
├── app/                    # App Router: layout, /, /product, /about, 404, icon
├── components/
│   ├── layout/             # Navbar, Footer, WalletModal, WalletButton, KillSwitchBanner, Toaster
│   ├── home/               # Hero, VaultStrip, ScenarioConsole, CustomRuleTester, SecurityBento, ...
│   ├── product/            # WorkspaceHeader, PolicyPanel, RulesManager, CreateRuleModal, ConnectorsGrid, AuditLedger
│   ├── about/              # MissionHero, SecurityFlow, FaqAccordion, TechStack
│   ├── shared/             # PipelineTerminal, ProofModal, AuditRow, KillSwitchToggle
│   └── ui/                 # Modal, Toggle, RangeSlider, AnimatedNumber, ProgressBar, Reveal, icons
├── context/TreasuryContext.tsx
├── hooks/
│   ├── usePipelineRunner.ts    # sequential ~550ms step animation, then commit
│   └── useSolanaWallet.ts      # zero-dependency Phantom/Solflare + demo wallet
├── lib/
│   ├── policyEngine.ts     # deterministic policy evaluation + natural-language rule parser
│   └── format.ts           # deterministic number/date formatting, mock signatures
├── data/                   # core scenarios, seeded audit history, connectors
└── types/
```

### Deterministic policy engine

`lib/policyEngine.ts` is the only code that decides whether money moves. AI and connector steps only provide evidence. The engine then applies plain math:

1. **Kill-switch:** if the agent is paused, the run is halted before any connector is queried.
2. **Whitelist:** non-whitelisted recipients are rejected when `strictWhitelistOnly` is on.
3. **24h cooldown:** wallets added less than 24h ago are rejected when `cooldown24h` is on.
4. **Per-tx cap:** `amount > maxSinglePayout` is rejected.
5. **Weekly budget:** `weeklySpent + amount > weeklyAutoLimit` is rejected.
6. **Escalation:** rejected high-value or unverified requests go to the founder multisig when `requireMultisigAboveCap` is on.

The policy is checked again at settlement time, so flipping the kill-switch or tightening a cap mid-run still stops the payout.

### Wallet layer without adapter packages

`hooks/useSolanaWallet.ts` talks directly to `window.phantom.solana` and `window.solflare`. It detects them after mount, supports silent reconnect for trusted Phantom sessions, and listens for `accountChanged` and `disconnect`. It does not use `@solana/wallet-adapter`, so there are no `pino-pretty`, `fs` or `encoding` polyfill errors and `next build` and Vercel deploys run cleanly. Visitors without an extension can choose **Continue with Demo Vault Wallet**.

### Hydration safety

Numbers use a fixed `en-US` `Intl.NumberFormat`. Dates are formatted by hand in UTC. Seeded data uses deterministic timestamps and seeded signatures. `localStorage` is only read after mount.

## Security model (as presented)

1. **Zero private key access:** the AI is a read-only verifier with no signing ability.
2. **Hard-coded on-chain caps:** program constraints reject over-cap or over-budget payouts even if a connector is compromised.
3. **Anti-prompt-injection isolation:** external content is sanitized in a read-only sandbox, and payout parameters come only from founder-signed rules.
4. **Whitelist, 24h cooldown and kill-switch:** new recipients need a founder signature and a timelock, and one click freezes everything.

## Local setup

Requires Node.js 18.18+ (Node 20 or 22 recommended).

```bash
npm install && npm run dev
# open http://localhost:3000
```

Other scripts:

```bash
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint (fails on any warning)
npm run typecheck  # tsc --noEmit
```

Use **Reset demo** in the workspace header to restore the initial treasury state, or **New weekly epoch** to reset the weekly budget counter.

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · Framer Motion · Lucide React

## Author

Designed and built by **adelweb3**: [github.com/adelweb3](https://github.com/adelweb3)
