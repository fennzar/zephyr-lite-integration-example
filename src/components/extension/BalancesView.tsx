import { Fragment } from 'react';

export interface BalanceRow {
  key: string;
  label: string;
  total: string;
  totalUsd?: string;
  unlocked: string;
  unlockedUsd?: string;
}

interface BalancesViewProps {
  providerReady: boolean;
  isConnected: boolean;
  hasBalances: boolean;
  rows: BalanceRow[];
  onRefresh: () => void;
}

export function BalancesView({ providerReady, isConnected, hasBalances, rows, onRefresh }: BalancesViewProps) {
  return (
    <section className="section">
      <div className="status-row">
        <h2>Balances</h2>
        <button className="inline" onClick={onRefresh} disabled={!providerReady || !isConnected}>
          Refresh
        </button>
      </div>
      {!hasBalances && <p className="note">No balances yet. Connect and refresh with the extension popup open.</p>}
      {hasBalances && (
        <div className="grid-table balances">
          <div className="header">Asset</div>
          <div className="header">Total</div>
          <div className="header">Total (USD)</div>
          <div className="header">Unlocked</div>
          <div className="header">Unlocked (USD)</div>
          {rows.length === 0 ? (
            <>
              <div className="note">—</div>
              <div className="note">—</div>
              <div className="note">—</div>
              <div className="note">—</div>
              <div className="note">—</div>
            </>
          ) : (
            rows.map((row) => (
              <Fragment key={row.key}>
                <div>{row.label}</div>
                <div>{row.total}</div>
                <div>{row.totalUsd ?? '—'}</div>
                <div>{row.unlocked}</div>
                <div>{row.unlockedUsd ?? '—'}</div>
              </Fragment>
            ))
          )}
        </div>
      )}
    </section>
  );
}
