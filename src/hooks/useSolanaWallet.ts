"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { WalletKind, WalletState } from "@/types";
import { DEMO_WALLET_ADDRESS } from "@/data/initialState";

/**
 * Zero-dependency Solana wallet connector.
 * Talks directly to the injected Phantom / Solflare providers — no wallet-adapter,
 * no Node polyfills, nothing that can break an SSR/Vercel build.
 */

interface PublicKeyLike {
  toString(): string;
}

interface InjectedSolanaProvider {
  isPhantom?: boolean;
  isSolflare?: boolean;
  isConnected?: boolean;
  publicKey?: PublicKeyLike | null;
  connect: (opts?: { onlyIfTrusted?: boolean }) => Promise<unknown>;
  disconnect: () => Promise<void>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  off?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
}

declare global {
  interface Window {
    phantom?: { solana?: InjectedSolanaProvider };
    solflare?: InjectedSolanaProvider;
    solana?: InjectedSolanaProvider;
  }
}

const STORAGE_KEY = "paypilot:wallet-kind";

function getProvider(kind: Exclude<WalletKind, "demo">): InjectedSolanaProvider | null {
  if (typeof window === "undefined") return null;
  if (kind === "phantom") {
    const p = window.phantom?.solana ?? (window.solana?.isPhantom ? window.solana : undefined);
    return p?.isPhantom ? p : null;
  }
  const s = window.solflare;
  return s?.isSolflare ? s : null;
}

function readPublicKey(provider: InjectedSolanaProvider, result: unknown): string | null {
  if (result && typeof result === "object" && "publicKey" in result) {
    const pk = (result as { publicKey?: PublicKeyLike | null }).publicKey;
    if (pk) return pk.toString();
  }
  return provider.publicKey ? provider.publicKey.toString() : null;
}

const INITIAL: WalletState = {
  connected: false,
  connecting: false,
  address: null,
  kind: null,
  error: null,
  available: { phantom: false, solflare: false },
};

export function useSolanaWallet() {
  const [state, setState] = useState<WalletState>(INITIAL);
  const providerRef = useRef<InjectedSolanaProvider | null>(null);

  const detect = useCallback(() => {
    setState((s) => ({
      ...s,
      available: { phantom: !!getProvider("phantom"), solflare: !!getProvider("solflare") },
    }));
  }, []);

  const handleDisconnect = useCallback(() => {
    providerRef.current = null;
    window.localStorage.removeItem(STORAGE_KEY);
    setState((s) => ({ ...s, connected: false, connecting: false, address: null, kind: null }));
  }, []);

  const handleAccountChanged = useCallback(
    (...args: unknown[]) => {
      const next = args[0] as PublicKeyLike | null | undefined;
      if (next) {
        setState((s) => ({ ...s, address: next.toString() }));
      } else {
        handleDisconnect();
      }
    },
    [handleDisconnect],
  );

  const attachListeners = useCallback(
    (provider: InjectedSolanaProvider) => {
      provider.on?.("disconnect", handleDisconnect);
      provider.on?.("accountChanged", handleAccountChanged);
    },
    [handleAccountChanged, handleDisconnect],
  );

  const detachListeners = useCallback(
    (provider: InjectedSolanaProvider | null) => {
      if (!provider) return;
      const off = provider.off ?? provider.removeListener;
      off?.call(provider, "disconnect", handleDisconnect);
      off?.call(provider, "accountChanged", handleAccountChanged);
    },
    [handleAccountChanged, handleDisconnect],
  );

  const connect = useCallback(
    async (kind: WalletKind, opts?: { silent?: boolean }): Promise<boolean> => {
      if (kind === "demo") {
        detachListeners(providerRef.current);
        providerRef.current = null;
        window.localStorage.setItem(STORAGE_KEY, "demo");
        setState((s) => ({ ...s, connected: true, connecting: false, address: DEMO_WALLET_ADDRESS, kind: "demo", error: null }));
        return true;
      }

      const provider = getProvider(kind);
      if (!provider) {
        if (!opts?.silent) {
          setState((s) => ({
            ...s,
            error: `${kind === "phantom" ? "Phantom" : "Solflare"} extension not detected in this browser.`,
          }));
        }
        return false;
      }

      setState((s) => ({ ...s, connecting: !opts?.silent, error: null }));
      try {
        const result = await provider.connect(opts?.silent ? { onlyIfTrusted: true } : undefined);
        const address = readPublicKey(provider, result);
        if (!address) throw new Error("Wallet did not return a public key.");
        detachListeners(providerRef.current);
        providerRef.current = provider;
        attachListeners(provider);
        window.localStorage.setItem(STORAGE_KEY, kind);
        setState((s) => ({ ...s, connected: true, connecting: false, address, kind, error: null }));
        return true;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Connection request was rejected.";
        setState((s) => ({ ...s, connecting: false, error: opts?.silent ? null : message }));
        return false;
      }
    },
    [attachListeners, detachListeners],
  );

  const disconnect = useCallback(async () => {
    const provider = providerRef.current;
    detachListeners(provider);
    try {
      await provider?.disconnect();
    } catch {
      /* provider may already be disconnected */
    }
    handleDisconnect();
  }, [detachListeners, handleDisconnect]);

  const clearError = useCallback(() => setState((s) => ({ ...s, error: null })), []);

  // Detect injected providers after mount (extensions can inject late) and restore last session.
  useEffect(() => {
    detect();
    const late = window.setTimeout(detect, 800);
    const saved = window.localStorage.getItem(STORAGE_KEY) as WalletKind | null;
    if (saved === "demo") {
      void connect("demo");
    } else if (saved === "phantom" || saved === "solflare") {
      const restore = window.setTimeout(() => void connect(saved, { silent: true }), 400);
      return () => {
        window.clearTimeout(late);
        window.clearTimeout(restore);
      };
    }
    return () => window.clearTimeout(late);
  }, [connect, detect]);

  useEffect(() => () => detachListeners(providerRef.current), [detachListeners]);

  return { wallet: state, connect, disconnect, clearError, detect };
}
