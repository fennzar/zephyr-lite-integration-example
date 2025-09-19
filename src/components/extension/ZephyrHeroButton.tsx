import { type KeyboardEvent, type MouseEvent, useEffect, useRef, useState } from "react";

import { ZephLogo } from "@/components/icons/svgs";

import type { HeroButtonBaseProps, ConnectionState } from "./heroButtonTypes";
import styles from "./ZephyrHeroButton.module.css";

export type ZephyrHeroButtonProps = HeroButtonBaseProps;

export default function ZephyrHeroButton({
  providerReady,
  extensionDetected,
  isConnected,
  connecting,
  pendingAction,
  heroButtonDisabled,
  heroSubStatus,
  size = 'tall',
  onConnect,
  onDisconnect,
}: ZephyrHeroButtonProps) {
  const [showActions, setShowActions] = useState(false);
  const [transitioningOut, setTransitioningOut] = useState(false);
  const actionRevealTimeoutRef = useRef<number | null>(null);

  const connectionState: ConnectionState = isConnected
    ? "connected"
    : providerReady
    ? "ready"
    : extensionDetected
    ? "extension"
    : "offline";

  const actionMode = isConnected && showActions;

  const heroButtonClasses = [
    styles.root,
    size === "compact" ? styles.sizeCompact : null,
    isConnected && !actionMode ? styles.stateConnected : null,
    !providerReady ? styles.stateProviderOffline : null,
    actionMode ? styles.modeAction : null,
    transitioningOut && !actionMode ? styles.transitioningOut : null,
  ]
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
  const heroActionDisplay = `${heroActionLabel.toUpperCase()}`;

  const dotStateClass: Record<ConnectionState, string> = {
    connected: styles.statusDotConnected,
    ready: styles.statusDotReady,
    extension: styles.statusDotExtension,
    offline: styles.statusDotOffline,
  };

  const zephyrDotClasses = [
    styles.statusDot,
    dotStateClass[connectionState],
    indicatorBusy ? styles.statusDotBusy : null,
  ]
    .filter(Boolean)
    .join(" ");

  const heroStatusAnnouncement = actionMode
    ? "Switch wallet mode. Activate the red button to disconnect or click the main area to choose another wallet."
    : `Connection status: ${heroConnectionDescriptor}. Next action: ${heroActionLabel}.`;

  useEffect(() => {
    if (!isConnected || connecting || heroButtonDisabled) {
      setShowActions(false);
    }
  }, [isConnected, connecting, heroButtonDisabled]);

  useEffect(() => {
    if (!actionMode) return;

    const timeoutId = window.setTimeout(() => {
      setShowActions(false);
    }, 3000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [actionMode]);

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
    if (heroButtonDisabled || connecting || !isConnected || actionMode) {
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

  const handleClick = () => {
    if (heroButtonDisabled) return;
    if (isConnected) {
      if (!showActions) {
        scheduleActionReveal(0);
        return;
      }
      triggerSwitch();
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
    setShowActions(false);
  };

  const triggerSwitch = () => {
    if (heroButtonDisabled) return;
    cancelPendingReveal();
    setShowActions(false);
    void onConnect();
  };

  const triggerDisconnect = () => {
    if (heroButtonDisabled) return;
    cancelPendingReveal();
    setShowActions(false);
    void onDisconnect();
  };

  const handleSwitchClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    triggerSwitch();
  };

  const handleSwitchKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.stopPropagation();
      triggerSwitch();
    }
  };

  const handleDisconnect = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    triggerDisconnect();
  };

  const handleDisconnectKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.stopPropagation();
      triggerDisconnect();
    }
  };

  const logoSize = size === 'compact' ? 23 : 28;
  if (actionMode) {
    return (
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
          >
            <span className={styles.iconBadge} aria-hidden>
              <ZephLogo size={logoSize} />
            </span>
            <span className={styles.actionLabel}>
              <span className={styles.actionLabelText}>Switch wallet</span>
              <span aria-hidden className={styles.actionChevron}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 640 640"
                  fill="currentColor"
                  focusable="false"
                >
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
    );
  }

  return (
    <button
      className={heroButtonClasses}
      onClick={handleClick}
      onMouseEnter={handleHoverActivate}
      onMouseLeave={handleBaseMouseLeave}
      disabled={heroButtonDisabled}
    >
      <span className={styles.iconBadge} aria-hidden>
        <ZephLogo size={logoSize} />
      </span>
      <span className={styles.layout}>
        <span className={styles.statusLight} aria-hidden>
          <span className={zephyrDotClasses} />
        </span>
        <span className={styles.copy}>
          <span className={styles.title}>Zephyr Lite</span>
          <span className={styles.statusLine} aria-hidden>
            <span className={styles.statusText}>{heroActionDisplay}</span>
          </span>
        </span>
      </span>
      <span className="sr-only">{heroStatusAnnouncement}</span>
    </button>
  );
}
