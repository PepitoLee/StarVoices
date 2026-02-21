'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { AudioFeed } from '@/components/feed/AudioFeed';
import { BottomNav } from '@/components/layout/BottomNav';
import { useSuperAppBridge } from '@/hooks/use-super-app-bridge';
import { Headphones } from 'lucide-react';

export default function HomePage() {
  const { isAuthenticated, isLoading, loadFromStorage } = useAuthStore();
  const { isInWebView, requestClose } = useSuperAppBridge();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    loadFromStorage();
    setMounted(true);
  }, [loadFromStorage]);

  if (!mounted || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-light">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className={isInWebView ? 'pb-20' : 'pb-[calc(5rem+env(safe-area-inset-bottom))]'}>
        <AudioFeed />
        <BottomNav />
      </div>
    );
  }

  // Not authenticated: show "open from Padres 3.0" screen
  async function handleDevLogin() {
    try {
      const res = await fetch('/api/auth/dev-login', { method: 'POST' });
      if (!res.ok) return;
      const data = await res.json();
      useAuthStore.getState().setAuth(data.token, data.user);
    } catch {
      // silently fail
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background-light">
      <div className="max-w-sm w-full text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-primary to-dark rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Headphones size={36} className="text-white" />
        </div>
        <h1 className="text-2xl font-bold text-dark mb-2">StarbizVoice</h1>
        <p className="text-gray-500 mb-8">
          Para acceder a StarbizVoice, abre la aplicacion desde{' '}
          <span className="font-semibold text-primary">Padres 3.0</span>
        </p>
        {isInWebView && (
          <button
            onClick={requestClose}
            className="w-full bg-primary text-white font-semibold py-4 px-6 rounded-xl active:scale-95 transition-transform"
          >
            Volver a Starbiz
          </button>
        )}
        {process.env.NODE_ENV === 'development' && (
          <button
            onClick={handleDevLogin}
            className="w-full mt-4 bg-amber-500 text-white font-semibold py-3 px-6 rounded-xl active:scale-95 transition-transform text-sm"
          >
            Dev Login (solo desarrollo)
          </button>
        )}
      </div>
    </div>
  );
}
