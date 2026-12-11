import React, { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { getOfflineSyncState, refreshOfflineSyncCounter, subscribeOfflineSync } from '../lib/api';

interface OfflineIndicatorProps {
  onSyncNow?: () => void;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ onSyncNow }) => {
  const { isOnline, navigatorOnline, manualOffline, setManualOfflineMode } = useOnlineStatus();
  const [syncState, setSyncState] = useState(getOfflineSyncState);
  const [justSyncedCount, setJustSyncedCount] = useState(0);
  const [prevPending, setPrevPending] = useState(0);

  useEffect(() => {
    void refreshOfflineSyncCounter().then(() => {
      const latest = getOfflineSyncState();
      setSyncState(latest);
      setPrevPending(latest.pendingCount);
    });
    return subscribeOfflineSync((next) => {
      setSyncState(next);
    });
  }, []);

  useEffect(() => {
    if (prevPending > 0 && syncState.pendingCount === 0 && !syncState.isSyncing && !syncState.lastSyncError && isOnline) {
      setJustSyncedCount(prevPending);
      const timer = window.setTimeout(() => setJustSyncedCount(0), 4000);
      setPrevPending(0);
      return () => window.clearTimeout(timer);
    }
    setPrevPending(syncState.pendingCount);
  }, [syncState.pendingCount, syncState.isSyncing, syncState.lastSyncError, isOnline, prevPending]);

  if (!isOnline) {
    return (
      <div className="fixed bottom-4 left-4 z-50 flex flex-wrap items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg no-print max-w-[calc(100vw-2rem)]">
        <WifiOff className="w-3.5 h-3.5 shrink-0" />
        <span>
          Mode Offline{syncState.pendingCount > 0 ? ` · ${syncState.pendingCount} perubahan tersimpan di perangkat` : ' — Menggunakan data tersimpan di perangkat.'}
        </span>
        {manualOffline && navigatorOnline && (
          <button
            type="button"
            onClick={() => setManualOfflineMode(false)}
            className="ml-1 rounded-lg bg-white/20 hover:bg-white/30 px-2 py-0.5 text-[11px] font-bold text-white transition-colors"
          >
            Aktifkan Online
          </button>
        )}
      </div>
    );
  }

  if (syncState.isSyncing || syncState.pendingCount > 0) {
    return (
      <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2.5 rounded-xl bg-blue-800 px-3.5 py-2 text-xs font-semibold text-white shadow-lg no-print">
        <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${syncState.isSyncing ? 'animate-spin' : ''}`} />
        <span>
          {syncState.isSyncing
            ? `Menyinkronkan ${syncState.pendingCount} perubahan offline...`
            : `${syncState.pendingCount} perubahan offline siap disinkronkan`}
        </span>
        {!syncState.isSyncing && onSyncNow && (
          <button
            type="button"
            onClick={onSyncNow}
            className="rounded-lg bg-white text-blue-900 hover:bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold transition-colors"
          >
            Sinkronkan
          </button>
        )}
      </div>
    );
  }

  if (justSyncedCount > 0) {
    return (
      <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg no-print">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{justSyncedCount} perubahan offline berhasil disinkronkan ke server.</span>
      </div>
    );
  }

  return null;
};
