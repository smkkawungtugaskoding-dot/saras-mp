import { useEffect, useState } from 'react';

const MANUAL_OFFLINE_KEY = 'saras_manual_offline';
const CONNECTIVITY_EVENT = 'saras-connectivity-change';

export function getManualOfflineMode(): boolean {
  try {
    return window.localStorage.getItem(MANUAL_OFFLINE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setManualOfflineMode(offline: boolean): void {
  try {
    if (offline) {
      window.localStorage.setItem(MANUAL_OFFLINE_KEY, 'true');
    } else {
      window.localStorage.removeItem(MANUAL_OFFLINE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(CONNECTIVITY_EVENT));
}

export function isAppEffectivelyOffline(): boolean {
  const navOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  return navOffline || getManualOfflineMode();
}

export function useOnlineStatus() {
  const [navigatorOnline, setNavigatorOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [manualOffline, setManualOffline] = useState(getManualOfflineMode);

  useEffect(() => {
    const syncState = () => {
      setNavigatorOnline(typeof navigator !== 'undefined' ? navigator.onLine : true);
      setManualOffline(getManualOfflineMode());
    };

    window.addEventListener('online', syncState);
    window.addEventListener('offline', syncState);
    window.addEventListener(CONNECTIVITY_EVENT, syncState);

    return () => {
      window.removeEventListener('online', syncState);
      window.removeEventListener('offline', syncState);
      window.removeEventListener(CONNECTIVITY_EVENT, syncState);
    };
  }, []);

  return {
    isOnline: navigatorOnline && !manualOffline,
    navigatorOnline,
    manualOffline,
    setManualOfflineMode,
  };
}
