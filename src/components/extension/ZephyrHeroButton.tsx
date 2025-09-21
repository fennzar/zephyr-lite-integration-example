import {
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import { ZephLogo } from "@/components/icons/svgs";

import type { HeroButtonBaseProps, ConnectionState } from "./heroButtonTypes";
import type { BalancesWithRates } from "@/lib/zephyr-extension-client";
import styles from "./ZephyrHeroButton.module.css";

type WalletAssetRow = {
  ticker: string;
  label: string;
  amountLabel: string;
  amountValue: number | null;
  usdValue: number | null;
  usdLabel: string | null;
};

type WalletSummary = {
  totalUsdValue: number | null;
  totalUsdLabel: string;
  assets: WalletAssetRow[];
  extraAssetCount: number;
};

const MAX_VISIBLE_ASSETS = 4;

const parseNumeric = (value: unknown): number | null => {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === "string") {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : null;
  }
  return null;
};

const formatUsd = (value: number | null): string | null => {
  if (value === null || !Number.isFinite(value)) return null;
  const absolute = Math.abs(value);
  const maximumFractionDigits = absolute >= 1000 ? 0 : absolute >= 100 ? 1 : 2;
  return value.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits,
  });
};

const formatTokenAmount = (value: unknown): string => {
  const numeric = parseNumeric(value);
  if (numeric === null) {
    if (typeof value === "string" && value.trim().length > 0) {
      return value;
    }
    return "0";
  }
  const absolute = Math.abs(numeric);
  const maximumFractionDigits = absolute >= 100 ? 2 : absolute >= 1 ? 4 : 6;
  return numeric.toLocaleString(undefined, {
    maximumFractionDigits,
    minimumFractionDigits: 0,
  });
};

const buildWalletSummary = (source: BalancesWithRates): WalletSummary => {
  const assetRows: WalletAssetRow[] = Object.entries(source).map(([ticker, item]) => {
    const label = (item?.ticker || ticker || "").toUpperCase();
    const humanAmount = item?.total?.human ?? item?.total?.atomic ?? null;
    const amountValue = parseNumeric(humanAmount);
    const amountLabel = formatTokenAmount(humanAmount);
    const usdValue = parseNumeric(item?.total?.usdValue);
    return {
      ticker,
      label,
      amountLabel,
      amountValue,
      usdValue,
      usdLabel: null,
    } satisfies WalletAssetRow;
  });

  const assetsSorted = assetRows
    .sort((a, b) => (b.usdValue ?? 0) - (a.usdValue ?? 0))
    .slice(0, MAX_VISIBLE_ASSETS);
  const displayAssets = assetsSorted.slice(0, MAX_VISIBLE_ASSETS);
  const extraAssetCount = Math.max(0, assetRows.length - MAX_VISIBLE_ASSETS);

  const totalUsdValue = assetsSorted.reduce((sum, asset) => sum + (asset.usdValue ?? 0), 0);
  const totalUsdLabel = formatUsd(totalUsdValue) ?? "—";

  return {
    totalUsdValue,
    totalUsdLabel,
    assets: displayAssets,
    extraAssetCount,
  };
};

export type ZephyrHeroButtonProps = HeroButtonBaseProps & {
  accounts?: string[] | null;
  primaryAccount?: string | null;
  balances?: BalancesWithRates | null;
  onSwitchAccount?: (address: string) => Promise<void> | void;
};

