import type { AppProps } from 'next/app';

import '@/styles/globals.css';
import 'zephyr-lite-react/styles/index.css';
import 'zephyr-lite-react/index.css';

import AppLayout from "@/components/layout/AppLayout";
import { ZephyrConnectionProvider } from "@/context/ZephyrConnectionContext";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <ZephyrConnectionProvider>
      <AppLayout>
        <Component {...pageProps} />
      </AppLayout>
    </ZephyrConnectionProvider>
  );
}
