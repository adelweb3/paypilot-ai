"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type {
  AuditLog,
  AuditOrigin,
  ConnectorStatus,
  PipelineEvaluation,
  Policy,
  Rule,
  WalletKind,
  WalletState,
} from "@/types";
import { CONNECTOR_LABELS, CORE_RULES } from "@/data/scenarios";
import {
  DEFAULT_POLICY,
  INITIAL_AUDIT_LOGS,
  INITIAL_CONNECTORS,
  INITIAL_VAULT_BALANCE,
  INITIAL_WEEKLY_SPENT,
} from "@/data/initialState";
import { evaluateRule } from "@/lib/policyEngine";
import { formatUSDC, mockSignature, uid } from "@/lib/format";
import { useSolanaWallet } from "@/hooks/useSolanaWallet";

/* ------------------------------------------------------------------ */

interface TreasuryData {
  vaultBalance: number;
  weeklySpent: number;
  policy: Policy;
  isAgentPaused: boolean;
  auditLogs: AuditLog[];
  activeRules: Rule[];
  connectors: ConnectorStatus[];
}

export type ToastTone = "success" | "danger" | "info";

export interface Toast {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
}

export interface CommitResult {
  evaluation: PipelineEvaluation;
  log: AuditLog;
}

interface TreasuryContextValue extends TreasuryData {
  /* derived */
  executedCount: number;
  executedVolume: number;
  blockedCount: number;
  hydrated: boolean;
  /* policy & kill switch */
  updatePolicy: (patch: Partial<Policy>) => void;
  setAgentPaused: (paused: boolean) => void;
  toggleAgentPaused: () => void;
  /* engine */
  evaluate: (rule: Rule) => PipelineEvaluation;
  commitRun: (rule: Rule, origin: AuditOrigin) => CommitResult;
  /* rules */
  addRule: (rule: Rule) => void;
  removeRule: (id: string) => void;
  /* connectors */
  pingConnector: (id: ConnectorStatus["id"]) => Promise<number>;
  /* demo controls */
  resetWeeklyWindow: () => void;
  resetDemo: () => void;
  /* wallet */
  walletState: WalletState;
  connectWallet: (kind: WalletKind) => Promise<boolean>;
  disconnectWallet: () => Promise<void>;
  clearWalletError: () => void;
  walletModalOpen: boolean;
  setWalletModalOpen: (open: boolean) => void;
  /* toasts */
  toasts: Toast[];
  notify: (toast: Omit<Toast, "id">) => void;
  dismissToast: (id: string) => void;
}

const STORAGE_KEY = "paypilot:treasury:v1";

const initialData = (): TreasuryData => ({
  vaultBalance: INITIAL_VAULT_BALANCE,
  weeklySpent: INITIAL_WEEKLY_SPENT,
  policy: { ...DEFAULT_POLICY },
  isAgentPaused: false,
  auditLogs: INITIAL_AUDIT_LOGS,
  activeRules: CORE_RULES,
  connectors: INITIAL_CONNECTORS,
});

const TreasuryContext = createContext<TreasuryContextValue | null>(null);

