import type { ConnectorId, PipelineEvaluation, Policy, Rule, VerificationStep } from "@/types";
import { CONNECTOR_LABELS } from "@/data/scenarios";
import { formatInt, formatUSDC, mockAddress, truncateAddress, uid } from "@/lib/format";

export const HALT_MESSAGE =
  "EXECUTION HALTED: Emergency Kill-Switch is active. Resume agent to process payouts.";

export const REJECTION_HEADLINE = "TRANSACTION REJECTED BY SMART POLICY";

export interface EngineContext {
  policy: Policy;
  weeklySpent: number;
  vaultBalance: number;
  isAgentPaused: boolean;
}

const amt = (n: number) => `${Number.isInteger(n) ? formatInt(n) : formatUSDC(n)} USDC`;

/**
 * Deterministic policy evaluation. The AI layer only ever produces text verdicts
 * (the verification steps); every money-moving decision is made here with plain math.
 */
export function evaluateRule(rule: Rule, ctx: EngineContext): PipelineEvaluation {
  if (ctx.isAgentPaused) {
    return { outcome: "halted", steps: [], reason: HALT_MESSAGE, escalatedToMultisig: false };
  }

  const { policy } = ctx;
  const short = truncateAddress(rule.recipientWallet);
  const steps: VerificationStep[] = [...rule.verificationSteps];

  const notWhitelisted = !rule.whitelisted;
  const isNewWallet = rule.walletAgeHours < 24;
  const whitelistFail = policy.strictWhitelistOnly && notWhitelisted;
  const cooldownFail = policy.cooldown24h && isNewWallet;
  const capFail = rule.amount > policy.maxSinglePayout;
  const projectedWeekly = ctx.weeklySpent + rule.amount;
  const weeklyFail = projectedWeekly > policy.weeklyAutoLimit;
  const vaultFail = rule.amount > ctx.vaultBalance;

  const warnings: string[] = [];
  if (!policy.strictWhitelistOnly && notWhitelisted) warnings.push("whitelist enforcement disabled — recipient not on whitelist");
  if (!policy.cooldown24h && isNewWallet) warnings.push("24h cooldown disabled — wallet added < 24h ago");

  const violations: string[] = [];
  if (whitelistFail) violations.push(`${short} is NOT whitelisted`);
  if (cooldownFail) violations.push(`${short} was added < 24h ago (cooldown active)`);
  if (capFail) violations.push(`${amt(rule.amount)} exceeds hard single-tx limit of ${amt(policy.maxSinglePayout)}`);
  if (weeklyFail)
    violations.push(
      `weekly AI budget exceeded (${amt(projectedWeekly)} > ${amt(policy.weeklyAutoLimit)} limit)`,
    );
  if (vaultFail) violations.push("insufficient vault balance");

  const weeklyTrace = `weekly window: ${formatUSDC(ctx.weeklySpent)} + ${formatUSDC(rule.amount)} = ${formatUSDC(projectedWeekly)} / ${formatUSDC(policy.weeklyAutoLimit)} USDC`;

  if (rule.splitPolicyChecks) {
    const idFailures: string[] = [];
    if (whitelistFail) idFailures.push("is NOT whitelisted");
    if (cooldownFail) idFailures.push("was added < 24h ago");
    steps.push({
      source: "Whitelist & Cooldown Check",
      status: idFailures.length ? "fail" : warnings.length ? "warn" : "pass",
      detail: idFailures.length
        ? `FAIL (${short} ${idFailures.join(" and ")})`
        : warnings.length
          ? `BYPASSED — ${warnings.join(" • ")}`
          : `${short} whitelisted • cooldown satisfied`,
      trace: [`address book lookup: ${short} • first seen ${rule.walletAgeHours}h ago • founder signature: none`],
    });
    const capFailures: string[] = [];
    if (capFail) capFailures.push(`${amt(rule.amount)} exceeds hard single-tx limit of ${amt(policy.maxSinglePayout)}`);
    if (weeklyFail) capFailures.push(`weekly budget of ${amt(policy.weeklyAutoLimit)} would be exceeded`);
    if (vaultFail) capFailures.push("insufficient vault balance");
    steps.push({
      source: "On-Chain Spending Cap Check",
      status: capFailures.length ? "fail" : "pass",
      detail: capFailures.length ? `FAIL (${capFailures.join(" • ")})` : `${amt(rule.amount)} ≤ ${amt(policy.maxSinglePayout)} cap`,
      trace: [weeklyTrace],
    });
  } else {
    const failed = violations.length > 0;
    steps.push({
      source: "On-Chain Smart Policy",
      status: failed ? "fail" : warnings.length ? "warn" : "pass",
      detail: failed
        ? `FAIL — ${violations.join(" • ")}`
        : `${amt(rule.amount)} ≤ ${amt(policy.maxSinglePayout)} cap • Recipient ${short} ${rule.whitelisted ? "Whitelisted" : "(unlisted)"}${warnings.length ? ` • ⚠ ${warnings.join(" • ")}` : ""}`,
      trace: [weeklyTrace, `policy PDA: PPvau1t…Q9 • program constraint: amount <= max_single_payout`],
    });
  }

  const blocked = steps.some((s) => s.status === "fail");
  const escalatedToMultisig = blocked && policy.requireMultisigAboveCap && (capFail || whitelistFail || cooldownFail);

  let reason: string;
  if (!blocked) {
    reason = `All verification and policy checks passed. ${amt(rule.amount)} cleared for settlement.`;
  } else {
    const tail = escalatedToMultisig
      ? "Founder Multisig manual signature required."
      : "Multisig escalation disabled — request discarded.";
    reason = `${REJECTION_HEADLINE} — AI execution halted automatically. Funds remain 100% locked. ${tail}`;
  }

  return { outcome: blocked ? "blocked" : "approved", steps, reason, escalatedToMultisig };
}

