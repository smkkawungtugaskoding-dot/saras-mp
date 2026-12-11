import type {
  AtpTpPlan,
  AuthUser,
  DashboardStats,
  HomeroomTeacher,
  SchoolSettings,
  Student,
  Subject,
  Teacher,
  TeacherContext,
  TeacherSubjectAssignment,
  TeachingJournal,
  TeachingModule,
  UserRole,
} from '../types';

export interface OfflineKktpRecord {
  teacher_id: number;
  subject_name: string;
  class_name: string;
  academic_year: string;
  semester: string;
  interval_value: number;
  tp_list: string | string[];
}

export interface OfflineGradeRecord {
  student_id: number;
  teacher_id: number;
  subject_name: string;
  class_name: string;
  academic_year: string;
  semester: string;
  sumatif_scores: string | Array<number | null>;
  sts: number | null;
  sas: number | null;
  sisipan_score: number | null;
  sisipan_competency: string;
  final_score: number | null;
  final_competency: string;
}

export interface OfflineAttendanceRecord {
  student_id: number;
  class_name: string;
  date: string;
  status: 'H' | 'S' | 'I' | 'A';
  recorded_by?: string;
}

export interface OfflineDbSnapshot {
  settings: SchoolSettings;
  students: Student[];
  teachers: Teacher[];
  subjects: Subject[];
  teacherSubjects: TeacherSubjectAssignment[];
  homeroomTeachers: HomeroomTeacher[];
  journals: TeachingJournal[];
  modules: TeachingModule[];
  atpTp: AtpTpPlan[];
  kktp: OfflineKktpRecord[];
  grades: OfflineGradeRecord[];
  attendance: OfflineAttendanceRecord[];
  publicProfile: {
    profile: Partial<SchoolSettings>;
    hasUsers: boolean;
    adminClaimed: boolean;
  };
  nextTempId: number;
  lastCachedAt: string | null;
}

export interface OfflineMutation {
  id: string;
  url: string;
  method: 'POST' | 'PUT' | 'DELETE';
  body: unknown;
  tempId?: number;
  entityType?: 'student' | 'teacher' | 'subject' | 'teacher_subject' | 'homeroom' | 'journal' | 'module' | 'atp_tp';
  createdAt: string;
}

export interface OfflineUserRecord {
  username: string;
  role: UserRole;
  fullName: string;
  salt: string;
  hash: string;
  lastToken?: string;
  updatedAt: string;
}

export interface ActiveSessionRecord {
  token: string;
  user: AuthUser;
}

export interface OfflineSyncState {
  pendingCount: number;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  lastSyncError: string | null;
}

const IDB_NAME = 'saras_offline_db';
const IDB_VERSION = 1;
const IDB_STORE = 'kv';
const SNAPSHOT_KEY = 'db_snapshot';
const QUEUE_KEY = 'sync_queue';
const USERS_KEY = 'offline_users';
const SESSION_KEY = 'active_session';
const FALLBACK_PREFIX = 'saras_idb_fallback_';
const SESSION_FALLBACK_KEY = 'saras_active_session';
const SYNC_EVENT = 'saras-offline-sync-update';

const DEFAULT_SETTINGS: SchoolSettings = {
  id: 1,
  school_name: 'SMP Mardi Putera Surabaya',
  principal_name: 'Lina Maslihatin, S.Pt, M.Pd',
  nuptk: '',
  npsn: '',
  accreditation: 'A',
  curriculum: 'Kurikulum Merdeka',
  postal_code: '',
  address: '',
  phone: '',
  logo_data: '',
  apps_script_url: '',
  spreadsheet_url: '',
  vercel_url: '',
};

function createDefaultSnapshot(): OfflineDbSnapshot {
  return {
    settings: { ...DEFAULT_SETTINGS },
    students: [],
    teachers: [],
    subjects: [],
    teacherSubjects: [],
    homeroomTeachers: [],
    journals: [],
    modules: [],
    atpTp: [],
    kktp: [],
    grades: [],
    attendance: [],
    publicProfile: {
      profile: {
        school_name: DEFAULT_SETTINGS.school_name,
        curriculum: DEFAULT_SETTINGS.curriculum,
        accreditation: DEFAULT_SETTINGS.accreditation,
      },
      hasUsers: false,
      adminClaimed: false,
    },
    nextTempId: -1,
    lastCachedAt: null,
  };
}

let dbPromise: Promise<IDBDatabase | null> | null = null;
let opChain: Promise<unknown> = Promise.resolve();
let syncState: OfflineSyncState = {
  pendingCount: 0,
  isSyncing: false,
  lastSyncedAt: null,
  lastSyncError: null,
};
let flushInFlight: Promise<{ synced: number; remaining: number; error?: string }> | null = null;

function serializeOp<T>(task: () => Promise<T>): Promise<T> {
  const next = opChain.then(task, task);
  opChain = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

function notifySyncState() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { ...syncState } }));
  }
}

export function getOfflineSyncState(): OfflineSyncState {
  return { ...syncState };
}

export function subscribeOfflineSync(listener: (state: OfflineSyncState) => void): () => void {
  const handler = () => listener(getOfflineSyncState());
  if (typeof window !== 'undefined') {
    window.addEventListener(SYNC_EVENT, handler);
  }
  return () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener(SYNC_EVENT, handler);
    }
  };
}

