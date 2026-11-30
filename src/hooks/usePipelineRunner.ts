"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AuditLog, AuditOrigin, PipelineEvaluation, Rule, VerificationStep } from "@/types";
import { useTreasury } from "@/context/TreasuryContext";

export const STEP_MS = 550;
const BOOT_MS = 420;
const SETTLE_MS = 380;

export type RunPhase = "idle" | "running" | "done";

export interface RunState {
  phase: RunPhase;
  rule: Rule | null;
  steps: VerificationStep[];
  /** Number of steps fully resolved. The step at this index (if any) is in-flight. */
  resolved: number;
  booting: boolean;
  evaluation: PipelineEvaluation | null;
  log: AuditLog | null;
}

const IDLE: RunState = { phase: "idle", rule: null, steps: [], resolved: 0, booting: false, evaluation: null, log: null };

/**
 * Drives the animated verification pipeline: steps resolve sequentially (~550ms each),
 * then the run is committed through the deterministic policy engine in TreasuryContext.
 */
export function usePipelineRunner(origin: AuditOrigin) {
  const { evaluate, commitRun } = useTreasury();
  const [state, setState] = useState<RunState>(IDLE);
  const timers = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const run = useCallback(
    (rule: Rule) => {
      clearTimers();
      const preview = evaluate(rule);

      if (preview.outcome === "halted") {
        const { evaluation, log } = commitRun(rule, origin);
        setState({ phase: "done", rule, steps: [], resolved: 0, booting: false, evaluation, log });
        return;
      }

      setState({ phase: "running", rule, steps: preview.steps, resolved: 0, booting: true, evaluation: null, log: null });

      const schedule = (fn: () => void, ms: number) => {
        timers.current.push(window.setTimeout(fn, ms));
      };

      schedule(() => setState((s) => ({ ...s, booting: false })), BOOT_MS);
      preview.steps.forEach((_, i) => {
        schedule(() => setState((s) => ({ ...s, resolved: i + 1 })), BOOT_MS + (i + 1) * STEP_MS);
      });
      schedule(() => {
        const { evaluation, log } = commitRun(rule, origin);
        setState((s) => ({ ...s, phase: "done", resolved: s.steps.length, evaluation, log }));
      }, BOOT_MS + preview.steps.length * STEP_MS + SETTLE_MS);
    },
    [clearTimers, commitRun, evaluate, origin],
  );

  const reset = useCallback(() => {
    clearTimers();
    setState(IDLE);
  }, [clearTimers]);

  return { state, run, reset, isRunning: state.phase === "running" };
}
