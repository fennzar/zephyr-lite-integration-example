import { assetLabel } from '@/lib/assetUtils';
import { shortHash } from '@/lib/stringUtils';

interface SendTransferFormProps {
  providerReady: boolean;
  isConnected: boolean;
  sending: boolean;
  sendAsset: string;
  sendTo: string;
  sendAmount: string;
  assetOptions: string[];
  sendError: string | null;
  sentTxid: string | null;
  onChangeAsset: (asset: string) => void;
  onChangeTo: (value: string) => void;
  onChangeAmount: (value: string) => void;
  onSend: () => void;
}

export function SendTransferForm({
  providerReady,
  isConnected,
  sending,
  sendAsset,
  sendTo,
  sendAmount,
  assetOptions,
  sendError,
  sentTxid,
  onChangeAsset,
  onChangeTo,
  onChangeAmount,
  onSend,
}: SendTransferFormProps) {
  return (
    <section className="section">
      <div>
        <h2>Send via Extension</h2>
        <p className="note">Creates a transfer request inside the Zephyr extension popup.</p>
      </div>
      <div className="grid-table">
        <label className="field">
          Asset
          <select value={sendAsset} onChange={(event) => onChangeAsset(event.target.value)}>
            {assetOptions.map((asset) => (
              <option key={asset} value={asset}>
                {assetLabel(asset)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          To address
          <input
            type="text"
            value={sendTo}
            onChange={(event) => onChangeTo(event.target.value)}
            placeholder="Zephyr address"
            autoComplete="off"
          />
        </label>
        <label className="field">
          Amount
          <input
            type="text"
            value={sendAmount}
            onChange={(event) => onChangeAmount(event.target.value)}
            placeholder="e.g. 0.10"
            autoComplete="off"
          />
        </label>
        <div className="actions">
          <button onClick={onSend} disabled={!providerReady || !isConnected || sending}>
            {sending ? 'Sending…' : 'Send via Extension'}
          </button>
          {sentTxid && <span className="note">Broadcasted: {shortHash(sentTxid)}</span>}
          {sendError && <span className="note" style={{ color: 'var(--danger)' }}>Error: {sendError}</span>}
        </div>
      </div>
    </section>
  );
}
