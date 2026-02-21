# STARBIZ ACADEMY - Guia de Desarrollo de Mini Apps

> **Protocolo oficial para crear Mini Apps compatibles con el ecosistema Starbiz**
> Ultima actualizacion: Febrero 2026
> Version: 2.0

---

## Tabla de Contenidos

1. [Vision General](#1-vision-general)
2. [Requisitos Tecnicos](#2-requisitos-tecnicos)
3. [Autenticacion](#3-autenticacion) (CRITICO)
4. [WebView Bridge](#4-webview-bridge)
5. [Notificaciones Push](#5-notificaciones-push)
6. [Layout, Safe Areas y UI](#6-layout-safe-areas-y-ui)
7. [Seguridad y Headers](#7-seguridad-y-headers)
8. [Responsive Design](#8-responsive-design)
9. [Variables de Entorno](#9-variables-de-entorno)
10. [Estructura del Proyecto](#10-estructura-del-proyecto)
11. [Registro y Publicacion](#11-registro-y-publicacion)
12. [Checklist de Publicacion](#12-checklist-de-publicacion)
13. [Troubleshooting](#13-troubleshooting)

---

## 1. Vision General

### Que es una Mini App

Una Mini App es una **Progressive Web App (PWA)** construida con Next.js que se ejecuta dentro de un WebView en las super apps nativas de Starbiz (Padres 3.0 y CEO Junior). Las mini apps NO son aplicaciones independientes: dependen de la super app para autenticacion, notificaciones push, y navegacion.

### Arquitectura

```
┌─────────────────────────────────────────────────────────────────┐
│                    SUPER APP (React Native + Expo)               │
│                                                                  │
│  ┌──────────────┐   ┌──────────────┐   ┌───────────────────┐   │
│  │ Padres 3.0   │   │ CEO Junior   │   │ SafeAreaProvider  │   │
│  │ (Padres)     │   │ (Juniors)    │   │ + Notifications   │   │
│  └──────┬───────┘   └──────┬───────┘   └───────────────────┘   │
│         │                   │                                    │
│         └───────┬───────────┘                                    │
│                 │                                                │
│     ┌───────────┴───────────┐                                   │
│     │  MiniAppWebView.tsx   │  ← Maneja safe areas, auth code,  │
│     │  + useMiniAppBridge   │    notificaciones push, mensajes   │
│     └───────────┬───────────┘                                   │
└─────────────────┼───────────────────────────────────────────────┘
                  │
        ┌─────────┴─────────┐
        │   Bridge Layer    │  window.ReactNativeWebView.postMessage()
        │  (postMessage)    │  window.receiveFromApp()
        └─────────┬─────────┘
                  │
┌─────────────────┼───────────────────────────────────────────────┐
│                 │              PWA MINI APP (Next.js 14)         │
│     ┌───────────┴───────────┐                                   │
│     │  /auth/callback       │  ← Punto de entrada obligatorio   │
│     │  Intercambio de code  │                                   │
│     └───────────┬───────────┘                                   │
│                 │                                                │
│     ┌───────────┴───────────┐                                   │
│     │  (authenticated)/     │  ← Contenido protegido            │
│     │  Tu aplicacion aqui   │                                   │
│     └───────────────────────┘                                   │
└─────────────────────────────────────────────────────────────────┘
```

### Reglas Fundamentales

| # | Regla | Consecuencia si se viola |
|---|-------|--------------------------|
| 1 | La mini app **NUNCA** tiene login propio | Rechazo en revision |
| 2 | Tokens se almacenan en **`sessionStorage`** (NUNCA `localStorage`) | Rechazo en revision |
| 3 | **NO** agregar padding de safe-area del dispositivo | UI rota (doble padding) |
| 4 | **TODA** query a DB filtra por `user_id` del token | Fuga de datos entre familias |
| 5 | Notificaciones push van via **bridge**, no directamente | No funcionaran |

---

## 2. Requisitos Tecnicos

### Stack Obligatorio

| Componente | Tecnologia | Version |
|------------|------------|---------|
| Framework | Next.js (App Router) | 14.x |
| Lenguaje | TypeScript | 5.x |
| Estilos | Tailwind CSS | 3.x |
| Estado | Zustand | 4.x |
| JWT | jose | 5.x |
| PWA | next-pwa | 5.x |
| Iconos | lucide-react | (recomendado) |

### Dependencias Minimas (`package.json`)

```json
{
  "dependencies": {
    "next": "14.2.18",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "jose": "^5.9.6",
    "zustand": "^4.5.5",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.5.4",
    "lucide-react": "^0.447.0"
  },
  "devDependencies": {
    "next-pwa": "^5.6.0",
    "tailwindcss": "^3.4.14",
    "typescript": "^5.0.0",
    "@types/react": "^18.0.0",
    "@types/node": "^20.0.0"
  }
}
```

> Si tu mini app usa base de datos propia, agrega `@supabase/supabase-js` (recomendado) u otro ORM.

### Despliegue

- **Hosting**: Vercel (recomendado) u otro compatible con Next.js
- **Dominio**: `[tu-app].starbizacademy.com` (subdominio provisto por Starbiz)
- **SSL**: Obligatorio (HTTPS)
- **CI/CD**: Auto-deploy desde `main` branch

---

## 3. Autenticacion

> **SECCION CRITICA** - Estudiar cuidadosamente antes de implementar.

### 3.1 Flujo Completo

```
Usuario toca mini-app en super app
        │
        ▼
┌───────────────────────┐
│ 1. Super app genera   │  POST hub.starbizacademy.com/api/auth/mini-app-code
│    codigo temporal     │  Authorization: Bearer {accessToken}
│    (expira en 60s)     │  Body: { mini_app_id: "tu-mini-app" }
└───────────┬───────────┘
            │
            ▼
┌───────────────────────┐
│ 2. Super app abre     │  https://tu-app.starbizacademy.com/auth/callback?code=mac_xxxx
│    WebView con URL    │
└───────────┬───────────┘
            │
            ▼
┌───────────────────────┐
│ 3. Tu mini app recibe │  /auth/callback page.tsx
│    el code por URL    │  const code = searchParams.get('code')
└───────────┬───────────┘
            │
            ▼
┌───────────────────────┐
│ 4. Tu API intercambia │  POST /api/auth/exchange
│    code con Hub       │  → Hub Central valida el code
│    Central            │  ← Retorna datos del usuario
└───────────┬───────────┘
            │
            ▼
┌───────────────────────┐
│ 5. Tu API genera JWT  │  HS256, expira en 1 hora
│    local y responde   │  Claims: sub, family_id, first_name, role, mini_app
└───────────┬───────────┘
            │
            ▼
┌───────────────────────┐
│ 6. Cliente almacena   │  sessionStorage.setItem('auth_token', token)
│    en sessionStorage  │  sessionStorage.setItem('user', JSON.stringify(user))
└───────────┬───────────┘
            │
            ▼
┌───────────────────────┐
│ 7. Redirigir a home   │  router.replace('/')
│    → Sesion activa    │
└───────────────────────┘
```

### 3.2 Datos del Usuario Recibidos de Hub Central

Cuando tu API intercambia el codigo con Hub Central (`/api/auth/mini-app-exchange`), recibes:

```typescript
// Response de Hub Central
{
  user: {
    id: string,          // UUID del usuario en Hub Central
    familyId: string,    // UUID de la familia
    firstName: string,   // Nombre
    lastName: string,    // Apellido
    email: string | null,// Email (puede ser null en juniors)
    code: string,        // Codigo familiar (ver formato abajo)
    role: string,        // "parent" o "student"
  }
}
```

### 3.3 Codigos Familiares y Validacion

| Super App | Formato del codigo | Audiencia |
|-----------|-------------------|-----------|
| Padres 3.0 | `P-XXXXXXXX` | Solo padres |
| CEO Junior | `E-XXXXXXXX` o `STAR-JUN-XXXXXX` | Solo adolescentes |

**Tu mini app DEBE validar el prefijo del codigo** segun su audiencia target:

```typescript
// Para mini apps de PADRES:
if (!userData.code?.startsWith('P-')) {
  return NextResponse.json(
    { error: 'Este codigo no es valido para esta aplicacion' },
    { status: 403 }
  );
}

// Para mini apps de JUNIORS:
if (!userData.code?.startsWith('E-') && !userData.code?.startsWith('STAR-JUN-')) {
  return NextResponse.json(
    { error: 'Este codigo no es valido para esta aplicacion' },
    { status: 403 }
  );
}
```

### 3.4 Implementacion: `/api/auth/exchange/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { createToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const HUB_CENTRAL_API = process.env.HUB_CENTRAL_API_URL;
const MINI_APP_ID = process.env.MINI_APP_ID || 'tu-mini-app';

export async function POST(request: NextRequest) {
  try {
    const { code } = await request.json();

    if (!code) {
      return NextResponse.json({ error: 'Codigo requerido' }, { status: 400 });
    }

    // Intercambiar codigo con Hub Central
    const hubResponse = await fetch(`${HUB_CENTRAL_API}/auth/mini-app-exchange`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Mini-App-Id': MINI_APP_ID,  // OBLIGATORIO: identifica tu mini app
      },
      body: JSON.stringify({ code }),
    });

    if (!hubResponse.ok) {
      const errorData = await hubResponse.json().catch(() => ({}));
      return NextResponse.json(
        { error: errorData.message || 'Codigo invalido o expirado' },
        { status: 401 }
      );
    }

    const hubData = await hubResponse.json();

    // Mapear datos de Hub Central (camelCase → snake_case)
    const userData = {
      id: hubData.user.id,
      family_id: hubData.user.familyId,
      first_name: hubData.user.firstName,
      last_name: hubData.user.lastName,
      email: hubData.user.email || null,
      code: hubData.user.code,
      role: hubData.user.role,  // 'parent' o 'student'
    };

    // VALIDAR codigo segun tu audiencia (ejemplo para padres)
    if (!userData.code?.startsWith('P-')) {
      return NextResponse.json(
        { error: 'Este codigo no es valido para esta aplicacion' },
        { status: 403 }
      );
    }

    // [OPCIONAL] Upsert usuario en tu base de datos local
    // const { data: user } = await supabase
    //   .from('users')
    //   .upsert({ external_id: userData.id, ... }, { onConflict: 'external_id' })
    //   .select().single();

    // Generar JWT local (1 hora)
    const token = await createToken({
      sub: userData.id,  // o user.id si usas DB local
      family_id: userData.family_id,
      first_name: userData.first_name,
      last_name: userData.last_name,
      email: userData.email,
      code: userData.code,
      role: userData.role,
      mini_app: MINI_APP_ID,
    });

    return NextResponse.json({
      token,
      user: {
        id: userData.id,
        firstName: userData.first_name,
        lastName: userData.last_name,
        email: userData.email,
        code: userData.code,
        familyId: userData.family_id,
      },
    });
  } catch (error) {
    console.error('Auth exchange error:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
```

### 3.5 Implementacion: `/lib/auth.ts`

```typescript
import { SignJWT, jwtVerify } from 'jose';
import { NextRequest, NextResponse } from 'next/server';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'default-secret-change-in-production-min-32-chars'
);

export interface TokenPayload {
  sub: string;          // ID del usuario
  family_id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  code: string;
  role: string;         // 'parent' | 'student'
  mini_app: string;
  iat: number;
  exp: number;
}

export async function createToken(
  payload: Omit<TokenPayload, 'iat' | 'exp'>
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('1h')  // Expira en 1 hora
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as TokenPayload;
  } catch {
    return null;
  }
}

// Extraer auth de request (para API routes)
export async function getAuthFromRequest(
  request: NextRequest
): Promise<TokenPayload | null> {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return verifyToken(authHeader.substring(7));
}

// Responses estandar
export function unauthorizedResponse(message = 'No autorizado') {
  return NextResponse.json({ error: message }, { status: 401 });
}

export function forbiddenResponse(message = 'Acceso denegado') {
  return NextResponse.json({ error: message }, { status: 403 });
}
```

### 3.6 Implementacion: Auth Store (Zustand + `sessionStorage`)

```typescript
// stores/auth-store.ts
import { create } from 'zustand';

interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  code: string;
  familyId: string;
  avatarUrl?: string;
}

interface AuthState {
  token: string | null;
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (token: string, user: UserProfile) => void;
  clearAuth: () => void;
  loadFromStorage: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setAuth: (token, user) => {
    // OBLIGATORIO: usar sessionStorage, NUNCA localStorage
    sessionStorage.setItem('auth_token', token);
    sessionStorage.setItem('user', JSON.stringify(user));
    set({ token, user, isAuthenticated: true, isLoading: false });
  },

  clearAuth: () => {
    sessionStorage.removeItem('auth_token');
    sessionStorage.removeItem('user');
    set({ token: null, user: null, isAuthenticated: false, isLoading: false });
  },

  loadFromStorage: () => {
    try {
      const token = sessionStorage.getItem('auth_token');
      const userStr = sessionStorage.getItem('user');

      if (token && userStr) {
        const user = JSON.parse(userStr) as UserProfile;
        set({ token, user, isAuthenticated: true, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },
}));
```

### 3.7 Implementacion: Auth Callback Page

```typescript
// app/auth/callback/page.tsx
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

    // Manejar errores (ej: session_expired)
    if (errorParam) {
      setError(
        errorParam === 'session_expired'
          ? 'Tu sesion ha expirado. Vuelve a abrir la app.'
          : 'Error de autenticacion.'
      );
      setIsLoading(false);
      return;
    }

    // Sin codigo = acceso directo no permitido
    if (!code) {
      setError('No se proporciono un codigo de acceso. Abre la app desde la super app.');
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

  // UI de error con boton para cerrar WebView
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center">
          <h1 className="text-2xl font-bold mb-2">Error de autenticacion</h1>
          <p className="text-slate-500 mb-8">{error}</p>
          <button
            onClick={() => {
              // IMPORTANTE: Notificar a la super app para cerrar el WebView
              if (window.ReactNativeWebView) {
                window.ReactNativeWebView.postMessage(
                  JSON.stringify({ type: 'CLOSE' })
                );
              }
            }}
            className="w-full bg-primary text-white font-semibold py-4 px-6 rounded-xl"
          >
            Cerrar
          </button>
        </div>
      </div>
    );
  }

  // UI de carga
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Tu App</h1>
          <p className="text-slate-500">Iniciando sesion...</p>
          <div className="mt-6 w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  return null;
}

// Suspense boundary OBLIGATORIO para useSearchParams
export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>}>
      <AuthCallbackContent />
    </Suspense>
  );
}
```

### 3.8 Implementacion: useAuth Hook

```typescript
// hooks/use-auth.ts
'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';

export function useAuth() {
  const { token, user, isAuthenticated, isLoading, clearAuth } = useAuthStore();
  const router = useRouter();

  const logout = useCallback(() => {
    clearAuth();

    // Notificar a la super app
    if (typeof window !== 'undefined' && window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'LOGOUT' }));
    }

    router.replace('/auth/callback');
  }, [clearAuth, router]);

  return { token, user, isAuthenticated, isLoading, logout };
}

// Hook que redirige si no hay sesion
export function useRequireAuth() {
  const auth = useAuth();
  const router = useRouter();

  if (!auth.isLoading && !auth.isAuthenticated) {
    router.replace('/auth/callback?error=session_expired');
  }

  return auth;
}
```

### 3.9 Guard en API Routes

**TODAS** las API routes protegidas deben seguir este patron:

```typescript
// app/api/tu-recurso/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: NextRequest) {
  // 1. Verificar autenticacion
  const auth = await getAuthFromRequest(request);
  if (!auth) {
    return unauthorizedResponse();
  }

  // 2. OBLIGATORIO: Filtrar por usuario en TODA query
  const { data, error } = await supabase
    .from('tu_tabla')
    .select('*')
    .eq('user_id', auth.sub);  // ← SIEMPRE filtrar por auth.sub

  // 3. Headers anti-cache
  const response = NextResponse.json({ data });
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  return response;
}
```

### 3.10 Dev Login (Solo Desarrollo)

Para desarrollo local sin necesidad de la super app:

```typescript
// app/api/auth/dev-login/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  // SEGURIDAD: Solo funciona en localhost
  const host = request.headers.get('host') || '';
  if (!host.includes('localhost') && !host.includes('127.0.0.1')) {
    return NextResponse.json({ error: 'No disponible' }, { status: 403 });
  }

  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ error: 'Solo desarrollo' }, { status: 403 });
  }

  const token = await createToken({
    sub: 'dev_user_001',
    family_id: 'dev_family_001',
    first_name: 'Usuario',
    last_name: 'Demo',
    email: 'demo@example.com',
    code: 'P-DEV00001',  // Ajustar segun audiencia
    role: 'parent',
    mini_app: process.env.MINI_APP_ID || 'tu-mini-app',
  });

  return NextResponse.json({
    token,
    user: {
      id: 'dev_user_001',
      firstName: 'Usuario',
      lastName: 'Demo',
      email: 'demo@example.com',
      code: 'P-DEV00001',
      familyId: 'dev_family_001',
    },
  });
}
```

---

## 4. WebView Bridge

### 4.1 Como Funciona

La super app inyecta JavaScript en el WebView que crea un puente de comunicacion bidireccional:

- **Mini App → Super App**: `window.ReactNativeWebView.postMessage(JSON.stringify(message))`
- **Super App → Mini App**: La super app llama `window.receiveFromApp(message)` via `injectJavaScript`
- **Deteccion de WebView**: `typeof window !== 'undefined' && !!window.ReactNativeWebView`

### 4.2 Tipos de Mensaje

| Tipo | Direccion | Descripcion | Payload |
|------|-----------|-------------|---------|
| `BRIDGE_READY` | Mini → Super | Notifica que el bridge esta listo | — |
| `NOTIFICATION` | Mini → Super | Solicita push notification nativa | `{ title, message, miniAppId }` |
| `LOGOUT` | Mini → Super | Notifica cierre de sesion | — |
| `CLOSE` | Mini → Super | Solicita cerrar el WebView | — |
| `NAVIGATE` | Mini → Super | Solicita navegar en la super app | `{ path: string }` |
| `REFRESH` | Mini → Super | Solicita recarga del WebView | — |
| `USER_DATA` | Super → Mini | Envia datos del usuario | `{ user: User }` |
| `THEME` | Super → Mini | Envia tema (light/dark) | `{ mode: string }` |
| `DEEP_LINK` | Super → Mini | Navegar a ruta especifica | `{ path: string }` |

### 4.3 Implementacion: `useSuperAppBridge` Hook

**Copiar este hook en tu proyecto** — es la implementacion de referencia oficial:

```typescript
// hooks/use-super-app-bridge.ts
'use client';