function openIdb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase | null>((resolve) => {
      try {
        const req = indexedDB.open(IDB_NAME, IDB_VERSION);
        req.onupgradeneeded = () => {
          const database = req.result;
          if (!database.objectStoreNames.contains(IDB_STORE)) {
            database.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }
  return dbPromise;
}

async function kvGet<T>(key: string): Promise<T | null> {
  const db = await openIdb();
  if (db) {
    try {
      const result = await new Promise<T | null>((resolve) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const store = tx.objectStore(IDB_STORE);
        const req = store.get(key);
        req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
        req.onerror = () => resolve(null);
      });
      if (result !== null) return result;
    } catch {
      // fallback below
    }
  }
  try {
    const raw = window.localStorage.getItem(`${FALLBACK_PREFIX}${key}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

async function kvSet<T>(key: string, value: T): Promise<void> {
  const db = await openIdb();
  if (db) {
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        const store = tx.objectStore(IDB_STORE);
        const req = store.put(value, key);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
      return;
    } catch {
      // fallback to localStorage
    }
  }
  try {
    window.localStorage.setItem(`${FALLBACK_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

async function kvDelete(key: string): Promise<void> {
  const db = await openIdb();
  if (db) {
    try {
      await new Promise<void>((resolve) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        const store = tx.objectStore(IDB_STORE);
        const req = store.delete(key);
        req.onsuccess = () => resolve();
        req.onerror = () => resolve();
      });
    } catch {
      // ignore
    }
  }
  try {
    window.localStorage.removeItem(`${FALLBACK_PREFIX}${key}`);
  } catch {
    // ignore
  }
}

async function readSnapshot(): Promise<OfflineDbSnapshot> {
  const stored = await kvGet<OfflineDbSnapshot>(SNAPSHOT_KEY);
  if (!stored) return createDefaultSnapshot();
  return {
    ...createDefaultSnapshot(),
    ...stored,
    settings: { ...DEFAULT_SETTINGS, ...(stored.settings || {}) },
  };
}

async function writeSnapshot(snapshot: OfflineDbSnapshot): Promise<void> {
  await kvSet(SNAPSHOT_KEY, snapshot);
}

async function readQueue(): Promise<OfflineMutation[]> {
  const q = await kvGet<OfflineMutation[]>(QUEUE_KEY);
  const list = Array.isArray(q) ? q : [];
  if (syncState.pendingCount !== list.length) {
    syncState = { ...syncState, pendingCount: list.length };
    notifySyncState();
  }
  return list;
}

async function writeQueue(queue: OfflineMutation[]): Promise<void> {
  await kvSet(QUEUE_KEY, queue);
  syncState = { ...syncState, pendingCount: queue.length };
  notifySyncState();
}

export async function refreshOfflineSyncCounter(): Promise<number> {
  const q = await readQueue();
  return q.length;
}

export async function saveActiveSession(token: string, user: AuthUser): Promise<void> {
  const record: ActiveSessionRecord = { token, user };
  try {
    window.localStorage.setItem(SESSION_FALLBACK_KEY, JSON.stringify(record));
  } catch {
    // ignore
  }
  await kvSet(SESSION_KEY, record);
}

export async function restoreActiveSession(): Promise<ActiveSessionRecord | null> {
  try {
    const raw = window.localStorage.getItem(SESSION_FALLBACK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ActiveSessionRecord;
      if (parsed?.token && parsed?.user?.username) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  const fromIdb = await kvGet<ActiveSessionRecord>(SESSION_KEY);
  if (fromIdb?.token && fromIdb?.user?.username) {
    return fromIdb;
  }
  return null;
}

export async function clearActiveSession(): Promise<void> {
  try {
    window.localStorage.removeItem(SESSION_FALLBACK_KEY);
  } catch {
    // ignore
  }
  await kvDelete(SESSION_KEY);
}

async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback FNV-based hash only for insecure non-HTTPS dev contexts without crypto.subtle
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i += 1) {
    const c = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ c, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

function randomSalt(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint8Array(16);
    crypto.getRandomValues(arr);
    return Array.from(arr)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `${Date.now().toString(16)}_${Math.random().toString(16).slice(2)}`;
}

export async function cacheOfflineUserCredential(
  username: string,
  password: string,
  role: UserRole,
  fullName: string,
  lastToken?: string
): Promise<void> {
  const cleanUser = username.trim();
  if (!cleanUser || !password) return;
  const salt = randomSalt();
  const hash = await sha256Hex(`${salt}:${cleanUser.toLowerCase()}:${password}`);
  await serializeOp(async () => {
    const users = (await kvGet<OfflineUserRecord[]>(USERS_KEY)) || [];
    const idx = users.findIndex((u) => u.username.toLowerCase() === cleanUser.toLowerCase());
    const nextRecord: OfflineUserRecord = {
      username: cleanUser,
      role,
      fullName,
      salt,
      hash,
      lastToken: lastToken || (idx >= 0 ? users[idx].lastToken : undefined),
      updatedAt: new Date().toISOString(),
    };
    if (idx >= 0) {
      users[idx] = nextRecord;
    } else {
      users.push(nextRecord);
    }
    await kvSet(USERS_KEY, users);
  });
}

export async function verifyOfflineLogin(
  role: UserRole,
  username: string,
  password: string
): Promise<{ token: string; user: AuthUser }> {
  const cleanUser = username.trim();
  if (!cleanUser || !password) {
    throw new Error('Role pengguna, username, dan password wajib diisi.');
  }
  const users = (await kvGet<OfflineUserRecord[]>(USERS_KEY)) || [];
  if (users.length === 0) {
    throw new Error(
      'Mode Offline: belum ada akun yang tersimpan di perangkat ini. Hubungkan internet sekali untuk masuk pertama kali.'
    );
  }
  const matched = users.find((u) => u.username.toLowerCase() === cleanUser.toLowerCase());
  if (!matched) {
    throw new Error(
      'Mode Offline: akun ini belum pernah login online di perangkat ini. Hubungkan internet untuk masuk pertama kali.'
    );
  }
  const expected = await sha256Hex(`${matched.salt}:${cleanUser.toLowerCase()}:${password}`);
  if (expected !== matched.hash) {
    throw new Error('Username atau password salah.');
  }

  let effectiveRole = matched.role;
  if (matched.role !== role) {
    const snap = await readSnapshot();
    const isHomeroom = snap.homeroomTeachers.some(
      (h) => (h.teacher_name || '').trim().toLowerCase() === matched.fullName.trim().toLowerCase()
    );
    const canSwitch =
      (matched.role === 'Guru' && role === 'Wali Kelas' && isHomeroom) ||
      (matched.role === 'Wali Kelas' && role === 'Guru');
    if (!canSwitch) {
      throw new Error(`Akun ini terdaftar sebagai ${matched.role}, bukan ${role}.`);
    }
    effectiveRole = role;
  }

  const loginAt = new Date().toISOString();
  const user: AuthUser = {
    id: -1,
    username: matched.username,
    role: effectiveRole,
    fullName: matched.fullName,
    loginAt,
  };
  const token = matched.lastToken || `offline-${Date.now()}`;
  await saveActiveSession(token, user);
  return { token, user };
}

function buildCompetencyText(score: number, tpList: string[], kktp = 75): string {
  const tpSummary = tpList.length > 0 ? tpList[0] : 'Tujuan Pembelajaran Lingkup Materi';
  const tpLower = tpList.length > 1 ? tpList[tpList.length - 1] : 'Tujuan Pembelajaran Lingkup Materi';
  if (score >= 93) {
    return `Menunjukkan penguasaan yang sangat baik dalam ${tpSummary}. Perlu penguatan dalam ${tpLower}.`;
  }
  if (score >= 83) {
    return `Menunjukkan penguasaan yang baik dalam ${tpSummary}. Perlu peningkatan dalam ${tpLower}.`;
  }
  if (score >= kktp) {
    return `Menunjukkan penguasaan cukup baik dalam ${tpSummary}. Perlu bimbingan dalam ${tpLower}.`;
  }
  return `Kurang menguasai dalam ${tpSummary}. Perlu pendampingan dalam ${tpLower}.`;
}

function parseSumatif(raw: string | Array<number | null> | undefined): Array<number | null> {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function parseTpList(raw: string | string[] | undefined): string[] {
  if (Array.isArray(raw) && raw.length > 0) return raw;
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed.map(String);
    } catch {
      // ignore
    }
  }
  return [
    'TP 1: Memahami konsep dasar materi',
    'TP 2: Menganalisis dan menerapkan konsep',
    'TP 3: Menyelesaikan masalah kontekstual',
  ];
}

export async function applyServerSnapshotToCache(serverData: Partial<OfflineDbSnapshot>): Promise<void> {
  await serializeOp(async () => {
    const queue = await readQueue();
    // Do not overwrite local unsynced mutations if there are pending offline writes
    if (queue.length > 0) return;

    const current = await readSnapshot();
    const next: OfflineDbSnapshot = {
      ...current,
      settings: serverData.settings ? { ...DEFAULT_SETTINGS, ...serverData.settings } : current.settings,
      students: Array.isArray(serverData.students) ? serverData.students : current.students,
      teachers: Array.isArray(serverData.teachers) ? serverData.teachers : current.teachers,
      subjects: Array.isArray(serverData.subjects) ? serverData.subjects : current.subjects,
      teacherSubjects: Array.isArray(serverData.teacherSubjects)
        ? serverData.teacherSubjects
        : current.teacherSubjects,
      homeroomTeachers: Array.isArray(serverData.homeroomTeachers)
        ? serverData.homeroomTeachers
        : current.homeroomTeachers,
      journals: Array.isArray(serverData.journals) ? serverData.journals : current.journals,
      modules: Array.isArray(serverData.modules) ? serverData.modules : current.modules,
      atpTp: Array.isArray(serverData.atpTp) ? serverData.atpTp : current.atpTp,
      kktp: Array.isArray(serverData.kktp) ? serverData.kktp : current.kktp,
      grades: Array.isArray(serverData.grades) ? serverData.grades : current.grades,
      attendance: Array.isArray(serverData.attendance) ? serverData.attendance : current.attendance,
      publicProfile: {
        profile: serverData.settings || current.publicProfile.profile,
        hasUsers: current.publicProfile.hasUsers,
        adminClaimed: current.publicProfile.adminClaimed,
      },
      lastCachedAt: new Date().toISOString(),
    };
    await writeSnapshot(next);
  });
}

export async function mirrorOnlineGetToCache(url: string, data: unknown): Promise<void> {
  const [pathname, search = ''] = url.split('?');
  const params = new URLSearchParams(search);
  await serializeOp(async () => {
    const queue = await readQueue();
    if (queue.length > 0) return; // preserve unsynced local changes

    const snap = await readSnapshot();
    let changed = false;

    if (pathname === '/api/public/school-profile' && data && typeof data === 'object') {
      const d = data as { profile: Partial<SchoolSettings>; hasUsers: boolean; adminClaimed: boolean };
      snap.publicProfile = d;
      if (d.profile) {
        snap.settings = { ...snap.settings, ...d.profile };
      }
      changed = true;
    } else if (pathname === '/api/settings' && data && typeof data === 'object') {
      snap.settings = { ...DEFAULT_SETTINGS, ...(data as SchoolSettings) };
      snap.publicProfile = {
        ...snap.publicProfile,
        profile: snap.settings,
      };
      changed = true;
    } else if (pathname === '/api/students' && Array.isArray(data) && !params.get('q') && !params.get('className')) {
      snap.students = data as Student[];
      changed = true;
    } else if (pathname === '/api/teachers' && Array.isArray(data) && !params.get('q')) {
      snap.teachers = data as Teacher[];
      changed = true;
    } else if (pathname === '/api/subjects' && Array.isArray(data)) {
      snap.subjects = data as Subject[];
      changed = true;
    } else if (pathname === '/api/teacher-subjects' && Array.isArray(data)) {
      snap.teacherSubjects = data as TeacherSubjectAssignment[];
      changed = true;
    } else if (pathname === '/api/homeroom-teachers' && Array.isArray(data)) {
      snap.homeroomTeachers = data as HomeroomTeacher[];
      changed = true;
    } else if (pathname === '/api/journals' && Array.isArray(data) && !params.get('className') && !params.get('date')) {
      snap.journals = data as TeachingJournal[];
      changed = true;
    } else if (
      pathname === '/api/modules' &&
      Array.isArray(data) &&
      !params.get('grade') &&
      !params.get('subject') &&
      !params.get('q')
    ) {
      snap.modules = data as TeachingModule[];
      changed = true;
    } else if (
      pathname === '/api/atp-tp' &&
      Array.isArray(data) &&
      !params.get('grade') &&
      !params.get('semester') &&
      !params.get('subject') &&
      !params.get('q')
    ) {
      snap.atpTp = data as AtpTpPlan[];
      changed = true;
    }

    if (changed) {
      snap.lastCachedAt = new Date().toISOString();
      await writeSnapshot(snap);
    }
  });
}

export async function handleOfflineGet(url: string): Promise<unknown> {
  const [pathname, search = ''] = url.split('?');
  const params = new URLSearchParams(search);
  const snap = await readSnapshot();
  const queue = await readQueue();
  const activeSession = await restoreActiveSession();

  if (pathname === '/api/public/school-profile') {
    const users = (await kvGet<OfflineUserRecord[]>(USERS_KEY)) || [];
    return {
      profile: {
        school_name: snap.settings.school_name,
        principal_name: snap.settings.principal_name,
        curriculum: snap.settings.curriculum,
        accreditation: snap.settings.accreditation,
        logo_data: snap.settings.logo_data,
        apps_script_url: snap.settings.apps_script_url,
        spreadsheet_url: snap.settings.spreadsheet_url,
        vercel_url: snap.settings.vercel_url,
      },
      hasUsers: snap.publicProfile.hasUsers || users.length > 0,
      adminClaimed: snap.publicProfile.adminClaimed || users.some((u) => u.role === 'Admin'),
    };
  }

  if (pathname === '/api/settings') {
    return snap.settings;
  }

  if (pathname === '/api/sync/status') {
    return {
      connected: Boolean(snap.settings.apps_script_url),
      appsScriptUrl: snap.settings.apps_script_url,
      spreadsheetUrl: snap.settings.spreadsheet_url,
      vercelUrl: snap.settings.vercel_url,
      lastSyncedAt: syncState.lastSyncedAt,
      lastPulledAt: snap.lastCachedAt,
      pendingOfflineCount: queue.length,
    };
  }

  if (pathname === '/api/dashboard') {
    const grades = ['7', '8', '9'];
    const rombels = ['A', 'B', 'C', 'D'];
    const classMap = new Map<
      string,
      { className: string; grade: string; rombel: string; total: number; male: number; female: number }
    >();
    for (const g of grades) {
      for (const r of rombels) {
        const cn = `${g}${r}`;
        classMap.set(cn, { className: cn, grade: g, rombel: r, total: 0, male: 0, female: 0 });
      }
    }
    let maleStudents = 0;
    let femaleStudents = 0;
    for (const s of snap.students) {
      const entry = classMap.get(s.class_name) || {
        className: s.class_name,
        grade: s.grade,
        rombel: s.rombel,
        total: 0,
        male: 0,
        female: 0,
      };
      entry.total += 1;
      if (s.gender === 'Laki-laki') {
        entry.male += 1;
        maleStudents += 1;
      } else {
        entry.female += 1;
        femaleStudents += 1;
      }
      classMap.set(s.class_name, entry);
    }
    const breakdown = Array.from(classMap.values());
    const stats: DashboardStats = {
      totalStudents: snap.students.length,
      maleStudents,
      femaleStudents,
      totalTeachers: snap.teachers.length,
      totalSubjects: snap.subjects.length,
      totalHomerooms: snap.homeroomTeachers.length,
      totalClassesWithStudents: breakdown.filter((c) => c.total > 0).length,
      classBreakdown: breakdown,
    };
    return stats;
  }

  if (pathname === '/api/students') {
    const q = (params.get('q') || '').trim().toLowerCase();
    const classFilter = (params.get('className') || '').trim();
    return snap.students
      .filter((s) => (!q || s.name.toLowerCase().includes(q)) && (!classFilter || s.class_name === classFilter))
      .sort((a, b) => a.name.localeCompare(b.name, 'id', { sensitivity: 'base' }));
  }

  if (pathname === '/api/teachers') {
    const q = (params.get('q') || '').trim().toLowerCase();
    return snap.teachers
      .filter((t) => !q || t.name.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name, 'id', { sensitivity: 'base' }));
  }

  if (pathname === '/api/subjects') {
    return [...snap.subjects].sort(
      (a, b) => a.code.localeCompare(b.code) || a.name.localeCompare(b.name, 'id', { sensitivity: 'base' })
    );
  }

  if (pathname === '/api/teacher-subjects') {
    return [...snap.teacherSubjects].sort(
      (a, b) =>
        a.teacher_name.localeCompare(b.teacher_name, 'id', { sensitivity: 'base' }) ||
        a.class_name.localeCompare(b.class_name)
    );
  }

  if (pathname === '/api/homeroom-teachers') {
    return [...snap.homeroomTeachers].sort(
      (a, b) =>
        a.teacher_name.localeCompare(b.teacher_name, 'id', { sensitivity: 'base' }) ||
        a.class_name.localeCompare(b.class_name)
    );
  }

  if (pathname === '/api/teacher/context') {
    const fullName = activeSession?.user.fullName || '';
    const role = activeSession?.user.role || 'Guru';
    const matchedTeacher =
      snap.teachers.find((t) => t.name.trim().toLowerCase() === fullName.trim().toLowerCase()) || null;
    const allAssignments = snap.teacherSubjects.map((a) => ({
      id: a.id,
      teacher_id: a.teacher_id,
      subject_id: a.subject_id,
      class_name: a.class_name,
      teacher_name: a.teacher_name,
      subject_code: a.subject_code,
      subject_name: a.subject_name,
    }));
    const allHomerooms = snap.homeroomTeachers.map((h) => ({
      id: h.id,
      class_name: h.class_name,
      teacher_name: h.teacher_name,
      teacher_id: h.teacher_id,
    }));
    const myAssignments = matchedTeacher
      ? allAssignments.filter((a) => a.teacher_id === matchedTeacher.id)
      : [];
    const myHomerooms = matchedTeacher
      ? allHomerooms.filter((h) => h.teacher_id === matchedTeacher.id)
      : [];
    const isHomeroomRole = role === 'Wali Kelas';
    const ctx: TeacherContext = {
      matchedTeacher,
      isHomeroomTeacher: isHomeroomRole || myHomerooms.length > 0,
      myHomerooms: myHomerooms.length > 0 ? myHomerooms : isHomeroomRole ? allHomerooms : [],
      allHomerooms,
      myAssignments,
      allAssignments,
    };
    return ctx;
  }

  if (pathname === '/api/journals') {
    const classFilter = (params.get('className') || '').trim();
    const dateFilter = (params.get('date') || '').trim();
    return snap.journals
      .filter((j) => (!classFilter || j.class_name === classFilter) && (!dateFilter || j.date === dateFilter))
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  }

  if (pathname === '/api/modules') {
    const grade = (params.get('grade') || '').trim();
    const subject = (params.get('subject') || '').trim();
    const q = (params.get('q') || '').trim().toLowerCase();
    return (snap.modules || [])
      .filter(
        (m) =>
          (!grade || m.grade === grade) &&
          (!subject || m.subject_name === subject) &&
          (!q ||
            m.title.toLowerCase().includes(q) ||
            m.topic.toLowerCase().includes(q) ||
            m.subject_name.toLowerCase().includes(q) ||
            m.teacher_name.toLowerCase().includes(q))
      )
      .sort((a, b) => b.id - a.id);
  }

  if (pathname === '/api/atp-tp') {
    const grade = (params.get('grade') || '').trim();
    const semester = (params.get('semester') || '').trim();
    const subject = (params.get('subject') || '').trim();
    const q = (params.get('q') || '').trim().toLowerCase();
    return (snap.atpTp || [])
      .filter(
        (a) =>
          (!grade || a.grade === grade) &&
          (!semester || a.semester === semester) &&
          (!subject || a.subject_name === subject) &&
          (!q ||
            a.atp_title.toLowerCase().includes(q) ||
            a.atp_code.toLowerCase().includes(q) ||
            a.subject_name.toLowerCase().includes(q) ||
            a.element.toLowerCase().includes(q) ||
            a.learning_objectives.toLowerCase().includes(q) ||
            a.teacher_name.toLowerCase().includes(q))
      )
      .sort((a, b) => b.id - a.id);
  }

  if (pathname === '/api/grades/sheet') {
    const teacherId = Number(params.get('teacherId') || 0);
    const subjectName = (params.get('subjectName') || '').trim();
    const className = (params.get('className') || '').trim();
    const academicYear = (params.get('academicYear') || '').trim();
    const semester = (params.get('semester') || '').trim();

    const students = snap.students
      .filter((s) => s.class_name === className)
      .sort((a, b) => a.name.localeCompare(b.name, 'id', { sensitivity: 'base' }));

    const kktp = snap.kktp.find(
      (k) =>
        Number(k.teacher_id) === teacherId &&
        k.subject_name === subjectName &&
        k.class_name === className &&
        k.academic_year === academicYear &&
        k.semester === semester
    );

    const rows = students.map((st) => {
      const g = snap.grades.find(
        (gr) =>
          Number(gr.student_id) === st.id &&
          Number(gr.teacher_id) === teacherId &&
          gr.subject_name === subjectName &&
          gr.class_name === className &&
          gr.academic_year === academicYear &&
          gr.semester === semester
      );
      return {
        student_id: st.id,
        student_name: st.name,
        student_gender: st.gender,
        sumatif_scores: parseSumatif(g?.sumatif_scores),
        sts: g?.sts ?? null,
        sas: g?.sas ?? null,
        sisipan_score: g?.sisipan_score ?? null,
        sisipan_competency: g?.sisipan_competency ?? '',
        final_score: g?.final_score ?? null,
        final_competency: g?.final_competency ?? '',
      };
    });

    return {
      interval_value: kktp?.interval_value ?? 75,
      tp_list: parseTpList(kktp?.tp_list),
      rows,
    };
  }

  if (pathname === '/api/attendance') {
    const className = (params.get('className') || '').trim();
    const date = (params.get('date') || '').trim();
    const students = snap.students
      .filter((s) => s.class_name === className)
      .sort((a, b) => a.name.localeCompare(b.name, 'id', { sensitivity: 'base' }));
    const map = new Map(
      snap.attendance
        .filter((a) => a.class_name === className && a.date === date)
        .map((a) => [Number(a.student_id), a.status])
    );
    return students.map((s) => ({
      student_id: s.id,
      student_name: s.name,
      gender: s.gender,
      class_name: s.class_name,
      status: map.get(s.id) || 'H',
    }));
  }

  if (pathname === '/api/attendance/recap') {
    const className = (params.get('className') || '').trim();
    const mode = params.get('mode') || 'bulanan';
    const month = (params.get('month') || '').trim();
    const weekStart = (params.get('weekStart') || '').trim();
    const studentNameFilter = (params.get('studentName') || '').trim().toLowerCase();

    const students = snap.students
      .filter((s) => s.class_name === className && (!studentNameFilter || s.name.toLowerCase().includes(studentNameFilter)))
      .sort((a, b) => a.name.localeCompare(b.name, 'id', { sensitivity: 'base' }));

    let dateFrom = '';
    let dateTo = '';
    if (mode === 'mingguan' && weekStart) {
      dateFrom = weekStart;
      const d = new Date(weekStart);
      d.setDate(d.getDate() + 6);
      dateTo = d.toISOString().slice(0, 10);
    } else if (month) {
      dateFrom = `${month}-01`;
      dateTo = `${month}-31`;
    }

    const records = snap.attendance.filter(
      (a) => a.class_name === className && (!dateFrom || !dateTo || (a.date >= dateFrom && a.date <= dateTo))
    );

    const summary = students.map((s) => {
      const mine = records.filter((r) => Number(r.student_id) === s.id);
      return {
        student_id: s.id,
        student_name: s.name,
        gender: s.gender,
        class_name: s.class_name,
        H: mine.filter((m) => m.status === 'H').length,
        S: mine.filter((m) => m.status === 'S').length,
        I: mine.filter((m) => m.status === 'I').length,
        A: mine.filter((m) => m.status === 'A').length,
        total: mine.length,
      };
    });
    return { dateFrom, dateTo, summary };
  }

  if (pathname === '/api/rapor') {
    const className = (params.get('className') || '').trim();
    const studentId = Number(params.get('studentId') || 0);
    const academicYear = (params.get('academicYear') || '2025/2026').trim();
    const semester = (params.get('semester') || 'Ganjil').trim();

    const homeroom = snap.homeroomTeachers.find((h) => h.class_name === className);
    const classSubjects = snap.teacherSubjects
      .filter((ts) => ts.class_name === className)
      .sort((a, b) => a.subject_code.localeCompare(b.subject_code) || a.subject_name.localeCompare(b.subject_name));

    const students = snap.students
      .filter((s) => s.class_name === className && (!studentId || s.id === studentId))
      .sort((a, b) => a.name.localeCompare(b.name, 'id', { sensitivity: 'base' }));

    const allGrades = snap.grades.filter(
      (g) => g.class_name === className && g.academic_year === academicYear && g.semester === semester
    );
    const allAttendance = snap.attendance.filter((a) => a.class_name === className);

    const reports = students.map((st) => {
      const subjectsList = classSubjects.map((cs) => {
        const g = allGrades.find(
          (gr) =>
            Number(gr.student_id) === st.id &&
            gr.subject_name.toLowerCase() === cs.subject_name.toLowerCase()
        );
        let computedScore = g?.final_score ?? null;
        if (computedScore === null && g) {
          const sumatif = parseSumatif(g.sumatif_scores).filter((n): n is number => typeof n === 'number');
          const naSumatif = sumatif.length ? sumatif.reduce((a, b) => a + b, 0) / sumatif.length : 0;
          const akhirArr = [g.sts, g.sas].filter((n): n is number => typeof n === 'number');
          const naAkhir = akhirArr.length ? akhirArr.reduce((a, b) => a + b, 0) / akhirArr.length : 0;
          if (sumatif.length || akhirArr.length) {
            computedScore = Math.round(((naSumatif + naAkhir) / 2) * 10) / 10;
          }
        }
        return {
          subject_code: cs.subject_code,
          subject_name: cs.subject_name,
          teacher_name: cs.teacher_name,
          final_score: computedScore ?? 0,
          competency:
            g?.final_competency ||
            (computedScore !== null
              ? buildCompetencyText(computedScore, ['Tujuan Pembelajaran Lingkup Materi'])
              : 'Belum ada penilaian yang dihitung.'),
        };
      });

      const att = allAttendance.filter((a) => Number(a.student_id) === st.id);
      return {
        student: st,
        subjects: subjectsList,
        attendance: {
          S: att.filter((a) => a.status === 'S').length,
          I: att.filter((a) => a.status === 'I').length,
          A: att.filter((a) => a.status === 'A').length,
        },
      };
    });

    return {
      settings: snap.settings,
      homeroomTeacherName: homeroom?.teacher_name || 'Belum Ditunjuk',
      academicYear,
      semester,
      className,
      reports,
    };
  }

  throw new Error('Data ini belum tersedia dalam cache offline. Hubungkan internet terlebih dahulu.');
}

function parseBody(raw: BodyInit | null | undefined): Record<string, unknown> {
  if (!raw || typeof raw !== 'string') return {};
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export async function handleOfflineMutation(
  url: string,
  method: 'POST' | 'PUT' | 'DELETE',
  rawBody?: BodyInit | null
): Promise<unknown> {
  const [pathname] = url.split('?');
  const body = parseBody(rawBody);

  if (pathname === '/api/auth/login') {
    const role = (body.role as UserRole) || 'Admin';
    const username = String(body.username || '');
    const password = String(body.password || '');
    return verifyOfflineLogin(role, username, password);
  }

  if (pathname === '/api/auth/logout') {
    await clearActiveSession();
    return { success: true };
  }

  if (pathname === '/api/auth/register' || pathname === '/api/auth/claim-admin') {
    throw new Error('Pendaftaran akun baru / aktivasi admin membutuhkan koneksi internet agar tersimpan ke server.');
  }

  if (pathname === '/api/auth/change-password' || pathname === '/api/auth/forgot-admin-password') {
    throw new Error('Perubahan atau reset password membutuhkan koneksi internet agar terverifikasi dan tersimpan ke server.');
  }

  if (pathname === '/api/sync/pull' || pathname === '/api/sync/apps-script') {
    throw new Error('Perangkat sedang dalam Mode Offline. Hubungkan internet untuk sinkronisasi dengan Spreadsheet.');
  }

  return serializeOp(async () => {
    const snap = await readSnapshot();
    const queue = await readQueue();
    const activeSession = await restoreActiveSession();
    const createdAt = new Date().toISOString();
    const mutationId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const allocTempId = () => {
      const id = snap.nextTempId;
      snap.nextTempId = id - 1;
      return id;
    };

    // STUDENTS
    if (pathname === '/api/students' && method === 'POST') {
      const name = String(body.name || '').trim();
      const gender = body.gender === 'Perempuan' ? 'Perempuan' : body.gender === 'Laki-laki' ? 'Laki-laki' : null;
      const grade = ['7', '8', '9'].includes(String(body.grade)) ? (String(body.grade) as '7' | '8' | '9') : null;
      const rombel = ['A', 'B', 'C', 'D'].includes(String(body.rombel).toUpperCase())
        ? (String(body.rombel).toUpperCase() as 'A' | 'B' | 'C' | 'D')
        : null;
      if (!name || !gender || !grade || !rombel) {
        throw new Error('Nama siswa, jenis kelamin, tingkat (7/8/9), dan rombel (A/B/C/D) wajib valid.');
      }
      const id = allocTempId();
      const student: Student = { id, name, gender, grade, rombel, class_name: `${grade}${rombel}` };
      snap.students.push(student);
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, tempId: id, entityType: 'student', createdAt });
      await writeQueue(queue);
      return student;
    }

    if (pathname === '/api/students/bulk' && method === 'POST') {
      const rows = Array.isArray(body.students) ? body.students : [];
      let inserted = 0;
      for (const row of rows as Array<Record<string, unknown>>) {
        const name = String(row.name || '').trim();
        const rawGender = String(row.gender || '').trim().toLowerCase();
        const gender: 'Laki-laki' | 'Perempuan' = rawGender.startsWith('p') ? 'Perempuan' : 'Laki-laki';
        const rawClass = String(row.className || `${row.grade || ''}${row.rombel || ''}`).trim().toUpperCase();
        const match = rawClass.match(/^(7|8|9)\s*([A-D])$/);
        if (!name || !match) continue;
        const grade = match[1] as '7' | '8' | '9';
        const rombel = match[2] as 'A' | 'B' | 'C' | 'D';
        snap.students.push({
          id: allocTempId(),
          name,
          gender,
          grade,
          rombel,
          class_name: `${grade}${rombel}`,
        });
        inserted += 1;
      }
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, createdAt });
      await writeQueue(queue);
      return { inserted };
    }

    if (pathname === '/api/students/all' && method === 'DELETE') {
      snap.students = [];
      snap.grades = [];
      snap.attendance = [];
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, createdAt });
      await writeQueue(queue);
      return { success: true };
    }

    const studentIdMatch = pathname.match(/^\/api\/students\/(-?\d+)$/);
    if (studentIdMatch) {
      const id = Number(studentIdMatch[1]);
      if (method === 'PUT') {
        const name = String(body.name || '').trim();
        const gender = body.gender === 'Perempuan' ? 'Perempuan' : 'Laki-laki';
        const grade = String(body.grade) as '7' | '8' | '9';
        const rombel = String(body.rombel).toUpperCase() as 'A' | 'B' | 'C' | 'D';
        const idx = snap.students.findIndex((s) => s.id === id);
        if (idx >= 0) {
          snap.students[idx] = { ...snap.students[idx], name, gender, grade, rombel, class_name: `${grade}${rombel}` };
        }
        await writeSnapshot(snap);
        queue.push({ id: mutationId, url: pathname, method, body, createdAt });
        await writeQueue(queue);
        return idx >= 0 ? snap.students[idx] : { id, name, gender, grade, rombel, class_name: `${grade}${rombel}` };
      }
      if (method === 'DELETE') {
        snap.students = snap.students.filter((s) => s.id !== id);
        snap.grades = snap.grades.filter((g) => g.student_id !== id);
        snap.attendance = snap.attendance.filter((a) => a.student_id !== id);
        await writeSnapshot(snap);
        queue.push({ id: mutationId, url: pathname, method, body, createdAt });
        await writeQueue(queue);
        return { success: true };
      }
    }

    // TEACHERS
    if (pathname === '/api/teachers' && method === 'POST') {
      const name = String(body.name || '').trim();
      const gender = body.gender === 'Perempuan' ? 'Perempuan' : 'Laki-laki';
      const subject = String(body.subject || '').trim();
      if (!name || !subject) throw new Error('Nama guru dan mata pelajaran wajib diisi.');
      const id = allocTempId();
      const teacher: Teacher = { id, name, gender, subject };
      snap.teachers.push(teacher);
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, tempId: id, entityType: 'teacher', createdAt });
      await writeQueue(queue);
      return teacher;
    }

    if (pathname === '/api/teachers/bulk' && method === 'POST') {
      const rows = Array.isArray(body.teachers) ? body.teachers : [];
      let inserted = 0;
      for (const row of rows as Array<Record<string, unknown>>) {
        const name = String(row.name || '').trim();
        const rawGender = String(row.gender || '').trim().toLowerCase();
        const gender: 'Laki-laki' | 'Perempuan' = rawGender.startsWith('p') ? 'Perempuan' : 'Laki-laki';
        const subject = String(row.subject || '').trim();
        if (!name || !subject) continue;
        snap.teachers.push({ id: allocTempId(), name, gender, subject });
        inserted += 1;
      }
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, createdAt });
      await writeQueue(queue);
      return { inserted };
    }

    if (pathname === '/api/teachers/all' && method === 'DELETE') {
      snap.teachers = [];
      snap.teacherSubjects = [];
      snap.homeroomTeachers = [];
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, createdAt });
      await writeQueue(queue);
      return { success: true };
    }

    const teacherIdMatch = pathname.match(/^\/api\/teachers\/(-?\d+)$/);
    if (teacherIdMatch) {
      const id = Number(teacherIdMatch[1]);
      if (method === 'PUT') {
        const name = String(body.name || '').trim();
        const gender = body.gender === 'Perempuan' ? 'Perempuan' : 'Laki-laki';
        const subject = String(body.subject || '').trim();
        const idx = snap.teachers.findIndex((t) => t.id === id);
        if (idx >= 0) {
          snap.teachers[idx] = { ...snap.teachers[idx], name, gender, subject };
        }
        await writeSnapshot(snap);
        queue.push({ id: mutationId, url: pathname, method, body, createdAt });
        await writeQueue(queue);
        return idx >= 0 ? snap.teachers[idx] : { id, name, gender, subject };
      }
      if (method === 'DELETE') {
        snap.teachers = snap.teachers.filter((t) => t.id !== id);
        snap.teacherSubjects = snap.teacherSubjects.filter((ts) => ts.teacher_id !== id);
        snap.homeroomTeachers = snap.homeroomTeachers.filter((h) => h.teacher_id !== id);
        await writeSnapshot(snap);
        queue.push({ id: mutationId, url: pathname, method, body, createdAt });
        await writeQueue(queue);
        return { success: true };
      }
    }

    // SUBJECTS
    if (pathname === '/api/subjects' && method === 'POST') {
      const code = String(body.code || '').trim().toUpperCase();
      const name = String(body.name || '').trim();
      if (!code || !name) throw new Error('Kode Mapel dan Pelajaran wajib diisi.');
      const id = allocTempId();
      const subject: Subject = { id, code, name };
      snap.subjects.push(subject);
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, tempId: id, entityType: 'subject', createdAt });
      await writeQueue(queue);
      return subject;
    }

    const subjectIdMatch = pathname.match(/^\/api\/subjects\/(-?\d+)$/);
    if (subjectIdMatch && method === 'DELETE') {
      const id = Number(subjectIdMatch[1]);
      snap.subjects = snap.subjects.filter((s) => s.id !== id);
      snap.teacherSubjects = snap.teacherSubjects.filter((ts) => ts.subject_id !== id);
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, createdAt });
      await writeQueue(queue);
      return { success: true };
    }

    // TEACHER-SUBJECTS
    if (pathname === '/api/teacher-subjects' && method === 'POST') {
      const teacherId = Number(body.teacher_id);
      const subjectId = Number(body.subject_id);
      const grade = String(body.grade) as '7' | '8' | '9';
      const rombel = String(body.rombel).toUpperCase() as 'A' | 'B' | 'C' | 'D';
      const teacher = snap.teachers.find((t) => t.id === teacherId);
      const subject = snap.subjects.find((s) => s.id === subjectId);
      const id = allocTempId();
      snap.teacherSubjects.push({
        id,
        teacher_id: teacherId,
        subject_id: subjectId,
        grade,
        rombel,
        class_name: `${grade}${rombel}`,
        teacher_name: teacher?.name || '-',
        teacher_gender: teacher?.gender || 'Laki-laki',
        teacher_subject: teacher?.subject || '-',
        subject_code: subject?.code || '-',
        subject_name: subject?.name || '-',
      });
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, tempId: id, entityType: 'teacher_subject', createdAt });
      await writeQueue(queue);
      return { id };
    }

    const tsIdMatch = pathname.match(/^\/api\/teacher-subjects\/(-?\d+)$/);
    if (tsIdMatch) {
      const id = Number(tsIdMatch[1]);
      if (method === 'PUT') {
        const teacherId = Number(body.teacher_id);
        const subjectId = Number(body.subject_id);
        const grade = String(body.grade) as '7' | '8' | '9';
        const rombel = String(body.rombel).toUpperCase() as 'A' | 'B' | 'C' | 'D';
        const teacher = snap.teachers.find((t) => t.id === teacherId);
        const subject = snap.subjects.find((s) => s.id === subjectId);
        const idx = snap.teacherSubjects.findIndex((ts) => ts.id === id);
        if (idx >= 0) {
          snap.teacherSubjects[idx] = {
            id,
            teacher_id: teacherId,
            subject_id: subjectId,
            grade,
            rombel,
            class_name: `${grade}${rombel}`,
            teacher_name: teacher?.name || '-',
            teacher_gender: teacher?.gender || 'Laki-laki',
            teacher_subject: teacher?.subject || '-',
            subject_code: subject?.code || '-',
            subject_name: subject?.name || '-',
          };
        }
        await writeSnapshot(snap);
        queue.push({ id: mutationId, url: pathname, method, body, createdAt });
        await writeQueue(queue);
        return { success: true };
      }
      if (method === 'DELETE') {
        snap.teacherSubjects = snap.teacherSubjects.filter((ts) => ts.id !== id);
        await writeSnapshot(snap);
        queue.push({ id: mutationId, url: pathname, method, body, createdAt });
        await writeQueue(queue);
        return { success: true };
      }
    }

    // HOMEROOM TEACHERS
    if (pathname === '/api/homeroom-teachers' && method === 'POST') {
      const teacherId = Number(body.teacher_id);
      const grade = String(body.grade) as '7' | '8' | '9';
      const rombel = String(body.rombel).toUpperCase() as 'A' | 'B' | 'C' | 'D';
      const className = `${grade}${rombel}`;
      if (snap.homeroomTeachers.some((h) => h.class_name === className)) {
        throw new Error(`Kelas ${className} sudah memiliki wali kelas.`);
      }
      const teacher = snap.teachers.find((t) => t.id === teacherId);
      const id = allocTempId();
      snap.homeroomTeachers.push({
        id,
        teacher_id: teacherId,
        grade,
        rombel,
        class_name: className,
        teacher_name: teacher?.name || '-',
        teacher_gender: teacher?.gender || 'Laki-laki',
        teacher_subject: teacher?.subject || '-',
      });
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, tempId: id, entityType: 'homeroom', createdAt });
      await writeQueue(queue);
      return { id };
    }

    const homeroomIdMatch = pathname.match(/^\/api\/homeroom-teachers\/(-?\d+)$/);
    if (homeroomIdMatch) {
      const id = Number(homeroomIdMatch[1]);
      if (method === 'PUT') {
        const teacherId = Number(body.teacher_id);
        const grade = String(body.grade) as '7' | '8' | '9';
        const rombel = String(body.rombel).toUpperCase() as 'A' | 'B' | 'C' | 'D';
        const className = `${grade}${rombel}`;
        if (snap.homeroomTeachers.some((h) => h.class_name === className && h.id !== id)) {
          throw new Error(`Kelas ${className} sudah digunakan wali kelas lain.`);
        }
        const teacher = snap.teachers.find((t) => t.id === teacherId);
        const idx = snap.homeroomTeachers.findIndex((h) => h.id === id);
        if (idx >= 0) {
          snap.homeroomTeachers[idx] = {
            id,
            teacher_id: teacherId,
            grade,
            rombel,
            class_name: className,
            teacher_name: teacher?.name || '-',
            teacher_gender: teacher?.gender || 'Laki-laki',
            teacher_subject: teacher?.subject || '-',
          };
        }
        await writeSnapshot(snap);
        queue.push({ id: mutationId, url: pathname, method, body, createdAt });
        await writeQueue(queue);
        return { success: true };
      }
      if (method === 'DELETE') {
        snap.homeroomTeachers = snap.homeroomTeachers.filter((h) => h.id !== id);
        await writeSnapshot(snap);
        queue.push({ id: mutationId, url: pathname, method, body, createdAt });
        await writeQueue(queue);
        return { success: true };
      }
    }

    // SETTINGS
    if (pathname === '/api/settings' && method === 'PUT') {
      snap.settings = {
        ...snap.settings,
        ...(body as Partial<SchoolSettings>),
        updated_at: createdAt,
      };
      snap.publicProfile = {
        ...snap.publicProfile,
        profile: snap.settings,
      };
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, createdAt });
      await writeQueue(queue);
      return snap.settings;
    }

    // JOURNALS
    if (pathname === '/api/journals' && method === 'POST') {
      const id = allocTempId();
      const teacherName = String(body.teacher_name || activeSession?.user.fullName || '').trim();
      const matchedTeacher = snap.teachers.find(
        (t) => t.name.trim().toLowerCase() === teacherName.toLowerCase()
      );
      const journal: TeachingJournal = {
        id,
        teacher_id: matchedTeacher?.id ?? null,
        teacher_name: teacherName,
        date: String(body.date || ''),
        class_name: String(body.class_name || ''),
        subject_name: String(body.subject_name || ''),
        lesson_hour: String(body.lesson_hour || ''),
        learning_outcome: String(body.learning_outcome || ''),
        learning_objective: String(body.learning_objective || ''),
        kbm: String(body.kbm || ''),
        reflection_assessment: String(body.reflection_assessment || ''),
        absent_students: String(body.absent_students || '-'),
      };
      snap.journals.unshift(journal);
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, tempId: id, entityType: 'journal', createdAt });
      await writeQueue(queue);
      return journal;
    }

    const journalIdMatch = pathname.match(/^\/api\/journals\/(-?\d+)$/);
    if (journalIdMatch) {
      const id = Number(journalIdMatch[1]);
      if (method === 'PUT') {
        const idx = snap.journals.findIndex((j) => j.id === id);
        if (idx >= 0) {
          snap.journals[idx] = {
            ...snap.journals[idx],
            date: String(body.date || ''),
            class_name: String(body.class_name || ''),
            subject_name: String(body.subject_name || ''),
            lesson_hour: String(body.lesson_hour || ''),
            learning_outcome: String(body.learning_outcome || ''),
            learning_objective: String(body.learning_objective || ''),
            kbm: String(body.kbm || ''),
            reflection_assessment: String(body.reflection_assessment || ''),
            absent_students: String(body.absent_students || '-'),
          };
        }
        await writeSnapshot(snap);
        queue.push({ id: mutationId, url: pathname, method, body, createdAt });
        await writeQueue(queue);
        return idx >= 0 ? snap.journals[idx] : { id };
      }
      if (method === 'DELETE') {
        snap.journals = snap.journals.filter((j) => j.id !== id);
        await writeSnapshot(snap);
        queue.push({ id: mutationId, url: pathname, method, body, createdAt });
        await writeQueue(queue);
        return { success: true };
      }
    }

    // TEACHING MODULES
    if (pathname === '/api/modules' && method === 'POST') {
      const subjectName = String(body.subject_name || '').trim();
      const grade = ['7', '8', '9'].includes(String(body.grade)) ? (String(body.grade) as '7' | '8' | '9') : '7';
      const semester = body.semester === 'Genap' ? 'Genap' : 'Ganjil';
      const title = String(body.title || '').trim();
      const topic = String(body.topic || '').trim();
      if (!subjectName || !title || !topic) {
        throw new Error('Mata pelajaran, judul modul, dan topik wajib diisi.');
      }
      const id = allocTempId();
      const teacherName = String(body.teacher_name || activeSession?.user.fullName || '').trim();
      const matchedTeacher = snap.teachers.find(
        (t) => t.name.trim().toLowerCase() === teacherName.toLowerCase()
      );
      const mod: TeachingModule = {
        id,
        teacher_id: matchedTeacher?.id ?? null,
        teacher_name: teacherName,
        subject_name: subjectName,
        grade,
        class_name: String(body.class_name || `${grade}A`).trim(),
        semester,
        academic_year: String(body.academic_year || '2025/2026').trim(),
        title,
        topic,
        duration: String(body.duration || '2 x 40 Menit (1 Pertemuan)').trim(),
        phase: String(body.phase || `Fase D (Kelas ${grade} SMP)`).trim(),
        learning_model: String(body.learning_model || 'Problem Based Learning (PBL)').trim(),
        pancasila_profile: String(body.pancasila_profile || '').trim(),
        initial_competency: String(body.initial_competency || '').trim(),
        facilities: String(body.facilities || '').trim(),
        target_students: String(body.target_students || '').trim(),
        learning_outcome: String(body.learning_outcome || '').trim(),
        learning_objectives: String(body.learning_objectives || '').trim(),
        meaningful_understanding: String(body.meaningful_understanding || '').trim(),
        trigger_questions: String(body.trigger_questions || '').trim(),
        learning_activities: String(body.learning_activities || '').trim(),
        assessment: String(body.assessment || '').trim(),
        enrichment_remedial: String(body.enrichment_remedial || '').trim(),
        reflection: String(body.reflection || '').trim(),
        lkpd_summary: String(body.lkpd_summary || '').trim(),
        bibliography: String(body.bibliography || '').trim(),
        created_at: createdAt,
        updated_at: createdAt,
      };
      snap.modules = [mod, ...(snap.modules || [])];
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, tempId: id, entityType: 'module', createdAt });
      await writeQueue(queue);
      return mod;
    }

    if (pathname === '/api/modules/bulk' && method === 'POST') {
      const rows = Array.isArray(body.modules) ? (body.modules as Array<Record<string, unknown>>) : [];
      if (rows.length === 0) throw new Error('Daftar modul ajar kosong.');
      let inserted = 0;
      const createdList: TeachingModule[] = [];
      for (const b of rows) {
        const subjectName = String(b.subject_name || '').trim();
        const grade = ['7', '8', '9'].includes(String(b.grade)) ? (String(b.grade) as '7' | '8' | '9') : '7';
        const semester = b.semester === 'Genap' ? 'Genap' : 'Ganjil';
        const title = String(b.title || '').trim();
        const topic = String(b.topic || '').trim();
        if (!subjectName || !title || !topic) continue;
        const mod: TeachingModule = {
          id: allocTempId(),
          teacher_id: b.teacher_id ? Number(b.teacher_id) : null,
          teacher_name: String(b.teacher_name || activeSession?.user.fullName || '').trim(),
          subject_name: subjectName,
          grade,
          class_name: String(b.class_name || `${grade}A`).trim(),
          semester,
          academic_year: String(b.academic_year || '2025/2026').trim(),
          title,
          topic,
          duration: String(b.duration || '2 x 40 Menit (1 Pertemuan)').trim(),
          phase: String(b.phase || `Fase D (Kelas ${grade} SMP)`).trim(),
          learning_model: String(b.learning_model || 'Problem Based Learning (PBL)').trim(),
          pancasila_profile: String(b.pancasila_profile || '').trim(),
          initial_competency: String(b.initial_competency || '').trim(),
          facilities: String(b.facilities || '').trim(),
          target_students: String(b.target_students || '').trim(),
          learning_outcome: String(b.learning_outcome || '').trim(),
          learning_objectives: String(b.learning_objectives || '').trim(),
          meaningful_understanding: String(b.meaningful_understanding || '').trim(),
          trigger_questions: String(b.trigger_questions || '').trim(),
          learning_activities: String(b.learning_activities || '').trim(),
          assessment: String(b.assessment || '').trim(),
          enrichment_remedial: String(b.enrichment_remedial || '').trim(),
          reflection: String(b.reflection || '').trim(),
          lkpd_summary: String(b.lkpd_summary || '').trim(),
          bibliography: String(b.bibliography || '').trim(),
          created_at: createdAt,
          updated_at: createdAt,
        };
        createdList.push(mod);
        inserted += 1;
      }
      snap.modules = [...createdList.reverse(), ...(snap.modules || [])];
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, createdAt });
      await writeQueue(queue);
      return { inserted };
    }

    if (pathname === '/api/modules/all' && method === 'DELETE') {
      snap.modules = [];
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, createdAt });
      await writeQueue(queue);
      return { success: true };
    }

    const moduleIdMatch = pathname.match(/^\/api\/modules\/(-?\d+)$/);
    if (moduleIdMatch) {
      const id = Number(moduleIdMatch[1]);
      if (method === 'PUT') {
        const subjectName = String(body.subject_name || '').trim();
        const grade = ['7', '8', '9'].includes(String(body.grade)) ? (String(body.grade) as '7' | '8' | '9') : '7';
        const semester = body.semester === 'Genap' ? 'Genap' : 'Ganjil';
        const title = String(body.title || '').trim();
        const topic = String(body.topic || '').trim();
        if (!subjectName || !title || !topic) {
          throw new Error('Data modul ajar tidak valid.');
        }
        const idx = (snap.modules || []).findIndex((m) => m.id === id);
        if (idx >= 0) {
          snap.modules[idx] = {
            ...snap.modules[idx],
            teacher_name: String(body.teacher_name || activeSession?.user.fullName || '').trim(),
            subject_name: subjectName,
            grade,
            class_name: String(body.class_name || `${grade}A`).trim(),
            semester,
            academic_year: String(body.academic_year || '2025/2026').trim(),
            title,
            topic,
            duration: String(body.duration || '2 x 40 Menit (1 Pertemuan)').trim(),
            phase: String(body.phase || `Fase D (Kelas ${grade} SMP)`).trim(),
            learning_model: String(body.learning_model || 'Problem Based Learning (PBL)').trim(),
            pancasila_profile: String(body.pancasila_profile || '').trim(),
            initial_competency: String(body.initial_competency || '').trim(),
            facilities: String(body.facilities || '').trim(),
            target_students: String(body.target_students || '').trim(),
            learning_outcome: String(body.learning_outcome || '').trim(),
            learning_objectives: String(body.learning_objectives || '').trim(),
            meaningful_understanding: String(body.meaningful_understanding || '').trim(),
            trigger_questions: String(body.trigger_questions || '').trim(),
            learning_activities: String(body.learning_activities || '').trim(),
            assessment: String(body.assessment || '').trim(),
            enrichment_remedial: String(body.enrichment_remedial || '').trim(),
            reflection: String(body.reflection || '').trim(),
            lkpd_summary: String(body.lkpd_summary || '').trim(),
            bibliography: String(body.bibliography || '').trim(),
            updated_at: createdAt,
          };
        }
        await writeSnapshot(snap);
        queue.push({ id: mutationId, url: pathname, method, body, createdAt });
        await writeQueue(queue);
        return idx >= 0 ? snap.modules[idx] : { id };
      }
      if (method === 'DELETE') {
        snap.modules = (snap.modules || []).filter((m) => m.id !== id);
        await writeSnapshot(snap);
        queue.push({ id: mutationId, url: pathname, method, body, createdAt });
        await writeQueue(queue);
        return { success: true };
      }
    }

    // ATP & TP
    if (pathname === '/api/atp-tp' && method === 'POST') {
      const subjectName = String(body.subject_name || '').trim();
      const grade = ['7', '8', '9'].includes(String(body.grade)) ? (String(body.grade) as '7' | '8' | '9') : '7';
      const semester = body.semester === 'Genap' ? 'Genap' : 'Ganjil';
      const atpTitle = String(body.atp_title || '').trim();
      if (!subjectName || !atpTitle) {
        throw new Error('Mata pelajaran dan judul ATP wajib diisi.');
      }
      const id = allocTempId();
      const teacherName = String(body.teacher_name || activeSession?.user.fullName || '').trim();
      const matchedTeacher = snap.teachers.find(
        (t) => t.name.trim().toLowerCase() === teacherName.toLowerCase()
      );
      const item: AtpTpPlan = {
        id,
        teacher_id: matchedTeacher?.id ?? null,
        teacher_name: teacherName,
        subject_name: subjectName,
        grade,
        semester,
        academic_year: String(body.academic_year || '2025/2026').trim(),
        phase: String(body.phase || `Fase D (Kelas ${grade} SMP)`).trim(),
        atp_code: String(body.atp_code || `ATP-${grade}`).trim(),
        atp_title: atpTitle,
        element: String(body.element || '').trim(),
        learning_outcome: String(body.learning_outcome || '').trim(),
        material_scope: String(body.material_scope || '').trim(),
        total_jp: String(body.total_jp || '36 JP (1 Semester)').trim(),
        pancasila_profile: String(body.pancasila_profile || '').trim(),
        learning_objectives: String(body.learning_objectives || '').trim(),
        atp_flow: String(body.atp_flow || '').trim(),
        tp_details: typeof body.tp_details === 'string' ? body.tp_details : JSON.stringify(body.tp_details || []),
        assessment_plan: String(body.assessment_plan || '').trim(),
        resources: String(body.resources || '').trim(),
        created_at: createdAt,
        updated_at: createdAt,
      };
      snap.atpTp = [item, ...(snap.atpTp || [])];
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, tempId: id, entityType: 'atp_tp', createdAt });
      await writeQueue(queue);
      return item;
    }

    if (pathname === '/api/atp-tp/bulk' && method === 'POST') {
      const rows = Array.isArray(body.items) ? (body.items as Array<Record<string, unknown>>) : [];
      if (rows.length === 0) throw new Error('Daftar ATP dan TP kosong.');
      let inserted = 0;
      const createdList: AtpTpPlan[] = [];
      for (const b of rows) {
        const subjectName = String(b.subject_name || '').trim();
        const grade = ['7', '8', '9'].includes(String(b.grade)) ? (String(b.grade) as '7' | '8' | '9') : '7';
        const semester = b.semester === 'Genap' ? 'Genap' : 'Ganjil';
        const atpTitle = String(b.atp_title || '').trim();
        if (!subjectName || !atpTitle) continue;
        createdList.push({
          id: allocTempId(),
          teacher_id: b.teacher_id ? Number(b.teacher_id) : null,
          teacher_name: String(b.teacher_name || activeSession?.user.fullName || '').trim(),
          subject_name: subjectName,
          grade,
          semester,
          academic_year: String(b.academic_year || '2025/2026').trim(),
          phase: String(b.phase || `Fase D (Kelas ${grade} SMP)`).trim(),
          atp_code: String(b.atp_code || `ATP-${grade}`).trim(),
          atp_title: atpTitle,
          element: String(b.element || '').trim(),
          learning_outcome: String(b.learning_outcome || '').trim(),
          material_scope: String(b.material_scope || '').trim(),
          total_jp: String(b.total_jp || '36 JP (1 Semester)').trim(),
          pancasila_profile: String(b.pancasila_profile || '').trim(),
          learning_objectives: String(b.learning_objectives || '').trim(),
          atp_flow: String(b.atp_flow || '').trim(),
          tp_details: typeof b.tp_details === 'string' ? b.tp_details : JSON.stringify(b.tp_details || []),
          assessment_plan: String(b.assessment_plan || '').trim(),
          resources: String(b.resources || '').trim(),
          created_at: createdAt,
          updated_at: createdAt,
        });
        inserted += 1;
      }
      snap.atpTp = [...createdList.reverse(), ...(snap.atpTp || [])];
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, createdAt });
      await writeQueue(queue);
      return { inserted };
    }

    if (pathname === '/api/atp-tp/all' && method === 'DELETE') {
      snap.atpTp = [];
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, createdAt });
      await writeQueue(queue);
      return { success: true };
    }

    const atpTpIdMatch = pathname.match(/^\/api\/atp-tp\/(-?\d+)$/);
    if (atpTpIdMatch) {
      const id = Number(atpTpIdMatch[1]);
      if (method === 'PUT') {
        const subjectName = String(body.subject_name || '').trim();
        const grade = ['7', '8', '9'].includes(String(body.grade)) ? (String(body.grade) as '7' | '8' | '9') : '7';
        const semester = body.semester === 'Genap' ? 'Genap' : 'Ganjil';
        const atpTitle = String(body.atp_title || '').trim();
        if (!subjectName || !atpTitle) {
          throw new Error('Data ATP & TP tidak valid.');
        }
        const idx = (snap.atpTp || []).findIndex((a) => a.id === id);
        if (idx >= 0) {
          snap.atpTp[idx] = {
            ...snap.atpTp[idx],
            teacher_name: String(body.teacher_name || activeSession?.user.fullName || '').trim(),
            subject_name: subjectName,
            grade,
            semester,
            academic_year: String(body.academic_year || '2025/2026').trim(),
            phase: String(body.phase || `Fase D (Kelas ${grade} SMP)`).trim(),
            atp_code: String(body.atp_code || `ATP-${grade}`).trim(),
            atp_title: atpTitle,
            element: String(body.element || '').trim(),
            learning_outcome: String(body.learning_outcome || '').trim(),
            material_scope: String(body.material_scope || '').trim(),
            total_jp: String(body.total_jp || '36 JP (1 Semester)').trim(),
            pancasila_profile: String(body.pancasila_profile || '').trim(),
            learning_objectives: String(body.learning_objectives || '').trim(),
            atp_flow: String(body.atp_flow || '').trim(),
            tp_details: typeof body.tp_details === 'string' ? body.tp_details : JSON.stringify(body.tp_details || []),
            assessment_plan: String(body.assessment_plan || '').trim(),
            resources: String(body.resources || '').trim(),
            updated_at: createdAt,
          };
        }
        await writeSnapshot(snap);
        queue.push({ id: mutationId, url: pathname, method, body, createdAt });
        await writeQueue(queue);
        return idx >= 0 ? snap.atpTp[idx] : { id };
      }
      if (method === 'DELETE') {
        snap.atpTp = (snap.atpTp || []).filter((a) => a.id !== id);
        await writeSnapshot(snap);
        queue.push({ id: mutationId, url: pathname, method, body, createdAt });
        await writeQueue(queue);
        return { success: true };
      }
    }

    // KKTP
    if (pathname === '/api/grades/kktp' && method === 'PUT') {
      const teacherId = Number(body.teacherId);
      const subjectName = String(body.subjectName || '');
      const className = String(body.className || '');
      const academicYear = String(body.academicYear || '');
      const semester = String(body.semester || '');
      const intervalValue = Math.round(Number(body.intervalValue ?? 75));
      const tpList = Array.isArray(body.tpList) && body.tpList.length > 0 ? body.tpList.map(String) : ['TP 1'];
      const idx = snap.kktp.findIndex(
        (k) =>
          Number(k.teacher_id) === teacherId &&
          k.subject_name === subjectName &&
          k.class_name === className &&
          k.academic_year === academicYear &&
          k.semester === semester
      );
      const next: OfflineKktpRecord = {
        teacher_id: teacherId,
        subject_name: subjectName,
        class_name: className,
        academic_year: academicYear,
        semester,
        interval_value: intervalValue,
        tp_list: JSON.stringify(tpList),
      };
      if (idx >= 0) snap.kktp[idx] = next;
      else snap.kktp.push(next);
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, createdAt });
      await writeQueue(queue);
      return { success: true, interval_value: intervalValue };
    }

    // STUDENT GRADE
    if (pathname === '/api/grades/student' && method === 'PUT') {
      const studentId = Number(body.studentId);
      const teacherId = Number(body.teacherId);
      const subjectName = String(body.subjectName || '');
      const className = String(body.className || '');
      const academicYear = String(body.academicYear || '');
      const semester = String(body.semester || '');
      const idx = snap.grades.findIndex(
        (g) =>
          Number(g.student_id) === studentId &&
          Number(g.teacher_id) === teacherId &&
          g.subject_name === subjectName &&
          g.class_name === className &&
          g.academic_year === academicYear &&
          g.semester === semester
      );
      const existing = idx >= 0 ? snap.grades[idx] : undefined;
      const sumatifScores =
        body.sumatifScores !== undefined
          ? (Array.isArray(body.sumatifScores) ? body.sumatifScores : []).map((v) =>
              v === null || v === '' ? null : Math.max(0, Math.min(100, Number(v)))
            )
          : parseSumatif(existing?.sumatif_scores);
      const sts =
        body.sts !== undefined
          ? body.sts === null || body.sts === ''
            ? null
            : Math.max(0, Math.min(100, Number(body.sts)))
          : existing?.sts ?? null;
      const sas =
        body.sas !== undefined
          ? body.sas === null || body.sas === ''
            ? null
            : Math.max(0, Math.min(100, Number(body.sas)))
          : existing?.sas ?? null;

      const next: OfflineGradeRecord = {
        student_id: studentId,
        teacher_id: teacherId,
        subject_name: subjectName,
        class_name: className,
        academic_year: academicYear,
        semester,
        sumatif_scores: JSON.stringify(sumatifScores),
        sts,
        sas,
        sisipan_score: existing?.sisipan_score ?? null,
        sisipan_competency: existing?.sisipan_competency ?? '',
        final_score: existing?.final_score ?? null,
        final_competency: existing?.final_competency ?? '',
      };
      if (idx >= 0) snap.grades[idx] = next;
      else snap.grades.push(next);
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, createdAt });
      await writeQueue(queue);
      return { success: true };
    }

    // CALCULATE GRADES
    if (pathname === '/api/grades/calculate' && method === 'POST') {
      const teacherId = Number(body.teacherId);
      const subjectName = String(body.subjectName || '');
      const className = String(body.className || '');
      const academicYear = String(body.academicYear || '');
      const semester = String(body.semester || '');
      const mode = String(body.mode || '') as 'sisipan' | 'akhir';
      const kktpRec = snap.kktp.find(
        (k) =>
          Number(k.teacher_id) === teacherId &&
          k.subject_name === subjectName &&
          k.class_name === className &&
          k.academic_year === academicYear &&
          k.semester === semester
      );
      const kktpVal = kktpRec?.interval_value ?? 75;
      const tpList = parseTpList(kktpRec?.tp_list);
      const students = snap.students.filter((s) => s.class_name === className);

      for (const st of students) {
        const idx = snap.grades.findIndex(
          (g) =>
            Number(g.student_id) === st.id &&
            Number(g.teacher_id) === teacherId &&
            g.subject_name === subjectName &&
            g.class_name === className &&
            g.academic_year === academicYear &&
            g.semester === semester
        );
        const existing: OfflineGradeRecord =
          idx >= 0
            ? snap.grades[idx]
            : {
                student_id: st.id,
                teacher_id: teacherId,
                subject_name: subjectName,
                class_name: className,
                academic_year: academicYear,
                semester,
                sumatif_scores: '[]',
                sts: null,
                sas: null,
                sisipan_score: null,
                sisipan_competency: '',
                final_score: null,
                final_competency: '',
              };
        const sumatifVals = parseSumatif(existing.sumatif_scores).filter(
          (v): v is number => typeof v === 'number' && !Number.isNaN(v)
        );
        const naSumatif = sumatifVals.length > 0 ? sumatifVals.reduce((a, b) => a + b, 0) / sumatifVals.length : 0;

        if (mode === 'sisipan') {
          const stsVal = typeof existing.sts === 'number' ? existing.sts : 0;
          const sisipanScore = Math.round(((naSumatif + stsVal) / 2) * 10) / 10;
          existing.sisipan_score = sisipanScore;
          existing.sisipan_competency = buildCompetencyText(sisipanScore, tpList, kktpVal);
        } else {
          const akhirParts: number[] = [];
          if (typeof existing.sts === 'number') akhirParts.push(existing.sts);
          if (typeof existing.sas === 'number') akhirParts.push(existing.sas);
          const naAkhir = akhirParts.length > 0 ? akhirParts.reduce((a, b) => a + b, 0) / akhirParts.length : 0;
          const finalScore = Math.round(((naSumatif + naAkhir) / 2) * 10) / 10;
          existing.final_score = finalScore;
          existing.final_competency = buildCompetencyText(finalScore, tpList, kktpVal);
        }

        if (idx >= 0) snap.grades[idx] = existing;
        else snap.grades.push(existing);
      }

      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, createdAt });
      await writeQueue(queue);
      return { success: true };
    }

    // ATTENDANCE
    if (pathname === '/api/attendance' && method === 'PUT') {
      const studentId = Number(body.studentId);
      const className = String(body.className || '');
      const date = String(body.date || '');
      const status = String(body.status || 'H') as 'H' | 'S' | 'I' | 'A';
      const idx = snap.attendance.findIndex((a) => Number(a.student_id) === studentId && a.date === date);
      const next: OfflineAttendanceRecord = {
        student_id: studentId,
        class_name: className,
        date,
        status,
        recorded_by: activeSession?.user.fullName || '',
      };
      if (idx >= 0) snap.attendance[idx] = next;
      else snap.attendance.push(next);
      await writeSnapshot(snap);
      queue.push({ id: mutationId, url: pathname, method, body, createdAt });
      await writeQueue(queue);
      return { success: true };
    }

    throw new Error('Aksi ini belum didukung dalam Mode Offline.');
  });
}

