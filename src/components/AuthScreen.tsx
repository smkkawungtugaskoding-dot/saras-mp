import React, { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  RotateCcw,
  ShieldCheck,
  UserPlus,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { apiFetch, setSavedAppsScriptUrl } from '../lib/api';
import {
  applyDynamicPwaBranding,
  DEFAULT_SCHOOL_LOGO_PATH,
  DEFAULT_SCHOOL_NAME,
} from '../lib/pwaBranding';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { PWAInstallButton } from './PWAInstallButton';
import type { AuthUser, SchoolSettings, UserRole } from '../types';

interface AuthScreenProps {
  onLoginSuccess: (token: string, user: AuthUser) => void;
  syncVersion?: number;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess, syncVersion = 0 }) => {
  const { isOnline, navigatorOnline, manualOffline, setManualOfflineMode } = useOnlineStatus();
  const [mode, setMode] = useState<'login' | 'register' | 'claim' | 'forgot-admin'>('login');
  const [profile, setProfile] = useState<Partial<SchoolSettings>>({});
  const [adminClaimed, setAdminClaimed] = useState(true);

  // Login states (always cleared on mount / logout / switch)
  const [role, setRole] = useState<UserRole>('Admin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // First-run Admin Claim states
  const [claimUsername, setClaimUsername] = useState('admin');
  const [claimPassword, setClaimPassword] = useState('');
  const [claimRecoveryCode, setClaimRecoveryCode] = useState('');
  const [showClaimPassword, setShowClaimPassword] = useState(false);
  const [showClaimRecoveryCode, setShowClaimRecoveryCode] = useState(false);

  // Forgot Admin Password states
  const [forgotUsername, setForgotUsername] = useState('');
  const [forgotVerificationCode, setForgotVerificationCode] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState('');
  const [showForgotCode, setShowForgotCode] = useState(false);
  const [showForgotNewPassword, setShowForgotNewPassword] = useState(false);
  const [showForgotConfirmPassword, setShowForgotConfirmPassword] = useState(false);

  // Register states
  const [regRole, setRegRole] = useState<UserRole>('Guru');
  const [regFullName, setRegFullName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRecoveryCode, setRegRecoveryCode] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegRecoveryCode, setShowRegRecoveryCode] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadPublicProfile = async () => {
    try {
      const res = await apiFetch<{
        profile: Partial<SchoolSettings>;
        hasUsers: boolean;
        adminClaimed: boolean;
      }>('/api/public/school-profile');
      setProfile(res.profile || {});
      setAdminClaimed(res.adminClaimed);
      if (res.profile) {
        applyDynamicPwaBranding(res.profile);
      }
      if (res.profile?.apps_script_url) {
        setSavedAppsScriptUrl(res.profile.apps_script_url);
      }
    } catch {
      // Ignore silent load error
    }
  };

  useEffect(() => {
    setUsername('');
    setPassword('');
    setShowPassword(false);
    setRegUsername('');
    setRegPassword('');
    setRegFullName('');
    setRegRecoveryCode('');
    setShowRegPassword(false);
    setShowRegRecoveryCode(false);
    setClaimUsername('admin');
    setClaimPassword('');
    setClaimRecoveryCode('');
    setShowClaimPassword(false);
    setShowClaimRecoveryCode(false);
    setForgotUsername('');
    setForgotVerificationCode('');
    setForgotNewPassword('');
    setForgotConfirmPassword('');
    setShowForgotCode(false);
    setShowForgotNewPassword(false);
    setShowForgotConfirmPassword(false);
    void loadPublicProfile();
  }, []);

  useEffect(() => {
    if (syncVersion > 0) {
      void loadPublicProfile();
    }
  }, [syncVersion]);

  const switchMode = (nextMode: 'login' | 'register' | 'claim' | 'forgot-admin') => {
    setMode(nextMode);
    setErrorMsg('');
    setSuccessMsg('');
    setUsername('');
    setPassword('');
    setShowPassword(false);
    setRegUsername('');
    setRegPassword('');
    setRegFullName('');
    setRegRecoveryCode('');
    setShowRegPassword(false);
    setShowRegRecoveryCode(false);
    setClaimPassword('');
    setClaimRecoveryCode('');
    setShowClaimPassword(false);
    setShowClaimRecoveryCode(false);
    setForgotUsername('');
    setForgotVerificationCode('');
    setForgotNewPassword('');
    setForgotConfirmPassword('');
    setShowForgotCode(false);
    setShowForgotNewPassword(false);
    setShowForgotConfirmPassword(false);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const res = await apiFetch<{ token: string; user: AuthUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          role,
          username,
          password,
        }),
      });
      setUsername('');
      setPassword('');
      onLoginSuccess(res.token, res.user);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Login gagal.');
    } finally {
      setLoading(false);
    }
  };

  const handleClaimAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (claimRecoveryCode.trim() && claimRecoveryCode.trim().length < 4) {
      setErrorMsg('Kode pemulihan Admin minimal 4 karakter.');
      return;
    }
    setLoading(true);
    try {
      const activatedUsername = claimUsername.trim() || 'admin';
      await apiFetch<{ message: string; username: string }>('/api/auth/claim-admin', {
        method: 'POST',
        body: JSON.stringify({
          username: activatedUsername,
          password: claimPassword,
          fullName: 'Administrator',
          recoveryCode: claimRecoveryCode.trim() || undefined,
        }),
      });
      setAdminClaimed(true);
      setClaimPassword('');
      setClaimRecoveryCode('');
      setShowClaimPassword(false);
      setShowClaimRecoveryCode(false);
      setMode('login');
      setRole('Admin');
      setUsername('');
      setPassword('');
      setSuccessMsg(
        `Akun Admin "${activatedUsername}" berhasil diaktifkan. Silakan login dengan role Admin.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengaktifkan akun Admin.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (forgotNewPassword.length < 3) {
      setErrorMsg('Password baru minimal 3 karakter.');
      return;
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      setErrorMsg('Konfirmasi password baru tidak sama.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; message: string }>(
        '/api/auth/forgot-admin-password',
        {
          method: 'POST',
          body: JSON.stringify({
            username: forgotUsername.trim(),
            verificationCode: forgotVerificationCode.trim(),
            newPassword: forgotNewPassword,
            confirmPassword: forgotConfirmPassword,
          }),
        }
      );
      setForgotUsername('');
      setForgotVerificationCode('');
      setForgotNewPassword('');
      setForgotConfirmPassword('');
      setShowForgotCode(false);
      setShowForgotNewPassword(false);
      setShowForgotConfirmPassword(false);
      setMode('login');
      setRole('Admin');
      setUsername('');
      setPassword('');
      setSuccessMsg(res.message || 'Password Admin berhasil direset. Silakan masuk.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mereset password Admin.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (regRole === 'Admin' && regRecoveryCode.trim() && regRecoveryCode.trim().length < 4) {
      setErrorMsg('Kode pemulihan Admin minimal 4 karakter.');
      return;
    }
    setLoading(true);
    try {
      const registeredRole = regRole;
      await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          role: regRole,
          fullName: regFullName,
          username: regUsername,
          password: regPassword,
          recoveryCode: regRole === 'Admin' && regRecoveryCode.trim() ? regRecoveryCode.trim() : undefined,
        }),
      });
      if (registeredRole === 'Admin') {
        setAdminClaimed(true);
      }
      setRegFullName('');
      setRegUsername('');
      setRegPassword('');
      setRegRecoveryCode('');
      setShowRegPassword(false);
      setShowRegRecoveryCode(false);
      setMode('login');
      setRole(registeredRole);
      setUsername('');
      setPassword('');
      setSuccessMsg('Pendaftaran berhasil! Silakan masuk menggunakan akun yang baru didaftarkan.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Pendaftaran gagal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50/80 to-blue-100/70 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-gradient-to-b from-sky-100/95 via-blue-100/95 to-blue-200/80 border border-blue-200 rounded-3xl overflow-hidden shadow-lg shadow-blue-900/10">
        <div className="h-1.5 w-full bg-gradient-to-r from-sky-400 via-blue-400 to-sky-400" />
        <div className="p-6 sm:p-8">
          {/* Centered School Logo & Soft Blue Header */}
          <div className="flex flex-col items-center text-center bg-gradient-to-b from-blue-200/45 to-transparent border-b border-blue-200/80 -mx-6 -mt-6 px-6 pt-6 pb-5 mb-6 sm:-mx-8 sm:-mt-8 sm:px-8 sm:pt-7">
            <img
              src={profile.logo_data || DEFAULT_SCHOOL_LOGO_PATH}
              alt="Logo Sekolah"
              referrerPolicy="no-referrer"
              className="w-16 h-16 sm:w-20 sm:h-20 object-contain rounded-2xl border border-blue-200 bg-white p-1.5 mb-3.5 shrink-0 shadow-sm"
            />
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {mode === 'claim'
                ? 'Aktivasi Akun Admin Pertama'
                : mode === 'forgot-admin'
                ? 'Reset Password Admin'
                : mode === 'register'
                ? 'Daftar Pengguna Baru'
                : 'Masuk ke Akun Anda'}
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-blue-700 mt-1">
              {profile.school_name || DEFAULT_SCHOOL_NAME}
            </p>
            <p className="text-xs text-slate-600 mt-1">
              {mode === 'claim'
                ? 'Tetapkan password awal akun admin untuk mulai mengelola sekolah.'
                : mode === 'forgot-admin'
                ? 'Masukkan username Admin dan kode pemulihan atau NPSN / NUPTK sekolah.'
                : mode === 'register'
                ? 'Buat akun Admin, Guru, atau Wali Kelas untuk menggunakan SARAS.'
                : 'Pilih role pengguna, isi username, dan password untuk masuk.'}
            </p>
          </div>

          <div>
            {!isOnline && (
              <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-medium">
                  <WifiOff className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  Mode Offline aktif — masuk dengan akun yang pernah login di perangkat ini.
                </span>
                {manualOffline && navigatorOnline && (
                  <button
                    type="button"
                    onClick={() => setManualOfflineMode(false)}
                    className="px-2 py-1 rounded-lg bg-amber-600 text-white font-semibold whitespace-nowrap"
                  >
                    Online
                  </button>
                )}
              </div>
            )}

            {!adminClaimed && mode === 'login' && (
              <div className="mb-4 p-3 rounded-xl bg-white/80 border border-blue-300 text-xs text-blue-950 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <span>Akun Admin awal belum diaktifkan.</span>
                <button
                  type="button"
                  onClick={() => switchMode('claim')}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold whitespace-nowrap self-start sm:self-auto transition-colors"
                >
                  Aktivasi Admin
                </button>
              </div>
            )}

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs sm:text-sm text-rose-800">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs sm:text-sm text-emerald-800">
                {successMsg}
              </div>
            )}

            {mode === 'claim' ? (
              <form onSubmit={handleClaimAdminSubmit} className="space-y-4" autoComplete="off">
                <div>
                  <label htmlFor="claim-username" className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Username Admin
                  </label>
                  <input
                    id="claim-username"
                    type="text"
                    required
                    minLength={3}
                    value={claimUsername}
                    onChange={(e) => setClaimUsername(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="claim-password" className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Password Admin
                  </label>
                  <div className="relative">
                    <input
                      id="claim-password"
                      type={showClaimPassword ? 'text' : 'password'}
                      required
                      minLength={3}
                      value={claimPassword}
                      onChange={(e) => setClaimPassword(e.target.value)}
                      placeholder="Minimal 3 karakter (cth: 123)"
                      autoComplete="new-password"
                      className="w-full min-h-[44px] rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowClaimPassword((prev) => !prev)}
                      aria-label={showClaimPassword ? 'Sembunyikan password' : 'Lihat password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-blue-600 rounded-lg"
                    >
                      {showClaimPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="claim-recovery" className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Kode Pemulihan Admin (Opsional)
                  </label>
                  <div className="relative">
                    <input
                      id="claim-recovery"
                      type={showClaimRecoveryCode ? 'text' : 'password'}
                      value={claimRecoveryCode}
                      onChange={(e) => setClaimRecoveryCode(e.target.value)}
                      placeholder="Minimal 4 karakter untuk Lupa Password"
                      autoComplete="new-password"
                      className="w-full min-h-[44px] rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowClaimRecoveryCode((prev) => !prev)}
                      aria-label={showClaimRecoveryCode ? 'Sembunyikan kode pemulihan' : 'Lihat kode pemulihan'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-blue-600 rounded-lg"
                    >
                      {showClaimRecoveryCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-sm shadow-blue-900/15"
                >
                  <KeyRound className="w-4 h-4" />
                  {loading ? 'Menyimpan...' : 'Aktifkan Akun Admin'}
                </button>

                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-xs sm:text-sm font-medium text-blue-700 hover:text-blue-900 hover:underline"
                  >
                    Kembali ke Login
                  </button>
                </div>
              </form>
            ) : mode === 'forgot-admin' ? (
              <form onSubmit={handleForgotAdminSubmit} className="space-y-4" autoComplete="off">
                <div>
                  <label htmlFor="forgot-username" className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Username Admin
                  </label>
                  <input
                    id="forgot-username"
                    type="text"
                    required
                    minLength={3}
                    value={forgotUsername}
                    onChange={(e) => setForgotUsername(e.target.value)}
                    placeholder="Masukkan username akun Admin"
                    autoComplete="off"
                    className="w-full min-h-[44px] rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="forgot-code" className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Kode Pemulihan / NPSN / NUPTK Sekolah
                  </label>
                  <div className="relative">
                    <input
                      id="forgot-code"
                      type={showForgotCode ? 'text' : 'password'}
                      required
                      minLength={4}
                      value={forgotVerificationCode}
                      onChange={(e) => setForgotVerificationCode(e.target.value)}
                      placeholder="Masukkan kode pemulihan atau NPSN/NUPTK"
                      autoComplete="off"
                      className="w-full min-h-[44px] rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowForgotCode((prev) => !prev)}
                      aria-label={showForgotCode ? 'Sembunyikan kode verifikasi' : 'Lihat kode verifikasi'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-blue-600 rounded-lg"
                    >
                      {showForgotCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="forgot-new-password" className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Password Baru
                  </label>
                  <div className="relative">
                    <input
                      id="forgot-new-password"
                      type={showForgotNewPassword ? 'text' : 'password'}
                      required
                      minLength={3}
                      value={forgotNewPassword}
                      onChange={(e) => setForgotNewPassword(e.target.value)}
                      placeholder="Minimal 3 karakter"
                      autoComplete="new-password"
                      className="w-full min-h-[44px] rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowForgotNewPassword((prev) => !prev)}
                      aria-label={showForgotNewPassword ? 'Sembunyikan password baru' : 'Lihat password baru'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-blue-600 rounded-lg"
                    >
                      {showForgotNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="forgot-confirm-password" className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Konfirmasi Password Baru
                  </label>
                  <div className="relative">
                    <input
                      id="forgot-confirm-password"
                      type={showForgotConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={3}
                      value={forgotConfirmPassword}
                      onChange={(e) => setForgotConfirmPassword(e.target.value)}
                      placeholder="Ulangi password baru"
                      autoComplete="new-password"
                      className="w-full min-h-[44px] rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowForgotConfirmPassword((prev) => !prev)}
                      aria-label={showForgotConfirmPassword ? 'Sembunyikan konfirmasi password' : 'Lihat konfirmasi password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-blue-600 rounded-lg"
                    >
                      {showForgotConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-sm shadow-blue-900/15"
                >
                  <RotateCcw className="w-4 h-4" />
                  {loading ? 'Memproses...' : 'Reset Password Admin'}
                </button>

                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      switchMode('login');
                      setRole('Admin');
                    }}
                    className="text-xs sm:text-sm font-medium text-blue-700 hover:text-blue-900 hover:underline py-1"
                  >
                    Kembali ke Login Admin
                  </button>
                </div>
              </form>
            ) : mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4" autoComplete="off">
                <div>
                  <label htmlFor="login-role" className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Role Pengguna
                  </label>
                  <select
                    id="login-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full min-h-[44px] rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 transition-colors"
                  >
                    <option value="Admin">Admin</option>
                    <option value="Guru">Guru</option>
                    <option value="Wali Kelas">Wali Kelas</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="login-username" className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Username
                  </label>
                  <input
                    id="login-username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan username"
                    autoComplete="off"
                    className="w-full min-h-[44px] rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 transition-colors"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label htmlFor="login-password" className="block text-xs font-semibold text-slate-800">
                      Password
                    </label>
                    {role === 'Admin' && (
                      <button
                        type="button"
                        onClick={() => switchMode('forgot-admin')}
                        className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline"
                      >
                        Lupa Password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan password"
                      autoComplete="new-password"
                      className="w-full min-h-[44px] rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-blue-600 rounded-lg"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-sm shadow-blue-900/15"
                >
                  <LogIn className="w-4 h-4" />
                  {loading ? 'Memproses...' : 'Masuk Aplikasi'}
                </button>

                <div className="pt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center">
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    className="text-xs sm:text-sm font-medium text-blue-700 hover:text-blue-900 hover:underline py-1"
                  >
                    Belum punya akun? Daftar Baru
                  </button>
                  {role === 'Admin' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot-admin')}
                      className="text-xs sm:text-sm font-medium text-slate-700 hover:text-blue-900 hover:underline py-1 inline-flex items-center gap-1"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Lupa Password Admin</span>
                    </button>
                  )}
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4" autoComplete="off">
                <div>
                  <label htmlFor="reg-role" className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Role Pengguna
                  </label>
                  <select
                    id="reg-role"
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value as UserRole)}
                    className="w-full min-h-[44px] rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 transition-colors"
                  >
                    <option value="Guru">Guru</option>
                    <option value="Wali Kelas">Wali Kelas</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="reg-fullname" className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Nama Lengkap
                  </label>
                  <input
                    id="reg-fullname"
                    type="text"
                    required
                    value={regFullName}
                    onChange={(e) => setRegFullName(e.target.value)}
                    placeholder="Contoh: Siti Aminah, S.Pd"
                    className="w-full min-h-[44px] rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="reg-username" className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Username Baru
                  </label>
                  <input
                    id="reg-username"
                    type="text"
                    required
                    minLength={3}
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder="Minimal 3 karakter"
                    autoComplete="off"
                    className="w-full min-h-[44px] rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="reg-password" className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Password Baru
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showRegPassword ? 'text' : 'password'}
                      required
                      minLength={3}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Minimal 3 karakter"
                      autoComplete="new-password"
                      className="w-full min-h-[44px] rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword((prev) => !prev)}
                      aria-label={showRegPassword ? 'Sembunyikan password' : 'Lihat password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-blue-600 rounded-lg"
                    >
                      {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {regRole === 'Admin' && (
                  <div>
                    <label
                      htmlFor="reg-recovery"
                      className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 mb-1.5"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-700" />
                      Kode Pemulihan Admin (Opsional)
                    </label>
                    <div className="relative">
                      <input
                        id="reg-recovery"
                        type={showRegRecoveryCode ? 'text' : 'password'}
                        value={regRecoveryCode}
                        onChange={(e) => setRegRecoveryCode(e.target.value)}
                        placeholder="Minimal 4 karakter untuk Lupa Password"
                        autoComplete="new-password"
                        className="w-full min-h-[44px] rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegRecoveryCode((prev) => !prev)}
                        aria-label={showRegRecoveryCode ? 'Sembunyikan kode pemulihan' : 'Lihat kode pemulihan'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-blue-600 rounded-lg"
                      >
                        {showRegRecoveryCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-sm shadow-blue-900/15"
                >
                  <UserPlus className="w-4 h-4" />
                  {loading ? 'Menyimpan...' : 'Daftar & Simpan Akun'}
                </button>

                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-xs sm:text-sm font-medium text-blue-700 hover:text-blue-900 hover:underline py-1"
                  >
                    Sudah punya akun? Kembali ke Login
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Mode Online/Offline & Install Aplikasi HP/Laptop */}
          <div className="mt-6 pt-4 border-t border-blue-200/80 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setManualOfflineMode(!isOnline ? false : true)}
              disabled={!navigatorOnline && !manualOffline}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                isOnline
                  ? 'border-emerald-300 bg-white/85 text-emerald-800 hover:bg-white'
                  : 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              {isOnline ? <Wifi className="w-3.5 h-3.5 text-emerald-600" /> : <WifiOff className="w-3.5 h-3.5 text-amber-600" />}
              <span>{isOnline ? 'Mode Online' : 'Mode Offline'}</span>
            </button>
            <PWAInstallButton compact />
          </div>
        </div>
      </div>
    </div>
  );
};