export function TreasuryProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<TreasuryData>(initialData);
  const dataRef = useRef<TreasuryData>(data);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const { wallet, connect, disconnect, clearError } = useSolanaWallet();

  /** Synchronous, always-current state updates (engine reads dataRef between renders). */
  const update = useCallback((fn: (prev: TreasuryData) => TreasuryData) => {
    const next = fn(dataRef.current);
    dataRef.current = next;
    setData(next);
  }, []);

  /* ---------- persistence (client only, after mount → no hydration mismatch) ---------- */
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<TreasuryData>;
        const base = initialData();
        update(() => ({
          ...base,
          ...saved,
          policy: { ...base.policy, ...saved.policy },
          activeRules: Array.isArray(saved.activeRules) && saved.activeRules.length ? saved.activeRules : base.activeRules,
          auditLogs: Array.isArray(saved.auditLogs) ? saved.auditLogs : base.auditLogs,
          connectors: Array.isArray(saved.connectors) ? saved.connectors : base.connectors,
        }));
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    setHydrated(true);
  }, [update]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* storage full or unavailable — state still lives in memory */
    }
  }, [data, hydrated]);

  /* ---------- toasts ---------- */
  const dismissToast = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const notify = useCallback(
    (toast: Omit<Toast, "id">) => {
      const id = uid("toast");
      setToasts((t) => [...t.slice(-3), { ...toast, id }]);
      window.setTimeout(() => dismissToast(id), 4200);
    },
    [dismissToast],
  );

  /* ---------- policy & kill switch ---------- */
  const updatePolicy = useCallback(
    (patch: Partial<Policy>) => update((d) => ({ ...d, policy: { ...d.policy, ...patch } })),
    [update],
  );

  const setAgentPaused = useCallback(
    (paused: boolean) => {
      if (dataRef.current.isAgentPaused === paused) return;
      update((d) => ({ ...d, isAgentPaused: paused }));
      notify(
        paused
          ? { tone: "danger", title: "Kill-Switch engaged", description: "All automated payouts are frozen across the workspace." }
          : { tone: "success", title: "AI agent resumed", description: "Policy-guarded payouts are processing again." },
      );
    },
    [notify, update],
  );

  const toggleAgentPaused = useCallback(() => setAgentPaused(!dataRef.current.isAgentPaused), [setAgentPaused]);

  /* ---------- engine ---------- */
  const evaluate = useCallback((rule: Rule) => evaluateRule(rule, dataRef.current), []);

  const commitRun = useCallback(
    (rule: Rule, origin: AuditOrigin): CommitResult => {
      const snapshot = dataRef.current;
      // Re-evaluate at settlement time: the kill-switch or policy may have changed mid-pipeline.
      const evaluation = evaluateRule(rule, snapshot);
      const executed = evaluation.outcome === "approved";
      const log: AuditLog = {
        id: uid("log"),
        timestamp: Date.now(),
        ruleTitle: rule.title,
        recipientName: rule.recipientName,
        recipientWallet: rule.recipientWallet,
        amount: rule.amount,
        status: executed ? "EXECUTED" : "BLOCKED",
        connector: rule.connector,
        connectorLabel: CONNECTOR_LABELS[rule.connector],
        reason: evaluation.reason,
        signature: executed ? mockSignature(rule.sigHint) : undefined,
        steps: evaluation.steps,
        confidence: rule.confidence,
        origin,
        policy: {
          ...snapshot.policy,
          weeklySpentBefore: snapshot.weeklySpent,
        },
        escalatedToMultisig: evaluation.escalatedToMultisig,
      };

      update((d) => ({
        ...d,
        vaultBalance: executed ? Math.round((d.vaultBalance - rule.amount) * 100) / 100 : d.vaultBalance,
        weeklySpent: executed ? Math.round((d.weeklySpent + rule.amount) * 100) / 100 : d.weeklySpent,
        auditLogs: [log, ...d.auditLogs],
      }));

      if (executed) {
        notify({ tone: "success", title: `${formatUSDC(rule.amount)} USDC settled`, description: `${rule.recipientName} • ${rule.title}` });
      } else if (evaluation.outcome === "halted") {
        notify({ tone: "danger", title: "Execution halted", description: "Emergency Kill-Switch is active." });
      } else {
        notify({ tone: "danger", title: "Transfer blocked by Smart Policy", description: `${formatUSDC(rule.amount)} USDC remains locked in the vault.` });
      }

      return { evaluation, log };
    },
    [notify, update],
  );

  /* ---------- rules ---------- */
  const addRule = useCallback(
    (rule: Rule) => {
      update((d) => ({ ...d, activeRules: [...d.activeRules, rule] }));
      notify({ tone: "info", title: "Automated rule created", description: `${rule.title} is now live and governed by policy.` });
    },
    [notify, update],
  );

  const removeRule = useCallback(
    (id: string) => update((d) => ({ ...d, activeRules: d.activeRules.filter((r) => r.id !== id) })),
    [update],
  );

  /* ---------- connectors ---------- */
  const pingConnector = useCallback(
    (id: ConnectorStatus["id"]) =>
      new Promise<number>((resolve) => {
        const latency = 24 + Math.floor(Math.random() * 38);
        window.setTimeout(() => {
          update((d) => ({
            ...d,
            connectors: d.connectors.map((c) =>
              c.id === id ? { ...c, latencyMs: latency, lastSynced: Date.now(), events24h: c.events24h + 1 } : c,
            ),
          }));
          resolve(latency);
        }, 650 + latency * 6);
      }),
    [update],
  );

  /* ---------- demo controls ---------- */
  const resetWeeklyWindow = useCallback(() => {
    update((d) => ({ ...d, weeklySpent: 0 }));
    notify({ tone: "info", title: "New weekly epoch started", description: "Weekly AI auto-budget counter reset to 0 USDC." });
  }, [notify, update]);

  const resetDemo = useCallback(() => {
    update(() => initialData());
    notify({ tone: "info", title: "Demo treasury restored", description: "Vault, policy, rules and audit history reset." });
  }, [notify, update]);

  /* ---------- derived ---------- */
  const derived = useMemo(() => {
    let executedCount = 0;
    let executedVolume = 0;
    let blockedCount = 0;
    for (const log of data.auditLogs) {
      if (log.status === "EXECUTED") {
        executedCount += 1;
        executedVolume += log.amount;
      } else {
        blockedCount += 1;
      }
    }
    return { executedCount, executedVolume, blockedCount };
  }, [data.auditLogs]);

  const value = useMemo<TreasuryContextValue>(
    () => ({
      ...data,
      ...derived,
      hydrated,
      updatePolicy,
      setAgentPaused,
      toggleAgentPaused,
      evaluate,
      commitRun,
      addRule,
      removeRule,
      pingConnector,
      resetWeeklyWindow,
      resetDemo,
      walletState: wallet,
      connectWallet: connect,
      disconnectWallet: disconnect,
      clearWalletError: clearError,
      walletModalOpen,
      setWalletModalOpen,
      toasts,
      notify,
      dismissToast,
    }),
    [
      data,
      derived,
      hydrated,
      updatePolicy,
      setAgentPaused,
      toggleAgentPaused,
      evaluate,
      commitRun,
      addRule,
      removeRule,
      pingConnector,
      resetWeeklyWindow,
      resetDemo,
      wallet,
      connect,
      disconnect,
      clearError,
      walletModalOpen,
      toasts,
      notify,
      dismissToast,
    ],
  );

  return <TreasuryContext.Provider value={value}>{children}</TreasuryContext.Provider>;
}

export function useTreasury(): TreasuryContextValue {
  const ctx = useContext(TreasuryContext);
  if (!ctx) throw new Error("useTreasury must be used within <TreasuryProvider>");
  return ctx;
}
