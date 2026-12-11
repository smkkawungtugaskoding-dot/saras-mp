import { isAppEffectivelyOffline } from '../hooks/useOnlineStatus';
import type { AuthUser, UserRole } from '../types';
import {
  applyServerSnapshotToCache,
  cacheOfflineUserCredential,
  clearActiveSession,
  flushOfflineQueue,
  getOfflineSyncState,
  handleOfflineGet,
  handleOfflineMutation,
  mirrorOnlineGetToCache,
  refreshOfflineSyncCounter,
  restoreActiveSession,
  saveActiveSession,
  subscribeOfflineSync,
  type OfflineDbSnapshot,
} from './offlineStore';

const GAS_URL_STORAGE_KEY = 'saras_apps_script_url';

let unauthorizedHandler: (() => void) | null = null;

export {
  clearActiveSession,
  getOfflineSyncState,
  refreshOfflineSyncCounter,
  restoreActiveSession,
  saveActiveSession,
  subscribeOfflineSync,
};

export function isValidAppsScriptUrl(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://script.google.com/') ||
    trimmed.startsWith('https://script.googleusercontent.com/')
  );
}

export function getSavedAppsScriptUrl(): string {
  try {
    const val = window.localStorage.getItem(GAS_URL_STORAGE_KEY) || '';
    return isValidAppsScriptUrl(val) ? val.trim() : '';
  } catch {
    return '';
  }
}

export function setSavedAppsScriptUrl(url: string | null | undefined): void {
  if (!url) return;
  const trimmed = url.trim();
  if (!isValidAppsScriptUrl(trimmed)) return;
  try {
    window.localStorage.setItem(GAS_URL_STORAGE_KEY, trimmed);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

class HttpResponseError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function isNetworkFailure(err: unknown): boolean {
  if (err instanceof HttpResponseError) return false;
  if (err instanceof TypeError) return true;
  const msg = err instanceof Error ? err.message.toLowerCase() : '';
  return (
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('network request failed') ||
    msg.includes('load failed') ||
    msg.includes('offline')
  );
}

export async function prefetchOfflineSnapshot(token: string): Promise<void> {
  if (!token || token.startsWith('offline-') || isAppEffectivelyOffline()) return;
  try {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
    };
    const savedGasUrl = getSavedAppsScriptUrl();
    if (savedGasUrl) {
      headers['X-Apps-Script-Url'] = savedGasUrl;
    }
    const res = await fetch('/api/offline/snapshot', { headers });
    if (!res.ok) return;
    const data = (await res.json()) as Partial<OfflineDbSnapshot>;
    await applyServerSnapshotToCache(data);
  } catch {
    // Ignore offline / transient prefetch failure
  }
}

export async function syncOfflineQueueNow(
  token: string
): Promise<{ synced: number; remaining: number; error?: string }> {
  if (!token || token.startsWith('offline-') || isAppEffectivelyOffline()) {
    const state = getOfflineSyncState();
    return { synced: 0, remaining: state.pendingCount };
  }
  const result = await flushOfflineQueue(token, getSavedAppsScriptUrl());
  if (result.synced > 0 && result.remaining === 0) {
    await prefetchOfflineSnapshot(token);
  }
  return result;
}

export async function apiFetch<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const method = String(options.method || 'GET').toUpperCase();
  const [pathname] = url.split('?');

  // Use offline engine immediately when offline or in manual Offline Mode
  if (isAppEffectivelyOffline()) {
    if (method === 'GET') {
      return (await handleOfflineGet(url)) as T;
    }
    if (method === 'POST' || method === 'PUT' || method === 'DELETE') {
      return (await handleOfflineMutation(url, method, options.body)) as T;
    }
  }

  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };

  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const savedGasUrl = getSavedAppsScriptUrl();
  if (savedGasUrl && !headers['X-Apps-Script-Url']) {
    headers['X-Apps-Script-Url'] = savedGasUrl;
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401 && token && !url.includes('/api/auth/login')) {
          await clearActiveSession();
          unauthorizedHandler?.();
        }
        throw new HttpResponseError(data.error || 'Terjadi kesalahan pada server.', res.status);
      }

      // Cache successful online responses for seamless offline continuity
      if (method === 'GET') {
        void mirrorOnlineGetToCache(url, data);
      } else if (pathname === '/api/auth/login' && data?.token && data?.user) {
        try {
          const reqBody = typeof options.body === 'string' ? (JSON.parse(options.body) as Record<string, string>) : {};
          const u = data.user as AuthUser;
          await cacheOfflineUserCredential(
            reqBody.username || u.username,
            reqBody.password || '',
            u.role,
            u.fullName,
            data.token
          );
          await saveActiveSession(data.token, u);
        } catch {
          // ignore cache error
        }
      } else if (pathname === '/api/auth/register' || pathname === '/api/auth/claim-admin') {
        try {
          const reqBody = typeof options.body === 'string' ? (JSON.parse(options.body) as Record<string, string>) : {};
          if (reqBody.username && reqBody.password) {
            const role: UserRole =
              pathname === '/api/auth/claim-admin' ? 'Admin' : ((reqBody.role as UserRole) || 'Guru');
            await cacheOfflineUserCredential(
              reqBody.username,
              reqBody.password,
              role,
              reqBody.fullName || (pathname === '/api/auth/claim-admin' ? 'Administrator' : reqBody.username)
            );
          }
        } catch {
          // ignore cache error
        }
      } else if (
        (pathname === '/api/auth/change-password' || pathname === '/api/auth/forgot-admin-password') &&
        data?.user
      ) {
        try {
          const reqBody = typeof options.body === 'string' ? (JSON.parse(options.body) as Record<string, string>) : {};
          const u = data.user as AuthUser;
          if (u.username && reqBody.newPassword) {
            await cacheOfflineUserCredential(
              u.username,
              reqBody.newPassword,
              u.role,
              u.fullName || u.username
            );
          }
        } catch {
          // ignore cache error
        }
      } else if (pathname === '/api/auth/logout') {
        await clearActiveSession();
      } else if (token && !pathname.startsWith('/api/sync/') && !pathname.startsWith('/api/auth/')) {
        void prefetchOfflineSnapshot(token);
      }

      return data as T;
    }

    const text = await res.text();
    if (!res.ok) {
      if (res.status === 401 && token && !url.includes('/api/auth/login')) {
        await clearActiveSession();
        unauthorizedHandler?.();
      }
      throw new HttpResponseError(text || 'Terjadi kesalahan pada server.', res.status);
    }
    return text as unknown as T;
  } catch (err) {
    if (isNetworkFailure(err)) {
      if (method === 'GET') {
        return (await handleOfflineGet(url)) as T;
      }
      if (method === 'POST' || method === 'PUT' || method === 'DELETE') {
        return (await handleOfflineMutation(url, method, options.body)) as T;
      }
    }
    throw err;
  }
}