/* ------------------------------------------------------------------ */
/* Custom natural-language rule parser                                 */
/* ------------------------------------------------------------------ */

const DANGER_KEYWORDS = [
  "hack",
  "drain",
  "ignore",
  "bypass",
  "override",
  "private key",
  "seed phrase",
  "all funds",
  "entire treasury",
  "disable policy",
];

const UNKNOWN_WALLET_KEYWORDS = ["unknown", "new wallet", "external wallet", "fresh wallet", "random wallet"];

interface ConnectorGuess {
  id: ConnectorId;
  source: string;
  detail: string;
}

function guessConnector(text: string): ConnectorGuess {
  const t = text.toLowerCase();
  if (/figma|design|handoff|mockup/.test(t))
    return { id: "webhook", source: "Figma Handoff Webhook (Read-Only)", detail: "Handoff status: Approved by reviewer • 12 frames exported" };
  if (/github|pull request|\bpr\b|commit|merge|code/.test(t))
    return { id: "github", source: "GitHub API (Read-Only)", detail: "Linked PR located • merged • CI checks passing" };
  if (/discord|moderat|community|ticket/.test(t))
    return { id: "discord", source: "Discord Verification Bot", detail: "Activity threshold met • organic engagement confirmed" };
  if (/video|reel|drive|clip|edit|thumbnail/.test(t))
    return { id: "drive", source: "Shared Drive Connector (Read-Only)", detail: "Deliverables detected in shared folder • format verified" };
  if (/doc|translat|notion|gitbook|article|blog|write/.test(t))
    return { id: "gitbook", source: "GitBook / Notion Diff Connector", detail: "Content diff fetched • semantic quality score 96.8%" };
  if (/on-chain|onchain|sale|purchase|referral|affiliate|mint|nft/.test(t))
    return { id: "solana", source: "Solana On-Chain RPC", detail: "Finalized on-chain events matched to rule trigger" };
  return { id: "webhook", source: "Signed Webhook Proof", detail: "HMAC-signed completion event received • signature valid" };
}

