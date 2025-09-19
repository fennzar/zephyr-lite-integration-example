interface ConnectionActionsProps {
  providerReady: boolean;
  isConnected: boolean;
  pinging: boolean;
  chainId: string | null;
  accounts: string[] | null;
  onPing: () => void;
  onRefreshBalances: () => void;
}

export function ConnectionActions({
  providerReady,
  isConnected,
  pinging,
  chainId,
  accounts,
  onPing,
  onRefreshBalances,
}: ConnectionActionsProps) {
  const accountList = Array.isArray(accounts) ? accounts : [];
  return (
    <section className="section">
      <div className="actions">
        <button onClick={onPing} disabled={!providerReady || pinging}>
          {pinging ? 'Pinging…' : 'Ping'}
        </button>
        <button onClick={onRefreshBalances} disabled={!providerReady || !isConnected}>
          Refresh balances
        </button>
      </div>
      {chainId && (
        <div>
          <strong>Chain ID:</strong> {chainId}
        </div>
      )}
      {accounts && (
        <div>
          <h3>Accounts</h3>
          {accountList.length === 0 ? (
            <p className="note">No accounts returned.</p>
          ) : (
            <ol className="grid-table">
              {accountList.map((addr) => (
                <li key={addr} style={{ wordBreak: 'break-all' }}>
                  {addr}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </section>
  );
}
