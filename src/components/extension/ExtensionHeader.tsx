interface ExtensionHeaderProps {
  providerReady: boolean;
  pingResult: string | null;
  error: string | null;
}

export function ExtensionHeader({ providerReady, pingResult, error }: ExtensionHeaderProps) {
  return (
    <header className="section">
      <div>
        <h2>Connection Overview</h2>
        <p className="note">
          Track the injected provider status, active wallet session, and recent extension activity for this page.
        </p>
      </div>
      {pingResult && (
        <div className="status-row">
          <strong>Last ping:</strong>
          <span>{pingResult}</span>
        </div>
      )}
      {!providerReady && (
        <p className="note">
          Make sure the Zephyr extension is installed and enabled for this origin. Open the popup for first-time
          activation.
        </p>
      )}
      {error && (
        <div className="error">
          <strong>Error:</strong> {error}
          <div className="note" style={{ marginTop: 6 }}>
            Tip: If balances stay empty, open the extension popup to activate the wallet, then hit Refresh.
          </div>
        </div>
      )}
    </header>
  );
}