import { useEffect, useState, useCallback } from 'react';

// Declaracion global del tipo Window
declare global {
  interface Window {
    ReactNativeWebView?: {
      postMessage: (message: string) => void;
    };
    receiveFromApp?: (message: BridgeMessage) => void;
  }
}

export type SuperAppMessageType =
  | 'NOTIFICATION'
  | 'LOGOUT'
  | 'NAVIGATE'
  | 'CLOSE'
  | 'REFRESH'
  | 'BRIDGE_READY';

export interface SuperAppMessage {
  type: SuperAppMessageType;
  payload?: Record<string, unknown>;
}

export interface BridgeMessage {
  type: 'USER_DATA' | 'THEME' | 'DEEP_LINK' | 'LOGOUT';
  payload?: Record<string, unknown>;
}

interface UseSuperAppBridgeOptions {
  onMessage?: (message: BridgeMessage) => void;
}

export function useSuperAppBridge(options: UseSuperAppBridgeOptions = {}) {
  const [isInWebView, setIsInWebView] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // Enviar mensaje a la super app
  const sendToSuperApp = useCallback((message: SuperAppMessage) => {
    if (typeof window !== 'undefined' && window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify(message));
    }
  }, []);

  // Enviar notificacion push via super app
  const sendNotification = useCallback((title: string, message: string) => {
    sendToSuperApp({
      type: 'NOTIFICATION',
      payload: { title, message, miniAppId: process.env.NEXT_PUBLIC_MINI_APP_ID },
    });
  }, [sendToSuperApp]);

  // Solicitar cierre del WebView
  const requestClose = useCallback(() => {
    sendToSuperApp({ type: 'CLOSE' });
  }, [sendToSuperApp]);

  // Notificar logout a la super app
  const notifyLogout = useCallback(() => {
    sendToSuperApp({ type: 'LOGOUT' });
  }, [sendToSuperApp]);

  // Navegar en la super app
  const navigateInSuperApp = useCallback((path: string) => {
    sendToSuperApp({
      type: 'NAVIGATE',
      payload: { path },
    });
  }, [sendToSuperApp]);

  // Solicitar recarga
  const requestRefresh = useCallback(() => {
    sendToSuperApp({ type: 'REFRESH' });
  }, [sendToSuperApp]);

  useEffect(() => {
    const inWebView = typeof window !== 'undefined' && !!window.ReactNativeWebView;
    setIsInWebView(inWebView);

    if (inWebView) {
      // Registrar listener para mensajes de la super app
      window.receiveFromApp = (message: SuperAppMessage) => {
        options.onMessage?.(message as BridgeMessage);
      };

      // Notificar que el bridge esta listo
      sendToSuperApp({ type: 'BRIDGE_READY' });
      setIsReady(true);

      return () => {
        delete window.receiveFromApp;
      };
    } else {
      setIsReady(true);
    }
  }, [options.onMessage, sendToSuperApp]);

  return {
    isInWebView,     // true si esta dentro de un WebView
    isReady,         // true cuando el bridge esta inicializado
    sendToSuperApp,  // Enviar mensaje generico
    sendNotification,// Enviar push notification
    requestClose,    // Cerrar WebView
    notifyLogout,    // Notificar logout
    navigateInSuperApp,// Navegar en super app
    requestRefresh,  // Recargar WebView
  };
}
```

### 4.4 Ejemplo de Uso del Bridge

```typescript
// En un componente
import { useSuperAppBridge } from '@/hooks/use-super-app-bridge';

