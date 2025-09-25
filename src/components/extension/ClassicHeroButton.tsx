import { ZephLogo } from "@/components/icons/svgs";

import type { HeroButtonBaseProps, ConnectionState } from "./heroButtonTypes";

export type ClassicHeroButtonProps = HeroButtonBaseProps;

export default function ClassicHeroButton({
  providerReady,
  extensionDetected,
  isConnected,
  connecting,
  pendingAction,
  heroButtonLabel,
  heroButtonDisabled,
  heroSubStatus,
  size = "tall",
  onConnect,
  onDisconnect,
}: ClassicHeroButtonProps) {
  const connectionState: ConnectionState = isConnected
    ? "connected"
    : providerReady
      ? "ready"
      : extensionDetected
        ? "extension"
        : "offline";

  const heroButtonClasses = [
    "hero__button",
    "button",
    isConnected ? "hero__button--connected" : "hero__button--disconnected",
    providerReady ? "hero__button--provider-ready" : "hero__button--provider-offline",
    !isConnected ? "hero__button--variant-c" : null,
    size === "compact" ? "hero__button--compact" : null,
  ]
    .filter(Boolean)
    .join(" ");

  const actionLabel = connecting
    ? pendingAction === "disconnect"
      ? "Disconnecting…"
      : "Connecting…"
    : providerReady
      ? isConnected
        ? "Disconnect"
        : "Connect"
      : extensionDetected
        ? "Connect"
        : "Enable";

  const connectionDescriptor = connecting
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

  const handleClick = () => {
    if (heroButtonDisabled) return;
    if (isConnected) {
      onDisconnect && void onDisconnect();
    } else {
      onConnect && void onConnect();
    }
  };

  const primaryLabel = heroButtonLabel;
  const secondaryLabel = heroSubStatus;
  const srAnnouncement = `Connection status: ${connectionDescriptor}. Next action: ${actionLabel}.`;

  return (
    <button className={heroButtonClasses} onClick={handleClick} disabled={heroButtonDisabled}>
      <span className="button__icon" aria-hidden>
        <ZephLogo size={size === "compact" ? 23 : 28} />
      </span>
      <span className="hero__button-text">
        <span className="hero__button-label">{primaryLabel}</span>
        {secondaryLabel && <span className="hero__button-subtext">{secondaryLabel}</span>}
      </span>
      <span className="hero__button-indicator" aria-hidden title={actionLabel} data-state={connectionState} />
      <span className="sr-only">{srAnnouncement}</span>
    </button>
  );
}
