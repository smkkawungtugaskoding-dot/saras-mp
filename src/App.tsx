import { useCallback, useEffect, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { StudentsManager } from './components/admin/StudentsManager';
import { TeachersManager } from './components/admin/TeachersManager';
import { TeacherSubjectsManager } from './components/admin/TeacherSubjectsManager';
import { HomeroomTeachersManager } from './components/admin/HomeroomTeachersManager';
import { ProfileSettingsManager } from './components/admin/ProfileSettingsManager';
import { TeachingJournalView } from './components/teacher/TeachingJournalView';
import { OnlineGradingView } from './components/teacher/OnlineGradingView';
import { AttendanceView } from './components/teacher/AttendanceView';
import { AtpTpManager } from './components/teacher/AtpTpManager';
import { ModulAjarManager } from './components/teacher/ModulAjarManager';
import { PrintAttendanceView } from './components/teacher/PrintAttendanceView';
import { PrintReportCardView } from './components/teacher/PrintReportCardView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  apiFetch,
  clearActiveSession,
  getOfflineSyncState,
  getSavedAppsScriptUrl,
  prefetchOfflineSnapshot,
  refreshOfflineSyncCounter,
  restoreActiveSession,
  setSavedAppsScriptUrl,
  setUnauthorizedHandler,
  syncOfflineQueueNow,
} from './lib/api';
import { applyDynamicPwaBranding } from './lib/pwaBranding';
import type { AuthUser, SchoolSettings, TeacherContext } from './types';