function MiComponente() {
  const { sendNotification, requestClose, isInWebView } = useSuperAppBridge();

  const handleCompletarCurso = async () => {
    await api.post('/progreso', { cursoId: 123, status: 'completado' });

    // Enviar push notification al dispositivo
    sendNotification(
      'Curso completado!',
      'Has completado "Introduccion a las finanzas"'
    );
  };

  return (
    <div>
      <button onClick={handleCompletarCurso}>Completar</button>
      {isInWebView && (
        <button onClick={requestClose}>Cerrar mini app</button>
      )}
    </div>
  );
}
```

---

## 5. Notificaciones Push

### 5.1 Regla Principal

> Las mini apps **NO** envian notificaciones push directamente. El flujo es:
> Mini App → `postMessage` → Super App → `expo-notifications` → Push nativa del dispositivo.

### 5.2 Flujo de Notificacion

```
┌─────────────┐     postMessage      ┌──────────────┐    scheduleNotification   ┌──────────────┐
│  Mini App   │ ───────────────────→ │  Super App   │ ──────────────────────→  │  Push Nativa │
│  (PWA)      │  { type: 'NOTIF..'} │  (RN Bridge) │   expo-notifications     │  (iOS/Android)│
└─────────────┘                      └──────────────┘                          └──────────────┘
```

### 5.3 Enviar Notificacion desde tu Mini App

```typescript
import { useSuperAppBridge } from '@/hooks/use-super-app-bridge';