export default function ZephyrHeroButton({
  providerReady,
  extensionDetected,
  isConnected,
  connecting,
  pendingAction,
  heroButtonDisabled,
  heroSubStatus,
  size = "tall",
  onConnect,
  onDisconnect,
  accounts,
  primaryAccount,
  balances,
  onSwitchAccount,
}: ZephyrHeroButtonProps) {
  const [showActions, setShowActions] = useState(false);
  const [transitioningOut, setTransitioningOut] = useState(false);
  const actionRevealTimeoutRef = useRef<number | null>(null);
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [switchingAddress, setSwitchingAddress] = useState<string | null>(null);
  const [dropdownError, setDropdownError] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const switchButtonRef = useRef<HTMLButtonElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const baseButtonRef = useRef<HTMLButtonElement | null>(null);
  const dropdownPanelId = useId();

  const connectionState: ConnectionState = isConnected
    ? "connected"
    : providerReady
    ? "ready"
    : extensionDetected
    ? "extension"
    : "offline";

  const actionMode = isConnected && showActions && !showAccountDropdown;

  const switchingState = isConnected && showAccountDropdown;

  const heroButtonClasses = [
    styles.root,
    size === "compact" ? styles.sizeCompact : null,
    switchingState ? styles.stateSwitching : null,
    !switchingState && isConnected && !actionMode ? styles.stateConnected : null,
    !providerReady ? styles.stateProviderOffline : null,
    actionMode ? styles.modeAction : null,
    transitioningOut && !actionMode ? styles.transitioningOut : null,
    showAccountDropdown ? styles.forceHover : null,
  ]
    .filter(Boolean)
    .join(" ");

  const wrapperClasses = [styles.wrapper, showAccountDropdown ? styles.wrapperExpanded : null]
    .filter(Boolean)
    .join(" ");

  const heroActionLabel = connecting
    ? pendingAction === "disconnect"
      ? "Disconnecting…"
      : "Connecting…"
    : providerReady
    ? isConnected
      ? heroSubStatus || "Connected"
      : "Connect"
    : extensionDetected
    ? "Connect"
    : "Enable";

  const heroConnectionDescriptor = connecting
    ? pendingAction === "disconnect"
      ? "Disconnecting…"
      : "Connecting…"
    : providerReady
    ? isConnected
      ? "Connected"
      : "Not connected"
    : extensionDetected
    ? "Extension detected"
    : "Extension not detected";

  const indicatorBusy = connecting;
  const heroActionDisplay = showAccountDropdown ? "SWITCHING…" : `${heroActionLabel.toUpperCase()}`;

  const dotStateClass: Record<ConnectionState, string> = {
    connected: styles.statusDotConnected,
    ready: styles.statusDotReady,
    extension: styles.statusDotExtension,
    offline: styles.statusDotOffline,
  };

  const walletSummaries = useMemo(() => {
    const map = new Map<string, WalletSummary>();
    if (primaryAccount && balances) {
      map.set(primaryAccount, buildWalletSummary(balances));
    }
    return map;
  }, [balances, primaryAccount]);

  const zephyrDotClasses = [
    styles.statusDot,
    switchingState ? styles.statusDotSwitching : dotStateClass[connectionState],
    indicatorBusy ? styles.statusDotBusy : null,
  ]
    .filter(Boolean)
    .join(" ");

  const heroStatusAnnouncement =
    actionMode || showAccountDropdown
      ? "Switch wallet mode. Activate the red button to disconnect or click the main area to choose another wallet."
      : `Connection status: ${heroConnectionDescriptor}. Next action: ${heroActionLabel}.`;

  const heroTitleText = showAccountDropdown ? "Switching..." : "Zephyr Lite";

  useEffect(() => {
    if (!isConnected || connecting || heroButtonDisabled) {
      setShowActions(false);
    }
  }, [isConnected, connecting, heroButtonDisabled]);

  useEffect(() => {
    if (!actionMode || showAccountDropdown) return;

    const timeoutId = window.setTimeout(() => {
      setShowActions(false);
    }, 3000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [actionMode, showAccountDropdown]);

  useEffect(() => {
    if (!actionMode) return;
    setTransitioningOut(false);
    if (actionRevealTimeoutRef.current !== null) {
      window.clearTimeout(actionRevealTimeoutRef.current);
      actionRevealTimeoutRef.current = null;
    }
  }, [actionMode]);

  useEffect(() => {
    return () => {
      if (actionRevealTimeoutRef.current !== null) {
        window.clearTimeout(actionRevealTimeoutRef.current);
      }
    };
  }, []);

  const ACTION_REVEAL_DELAY = 120;

  const cancelPendingReveal = () => {
    if (actionRevealTimeoutRef.current !== null) {
      window.clearTimeout(actionRevealTimeoutRef.current);
      actionRevealTimeoutRef.current = null;
    }
    if (!actionMode) {
      setTransitioningOut(false);
    }
  };

  const scheduleActionReveal = (delay = ACTION_REVEAL_DELAY) => {
    if (heroButtonDisabled || connecting || !isConnected || actionMode || showAccountDropdown) {
      return;
    }
    if (actionRevealTimeoutRef.current !== null) {
      window.clearTimeout(actionRevealTimeoutRef.current);
    }
    if (!transitioningOut) {
      setTransitioningOut(true);
    }
    actionRevealTimeoutRef.current = window.setTimeout(() => {
      setShowActions(true);
      actionRevealTimeoutRef.current = null;
    }, delay);
  };

  useEffect(() => {
    if (!showActions) {
      setShowAccountDropdown(false);
    }
  }, [showActions]);

  useEffect(() => {
    if (!isConnected) {
      setShowAccountDropdown(false);
    }
  }, [isConnected]);

  const openAccountDropdown = () => {
    if (heroButtonDisabled) return;
    setDropdownError(null);
    setSwitchingAddress(null);
    setShowAccountDropdown(true);
  };

  const closeAccountDropdown = () => {
    setShowAccountDropdown(false);
    setDropdownError(null);
    setSwitchingAddress(null);
    setShowActions(false);
    setTransitioningOut(false);
    baseButtonRef.current?.focus();
  };

  const handleClick = () => {
    if (heroButtonDisabled) return;
    if (showAccountDropdown) {
      return;
    }
    if (isConnected) {
      if (!showActions) {
        scheduleActionReveal(0);
        return;
      }
      openAccountDropdown();
      return;
    }
    void onConnect();
  };

  const handleHoverActivate = () => {
    scheduleActionReveal();
  };

  const handleBaseMouseLeave = () => {
    if (actionMode) return;
    cancelPendingReveal();
  };

  const handleActionMouseLeave = () => {
    if (heroButtonDisabled) return;
    if (showAccountDropdown) return;
    closeAccountDropdown();
    setShowActions(false);
  };

  const handleSwitchClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (showAccountDropdown) {
      closeAccountDropdown();
      return;
    }
    openAccountDropdown();
  };

  const handleSwitchKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.stopPropagation();
      if (showAccountDropdown) {
        closeAccountDropdown();
      } else {
        openAccountDropdown();
      }
    }
  };

  const triggerDisconnect = () => {
    if (heroButtonDisabled) return;
    cancelPendingReveal();
    setShowActions(false);
    closeAccountDropdown();
    void onDisconnect();
  };

  const handleDisconnect = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    triggerDisconnect();
  };

  const handleDisconnectKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.stopPropagation();
      triggerDisconnect();
    }
  };

  const availableAccounts = useMemo(() => {
    if (!accounts || !Array.isArray(accounts)) return [] as string[];
    const unique: string[] = [];
    for (const address of accounts) {
      if (typeof address === "string" && address.length > 0 && !unique.includes(address)) {
        unique.push(address);
      }
    }
    return unique;
  }, [accounts]);

  const formatAddress = (address: string) => {
    if (!address) return "";
    if (address.length <= 16) return address;
    return `${address.slice(0, 10)}…${address.slice(-6)}`;
  };

  const handleAccountSelect = async (address: string) => {
    if (!address) {
      closeAccountDropdown();
      return;
    }
    if (address === primaryAccount) {
      closeAccountDropdown();
      return;
    }
    if (!onSwitchAccount) {
      closeAccountDropdown();
      return;
    }
    if (switchingAddress) return;
    setDropdownError(null);
    setSwitchingAddress(address);
    try {
      await onSwitchAccount(address);
      closeAccountDropdown();
    } catch (error) {
      setDropdownError(error instanceof Error ? error.message : String(error ?? ""));
    } finally {
      setSwitchingAddress(null);
    }
  };

  useEffect(() => {
    if (!showAccountDropdown) return;
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeAccountDropdown();
      }
    };
    const handleClickAway = (event: globalThis.MouseEvent) => {
      const wrapper = wrapperRef.current;
      const target = event.target as Node | null;
      if (wrapper && wrapper.contains(target)) return;
      closeAccountDropdown();
    };
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickAway);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickAway);
    };
  }, [showAccountDropdown]);

  useEffect(() => {
    if (!showAccountDropdown) return;
    const dropdown = dropdownRef.current;
    if (!dropdown) return;
    const focusTarget = dropdown.querySelector<HTMLElement>("button:not([disabled])");
    focusTarget?.focus();
  }, [showAccountDropdown, availableAccounts.length]);

  const logoSize = size === "compact" ? 23 : 28;
  if (actionMode) {
    return (
      <div className={wrapperClasses}>
        <div
          className={heroButtonClasses}
          role="group"
          aria-label="Wallet actions"
          onMouseLeave={handleActionMouseLeave}
        >
          <div className={styles.actionGroup}>
            <button
              type="button"
              className={styles.actionMain}
              onClick={handleSwitchClick}
              onKeyDown={handleSwitchKeyDown}
              disabled={heroButtonDisabled}
              ref={switchButtonRef}
              aria-haspopup="true"
              aria-expanded={showAccountDropdown}
              aria-controls={showAccountDropdown ? dropdownPanelId : undefined}
            >
              <span className={styles.iconBadge} aria-hidden>
                <ZephLogo size={logoSize} />
              </span>
              <span className={styles.actionLabel}>
                <span className={styles.actionLabelText}>Switch wallet</span>
                <span aria-hidden className={styles.actionChevron}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" fill="currentColor" focusable="false">
                    <path d="M297.4 470.6C309.9 483.1 330.2 483.1 342.7 470.6L534.7 278.6C547.2 266.1 547.2 245.8 534.7 233.3C522.2 220.8 501.9 220.8 489.4 233.3L320 402.7L150.6 233.4C138.1 220.9 117.8 220.9 105.3 233.4C92.8 245.9 92.8 266.2 105.3 278.7L297.3 470.7z" />
                  </svg>
                </span>
              </span>
            </button>
            <button
              type="button"
              className={styles.actionDisconnect}
              onClick={handleDisconnect}
              onKeyDown={handleDisconnectKeyDown}
              disabled={heroButtonDisabled}
              aria-label="Disconnect wallet"
            >
              <svg
                aria-hidden
                className={styles.disconnectIcon}
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 640 640"
                focusable="false"
              >
                <path
                  d="M320 96v224m111.2-145.6A176 176 0 1 1 208 174.4"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.85)"
                  strokeWidth="52"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
          <span className="sr-only">{heroStatusAnnouncement}</span>
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapperRef} className={wrapperClasses}>
      <button
        ref={baseButtonRef}
        className={heroButtonClasses}
        onClick={handleClick}
        onMouseEnter={handleHoverActivate}
        onMouseLeave={handleBaseMouseLeave}
        disabled={heroButtonDisabled}
        aria-haspopup="true"
        aria-expanded={showAccountDropdown}
        aria-controls={showAccountDropdown ? dropdownPanelId : undefined}
      >
        <span className={styles.iconBadge} aria-hidden>
          <ZephLogo size={logoSize} />
        </span>
        <span className={styles.layout}>
          <span className={styles.statusLight} aria-hidden>
            <span className={zephyrDotClasses} />
          </span>
          <span className={styles.copy}>
            <span className={styles.title}>{heroTitleText}</span>
            <span className={styles.statusLine} aria-hidden>
              <span className={styles.statusText}>{heroActionDisplay}</span>
            </span>
          </span>
        </span>
        <span className="sr-only">{heroStatusAnnouncement}</span>
      </button>
      {showAccountDropdown ? (
        <div className={styles.dropdownContainer}>
          <div
            id={dropdownPanelId}
            ref={dropdownRef}
            className={styles.dropdownPanel}
            role="menu"
            aria-labelledby={undefined}
          >
            <div className={styles.dropdownBody}>
              {dropdownError ? (
                <div className={styles.dropdownError} role="alert">
                  {dropdownError}
                </div>
              ) : null}
              {availableAccounts.length === 0 ? (
                <p className={styles.dropdownEmpty}>No Zephyr Lite accounts found.</p>
              ) : (
                <ul className={styles.accountList}>
                  {availableAccounts.map((address) => {
                    const isActive = address === primaryAccount;
                    const isBusy = switchingAddress === address;
                    const disableOthers = Boolean(switchingAddress && switchingAddress !== address);
                    const buttonClasses = [
                      styles.accountButton,
                      isActive ? styles.accountButtonActive : null,
                      isBusy ? styles.accountButtonLoading : null,
                    ]
                      .filter(Boolean)
                      .join(" ");
                    const summary = walletSummaries.get(address);
                    const assetRows = summary?.assets ?? [];
                    const totalUsdLabel = summary?.totalUsdLabel ?? "—";

                    return (
                      <li key={address} className={styles.accountListItem}>
                        <button
                          type="button"
                          className={buttonClasses}
                          onClick={() => {
                            void handleAccountSelect(address);
                          }}
                          disabled={isActive || disableOthers || isBusy}
                          aria-current={isActive ? "true" : undefined}
                          aria-label={
                            isActive
                              ? `${formatAddress(address)} is the active wallet`
                              : `Switch to wallet ${formatAddress(address)}`
                          }
                          role="menuitem"
                        >
                          <div className={styles.accountHeader}>
                            <span className={styles.accountAlias}>{formatAddress(address)}</span>
                            <span className={styles.accountTotalValue}>{totalUsdLabel}</span>
                          </div>
                          <div className={styles.assetTable}>
                            {assetRows.length > 0 ? (
                              <>
                                <div className={styles.assetGrid}>
                                  {assetRows.map((asset) => (
                                    <div key={asset.ticker} className={styles.assetCell}>
                                      {asset.amountLabel} {asset.label}
                                    </div>
                                  ))}
                                </div>
                              </>
                            ) : (
                              <div className={styles.assetEmpty}>
                                {isActive ? "No balances reported" : "Balances will appear after switching"}
                              </div>
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
