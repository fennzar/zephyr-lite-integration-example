/**
 * Minimal client for the Zephyr browser extension.
 * Mirrors the API from the WXT project so this example can run without publishing the package yet.
 */

export type BalanceAmount = {
  human?: string;
  atomic?: string;
  usdValue?: string;
};

export type AssetBalance = {
  ticker?: string;
  fullName?: string;
  total?: BalanceAmount;
  unlocked?: BalanceAmount;
  locked?: BalanceAmount;
  [key: string]: unknown;
};

export type Balances = Record<string, AssetBalance>;
export type Rates = Record<string, unknown>;
export type BalancesWithRates = Record<string, AssetBalance & { rates?: Rates }>;
export type AssetType = string;

export type NormalizedTx = {
  id: string;
  direction?: "in" | "out" | "self" | "mixed";
  status?: string;
  netByAsset?: Record<string, BalanceAmount | string>;
  fee?: BalanceAmount | null;
  [key: string]: unknown;
};

export type NormalizedTxWithRates = NormalizedTx & { rates?: Rates };
export type HistoryCursor = unknown;
export type HistoryPage = {
  head: (NormalizedTx | NormalizedTxWithRates)[];
  nextCursor?: HistoryCursor | null;
};

type ZephyrProvider = {
  request: (args: { method: string; params?: unknown }) => Promise<unknown>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
};

function getProvider(): ZephyrProvider {
  if (typeof window === "undefined") {
    throw new Error("Zephyr provider not available");
  }
  const provider = (window as any).zephyr as ZephyrProvider | undefined;
  if (!provider || typeof provider.request !== "function") {
    throw new Error("Zephyr provider not available");
  }
  return provider;
}

async function request<T>(method: string, params?: unknown): Promise<T> {
  const provider = getProvider();
  return provider.request({ method, params }) as Promise<T>;
}

export function createZephyrClient() {
  return {
    async connect(options?: { autoconnect?: boolean }): Promise<string> {
      try {
        try {
          console.log("[zephyr:client] request zephyr_connect | autoconnect:", options?.autoconnect);
        } catch {}
        const params = options && options.autoconnect ? { autoconnect: true } : undefined;
        const addr = await request<string>("zephyr_connect", params);
        try {
          console.log("[zephyr:client] zephyr_connect result", { hasAddr: !!addr });
        } catch {}
        return typeof addr === "string" ? addr : "";
      } catch (err: any) {
        try {
          console.warn("[zephyr:client] zephyr_connect error", err?.message || String(err));
        } catch {}
        throw new Error(err?.message || "Connect failed");
      }
    },
    async ping(): Promise<boolean> {
      try {
        await request<string>("zephyr_ping");
        return true;
      } catch {
        return false;
      }
    },
    getChainId(): Promise<string> {
      return request<string>("zephyr_chainId");
    },
    getAccounts(): Promise<string[]> {
      return request<string[]>("zephyr_requestAccounts");
    },
    disconnect(): Promise<boolean> {
      return request<boolean>("zephyr_disconnect");
    },
    getBalances(): Promise<Balances | null> {
      return request<Balances | null>("zephyr_getBalances");
    },
    getBalancesWithRates(): Promise<BalancesWithRates | null> {
      return request<BalancesWithRates | null>("zephyr_getBalancesWithRates");
    },
    sendTransfer(params: {
      asset: AssetType;
      to: string;
      amountAtomic?: string;
      amount?: string;
      accountIndex?: number;
    }): Promise<string> {
      return request<string>("zephyr_sendTransfer", params);
    },
    async switchAccount(address: string): Promise<void> {
      if (!address) {
        throw new Error("Address required");
      }
      try {
        await request<void>("zephyr_switchAccount", { address });
      } catch (err: any) {
        try {
          console.warn("[zephyr:client] zephyr_switchAccount error", err?.message || String(err));
        } catch {}
        throw new Error(err?.message || "Switch account failed");
      }
    },
    onState(handler: (payload: unknown) => void): () => void {
      if (typeof window === "undefined") throw new Error("Zephyr provider not available");
      const provider = (window as any).zephyr as ZephyrProvider | undefined;
      if (!provider || typeof provider.on !== "function") {
        throw new Error("Zephyr provider not available");
      }
      provider.on("state", handler);
      return () => {
        try {
          provider.removeListener?.("state", handler);
        } catch {}
      };
    },
    onHistory(
      handler: (payload: {
        head?: (NormalizedTx | NormalizedTxWithRates)[] | null;
        nextCursor?: HistoryCursor | null;
      }) => void
    ): () => void {
      if (typeof window === "undefined") throw new Error("Zephyr provider not available");
      const provider = (window as any).zephyr as ZephyrProvider | undefined;
      if (!provider || typeof provider.on !== "function") {
        throw new Error("Zephyr provider not available");
      }
      const wrapped = (...args: unknown[]) => {
        const payload = (args[0] ?? {}) as {
          head?: (NormalizedTx | NormalizedTxWithRates)[] | null;
          nextCursor?: HistoryCursor | null;
        };
        handler(payload);
      };
      provider.on("history", wrapped);
      return () => {
        try {
          provider.removeListener?.("history", wrapped);
        } catch {}
      };
    },
  } as const;
}