function MiComponente() {
  const { sendNotification } = useSuperAppBridge();

  const onAccionImportante = () => {
    // Esto envia un push notification al dispositivo del usuario
    sendNotification(
      'Titulo de la notificacion',       // title: string
      'Descripcion o mensaje del cuerpo' // message: string
    );
  };
}
```

### 5.4 Formato del Mensaje (Detallado)

Si necesitas enviar datos adicionales:

```typescript
const { sendToSuperApp } = useSuperAppBridge();

sendToSuperApp({
  type: 'NOTIFICATION',
  payload: {
    title: 'Nueva leccion disponible',
    message: 'Se ha desbloqueado el Modulo 3',
    miniAppId: 'tu-mini-app',  // La super app lo convierte a nombre legible
    // Datos adicionales que se adjuntan a la notificacion:
    cursoId: 'abc-123',
    moduloId: 'mod-3',
  },
});
```

### 5.5 Como lo Procesa la Super App

La super app (codigo de referencia en `useMiniAppBridge.ts`):

1. Recibe el mensaje `NOTIFICATION`
2. Extrae `title`, `message` y `miniAppId`
3. Convierte `miniAppId` a nombre legible (ej: `stareduca_senior` → "StarEduca Senior")
4. Agrega a su store de notificaciones
5. Ejecuta `scheduleLocalNotification()` con `expo-notifications` para mostrar push nativa

### 5.6 Notificaciones In-App (Internas)

Para notificaciones internas dentro de tu mini app (no push), gestionalo directamente con tu base de datos:

```typescript
// Tabla sugerida: notifications
// id, user_id, type, title, message, is_read, data (JSONB), created_at

