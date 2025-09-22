import Head from "next/head";
import { useMemo, useState } from "react";

import { BalancesView } from "@/components/extension/BalancesView";
import { ConnectionActions } from "@/components/extension/ConnectionActions";
import { ExtensionHeader } from "@/components/extension/ExtensionHeader";
import { HistoryFeed } from "@/components/extension/HistoryFeed";
import { SendTransferForm } from "@/components/extension/SendTransferForm";
import ZephyrHeroButton from "@/components/extension/ZephyrHeroButton";
import ClassicHeroButton from "@/components/extension/ClassicHeroButton";
import TestButton from "@/components/extension/TestButton";
import { useThemePreference, type ThemeMode } from "@/hooks/useThemePreference";
import { useZephyrConnectionContext } from "@/context/ZephyrConnectionContext";

type HeroButtonVariant = "classic" | "zephyr-lite";

export default function Home() {
  const [heroVariant, setHeroVariant] = useState<HeroButtonVariant>("zephyr-lite");
  const { theme, setTheme } = useThemePreference();

  const connection = useZephyrConnectionContext();
  const {
    providerReady,
    extensionDetected,
    isConnected,
    connecting,
    pendingAction,
    chainId,
    accounts,
    balances,
    historyEntries,
    error,
    pinging,
    pingResult,
    primaryAccount,
    connectedAccountLabel,
    onConnect,
    onDisconnect,
    onPing,
    refreshBalances,
    balanceRows,
    assetOptions,
    sendForm,
    updateSendForm,
    onSend,
    sending,
    sendError,
    sentTxid,
    heroButtonLabel,
    heroButtonDisabled,
    onSwitchAccount,
  } = connection;

  const heroStatus = providerReady
    ? isConnected
      ? "Wallet connected and ready."
      : "Zephyr Lite extension detected. Connect to begin."
    : "Enable or install the Zephyr Lite extension, then refresh this page.";
  const heroSubStatus = isConnected && connectedAccountLabel ? connectedAccountLabel : null;

  const heroButtonProps = {
    providerReady,
    extensionDetected,
    isConnected,
    connecting,
    pendingAction,
    heroButtonLabel,
    heroButtonDisabled,
    heroSubStatus,
    onConnect,
    onDisconnect,
  };

  const renderHeroButton = (size: 'tall' | 'compact') =>
    heroVariant === "zephyr-lite" ? (
      <ZephyrHeroButton
        key={`zephyr-${size}`}
        {...heroButtonProps}
        accounts={accounts}
        primaryAccount={primaryAccount}
        balances={balances}
        onSwitchAccount={onSwitchAccount}
        size={size}
      />
    ) : (
      <ClassicHeroButton key={`classic-${size}`} {...heroButtonProps} size={size} />
    );

  return (
    <>
      <Head>
        <title>Zephyr Extension Connect</title>
        <meta
          name="description"
          content="Minimal Next.js example showing how to connect to the Zephyr WXT browser extension from a Next.js site."
        />
      </Head>
      <div className="layout">
        <section className="hero">
          <h1>Zephyr Lite Wallet Connect</h1>
          <p>
            Launch a streamlined connection flow for the WXT Zephyr extension, monitor balances and history, and trigger
            extension-driven transfers directly from this Next.js demo.
          </p>
          <div className="hero__options">
            <label className="field hero__option-field">
              <span>Button style</span>
              <select value={heroVariant} onChange={(event) => setHeroVariant(event.target.value as HeroButtonVariant)}>
                <option value="zephyr-lite">Zephyr glass</option>
                <option value="classic">Classic gradient</option>
              </select>
            </label>
            <label className="field hero__option-field">
              <span>Theme</span>
              <select value={theme} onChange={(event) => setTheme(event.target.value as ThemeMode)}>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>
            <label className="field hero__option-field">
              <span>Auto connect</span>
              <input
                type="checkbox"
                checked={connection.autoConnectEnabled}
                onChange={connection.toggleAutoConnect}
              />
            </label>
          </div>
          <div className="hero__cta">
            <div className="hero__cta-stack">
              {renderHeroButton("tall")}
              {renderHeroButton("compact")}
              <TestButton label="Test button" secondaryLabel="Just for demo" />
            </div>
          </div>
          <p className="hero__status">{heroStatus}</p>
          {heroSubStatus && <p className="hero__status hero__status--secondary">{heroSubStatus}</p>}
        </section>

        <div className="panel">
          <ExtensionHeader providerReady={providerReady} pingResult={pingResult} error={error} />
          <ConnectionActions
            providerReady={providerReady}
            isConnected={isConnected}
            pinging={pinging}
            chainId={chainId}
            accounts={accounts}
            onPing={onPing}
            onRefreshBalances={refreshBalances}
          />
          <SendTransferForm
            providerReady={providerReady}
            isConnected={isConnected}
            sending={sending}
            sendAsset={sendForm.asset}
            sendTo={sendForm.to}
            sendAmount={sendForm.amount}
            assetOptions={assetOptions}
            sendError={sendError}
            sentTxid={sentTxid}
            onChangeAsset={(asset) => updateSendForm({ asset })}
            onChangeTo={(value) => updateSendForm({ to: value })}
            onChangeAmount={(value) => updateSendForm({ amount: value })}
            onSend={onSend}
          />
          <HistoryFeed history={historyEntries} />
          <BalancesView
            providerReady={providerReady}
            isConnected={isConnected}
            hasBalances={!!balances}
            rows={balanceRows}
            onRefresh={refreshBalances}
          />
        </div>
      </div>
    </>
  );
}
