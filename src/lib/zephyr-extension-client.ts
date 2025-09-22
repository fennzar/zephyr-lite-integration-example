/**
 * Lightweight client mirroring the Zephyr Lite extension client implementation.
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
  direction?: 'in' | 'out' | 'self' | 'mixed';
  status?: string;
  netByAsset?: Record<string, BalanceAmount | string>;
  fee?: BalanceAmount | null;
  [key: string]: unknown;
};

export type NormalizedTxWithRates = NormalizedTx & { rates?: Rates };
export type HistoryCursor = unknown;
export type HistoryPage = {
  items: (NormalizedTx | NormalizedTxWithRates)[];
  nextCursor?: HistoryCursor | null;
};

export type ConnectOptions = {
  autoconnect?: boolean;
};

export type ConnectFailureReason =
  | 'locked'
  | 'wallet_mismatch'
  | 'context_missing'
  | 'not_approved'
  | 'unknown_origin'
  | 'internal';

export type ConnectResponse =
  | { ok: true; address: string; autoconnect: boolean; walletId?: string }
  | { ok: false; autoconnect: boolean; reason: ConnectFailureReason; message?: string };

type ZephyrProvider = {
  request: (args: { method: string; params?: any }) => Promise<any>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
};

function getProvider(): ZephyrProvider {
  const w = typeof window !== 'undefined' ? (window as any) : undefined;
  if (!w || !w.zephyr || typeof w.zephyr.request !== 'function') {
    throw new Error('Zephyr provider not available');
  }
  return w.zephyr as ZephyrProvider;
}

async function request<T>(method: string, params?: any): Promise<T> {
  const provider = getProvider();
  return provider.request({ method, params }) as Promise<T>;
}

export function createZephyrClient() {
  return {
    async connect(options?: ConnectOptions): Promise<ConnectResponse> {
      try {
        try {
          console.log('[zephyr:client] request zephyr_connect', { options });
        } catch {}
        const autoconnectFlag = typeof options?.autoconnect === 'boolean' ? options.autoconnect : undefined;
        const payload =
          autoconnectFlag !== undefined
            ? { autoconnect: autoconnectFlag }
            : options && Object.keys(options).length > 0
            ? options
            : undefined;
        const resp = await request<ConnectResponse | string>('zephyr_connect', payload);
        const normalized: ConnectResponse =
          typeof resp === 'string'
            ? { ok: true, address: resp, autoconnect: !!autoconnectFlag }
            : resp && typeof resp === 'object' && 'ok' in resp
            ? (resp as ConnectResponse)
            : { ok: true, address: String(resp ?? ''), autoconnect: !!autoconnectFlag };
        try {
          console.log('[zephyr:client] zephyr_connect result', normalized);
        } catch {}
        return normalized;
      } catch (err: any) {
        try {
          console.warn('[zephyr:client] zephyr_connect error', err?.message || String(err));
        } catch {}
        throw new Error(err?.message || 'Connect failed');
      }
    },
    async ping(): Promise<boolean> {
      try {
        await request<string>('zephyr_ping');
        return true;
      } catch {
        return false;
      }
    },
    getChainId(): Promise<string> {
      return request<string>('zephyr_chainId');
    },
    getAccounts(): Promise<string[]> {
      return request<string[]>('zephyr_requestAccounts');
    },
    disconnect(): Promise<boolean> {
      return request<boolean>('zephyr_disconnect');
    },
    getBalances(): Promise<Balances | null> {
      return request<Balances | null>('zephyr_getBalances');
    },
    getBalancesWithRates(): Promise<BalancesWithRates | null> {
      return request<BalancesWithRates | null>('zephyr_getBalancesWithRates');
    },
    getHistory(): Promise<HistoryPage> {
      return request<HistoryPage>('zephyr_getHistory');
    },
    sendTransfer(params: { asset: AssetType; to: string; amountAtomic?: string; amount?: string; accountIndex?: number }): Promise<string> {
      return request<string>('zephyr_sendTransfer', params);
    },
    async switchAccount(address: string): Promise<void> {
      if (!address) throw new Error('Address required');
      try {
        await request<void>('zephyr_switchAccount', { address });
      } catch (err: any) {
        try {
          console.warn('[zephyr:client] zephyr_switchAccount error', err?.message || String(err));
        } catch {}
        throw new Error(err?.message || 'Switch account failed');
      }
    },
    onState(handler: (payload: unknown) => void): () => void {
      const w = typeof window !== 'undefined' ? (window as any) : undefined;
      if (!w || !w.zephyr || typeof w.zephyr.on !== 'function') throw new Error('Zephyr provider not available');
      w.zephyr.on('state', handler);
      return () => {
        try {
          w.zephyr.removeListener?.('state', handler);
        } catch {}
      };
    },
    onHistory(handler: (payload: { head?: (NormalizedTx | NormalizedTxWithRates)[] | null; nextCursor?: HistoryCursor | null }) => void): () => void {
      const w = typeof window !== 'undefined' ? (window as any) : undefined;
      if (!w || !w.zephyr || typeof w.zephyr.on !== 'function') throw new Error('Zephyr provider not available');
      w.zephyr.on('history', handler);
      return () => {
        try {
          w.zephyr.removeListener?.('history', handler);
        } catch {}
      };
    },
  } as const;
}
