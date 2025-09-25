import Head from "next/head";

import { HistoryFeed } from "@/components/extension/HistoryFeed";
import { useZephyrConnectionContext } from "@/context/ZephyrConnectionContext";

export default function ActivityPage() {
  const { historyEntries, isConnected, refreshBalances, refreshHistory, pingResult } = useZephyrConnectionContext();

  return (
    <>
      <Head>
        <title>Activity · Zephyr Lite Demo</title>
      </Head>
      <div className="page">
        <h1 className="page__title">Recent Activity</h1>
        <p className="page__lede">
          Transactions streamed from the Zephyr Lite extension appear here. Use this screen to confirm the connection
          remains active after navigating away from the landing page.
        </p>
        <div className="card">
          <div className="card__title">Connection health</div>
          <p className="card__body">{isConnected ? "Wallet connected" : "Not connected"}</p>
          {pingResult ? <p className="card__meta">Last ping: {pingResult}</p> : null}
          <button
            type="button"
            className="card__action"
            onClick={() => {
              refreshBalances();
              refreshHistory();
            }}
          >
            Refresh balances &amp; history
          </button>
        </div>
        <div className="card">
          <h2 className="card__title">Transfer history</h2>
          <HistoryFeed history={historyEntries} onRefresh={refreshHistory} />
        </div>
      </div>
    </>
  );
}
