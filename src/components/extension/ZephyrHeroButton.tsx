import { type KeyboardEvent, type MouseEvent, useEffect, useRef, useState } from "react";

import { ZephLogo } from "@/components/icons/svgs";

import type { HeroButtonBaseProps, ConnectionState } from "./heroButtonTypes";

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
    "hero__button",
    "hero__button--variant-zephyr-lite",
    isConnected && !actionMode ? "hero__button--connected" : null,
    !isConnected ? "hero__button--disconnected" : null,
    providerReady ? "hero__button--provider-ready" : "hero__button--provider-offline",
    size === 'compact' ? 'hero__button--compact' : null,
    actionMode ? 'hero__button--action' : null,
    transitioningOut && !actionMode ? 'hero__button--transitioning-out' : null,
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

  const zephyrDotClasses = [
    "hero__button-dot",
    `hero__button-dot--${connectionState}`,
    indicatorBusy ? "hero__button-dot--busy" : null,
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
        <span aria-hidden className="hero__button-action-wipe" />
        <div className="hero__button-group">
          <button
            type="button"
            className={"hero__button-main-btn"}
            onClick={handleSwitchClick}
            onKeyDown={handleSwitchKeyDown}
            disabled={heroButtonDisabled}
          >
            <span className="button__icon" aria-hidden>
              <ZephLogo size={logoSize} />
            </span>
            <span className="hero__button-action-text">Switch wallet</span>
          </button>
          <button
            type="button"
            className="hero__button-disconnect"
            onClick={handleDisconnect}
            onKeyDown={handleDisconnectKeyDown}
            disabled={heroButtonDisabled}
            aria-label="Disconnect wallet"
          >
            <svg
              aria-hidden
              className="hero__button-disconnect-icon"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 640 640"
              focusable="false"
            >
              <path
                d="M352 64C352 46.3 337.7 32 320 32C302.3 32 288 46.3 288 64L288 320C288 337.7 302.3 352 320 352C337.7 352 352 337.7 352 320L352 64zM210.3 162.4C224.8 152.3 228.3 132.3 218.2 117.8C208.1 103.3 188.1 99.8 173.6 109.9C107.4 156.1 64 233 64 320C64 461.4 178.6 576 320 576C461.4 576 576 461.4 576 320C576 233 532.6 156.1 466.3 109.9C451.8 99.8 431.9 103.3 421.7 117.8C411.5 132.3 415.1 152.2 429.6 162.4C479.4 197.2 511.9 254.8 511.9 320C511.9 426 425.9 512 319.9 512C213.9 512 128 426 128 320C128 254.8 160.5 197.1 210.3 162.4z"
                fill="currentColor"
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
      <span className="button__icon" aria-hidden>
        <ZephLogo size={logoSize} />
      </span>
      <span className="hero__button-lines">
        <span className="hero__button-light" aria-hidden>
          <span className={zephyrDotClasses} />
        </span>
        <span className="hero__button-copy">
          <span className="hero__button-title">Zephyr Lite</span>
          <span className="hero__button-line hero__button-line--status" aria-hidden>
            <span className="hero__button-status-text">{heroActionDisplay}</span>
          </span>
        </span>
      </span>
      <span className="sr-only">{heroStatusAnnouncement}</span>
    </button>
  );
}
