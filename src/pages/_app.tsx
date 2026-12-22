import type { AppProps } from 'next/app';
import { ThemeProvider } from 'next-themes';
import Layout from '@/components/Layout';
import '@/styles/globals.css';
import '@/styles/story.css';
import '@/styles/ink.css';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { AppearanceProvider } from '@/components/AppearanceProvider';

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  useEffect(() => {
    const handleRouteChange = () => {
      document.getElementById('container')?.scrollTo(0, 0);
    };
    router.events.on('routeChangeComplete', handleRouteChange);
    return () => {
      router.events.off('routeChangeComplete', handleRouteChange);
    };
  }, [router.events]);

  return (
    <ThemeProvider attribute='class' defaultTheme='light'>
      <AppearanceProvider>
        <Layout>
          <Component {...pageProps} />
        </Layout>
      </AppearanceProvider>
    </ThemeProvider>
  );
}
