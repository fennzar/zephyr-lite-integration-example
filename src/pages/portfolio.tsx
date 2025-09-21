import Head from "next/head";

import { useZephyrConnectionContext } from "@/context/ZephyrConnectionContext";

export default function PortfolioPage() {
  const { isConnected, accounts, balances } = useZephyrConnectionContext();
  const primary = accounts?.[0] ?? "";
  const hasBalances = balances && Object.keys(balances).length > 0;

  return (
    <>
      <Head>
        <title>Portfolio · Zephyr Lite Demo</title>
      </Head>
      <div className="page">
        <h1 className="page__title">Portfolio Overview</h1>
        <p className="page__lede">
          Review the balances associated with your connected Zephyr Lite wallet. This page intentionally keeps the
          content simple to demonstrate connection persistence across navigation.
        </p>
        <div className="card-grid">
          <div className="card">
            <h2 className="card__title">Connection status</h2>
            <p className="card__body">{isConnected ? "Wallet connected" : "Not connected"}</p>
            {primary ? <p className="card__meta">Primary account: {primary}</p> : null}
          </div>
          <div className="card">
            <h2 className="card__title">Balances snapshot</h2>
            {hasBalances ? (
              <ul className="card__list">
                {Object.entries(balances as Record<string, any>).slice(0, 4).map(([ticker, entry]) => (
                  <li key={ticker}>
                    {ticker.toUpperCase()}: {entry?.total?.human ?? "0"}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="card__body">No balances cached yet. Trigger a refresh from the home page.</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

