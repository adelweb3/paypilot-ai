export type ConnectorId = "github" | "discord" | "drive" | "gitbook" | "solana" | "guardrail" | "webhook";

export type StepStatus = "pass" | "fail" | "warn";

export interface VerificationStep {
  /** Name of the verifier / connector that produced this step. */
  source: string;
  /** Human readable outcome detail. */
  detail: string;
  status: StepStatus;
  /** Optional sub-lines rendered in the terminal under the step. */
  trace?: string[];
}

export interface Policy {
  maxSinglePayout: number;
  weeklyAutoLimit: number;
  strictWhitelistOnly: boolean;
  cooldown24h: boolean;
  requireMultisigAboveCap: boolean;
}

export type RuleKind = "core" | "custom";

export type ScenarioIcon = "shield" | "message" | "film" | "languages" | "link" | "alert" | "sparkles";

export interface Rule {
  id: string;
  title: string;
  tag: string;
  connector: ConnectorId;
  recipientName: string;
  recipientWallet: string;
  amount: number;
  condition: string;
  /** Deliverable verification steps (connector + AI). Policy step is computed live. */
  verificationSteps: VerificationStep[];
  /** Whether the recipient is on the founder-approved whitelist. */
  whitelisted: boolean;
  /** Hours since the recipient wallet was added to the address book. */
  walletAgeHours: number;
  /** Render the policy checks as two split steps (used by the guardrail scenario). */
  splitPolicyChecks?: boolean;
  /** AI verifier confidence for this rule (0-100). */
  confidence: number;
  kind: RuleKind;
  icon: ScenarioIcon;
  /** Signature prefix/suffix used for deterministic-looking mock hashes. */
  sigHint?: [string, string];
  schedule?: string;
}

export type AuditStatus = "EXECUTED" | "BLOCKED";

export type AuditOrigin = "scenario" | "custom-test" | "rule-check" | "system";

export interface PolicySnapshot {
  maxSinglePayout: number;
  weeklyAutoLimit: number;
  weeklySpentBefore: number;
  strictWhitelistOnly: boolean;
  cooldown24h: boolean;
  requireMultisigAboveCap: boolean;
}

export interface AuditLog {
  id: string;
  /** Epoch milliseconds. */
  timestamp: number;
  ruleTitle: string;
  recipientName: string;
  recipientWallet: string;
  amount: number;
  status: AuditStatus;
  connector: ConnectorId;
  connectorLabel: string;
  reason: string;
  signature?: string;
  steps: VerificationStep[];
  confidence: number;
  origin: AuditOrigin;
  policy: PolicySnapshot;
  escalatedToMultisig?: boolean;
}

export type PipelineOutcome = "approved" | "blocked" | "halted";

export interface PipelineEvaluation {
  outcome: PipelineOutcome;
  steps: VerificationStep[];
  reason: string;
  escalatedToMultisig: boolean;
}

export type WalletKind = "phantom" | "solflare" | "demo";

export interface WalletState {
  connected: boolean;
  connecting: boolean;
  address: string | null;
  kind: WalletKind | null;
  error: string | null;
  available: { phantom: boolean; solflare: boolean };
}

export interface ConnectorStatus {
  id: Exclude<ConnectorId, "guardrail" | "webhook">;
  name: string;
  description: string;
  scope: string;
  latencyMs: number;
  lastSynced: number;
  events24h: number;
}
