import { assetLabel } from '@/lib/assetUtils';
import { shortHash } from '@/lib/stringUtils';
import type { NormalizedTx, NormalizedTxWithRates } from 'zephyr-extension-client';

interface HistoryFeedProps {
  history: (NormalizedTxWithRates | NormalizedTx)[] | null;
}

export function HistoryFeed({ history }: HistoryFeedProps) {
  if (!history || history.length === 0) {
    return (
      <section className="section">
        <div>
          <h2>History (head)</h2>
          <p className="note">The latest items published by the extension&apos;s history feed.</p>
        </div>
        <p className="note">No history yet. Connect the wallet and open the extension popup.</p>
      </section>
    );
  }

  return (
    <section className="section">
      <div>
        <h2>History (head)</h2>
        <p className="note">The latest items published by the extension&apos;s history feed.</p>
      </div>
      <div className="grid-table">
        {history.map((tx: any) => (
          <div key={tx.id} className="history-item">
            <div className="history-head">
              <div>
                <span className="history-tag">
                  {tx.direction === 'in' ? 'Incoming' : tx.direction === 'out' ? 'Outgoing' : 'Mixed'}
                </span>
                <span className="note" style={{ marginLeft: 8 }}>
                  {tx.status}
                </span>
              </div>
              <div className="history-id">{shortHash(String(tx.id))}</div>
            </div>
            <div className="grid-table full">
              {Object.keys(tx.netByAsset || {}).map((asset) => {
                const amt = (tx.netByAsset as any)[asset];
                const display = typeof amt === 'string' ? amt : amt?.human ?? amt?.atomic ?? String(amt);
                return (
                  <div key={asset}>
                    <code>{assetLabel(asset)}</code>: {display}
                  </div>
                );
              })}
              {tx.fee && (
                <div className="note">Fee: {String((tx.fee as any).human ?? (tx.fee as any).atomic ?? '')}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
