export type PendingAction = "connect" | "disconnect" | null;

export type HeroButtonBaseProps = {
  providerReady: boolean;
  extensionDetected: boolean;
  isConnected: boolean;
  connecting: boolean;
  pendingAction: PendingAction;
  heroButtonLabel: string;
  heroButtonDisabled: boolean;
  heroSubStatus: string | null;
  onConnect: () => void | Promise<void>;
  onDisconnect: () => void | Promise<void>;
  size?: 'tall' | 'compact';
};

export type ConnectionState = "connected" | "ready" | "extension" | "offline";
