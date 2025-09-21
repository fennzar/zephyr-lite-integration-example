import { createContext, useContext, type ReactNode } from "react";

import { useZephyrConnection } from "@/hooks/useZephyrConnection";

type ZephyrConnectionValue = ReturnType<typeof useZephyrConnection>;

const ZephyrConnectionContext = createContext<ZephyrConnectionValue | null>(null);

export function ZephyrConnectionProvider({ children }: { children: ReactNode }) {
  const connection = useZephyrConnection();
  return <ZephyrConnectionContext.Provider value={connection}>{children}</ZephyrConnectionContext.Provider>;
}

export function useZephyrConnectionContext() {
  const ctx = useContext(ZephyrConnectionContext);
  if (!ctx) {
    throw new Error("useZephyrConnectionContext must be used within a ZephyrConnectionProvider");
  }
  return ctx;
}