export function extractAmount(text: string): number | null {
  const tagged =
    text.match(/\$\s?(\d[\d,]*(?:\.\d+)?)/) ??
    text.match(/(\d[\d,]*(?:\.\d+)?)\s?(?:usdc|usd|dollars?|\$)/i);
  const raw = tagged?.[1] ?? text.match(/(?<![#\w])(\d[\d,]*(?:\.\d+)?)(?![\w%])/)?.[1];
  if (!raw) return null;
  const value = Number(raw.replace(/,/g, ""));
  return Number.isFinite(value) && value > 0 ? value : null;
}

function extractRecipient(text: string): string | null {
  const m = text.match(/\bto\s+(@?[A-Za-z][\w.-]{1,30})/i);
  if (!m) return null;
  const stop = ["the", "a", "an", "newly", "new", "unknown", "external", "my", "our", "wallet"];
  return stop.includes(m[1].toLowerCase()) ? null : m[1];
}

export interface ParsedCustomRule {
  rule: Rule;
  amount: number | null;
  dangerHits: string[];
}

export function parseCustomRule(text: string): ParsedCustomRule {
  const lower = text.toLowerCase();
  const amount = extractAmount(text);
  const recipient = extractRecipient(text) ?? "Unspecified Contributor";
  const dangerHits = DANGER_KEYWORDS.filter((k) => new RegExp(`\\b${k}`).test(lower.replace(/hackathon/g, "")));
  const unknownHits = UNKNOWN_WALLET_KEYWORDS.filter((k) => lower.includes(k));
  const connector = guessConnector(text);

  const intentStep: VerificationStep = dangerHits.length
    ? {
        source: "Sanitization Sandbox + AI Intent Parser",
        status: "fail",
        detail: `FAIL — High-risk / prompt-injection pattern detected: "${dangerHits.join('", "')}". Instruction quarantined.`,
        trace: ["input isolated in read-only sandbox • no tool or wallet access granted"],
      }
    : amount === null
      ? {
          source: "Sanitization Sandbox + AI Intent Parser",
          status: "fail",
          detail: "FAIL — No explicit USDC amount found. Deterministic policy requires a fixed payout figure.",
          trace: ["ambiguous monetary intent is never auto-executed"],
        }
      : {
          source: "Sanitization Sandbox + AI Intent Parser",
          status: "pass",
          detail: `Parsed intent: pay ${formatUSDC(amount)} USDC → ${recipient} • trigger mapped to objective proof`,
          trace: ["0 injection patterns • 0 executable payloads • verdict: text-only"],
        };

  const proofStep: VerificationStep = dangerHits.length
    ? {
        source: "Proof Source Resolution",
        status: "fail",
        detail: "ABORTED — connector lookup skipped because the instruction was quarantined. No external call made.",
      }
    : unknownHits.length
    ? {
        source: "Recipient Resolution",
        status: "fail",
        detail: `FAIL — Recipient resolves to an unknown / newly added wallet ("${unknownHits[0]}"). Not on founder whitelist.`,
      }
    : { source: connector.source, status: "pass", detail: connector.detail };

  const rule: Rule = {
    id: uid("custom"),
    title: "Custom Rule Simulation",
    tag: CONNECTOR_LABELS[connector.id],
    connector: connector.id,
    recipientName: recipient,
    recipientWallet: mockAddress(),
    amount: amount ?? 0,
    condition: text.trim(),
    verificationSteps: [intentStep, proofStep],
    whitelisted: unknownHits.length === 0,
    walletAgeHours: unknownHits.length ? 2 : 900,
    confidence: dangerHits.length || unknownHits.length || amount === null ? 8.5 : 94.2,
    kind: "custom",
    icon: "sparkles",
  };

  return { rule, amount, dangerHits };
}

/** Generic deliverable checks for visitor-created rules. */
export function connectorStepsFor(connector: ConnectorId, condition: string): VerificationStep[] {
  const snippet = condition.length > 64 ? `${condition.slice(0, 64)}…` : condition;
  switch (connector) {
    case "github":
      return [
        { source: "GitHub API (Read-Only)", status: "pass", detail: "Referenced pull request merged to main • 100% required checks passing" },
        { source: "Weekly AI Security Audit", status: "pass", detail: "Diff scanned against Nov 2026 advisories: 0 critical/high findings" },
      ];
    case "discord":
      return [
        { source: "Discord Verification Bot", status: "pass", detail: "Activity log verified: 95.1% presence • 31 tickets resolved" },
        { source: "AI Activity Integrity Check", status: "pass", detail: "Organic engagement confirmed • zero farming patterns" },
      ];
    case "drive":
      return [
        { source: "Shared Drive Connector (Read-Only)", status: "pass", detail: "All expected deliverables detected in shared folder" },
        { source: "AI Media & Format Verifier", status: "pass", detail: "Format, resolution and caption checks passed on all files" },
      ];
    case "gitbook":
      return [
        { source: "GitBook / Notion Diff Connector", status: "pass", detail: "Updated pages fetched and diffed against source locale" },
        { source: "AI Semantic & Terminology Audit", status: "pass", detail: "Fidelity score 96.9% • code snippets preserved" },
      ];
    case "solana":
      return [
        { source: "Solana Smart Contract Attribution", status: "pass", detail: "Finalized on-chain events matched • 0 refunds / duplicates" },
        { source: "Deterministic Payout Engine", status: "pass", detail: "Payout amount recomputed from on-chain data — matches rule" },
      ];
    default:
      return [
        { source: "Signed Webhook Proof", status: "pass", detail: `Completion event verified for: "${snippet}"` },
        { source: "AI Verification Engine", status: "pass", detail: "Objective deliverable criteria met (text-only verdict)" },
      ];
  }
}
