import Link from "next/link";
import { useRouter } from "next/router";
import type { ReactNode } from "react";

import ZephyrHeroButton from "@/components/extension/ZephyrHeroButton";
import { useZephyrConnectionContext } from "@/context/ZephyrConnectionContext";

type NavLink = {
  href: string;
  label: string;
};

const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/extension-connect", label: "Extension Connect" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/activity", label: "Activity" },
];

export default function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const connection = useZephyrConnectionContext();

  const {
    providerReady,
    extensionDetected,
    isConnected,
    connecting,
    pendingAction,
    heroButtonLabel,
    heroButtonDisabled,
    onConnect,
    onDisconnect,
    accounts,
    primaryAccount,
    balances,
    onSwitchAccount,
    connectedAccountLabel,
    autoConnectEnabled,
    toggleAutoConnect,
  } = connection;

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

  return (
    <div className="app-shell">
      <header className="app-shell__header">
        <div className="app-shell__brand">
          <Link href="/" className="app-shell__logo">
            Zephyr Lite Demo
          </Link>
          <nav className="app-shell__nav" aria-label="Main navigation">
            {NAV_LINKS.map((link) => {
              const active = router.pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={active ? "app-shell__nav-link is-active" : "app-shell__nav-link"}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="app-shell__cta">
          <label className="app-shell__auto-connect">
            <input
              type="checkbox"
              checked={autoConnectEnabled}
              onChange={toggleAutoConnect}
              className="app-shell__auto-checkbox"
            />
            <span>Auto connect</span>
          </label>
          <ZephyrHeroButton
            {...heroButtonProps}
            accounts={accounts}
            primaryAccount={primaryAccount}
            balances={balances}
            onSwitchAccount={onSwitchAccount}
            size="compact"
          />
        </div>
      </header>
      <main className="app-shell__main">{children}</main>
    </div>
  );
}