// API: GET /api/notifications
// API: POST /api/notifications/mark-read
```

---

## 6. Layout, Safe Areas y UI

### 6.1 Regla Critica: NO Agregar Safe Area Padding

> **La super app YA maneja los safe areas.** Si tu mini app agrega padding adicional, se vera doble padding (espacio en blanco excesivo).

La super app aplica:
- `paddingTop: insets.top` al header del WebView (notch, Dynamic Island)
- `paddingBottom: insets.bottom` al container del WebView (barra de navegacion del dispositivo)

### 6.2 Padding del Bottom Nav

Tu mini app tiene su propia navegacion inferior (bottom nav). Usa padding fijo de `80px` (`pb-20` en Tailwind):

```typescript
// app/(authenticated)/layout.tsx
export default function AuthenticatedLayout({ children }) {
  return (
    <div className="min-h-screen bg-background-light pb-20">
      <main>{children}</main>
      <BottomNav />
    </div>
  );
}
```

**NO uses `env(safe-area-inset-bottom)`** dentro del WebView. Si necesitas que tu app tambien funcione fuera del WebView (desarrollo), usa deteccion condicional:

```typescript
const { isInWebView } = useSuperAppBridge();

<div className={`min-h-screen ${
  isInWebView ? 'pb-20' : 'pb-[calc(5rem+env(safe-area-inset-bottom))]'
}`}>
```

### 6.3 Viewport Meta (Obligatorio)

```typescript
// app/layout.tsx
import { Viewport } from 'next';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,       // Deshabilitar zoom
  userScalable: false,    // Deshabilitar zoom
  themeColor: '#tu-color-primario',
};
```

### 6.4 CSS Global Obligatorio

```css
/* app/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Prevenir bounce en iOS */
html, body {
  overscroll-behavior: none;
  -webkit-overflow-scrolling: touch;
}

/* Ocultar scrollbar pero permitir scroll */
.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.hide-scrollbar::-webkit-scrollbar {
  display: none;
}

/* Prevenir seleccion de texto en elementos interactivos */
button, a, [role="button"] {
  -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  user-select: none;
}

/* Estilos de focus limpios */
input:focus, textarea:focus, button:focus {
  outline: none;
}

/* Efecto glass para bottom nav (estilo iOS) */
.blur-nav {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
}
```

### 6.5 Bottom Navigation

```typescript
// components/layout/BottomNav.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BookOpen, Users, Bell, User } from 'lucide-react';

