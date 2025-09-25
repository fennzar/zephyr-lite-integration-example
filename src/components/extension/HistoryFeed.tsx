import { useState } from 'react';

import { assetLabel } from '@/lib/assetUtils';
import { shortHash } from '@/lib/stringUtils';
import type { NormalizedTx, NormalizedTxWithRates } from 'zephyr-lite-react';

const PAGE_SIZE = 10;

interface HistoryFeedProps {
  history: (NormalizedTxWithRates | NormalizedTx)[] | null;
  onRefresh?: () => void;
}

export function HistoryFeed({ history, onRefresh }: HistoryFeedProps) {
  const entries = history ?? [];
  const [page, setPage] = useState(0);

  const totalEntries = entries.length;
  const pageCount = Math.ceil(totalEntries / PAGE_SIZE);
  const currentPage = pageCount === 0 ? 0 : Math.min(page, pageCount - 1);
  const sliceStart = currentPage * PAGE_SIZE;
  const pageItems = pageCount === 0 ? [] : entries.slice(sliceStart, sliceStart + PAGE_SIZE);
  const rangeStart = pageCount === 0 ? 0 : sliceStart + 1;
  const rangeEnd = pageCount === 0 ? 0 : sliceStart + pageItems.length;
  const canGoPrev = currentPage > 0;
  const canGoNext = pageCount > 0 && currentPage < pageCount - 1;

  const handleRefresh = () => {
    onRefresh?.();
    setPage(0);
  };

  return (
    <section className="section">
      <div className="history-header">
        <div>
          <h2>History</h2>
          <p className="note">Most recent transactions synced from the Zephyr Lite extension.</p>
        </div>
        <button type="button" className="inline" onClick={handleRefresh} disabled={!onRefresh}>
          Refresh history
        </button>
      </div>
      {totalEntries === 0 ? (
        <p className="note">No transactions yet. Connect the wallet and open the extension popup.</p>
      ) : (
        <>
          <div className="grid-table">
            {pageItems.map((tx: any) => (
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
          <div className="history-pagination">
            <span className="note">
              Showing {rangeStart}-{rangeEnd} of {totalEntries}
            </span>
            <div className="actions">
              <button
                type="button"
                onClick={() => setPage(Math.max(currentPage - 1, 0))}
                disabled={!canGoPrev}
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setPage(Math.min(currentPage + 1, Math.max(pageCount - 1, 0)))}
                disabled={!canGoNext}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