export default function App() {
  const { isOnline } = useOnlineStatus();
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [sessionBootstrapped, setSessionBootstrapped] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [settings, setSettings] = useState<SchoolSettings | null>(null);
  const [teacherContext, setTeacherContext] = useState<TeacherContext | null>(null);
  const [syncVersion, setSyncVersion] = useState(0);
  const [pullingSync, setPullingSync] = useState(false);
  const [syncBanner, setSyncBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [focusAtpGeneratorToken, setFocusAtpGeneratorToken] = useState(0);

  useEffect(() => {
    void restoreActiveSession()
      .then((saved) => {
        if (saved) {
          setToken(saved.token);
          setUser(saved.user);
        }
      })
      .finally(() => {
        setSessionBootstrapped(true);
      });
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setToken(null);
      setUser(null);
      setTeacherContext(null);
      setSyncBanner(null);
      setActiveTab('dashboard');
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const gasParam = params.get('gas')?.trim();
    if (!gasParam) return;
    if (!gasParam.startsWith('https://script.google.com/') && !gasParam.startsWith('https://script.googleusercontent.com/')) {
      return;
    }
    setSavedAppsScriptUrl(gasParam);
    const runBootstrap = async () => {
      try {
        await apiFetch('/api/sync/bootstrap', {
          method: 'POST',
          body: JSON.stringify({
            appsScriptUrl: gasParam,
            currentOrigin: window.location.origin,
          }),
        });
        setSyncVersion((v) => v + 1);
      } catch {
        // Ignore if already configured to another spreadsheet
      } finally {
        window.history.replaceState({}, '', window.location.pathname);
      }
    };
    void runBootstrap();
  }, []);

  const loadWorkspaceMeta = useCallback(async (authToken: string, authUser: AuthUser) => {
    try {
      const sData = await apiFetch<SchoolSettings>('/api/settings', {}, authToken);
      setSettings(sData);
      if (sData.apps_script_url) {
        setSavedAppsScriptUrl(sData.apps_script_url);
      }
      if (authUser.role === 'Guru' || authUser.role === 'Wali Kelas') {
        const ctx = await apiFetch<TeacherContext>('/api/teacher/context', {}, authToken);
        setTeacherContext(ctx);
      } else {
        setTeacherContext(null);
      }
      void prefetchOfflineSnapshot(authToken);
    } catch {
      // Ignore transient load error
    }
  }, []);

  const handleFlushOfflineQueue = useCallback(
    async (authToken: string, showResultBanner = true) => {
      await refreshOfflineSyncCounter();
      if (getOfflineSyncState().pendingCount === 0) return;
      const result = await syncOfflineQueueNow(authToken);
      if (result.synced > 0) {
        setSyncVersion((v) => v + 1);
        if (showResultBanner) {
          setSyncBanner({
            type: 'ok',
            text:
              result.remaining === 0
                ? `${result.synced} perubahan data offline berhasil disinkronkan ke server dan Spreadsheet.`
                : `${result.synced} perubahan tersinkron, ${result.remaining} perubahan masih menunggu.`,
          });
        }
      } else if (result.error && showResultBanner) {
        setSyncBanner({ type: 'err', text: result.error });
      }
    },
    []
  );

  useEffect(() => {
    if (token && user) {
      void loadWorkspaceMeta(token, user);
    }
  }, [token, user, syncVersion, loadWorkspaceMeta]);

  useEffect(() => {
    if (token && user && isOnline) {
      void handleFlushOfflineQueue(token, true);
    }
  }, [token, user, isOnline, handleFlushOfflineQueue]);

  useEffect(() => {
    if (settings) {
      applyDynamicPwaBranding(settings);
    }
  }, [settings]);

  const handleLoginSuccess = (newToken: string, newUser: AuthUser) => {
    setSyncBanner(null);
    setToken(newToken);
    setUser(newUser);
    setActiveTab('dashboard');
  };

  const handlePullSpreadsheet = async () => {
    if (!token || pullingSync) return;
    if (!isOnline) {
      setSyncBanner({
        type: 'err',
        text: 'Perangkat sedang dalam Mode Offline. Aktifkan Mode Online terlebih dahulu untuk menarik data Spreadsheet.',
      });
      return;
    }
    setPullingSync(true);
    setSyncBanner(null);
    try {
      await handleFlushOfflineQueue(token, false);
      const res = await apiFetch<{
        success: boolean;
        pulled: boolean;
        counts?: { students: number; teachers: number; grades: number; journals: number };
        settings?: SchoolSettings;
      }>(
        '/api/sync/pull',
        {
          method: 'POST',
          body: JSON.stringify({
            appsScriptUrl: settings?.apps_script_url || getSavedAppsScriptUrl(),
          }),
        },
        token
      );
      if (res.settings) {
        setSettings(res.settings);
        if (res.settings.apps_script_url) {
          setSavedAppsScriptUrl(res.settings.apps_script_url);
        }
      }
      await prefetchOfflineSnapshot(token);
      setSyncVersion((v) => v + 1);
      const c = res.counts;
      setSyncBanner({
        type: 'ok',
        text:
          res.pulled && c
            ? `Data Spreadsheet berhasil ditarik (${c.students} siswa, ${c.teachers} guru, ${c.grades} nilai, ${c.journals} jurnal) dan disimpan untuk Mode Offline.`
            : 'Terhubung ke Google Spreadsheet. Seluruh data sudah sinkron dan tersedia offline.',
      });
    } catch (err) {
      setSyncBanner({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal menarik data dari Spreadsheet.',
      });
    } finally {
      setPullingSync(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      try {
        await apiFetch('/api/auth/logout', { method: 'POST' }, token);
      } catch {
        // Ignore network error on logout
      }
    }
    await clearActiveSession();
    setToken(null);
    setUser(null);
    setTeacherContext(null);
    setSyncBanner(null);
    setActiveTab('dashboard');
  };

  if (!sessionBootstrapped) {
    return null;
  }

  if (!token || !user) {
    return (
      <>
        <AuthScreen onLoginSuccess={handleLoginSuccess} syncVersion={syncVersion} />
        <OfflineIndicator />
      </>
    );
  }

  const isHomeroomTeacher =
    user.role === 'Wali Kelas' || Boolean(teacherContext?.isHomeroomTeacher);
  const homeroomClasses = teacherContext?.myHomerooms.map((h) => h.class_name) || [];

  const renderContent = () => {
    if (user.role === 'Admin') {
      switch (activeTab) {
        case 'siswa':
          return <StudentsManager key={`siswa-${syncVersion}`} token={token} />;
        case 'guru':
          return <TeachersManager key={`guru-${syncVersion}`} token={token} />;
        case 'guru-mapel':
          return <TeacherSubjectsManager key={`guru-mapel-${syncVersion}`} token={token} />;
        case 'wali-kelas':
          return <HomeroomTeachersManager key={`wali-kelas-${syncVersion}`} token={token} />;
        case 'setting':
          return (
            <ProfileSettingsManager
              token={token}
              syncVersion={syncVersion}
              onSettingsUpdated={(updated) => {
                setSettings(updated);
                if (updated.apps_script_url) {
                  setSavedAppsScriptUrl(updated.apps_script_url);
                }
              }}
              onDataPulled={() => setSyncVersion((v) => v + 1)}
            />
          );
        case 'dashboard':
        default:
          return (
            <DashboardView
              token={token}
              user={user}
              settings={settings}
              syncVersion={syncVersion}
              onPullSpreadsheet={() => void handlePullSpreadsheet()}
              pullingSync={pullingSync}
            />
          );
      }
    }

    const handleOpenAtpGenerator = () => {
      setActiveTab('atp-tp');
      setFocusAtpGeneratorToken((t) => t + 1);
    };

    // Role: Guru (dan Wali Kelas jika ditunjuk)
    switch (activeTab) {
      case 'jurnal':
        return <TeachingJournalView key={`jurnal-${syncVersion}`} token={token} user={user} />;
      case 'atp-tp':
        return (
          <AtpTpManager
            key={`atp-tp-${syncVersion}`}
            token={token}
            user={user}
            settings={settings}
            focusGeneratorToken={focusAtpGeneratorToken}
          />
        );
      case 'modul-ajar':
        return (
          <ModulAjarManager
            key={`modul-${syncVersion}`}
            token={token}
            user={user}
            settings={settings}
          />
        );
      case 'penilaian':
        return (
          <OnlineGradingView
            key={`penilaian-${syncVersion}`}
            token={token}
            user={user}
            settings={settings}
            teacherContext={teacherContext}
          />
        );
      case 'absensi':
        return isHomeroomTeacher ? (
          <AttendanceView key={`absensi-${syncVersion}`} token={token} teacherContext={teacherContext} />
        ) : (
          <DashboardView
            token={token}
            user={user}
            settings={settings}
            syncVersion={syncVersion}
            onPullSpreadsheet={() => void handlePullSpreadsheet()}
            pullingSync={pullingSync}
          />
        );
      case 'cetak-absen':
        return isHomeroomTeacher ? (
          <PrintAttendanceView
            key={`cetak-absen-${syncVersion}`}
            token={token}
            settings={settings}
            teacherContext={teacherContext}
          />
        ) : (
          <DashboardView
            token={token}
            user={user}
            settings={settings}
            syncVersion={syncVersion}
            onPullSpreadsheet={() => void handlePullSpreadsheet()}
            pullingSync={pullingSync}
          />
        );
      case 'cetak-rapor':
        return isHomeroomTeacher ? (
          <PrintReportCardView
            key={`cetak-rapor-${syncVersion}`}
            token={token}
            settings={settings}
            teacherContext={teacherContext}
          />
        ) : (
          <DashboardView
            token={token}
            user={user}
            settings={settings}
            syncVersion={syncVersion}
            onPullSpreadsheet={() => void handlePullSpreadsheet()}
            pullingSync={pullingSync}
          />
        );
      case 'dashboard':
      default:
        return (
          <DashboardView
            token={token}
            user={user}
            settings={settings}
            syncVersion={syncVersion}
            onPullSpreadsheet={() => void handlePullSpreadsheet()}
            pullingSync={pullingSync}
            onOpenAtpGenerator={handleOpenAtpGenerator}
          />
        );
    }
  };

  return (
    <>
      <AppShell
        token={token}
        user={user}
        settings={settings}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLogout={() => void handleLogout()}
        onPullSpreadsheet={() => void handlePullSpreadsheet()}
        pullingSync={pullingSync}
        syncBanner={syncBanner}
        onClearSyncBanner={() => setSyncBanner(null)}
        isHomeroomTeacher={isHomeroomTeacher}
        homeroomClasses={homeroomClasses}
      >
        {renderContent()}
      </AppShell>
      <OfflineIndicator onSyncNow={() => void handleFlushOfflineQueue(token, true)} />
    </>
  );
}
