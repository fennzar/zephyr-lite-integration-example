import { useCallback, useEffect, useMemo, useState } from "react";

import { assetLabel } from "@/lib/assetUtils";
import type { BalanceRow } from "@/components/extension/BalancesView";
import { createZephyrClient, type ConnectResponse } from "zephyr-extension-client";
import type {
  BalancesWithRates,
  NormalizedTx,
  NormalizedTxWithRates,
} from "zephyr-extension-client";

type HistoryPayload = { head?: (NormalizedTx | NormalizedTxWithRates)[] | null; nextCursor?: unknown };

export type SendFormState = {
  asset: string;
  to: string;
  amount: string;
};

export function useZephyrConnection() {
  const [providerReady, setProviderReady] = useState(false);
  const [extensionDetected, setExtensionDetected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [pendingAction, setPendingAction] = useState<"connect" | "disconnect" | null>(null);
  const [chainId, setChainId] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<string[] | null>(null);
  const [balances, setBalances] = useState<BalancesWithRates | null>(null);
  const [historyEntries, setHistoryEntries] = useState<NormalizedTxWithRates[] | NormalizedTx[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pinging, setPinging] = useState(false);
  const [pingResult, setPingResult] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [autoConnectEnabled, setAutoConnectEnabled] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      const stored = window.localStorage.getItem("zephyr:autoConnect");
      return stored === null ? true : stored === "true";
    } catch {
      return true;
    }
  });

  const [sendForm, setSendForm] = useState<SendFormState>({
    asset: "ZPH",
    to: "ZEPHYR3EALsguCf13gvhkjSvJdGjjutqz5yiH3tUtPjgJ4Aqu1NEE7AcQfRkAKbY7dS5gMWPhpZknAMgHjhytchoTeSn7wpeKh34k",
    amount: "",
  });
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sentTxid, setSentTxid] = useState<string | null>(null);

  const zephyr = useMemo(() => createZephyrClient(), []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem("zephyr:autoConnect", String(autoConnectEnabled));
    } catch {}
  }, [autoConnectEnabled]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const check = () => {
      const provider = (window as Window & { zephyr?: unknown }).zephyr as {
        request?: (...args: unknown[]) => unknown;
      } | undefined;
      const available = !!provider;
      const ready = available && typeof provider.request === "function";
      setExtensionDetected(available);
      setProviderReady(ready);
    };
    check();
    const interval = setInterval(check, 500);
    const timeout = setTimeout(() => clearInterval(interval), 3000);
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    try {
      const handleState = (state: any) => {
        try {
          const acctArr = Array.isArray(state?.accounts) ? (state.accounts as string[]) : [];
          setIsConnected(acctArr.length > 0);
          if (acctArr.length > 0) setAccounts(acctArr);
          if (state?.chainId) setChainId(String(state.chainId));
          if (state?.balancesWithRates) setBalances(state.balancesWithRates);
        } catch (err) {
          console.warn("state subscription error", err);
        }
      };
      const offState = (zephyr as any).onState?.(handleState);
      const offHistory = (zephyr as any).onHistory?.((payload: HistoryPayload) => {
        const entries = Array.isArray((payload as any)?.items)
          ? (payload as any).items
          : Array.isArray(payload?.head)
          ? payload.head
          : null;
        if (entries) setHistoryEntries(entries);
      });
      return () => {
        try {
          offState && offState();
        } catch (err) {
          console.warn("state unsubscribe error", err);
        }
        try {
          offHistory && offHistory();
        } catch (err) {
          console.warn("history unsubscribe error", err);
        }
      };
    } catch (err) {
      console.warn("subscription setup failed", err);
    }
  }, [zephyr]);

  useEffect(() => {
    if (!autoConnectEnabled || !providerReady || isConnected || connecting) return;
    let cancelled = false;
    (async () => {
      try {
        const response = await zephyr.connect({ autoconnect: true });
        if (cancelled) return;
        if (response.ok && response.address) {
          setAccounts([response.address]);
          setIsConnected(true);
          const cid = await zephyr.getChainId().catch(() => null);
          if (!cancelled) {
            setChainId(cid || null);
          }
        }
      } catch (err) {
        console.debug("auto-connect skipped", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [autoConnectEnabled, providerReady, isConnected, connecting, zephyr]);

  const refreshHistory = useCallback(async () => {
    if (!isConnected) {
      setHistoryEntries(null);
      return;
    }
    try {
      const page = await zephyr.getHistory().catch(() => null);
      setHistoryEntries(Array.isArray(page?.items) ? page.items : null);
    } catch (err) {
      console.debug("history fetch failed", err);
    }
  }, [isConnected, zephyr]);

  useEffect(() => {
    if (!isConnected) {
      setHistoryEntries(null);
      return;
    }
    void refreshHistory();
  }, [isConnected, refreshHistory]);

  const primaryAccount = useMemo(
    () => (Array.isArray(accounts) && accounts.length ? accounts[0] : null),
    [accounts],
  );

  const connectedAccountLabel = useMemo(() => {
    if (!primaryAccount || primaryAccount.length < 12) return primaryAccount;
    return `${primaryAccount.slice(0, 8)}…${primaryAccount.slice(-4)}`;
  }, [primaryAccount]);

  const onConnect = useCallback(async () => {
    setError(null);
    setPendingAction("connect");
    setConnecting(true);
    try {
      try {
        const response: ConnectResponse = await zephyr.connect({ autoconnect: false });
        if (response.ok && response.address) {
          setAccounts([response.address]);
          setIsConnected(true);
        } else if (!response.ok) {
          setIsConnected(false);
          const reason = response.reason ? `(${response.reason})` : "";
          setError((response.message || "Connection cancelled").concat(reason ? ` ${reason}` : ""));
          setConnecting(false);
          setPendingAction(null);
          return;
        } else {
          setIsConnected(false);
          setError("Connection cancelled");
          setConnecting(false);
          setPendingAction(null);
          return;
        }
      } catch (err: any) {
        const msg = err?.message || String(err ?? "");
        setError(msg);
        setIsConnected(false);
        setConnecting(false);
        return;
      }

      try {
        const cid = await zephyr.getChainId().catch(() => null);
        setChainId(cid || null);
      } catch (err) {
        console.warn("failed to fetch chainId", err);
      }
    } catch (err: any) {
      setError(err?.message || String(err));
      setAccounts(null);
      setBalances(null);
      setIsConnected(false);
    } finally {
      setConnecting(false);
      setPendingAction(null);
    }
  }, [zephyr]);

  const onDisconnect = useCallback(async () => {
    setError(null);
    setPendingAction("disconnect");
    setConnecting(true);
    try {
      await zephyr.disconnect();
      setAccounts([]);
      setBalances(null);
      setChainId(null);
      setIsConnected(false);
      setHistoryEntries(null);
    } catch (err: any) {
      setError(err?.message || String(err));
    } finally {
      setConnecting(false);
      setPendingAction(null);
    }
  }, [zephyr]);

  const onPing = useCallback(async () => {
    setPingResult(null);
    setPinging(true);
    try {
      let ok = false;
      try {
        ok = !!(await (zephyr as any).ping?.());
      } catch {
        ok = false;
      }
      setPingResult(ok ? "pong" : "failed");
    } finally {
      setPinging(false);
    }
  }, [zephyr]);

  const refreshBalances = useCallback(async () => {
    setError(null);
    if (!isConnected) return;
    try {
      const balancesWithRates = await zephyr.getBalancesWithRates();
      setBalances(balancesWithRates);
    } catch (err: any) {
      setBalances(null);
      setError(err?.message || String(err));
    }
  }, [zephyr, isConnected]);

  const updateSendForm = useCallback((next: Partial<SendFormState>) => {
    setSendForm((prev) => ({ ...prev, ...next }));
  }, []);

  const onSend = useCallback(async () => {
    setSendError(null);
    setSentTxid(null);
    if (!providerReady) {
      setSendError("Extension provider not detected");
      return;
    }
    if (!isConnected) {
      setSendError("Wallet not connected");
      return;
    }
    if (!sendForm.to) {
      setSendError("Destination address required");
      return;
    }
    if (!sendForm.amount) {
      setSendError("Amount required");
      return;
    }
    setSending(true);
    try {
      const txid = await zephyr.sendTransfer({
        asset: sendForm.asset as any,
        to: sendForm.to,
        amount: sendForm.amount,
      });
      setSentTxid(txid || null);
      setSendForm((prev) => ({ ...prev, to: "", amount: "" }));
    } catch (err: any) {
      setSendError(err?.message || String(err));
    } finally {
      setSending(false);
    }
  }, [providerReady, isConnected, sendForm, zephyr]);

  const enableAutoConnect = useCallback(() => setAutoConnectEnabled(true), []);
  const disableAutoConnect = useCallback(() => setAutoConnectEnabled(false), []);

  const toggleAutoConnect = useCallback(() => {
    setAutoConnectEnabled((prev) => !prev);
  }, []);

  const onSwitchAccount = useCallback(
    async (address: string) => {
      if (!address) return;
      if (!accounts || !accounts.includes(address)) return;
      if (address === primaryAccount) return;
      const previousAccounts = accounts ? [...accounts] : null;
      setError(null);
      try {
        await zephyr.switchAccount(address);
        setAccounts((prev) => {
          if (!prev) return prev;
          if (!prev.includes(address)) return prev;
          return [address, ...prev.filter((acct) => acct !== address)];
        });
      } catch (err: any) {
        const message = err?.message || String(err ?? "Switch account failed");
        setError(message);
        setAccounts(previousAccounts);
        throw new Error(message);
      }
    },
    [accounts, primaryAccount, zephyr],
  );

  const balanceRows = useMemo<BalanceRow[]>(() => {
    if (!balances) return [];

    const toUsdString = (value: unknown) => {
      if (value === null || value === undefined) return undefined;
      return String(value);
    };
    return (Object.keys(balances) as Array<keyof typeof balances>)
      .sort((a, b) => String(a).localeCompare(String(b)))
      .map((key) => {
        const item = balances[key];
        const label = assetLabel(item?.ticker || String(key));
        return {
          key: String(key),
          label,
          total: item?.total?.human ?? "0",
          totalUsd: toUsdString(item?.total?.usdValue),
          unlocked: item?.unlocked?.human ?? "0",
          unlockedUsd: toUsdString(item?.unlocked?.usdValue),
        };
      });
  }, [balances]);

  const assetOptions = useMemo(() => {
    if (!balances) return ["ZPH", "ZSD", "ZRS", "ZYS"];
    return Object.keys(balances);
  }, [balances]);

  useEffect(() => {
    if (!assetOptions.includes(sendForm.asset) && assetOptions.length) {
      setSendForm((prev) => ({ ...prev, asset: assetOptions[0] }));
    }
  }, [assetOptions, sendForm.asset]);

  const heroButtonLabel = connecting
    ? pendingAction === "disconnect"
      ? "Disconnecting…"
      : "Connecting…"
    : providerReady
      ? isConnected
        ? "Disconnect Zephyr Lite"
        : "Connect Zephyr Lite"
      : "Enable/Install Zephyr Lite";

  const heroButtonDisabled = connecting || !providerReady;

  return {
    providerReady,
    extensionDetected,
    isConnected,
    connecting,
    pendingAction,
    chainId,
    accounts,
    balances,
    historyEntries,
    error,
    pinging,
    pingResult,
    primaryAccount,
    connectedAccountLabel,
    onConnect,
    onDisconnect,
    onPing,
    refreshBalances,
    balanceRows,
    assetOptions,
    sendForm,
    updateSendForm,
    onSend,
    sending,
    sendError,
    sentTxid,
    heroButtonLabel,
    heroButtonDisabled,
    onSwitchAccount,
    autoConnectEnabled,
    enableAutoConnect,
    disableAutoConnect,
    toggleAutoConnect,
    setAutoConnectEnabled,
    refreshHistory,
  } as const;
}