const navItems = [
  { href: '/', label: 'Inicio', icon: Home },
  { href: '/aprender', label: 'Aprender', icon: BookOpen },
  { href: '/comunidad', label: 'Comunidad', icon: Users },
  { href: '/avisos', label: 'Avisos', icon: Bell },
  { href: '/perfil', label: 'Perfil', icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 blur-nav border-t border-gray-200/50">
      <div className="flex items-center justify-around h-20 max-w-md mx-auto px-2">
        {navItems.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all ${
                active ? 'text-primary' : 'text-gray-400'
              }`}
            >
              <Icon size={24} strokeWidth={active ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
```

### 6.6 PWA Manifest

```json
{
  "name": "Tu Mini App",
  "short_name": "TuApp",
  "description": "Descripcion de tu mini app",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#f8f6f8",
  "theme_color": "#tu-color-primario",
  "orientation": "portrait",
  "icons": [
    { "src": "/icons/icon-72x72.png", "sizes": "72x72", "type": "image/png", "purpose": "maskable any" },
    { "src": "/icons/icon-96x96.png", "sizes": "96x96", "type": "image/png", "purpose": "maskable any" },
    { "src": "/icons/icon-128x128.png", "sizes": "128x128", "type": "image/png", "purpose": "maskable any" },
    { "src": "/icons/icon-144x144.png", "sizes": "144x144", "type": "image/png", "purpose": "maskable any" },
    { "src": "/icons/icon-152x152.png", "sizes": "152x152", "type": "image/png", "purpose": "maskable any" },
    { "src": "/icons/icon-192x192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable any" },
    { "src": "/icons/icon-384x384.png", "sizes": "384x384", "type": "image/png", "purpose": "maskable any" },
    { "src": "/icons/icon-512x512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable any" }
  ],
  "categories": ["education"],
  "lang": "es"
}
```

---

## 7. Seguridad y Headers

### 7.1 Next.js Config Obligatorio

```javascript
// next.config.js
const withPWA = require('next-pwa')({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  register: true,
  skipWaiting: true,
});

module.exports = withPWA({
  reactStrictMode: true,

  // Dominios de imagenes permitidos
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      // Agrega otros dominios que uses
    ],
  },

  // OBLIGATORIO: Headers de seguridad para WebView
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'ALLOW-FROM https://*.starbizacademy.com',
          },
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'self' https://*.starbizacademy.com",
          },
        ],
      },
    ];
  },
});
```

### 7.2 Reglas de Seguridad

| Regla | Implementacion |
|-------|---------------|
| CSP frame-ancestors | Solo `*.starbizacademy.com` puede embeder tu app |
| Token en sessionStorage | Se borra al cerrar la pestana |
| JWT expira en 1h | Forzar re-autenticacion despues de 1 hora |
| `dynamic = 'force-dynamic'` | En TODA API route protegida |
| `revalidate = 0` | En TODA API route protegida |
| Cache-Control: no-store | En TODA response de API protegida |
| Data isolation | TODA query filtra por `auth.sub` |
| SUPABASE_SERVICE_ROLE_KEY | NUNCA en `NEXT_PUBLIC_*`, solo server-side |
| JWT_SECRET | Minimo 32 caracteres |
| Dev endpoints | Solo `localhost` + `NODE_ENV === 'development'` |

### 7.3 Acceso Web Directo Bloqueado

Cuando alguien accede directamente por URL (sin codigo):

- `/auth/callback` sin `?code=` → Muestra error: "Abre la app desde [Super App]"
- `/` sin token en sessionStorage → Redirige a `/auth/callback?error=session_expired`
- Cualquier API route sin Bearer token → Retorna 401

---

## 8. Responsive Design

### 8.1 Principios

- **Mobile-first**: Disenar para 375px (iPhone SE) y escalar hacia arriba
- **Tablets**: La mini app se ejecuta en WebView, incluso en tablets
- **Max-width**: Usar `max-w-md mx-auto` (448px) para centrar contenido en tablets

### 8.2 Breakpoints (Tailwind)

```
sm:  640px  → Telefono grande / tablet mini
md:  768px  → Tablet portrait
lg:  1024px → Tablet landscape (raro en WebView)
```

### 8.3 Patrones Comunes

```html
<!-- Grid adaptivo para cards -->
<div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
  {items.map(item => <Card key={item.id} />)}
</div>

<!-- Scroll horizontal -->
<div className="flex overflow-x-auto gap-3 hide-scrollbar">
  {items.map(item => (
    <div key={item.id} className="min-w-[240px] flex-shrink-0">
      <Card />
    </div>
  ))}
</div>

<!-- Contenido centrado en tablets -->
<div className="max-w-md mx-auto px-4">
  <h1>Contenido</h1>
</div>
```

### 8.4 Fuentes e Iconos

- **Font**: Usa Google Fonts. Recomendados: Inter (oficial Starbiz), Quicksand, Poppins
- **Iconos**: `lucide-react` (recomendado). Tambien compatible: Material Symbols
- **Tamanos de icono**: 20px (small), 24px (default), 32px (large)

---

## 9. Variables de Entorno

### 9.1 Variables Requeridas

```bash
# Hub Central (OBLIGATORIO)
HUB_CENTRAL_API_URL=https://app.starbizacademy.com/api

# JWT (OBLIGATORIO)
JWT_SECRET=tu_secreto_minimo_32_caracteres_aqui

# Identificador de tu mini app (OBLIGATORIO)
MINI_APP_ID=tu_mini_app_id
NEXT_PUBLIC_MINI_APP_ID=tu_mini_app_id  # Para uso en cliente (bridge)

# Supabase (si usas base de datos propia)
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...     # Key publica
SUPABASE_SERVICE_ROLE_KEY=eyJ...          # Key de servicio (SOLO servidor)
```

### 9.2 Reglas de Variables

| Prefijo | Accesible en | Uso |
|---------|-------------|-----|
| `NEXT_PUBLIC_` | Cliente + Servidor | Datos NO sensibles (URLs, IDs publicos) |
| (sin prefijo) | Solo Servidor | Datos sensibles (keys, secrets) |

> **NUNCA** pongas `SUPABASE_SERVICE_ROLE_KEY` o `JWT_SECRET` con prefijo `NEXT_PUBLIC_`.

---

## 10. Estructura del Proyecto

```
tu-mini-app/
├── src/
│   ├── app/
│   │   ├── auth/
│   │   │   └── callback/
│   │   │       └── page.tsx          # [OBLIGATORIO] Punto de entrada auth
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── exchange/
│   │   │   │   │   └── route.ts      # [OBLIGATORIO] Intercambio de codigo
│   │   │   │   └── dev-login/
│   │   │   │       └── route.ts      # [OPCIONAL] Solo desarrollo
│   │   │   └── tu-dominio/
│   │   │       └── route.ts          # Tus API routes
│   │   ├── (authenticated)/
│   │   │   ├── layout.tsx            # [OBLIGATORIO] Guard + BottomNav
│   │   │   ├── page.tsx              # Home de tu app
│   │   │   ├── seccion-a/
│   │   │   │   └── page.tsx
│   │   │   └── seccion-b/
│   │   │       └── page.tsx
│   │   ├── layout.tsx                # [OBLIGATORIO] Root layout + PWA metadata
│   │   └── globals.css               # [OBLIGATORIO] Estilos base
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   └── BottomNav.tsx         # Navegacion inferior
│   │   └── ui/                       # Componentes reutilizables
│   │
│   ├── hooks/
│   │   ├── use-auth.ts              # [OBLIGATORIO] Hook de autenticacion
│   │   └── use-super-app-bridge.ts  # [OBLIGATORIO] Comunicacion con super app
│   │
│   ├── lib/
│   │   ├── auth.ts                  # [OBLIGATORIO] JWT create/verify
│   │   ├── utils.ts                 # Utilidades (cn, formatDate, etc.)
│   │   └── supabase/
│   │       └── server.ts            # [OPCIONAL] Cliente Supabase
│   │
│   ├── stores/
│   │   └── auth-store.ts            # [OBLIGATORIO] Zustand + sessionStorage
│   │
│   └── types/
│       └── index.ts                 # Tipos TypeScript
│
├── public/
│   ├── manifest.json                # [OBLIGATORIO] PWA manifest
│   └── icons/                       # [OBLIGATORIO] Iconos PWA
│       ├── icon-72x72.png
│       ├── icon-96x96.png
│       ├── icon-128x128.png
│       ├── icon-144x144.png
│       ├── icon-152x152.png
│       ├── icon-192x192.png
│       ├── icon-384x384.png
│       └── icon-512x512.png
│
├── next.config.js                   # [OBLIGATORIO] PWA + headers
├── tailwind.config.ts               # Configuracion Tailwind
├── tsconfig.json
├── package.json
└── .env.local                       # Variables de entorno (NO commitear)
```

---

## 11. Registro y Publicacion

### 11.1 Proceso de Registro

Para publicar una mini app en el ecosistema Starbiz:

1. **Solicitar registro** en Hub Central proporcionando:
   - `miniAppId`: Identificador unico (ej: `mi_app_educativa`)
   - `name`: Nombre visible (ej: "Mi App Educativa")
   - `url`: URL de produccion (ej: `https://mi-app.starbizacademy.com`)
   - `audiencia`: `parent` o `student`
   - `description`: Descripcion corta
   - `icon`: Nombre del icono Material Symbols
   - `color`: Color primario HEX
   - `gradient`: Colores del gradiente `{ from, to }`

2. **Hub Central registra tu app** y la configura para aceptar tu `X-Mini-App-Id` en el exchange.

3. **Configurar subdominio**: Starbiz te asigna `[tu-app].starbizacademy.com` apuntando a tu hosting.

4. **Agregar en la super app**: Se agrega tu app al registro:

```typescript
// constants/miniApps.ts (en la super app)
{
  id: 'mi_app_educativa',
  name: 'Mi App Educativa',
  description: 'Descripcion de tu app',
  icon: 'school',                            // Material Symbols
  color: '#6366f1',
  gradient: { from: '#6366f1', to: '#9333ea' },
  url: 'https://mi-app.starbizacademy.com',
  enabled: true,
}
```

### 11.2 Tipos de Mini App en Super App

```typescript
interface MiniApp {
  id: string;           // Identificador unico
  name: string;         // Nombre visible
  description: string;  // Descripcion corta
  icon: string;         // Icono Material Symbols
  color: string;        // Color primario HEX
  gradient: {
    from: string;       // Color inicio gradiente
    to: string;         // Color fin gradiente
  };
  url: string;          // URL de produccion
  enabled: boolean;     // Activa o desactivada
}
```

---

## 12. Checklist de Publicacion

### Autenticacion

- [ ] `/auth/callback` recibe `?code=` y lo intercambia correctamente
- [ ] Si no hay `code`, muestra error: "Abre desde [Super App]"
- [ ] Si el codigo es invalido/expirado, muestra error amigable
- [ ] Boton "Cerrar" en errores envia `CLOSE` a la super app
- [ ] Token almacenado en `sessionStorage` (NO `localStorage`)
- [ ] Token JWT expira en 1 hora
- [ ] Validacion de codigo familiar segun audiencia (`P-` o `E-`/`STAR-JUN-`)
- [ ] `/api/auth/dev-login` solo funciona en localhost

### WebView Bridge

- [ ] `useSuperAppBridge` hook implementado
- [ ] `BRIDGE_READY` se envia al inicializar
- [ ] `CLOSE` se envia en errores de auth
- [ ] `LOGOUT` se envia al cerrar sesion
- [ ] `NOTIFICATION` funciona para push notifications

### Seguridad

- [ ] CSP `frame-ancestors` configurado en `next.config.js`
- [ ] `X-Frame-Options` configurado
- [ ] `dynamic = 'force-dynamic'` en TODA API route protegida
- [ ] `Cache-Control: no-store` en TODA response protegida
- [ ] TODA query a DB filtra por `auth.sub`
- [ ] `JWT_SECRET` minimo 32 caracteres
- [ ] `SUPABASE_SERVICE_ROLE_KEY` NO tiene prefijo `NEXT_PUBLIC_`

### Layout y UI

- [ ] **NO** hay safe-area padding propio (super app lo maneja)
- [ ] Bottom nav con height fija de 80px (`h-20`)
- [ ] `pb-20` en el contenido principal
- [ ] Viewport: `maximumScale: 1, userScalable: false`
- [ ] `overscroll-behavior: none` en CSS
- [ ] `-webkit-tap-highlight-color: transparent` en elementos interactivos

### PWA

- [ ] `manifest.json` con nombre, iconos, `display: standalone`, `orientation: portrait`
- [ ] Iconos: 72, 96, 128, 144, 152, 192, 384, 512px
- [ ] Service worker registrado via `next-pwa`

### Responsive

- [ ] Funciona en iPhone SE (375px)
- [ ] Funciona en iPhone 15 Pro Max (430px)
- [ ] Funciona en tablet portrait (768px)
- [ ] `max-w-md mx-auto` para centrar en pantallas grandes

### Build

- [ ] `npm run build` pasa sin errores de TypeScript
- [ ] Sin warnings criticos en la consola
- [ ] Variables de entorno configuradas en produccion

---

## 13. Troubleshooting

### Problemas Comunes

| Problema | Causa | Solucion |
|----------|-------|----------|
| "Application error: client-side exception" | Acceso a propiedades de objeto null sin `?.` | Agregar optional chaining (`user?.name`) |
| Doble padding arriba/abajo | Mini app agrega safe-area padding | Remover `env(safe-area-inset-*)` del CSS |
| Token no persiste entre navegaciones | Usando `localStorage` | Cambiar a `sessionStorage` |
| Codigo expirado al abrir | Demora en carga del WebView | Verificar conectividad, el codigo dura 60s |
| Notificaciones no llegan | Enviando push directamente | Usar bridge: `sendNotification()` |
| Mini app no carga en WebView | Headers CSP bloquean embedding | Verificar `frame-ancestors` en `next.config.js` |
| Datos de otro usuario visibles | Query no filtra por `auth.sub` | Agregar `.eq('user_id', auth.sub)` a TODA query |
| Build falla con error de tipos | Supabase infiere FK joins como arrays | Agregar `as any` cast o `(item: any)` en `.map()` |
| `window.ReactNativeWebView` undefined | No esta en WebView (navegador desktop) | Verificar `isInWebView` antes de llamar |
| Sesion expirada sin aviso | JWT de 1h expiro | Redirigir a `/auth/callback?error=session_expired` |

### Debug en Desarrollo

```typescript
// En tu hook o utilidad
const DEBUG = process.env.NODE_ENV === 'development';

function debugLog(context: string, data?: unknown) {
  if (DEBUG) {
    console.log(`[MiniApp:${context}]`, data || '');
  }
}

// Uso
debugLog('Bridge', { type: 'NOTIFICATION', payload: {...} });
debugLog('Auth', { token: token?.substring(0, 20) + '...' });
```

### Verificar Estado de Auth

En la consola del navegador (desarrollo):
```javascript
// Ver token actual
sessionStorage.getItem('auth_token')

// Ver datos del usuario
JSON.parse(sessionStorage.getItem('user'))

// Verificar si esta en WebView
!!window.ReactNativeWebView
```

---

## Apendice A: Branding Starbiz

Si tu mini app es publicada bajo la marca Starbiz, usa estos colores:

| Elemento | Valor |
|----------|-------|
| Primary (Brand) | `#dc7aa4` (pink/rose) |
| Dark (Brand) | `#090653` (deep purple) |
| Font oficial | Inter |
| Iconos | Material Symbols Outlined / lucide-react |

---

## Apendice B: Dominios del Ecosistema

| Dominio | Proposito |
|---------|-----------|
| `starbizacademy.com` | Landing page |
| `app.starbizacademy.com` | Hub Central (auth) |
| `api.starbizacademy.com` | Backend API |
| `stareduca-senior.starbizacademy.com` | StarEduca Senior |
| `stareduca-junior.starbizacademy.com` | StarEduca Junior |
| `[tu-app].starbizacademy.com` | Tu mini app |

---

## Apendice C: Referencia Rapida de Archivos

Archivos de las mini apps existentes que puedes usar como referencia:

| Concepto | StarEduca Senior | StarEduca Junior |
|----------|------------------|------------------|
| Auth callback | `src/app/auth/callback/page.tsx` | `src/app/auth/callback/page.tsx` |
| Auth exchange API | `src/app/api/auth/exchange/route.ts` | `src/app/api/auth/exchange/route.ts` |
| JWT utilities | `src/lib/auth.ts` | `src/lib/auth.ts` |
| WebView bridge | `src/hooks/use-super-app-bridge.ts` | `src/hooks/use-super-app-bridge.ts` |
| Auth store | `src/stores/auth-store.ts` | `src/stores/auth-store.ts` |
| Auth hook | `src/hooks/use-auth.ts` | `src/hooks/use-auth.ts` |
| Protected layout | `src/app/(authenticated)/layout.tsx` | `src/app/(authenticated)/layout.tsx` |
| Bottom nav | `src/components/layout/BottomNav.tsx` | `src/components/layout/BottomNav.tsx` |
| Next config | `next.config.js` | `next.config.js` |
| Global CSS | `src/app/globals.css` | `src/app/globals.css` |
| PWA manifest | `public/manifest.json` | `public/manifest.json` |

---

*Este documento es la guia oficial para el desarrollo de mini apps en el ecosistema Starbiz Academy.
Cualquier duda, contactar al equipo de arquitectura de Starbiz.*
