'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuth } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const code = searchParams.get('code');
    const errorParam = searchParams.get('error');

    if (errorParam) {
      setError(
        errorParam === 'session_expired'
          ? 'Tu sesion ha expirado. Vuelve a abrir la app.'
          : 'Error de autenticacion.'
      );
      setIsLoading(false);
      return;
    }

    if (!code) {
      setError('No se proporciono un codigo de acceso. Abre la app desde Padres 3.0.');
      setIsLoading(false);
      return;
    }

    async function authenticate() {
      try {
        const response = await fetch('/api/auth/exchange', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code }),
        });

        if (!response.ok) {
          const data = await response.json();
          setError(data.error || 'Codigo invalido o expirado.');
          setIsLoading(false);
          return;
        }

        const { token, user } = await response.json();
        setAuth(token, user);
        router.replace('/');
      } catch {
        setError('Error de conexion. Verifica tu internet.');
        setIsLoading(false);
      }
    }

    authenticate();
  }, [searchParams, router, setAuth]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-background-light">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">!</span>
          </div>
          <h1 className="text-2xl font-bold text-dark mb-2">Error de autenticacion</h1>
          <p className="text-gray-500 mb-8">{error}</p>
          <button
            onClick={() => {
              if (typeof window !== 'undefined' && window.ReactNativeWebView) {
                window.ReactNativeWebView.postMessage(
                  JSON.stringify({ type: 'CLOSE' })
                );
              }
            }}
            className="w-full bg-primary text-white font-semibold py-4 px-6 rounded-xl active:scale-95 transition-transform"
          >
            Cerrar
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-light">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-dark mb-2">StarbizVoice</h1>
          <p className="text-gray-500">Iniciando sesion...</p>
          <div className="mt-6 w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  return null;
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background-light">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <AuthCallbackContent />
    </Suspense>
  );
}