function remapId(val: unknown, idMap: Map<number, number>): unknown {
  if (typeof val === 'number' && val < 0 && idMap.has(val)) {
    return idMap.get(val);
  }
  return val;
}

function remapPayloadIds(body: unknown, idMap: Map<number, number>): unknown {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return body;
  const clone = { ...(body as Record<string, unknown>) };
  for (const key of ['studentId', 'student_id', 'teacherId', 'teacher_id', 'subjectId', 'subject_id']) {
    if (key in clone) {
      clone[key] = remapId(clone[key], idMap);
    }
  }
  return clone;
}

function remapUrlIds(url: string, idMap: Map<number, number>): string {
  return url.replace(/\/(-\d+)(?=$|\?)/g, (_m, rawId) => {
    const num = Number(rawId);
    const mapped = idMap.get(num);
    return `/${mapped !== undefined ? mapped : num}`;
  });
}

export async function flushOfflineQueue(
  token: string,
  gasUrl: string
): Promise<{ synced: number; remaining: number; error?: string }> {
  if (flushInFlight) return flushInFlight;

  flushInFlight = (async () => {
    const initialQueue = await readQueue();
    if (initialQueue.length === 0) {
      return { synced: 0, remaining: 0 };
    }

    syncState = { ...syncState, isSyncing: true, lastSyncError: null };
    notifySyncState();

    const idMap = new Map<number, number>();
    let synced = 0;
    let remaining = [...initialQueue];

    try {
      while (remaining.length > 0) {
        const item = remaining[0];
        const targetUrl = remapUrlIds(item.url, idMap);
        const payload = remapPayloadIds(item.body, idMap);

        // If deleting an item created offline whose tempId was never synced (already cancelled), skip gracefully
        if (item.method === 'DELETE' && /\/-\d+$/.test(targetUrl)) {
          remaining.shift();
          await writeQueue(remaining);
          synced += 1;
          continue;
        }

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        };
        if (gasUrl) {
          headers['X-Apps-Script-Url'] = gasUrl;
        }

        const res = await fetch(targetUrl, {
          method: item.method,
          headers,
          body: item.method === 'DELETE' ? undefined : JSON.stringify(payload || {}),
        });

        if (!res.ok) {
          const text = await res.text();
          let errMsg = text || `HTTP ${res.status}`;
          try {
            const parsed = JSON.parse(text) as { error?: string };
            if (parsed.error) errMsg = parsed.error;
          } catch {
            // keep text
          }
          // If 4xx conflict/not found on a stale item, drop it instead of blocking the entire queue forever
          if (res.status >= 400 && res.status < 500 && res.status !== 401 && res.status !== 429) {
            remaining.shift();
            await writeQueue(remaining);
            continue;
          }
          throw new Error(errMsg);
        }

        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json') && item.tempId !== undefined) {
          const data = (await res.json()) as { id?: number };
          if (typeof data?.id === 'number' && data.id > 0) {
            idMap.set(item.tempId, data.id);
          }
        }

        remaining.shift();
        synced += 1;
        await writeQueue(remaining);
      }

      syncState = {
        ...syncState,
        isSyncing: false,
        lastSyncedAt: new Date().toISOString(),
        lastSyncError: null,
      };
      notifySyncState();
      return { synced, remaining: 0 };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menyinkronkan perubahan offline.';
      syncState = {
        ...syncState,
        isSyncing: false,
        lastSyncError: message,
      };
      notifySyncState();
      return { synced, remaining: remaining.length, error: message };
    } finally {
      flushInFlight = null;
    }
  })();

  return flushInFlight;
}
