import React, { useCallback, useEffect, useMemo, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  BookOpen,
  Download,
  Edit3,
  Eye,
  FilePlus2,
  Printer,
  Save,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { apiFetch } from '../../lib/api';
import {
  LEARNING_MODELS,
  SMP_KURIKULUM_MERDEKA_SUBJECTS,
  generateAllSmpModules,
  generateSingleModulAjar,
} from '../../lib/modulAjarGenerator';
import { ConfirmModal } from '../ConfirmModal';
import type { AuthUser, SchoolSettings, Subject, TeachingModule } from '../../types';

interface ModulAjarManagerProps {
  token: string;
  user: AuthUser;
  settings: SchoolSettings | null;
}

type ModuleFormData = Omit<TeachingModule, 'id' | 'created_at' | 'updated_at'>;

const DURATION_OPTIONS = [
  '2 x 40 Menit (1 Pertemuan)',
  '3 x 40 Menit (1 Pertemuan)',
  '4 x 40 Menit (2 Pertemuan)',
  '6 x 40 Menit (3 Pertemuan)',
];

function createEmptyModule(userName: string): ModuleFormData {
  return generateSingleModulAjar({
    subjectName: SMP_KURIKULUM_MERDEKA_SUBJECTS[0].name,
    grade: '7',
    className: '7A',
    semester: 'Ganjil',
    academicYear: '2025/2026',
    teacherName: userName,
    learningModel: LEARNING_MODELS[0],
    duration: DURATION_OPTIONS[0],
  });
}

export const ModulAjarManager: React.FC<ModulAjarManagerProps> = ({ token, user, settings }) => {
  const [modules, setModules] = useState<TeachingModule[]>([]);
  const [schoolSubjects, setSchoolSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generatingBulk, setGeneratingBulk] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Table Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterGrade, setFilterGrade] = useState('');
  const [filterSubject, setFilterSubject] = useState('');

  // Generator Controls
  const [genSubject, setGenSubject] = useState<string>('ALL_SMP');
  const [genGrade, setGenGrade] = useState<'7' | '8' | '9'>('7');
  const [genSemester, setGenSemester] = useState<'Ganjil' | 'Genap'>('Ganjil');
  const [genAcademicYear, setGenAcademicYear] = useState('2025/2026');
  const [genModel, setGenModel] = useState<string>(LEARNING_MODELS[0]);
  const [genDuration, setGenDuration] = useState<string>(DURATION_OPTIONS[0]);
  const [genCustomTopic, setGenCustomTopic] = useState('');

  // Form Tambah / Edit
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<ModuleFormData>(() => createEmptyModule(user.fullName));

  // Preview, Print & Delete Confirmations
  const [previewModule, setPreviewModule] = useState<TeachingModule | null>(null);
  const [printTarget, setPrintTarget] = useState<TeachingModule | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  const availableSubjectNames = useMemo(() => {
    const names = new Set<string>(SMP_KURIKULUM_MERDEKA_SUBJECTS.map((s) => s.name));
    for (const sub of schoolSubjects) {
      const clean = sub.name.trim();
      if (clean) {
        const exists = Array.from(names).some((n) => n.toLowerCase() === clean.toLowerCase());
        if (!exists) names.add(clean);
      }
    }
    return Array.from(names);
  }, [schoolSubjects]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [modsData, subsData] = await Promise.all([
        apiFetch<TeachingModule[]>('/api/modules', {}, token),
        apiFetch<Subject[]>('/api/subjects', {}, token).catch(() => [] as Subject[]),
      ]);
      setModules(modsData);
      setSchoolSubjects(subsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar modul ajar.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return modules.filter((m) => {
      if (filterGrade && m.grade !== filterGrade) return false;
      if (filterSubject && m.subject_name !== filterSubject) return false;
      if (
        q &&
        !m.title.toLowerCase().includes(q) &&
        !m.topic.toLowerCase().includes(q) &&
        !m.subject_name.toLowerCase().includes(q) &&
        !m.teacher_name.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [modules, filterGrade, filterSubject, searchQuery]);

  const activePrintModule = printTarget || previewModule;

  const handleOpenAddForm = () => {
    setError('');
    setSuccessMsg('');
    const targetSubject =
      genSubject === 'ALL_SMP' ? SMP_KURIKULUM_MERDEKA_SUBJECTS[0].name : genSubject;
    const generated = generateSingleModulAjar({
      subjectName: targetSubject,
      grade: genGrade,
      className: `${genGrade}A`,
      semester: genSemester,
      academicYear: genAcademicYear,
      teacherName: user.fullName,
      learningModel: genModel,
      duration: genDuration,
      customTopic: genCustomTopic,
    });
    setEditingId(null);
    setFormData(generated);
    setShowForm(true);
  };

  const handleGenerateToForm = () => {
    setError('');
    setSuccessMsg('');
    const targetSubject =
      genSubject === 'ALL_SMP' ? SMP_KURIKULUM_MERDEKA_SUBJECTS[0].name : genSubject;
    const generated = generateSingleModulAjar({
      subjectName: targetSubject,
      grade: genGrade,
      className: `${genGrade}A`,
      semester: genSemester,
      academicYear: genAcademicYear,
      teacherName: user.fullName,
      learningModel: genModel,
      duration: genDuration,
      customTopic: genCustomTopic,
    });
    setEditingId(null);
    setFormData(generated);
    setShowForm(true);
    setSuccessMsg(
      `Draft Modul Ajar ${targetSubject} Kelas ${genGrade} (${genSemester}) berhasil dibuat otomatis. Silakan tinjau atau klik Simpan.`
    );
  };

  const handleAutoFillCurrentForm = () => {
    const generated = generateSingleModulAjar({
      subjectName: formData.subject_name || SMP_KURIKULUM_MERDEKA_SUBJECTS[0].name,
      grade: formData.grade,
      className: formData.class_name,
      semester: formData.semester,
      academicYear: formData.academic_year,
      teacherName: formData.teacher_name || user.fullName,
      learningModel: formData.learning_model,
      duration: formData.duration,
      customTopic: formData.topic,
    });
    setFormData(generated);
    setSuccessMsg('Isi Modul Ajar berhasil diisi otomatis sesuai Kurikulum Merdeka SMP Fase D.');
  };

  const handleGenerateAndSaveAutomatic = async () => {
    setError('');
    setSuccessMsg('');
    setGeneratingBulk(true);
    try {
      if (genSubject === 'ALL_SMP') {
        const extraSubjects = schoolSubjects.map((s) => s.name);
        const generatedList = generateAllSmpModules({
          grade: genGrade,
          semester: genSemester,
          academicYear: genAcademicYear,
          teacherName: user.fullName,
          learningModel: genModel,
          duration: genDuration,
          extraSubjects,
        });
        const res = await apiFetch<{ inserted: number }>(
          '/api/modules/bulk',
          {
            method: 'POST',
            body: JSON.stringify({ modules: generatedList }),
          },
          token
        );
        await loadData();
        setSuccessMsg(
          `${res.inserted} Modul Ajar lengkap semua mata pelajaran SMP Kelas ${genGrade} (${genSemester}) berhasil dibuat dan disimpan otomatis.`
        );
      } else {
        const single = generateSingleModulAjar({
          subjectName: genSubject,
          grade: genGrade,
          className: `${genGrade}A`,
          semester: genSemester,
          academicYear: genAcademicYear,
          teacherName: user.fullName,
          learningModel: genModel,
          duration: genDuration,
          customTopic: genCustomTopic,
        });
        await apiFetch<TeachingModule>(
          '/api/modules',
          {
            method: 'POST',
            body: JSON.stringify(single),
          },
          token
        );
        await loadData();
        setSuccessMsg(
          `Modul Ajar ${genSubject} Kelas ${genGrade} (${genSemester}) berhasil dibuat dan disimpan otomatis.`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat modul ajar otomatis.');
    } finally {
      setGeneratingBulk(false);
    }
  };

  const handleSaveModule = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!formData.subject_name.trim() || !formData.title.trim() || !formData.topic.trim()) {
      setError('Mata pelajaran, judul modul, dan topik materi wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      if (editingId !== null) {
        await apiFetch<TeachingModule>(
          `/api/modules/${editingId}`,
          {
            method: 'PUT',
            body: JSON.stringify(formData),
          },
          token
        );
        setSuccessMsg('Perubahan Modul Ajar berhasil disimpan.');
      } else {
        await apiFetch<TeachingModule>(
          '/api/modules',
          {
            method: 'POST',
            body: JSON.stringify(formData),
          },
          token
        );
        setSuccessMsg('Modul Ajar baru berhasil disimpan.');
      }
      setShowForm(false);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan Modul Ajar.');
    } finally {
      setSaving(false);
    }
  };

  const handleEditModule = (mod: TeachingModule) => {
    setError('');
    setSuccessMsg('');
    setEditingId(mod.id);
    setFormData({
      teacher_id: mod.teacher_id,
      teacher_name: mod.teacher_name,
      subject_name: mod.subject_name,
      grade: mod.grade,
      class_name: mod.class_name,
      semester: mod.semester,
      academic_year: mod.academic_year,
      title: mod.title,
      topic: mod.topic,
      duration: mod.duration,
      phase: mod.phase,
      learning_model: mod.learning_model,
      pancasila_profile: mod.pancasila_profile,
      initial_competency: mod.initial_competency,
      facilities: mod.facilities,
      target_students: mod.target_students,
      learning_outcome: mod.learning_outcome,
      learning_objectives: mod.learning_objectives,
      meaningful_understanding: mod.meaningful_understanding,
      trigger_questions: mod.trigger_questions,
      learning_activities: mod.learning_activities,
      assessment: mod.assessment,
      enrichment_remedial: mod.enrichment_remedial,
      reflection: mod.reflection,
      lkpd_summary: mod.lkpd_summary,
      bibliography: mod.bibliography,
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteOne = async () => {
    if (confirmDeleteId === null) return;
    const id = confirmDeleteId;
    setConfirmDeleteId(null);
    setError('');
    try {
      await apiFetch(`/api/modules/${id}`, { method: 'DELETE' }, token);
      if (previewModule?.id === id) setPreviewModule(null);
      if (editingId === id) {
        setShowForm(false);
        setEditingId(null);
      }
      setSuccessMsg('Modul Ajar berhasil dihapus.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus modul ajar.');
    }
  };

  const handleDeleteAll = async () => {
    setConfirmDeleteAll(false);
    setError('');
    setSuccessMsg('');
    try {
      await apiFetch('/api/modules/all', { method: 'DELETE' }, token);
      setShowForm(false);
      setEditingId(null);
      setPreviewModule(null);
      setPrintTarget(null);
      setSuccessMsg('Semua Modul Ajar berhasil dihapus.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus semua modul ajar.');
    }
  };

  const handlePrintModule = (mod: TeachingModule) => {
    setPrintTarget(mod);
    window.setTimeout(() => {
      window.print();
    }, 100);
  };

  const handleDownloadPdf = (mod: TeachingModule) => {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const schoolName = settings?.school_name || 'SMP KURIKULUM MERDEKA';

    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(schoolName.toUpperCase(), 14, 15);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    const addrLine = [settings?.address, settings?.npsn ? `NPSN: ${settings.npsn}` : '']
      .filter(Boolean)
      .join(' · ');
    if (addrLine) {
      doc.text(addrLine, 14, 20);
    }
    doc.setDrawColor(30, 64, 175);
    doc.setLineWidth(0.5);
    doc.line(14, 23, 196, 23);

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('MODUL AJAR KURIKULUM MERDEKA (FASE D - SMP)', 14, 30);

    autoTable(doc, {
      startY: 34,
      head: [['I. INFORMASI UMUM', 'KETERANGAN']],
      body: [
        ['Judul Modul', mod.title],
        ['Mata Pelajaran', mod.subject_name],
        ['Penyusun', mod.teacher_name],
        ['Fase / Kelas / Semester', `${mod.phase} / Kelas ${mod.class_name} / ${mod.semester}`],
        ['Tahun Pelajaran', mod.academic_year],
        ['Alokasi Waktu', mod.duration],
        ['Model Pembelajaran', mod.learning_model],
        ['Topik / Materi Pokok', mod.topic],
        ['Kompetensi Awal', mod.initial_competency],
        ['Profil Pelajar Pancasila', mod.pancasila_profile],
        ['Sarana dan Prasarana', mod.facilities],
        ['Target Peserta Didik', mod.target_students],
      ],
      styles: { fontSize: 8.5, cellPadding: 2.2, overflow: 'linebreak' },
      columnStyles: { 0: { cellWidth: 52, fontStyle: 'bold' } },
      headStyles: { fillColor: [29, 78, 216] },
    });

    const yAfterGeneral =
      (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 120;

    autoTable(doc, {
      startY: yAfterGeneral + 5,
      head: [['II. KOMPONEN INTI & LAMPIRAN', 'URAIAN']],
      body: [
        ['Capaian Pembelajaran (CP)', mod.learning_outcome],
        ['Tujuan Pembelajaran (TP)', mod.learning_objectives],
        ['Pemahaman Bermakna', mod.meaningful_understanding],
        ['Pertanyaan Pemantik', mod.trigger_questions],
        ['Kegiatan Pembelajaran', mod.learning_activities],
        ['Asesmen / Penilaian', mod.assessment],
        ['Pengayaan dan Remedial', mod.enrichment_remedial],
        ['Refleksi Guru & Peserta Didik', mod.reflection],
        ['Ringkasan LKPD', mod.lkpd_summary],
        ['Daftar Pustaka', mod.bibliography],
      ],
      styles: { fontSize: 8.5, cellPadding: 2.2, overflow: 'linebreak' },
      columnStyles: { 0: { cellWidth: 52, fontStyle: 'bold' } },
      headStyles: { fillColor: [29, 78, 216] },
    });

    let sigY =
      ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 220) + 12;
    if (sigY > 260) {
      doc.addPage();
      sigY = 20;
    }

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Mengetahui,', 14, sigY);
    doc.text('Kepala Sekolah', 14, sigY + 5);
    doc.setFont('helvetica', 'bold');
    doc.text(settings?.principal_name || '________________________', 14, sigY + 24);
    if (settings?.nuptk) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(`NUPTK. ${settings.nuptk}`, 14, sigY + 29);
    }

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Guru Mata Pelajaran,', 132, sigY + 5);
    doc.setFont('helvetica', 'bold');
    doc.text(mod.teacher_name || '________________________', 132, sigY + 24);

    const safeFileName = `Modul_Ajar_${mod.subject_name}_Kelas_${mod.grade}_${mod.semester}`
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .slice(0, 80);
    doc.save(`${safeFileName}.pdf`);
  };

  return (
    <>
      {/* Interactive Screen Workspace */}
      <div className="space-y-6 no-print">
        {/* Header & Main Toolbar */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Modul Ajar Kurikulum Merdeka (SMP · Fase D)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Buat, kelola, preview, dan cetak modul ajar lengkap seluruh mata pelajaran SMP Kelas VII, VIII, dan IX secara otomatis.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleOpenAddForm}
              className="px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs transition-colors"
            >
              <FilePlus2 className="w-4 h-4 shrink-0" />
              Tambah
            </button>
            {showForm && (
              <button
                type="submit"
                form="modul-ajar-form"
                disabled={saving}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs transition-colors"
              >
                <Save className="w-4 h-4 shrink-0" />
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setConfirmDeleteAll(true)}
              disabled={modules.length === 0}
              className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Trash2 className="w-4 h-4 shrink-0" />
              Hapus Semua Modul
            </button>
          </div>
        </section>

        {/* Feedback Alerts */}
        {error && (
          <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-xs sm:text-sm flex items-center justify-between gap-3">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError('')}
              className="p-1 rounded-lg hover:bg-rose-100 shrink-0"
              aria-label="Tutup pesan error"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs sm:text-sm flex items-center justify-between gap-3">
            <span>{successMsg}</span>
            <button
              type="button"
              onClick={() => setSuccessMsg('')}
              className="p-1 rounded-lg hover:bg-emerald-100 shrink-0"
              aria-label="Tutup pemberitahuan"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Generator Modul Ajar Panel */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200 text-blue-700 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Generator Modul Ajar Otomatis</h3>
                <p className="text-xs text-slate-500">
                  Pilih mata pelajaran atau buat sekaligus seluruh 12 mata pelajaran wajib SMP Kurikulum Merdeka sesuai jenjang &amp; semester.
                </p>
              </div>
            </div>
            <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
              {SMP_KURIKULUM_MERDEKA_SUBJECTS.length} Mapel Standar Fase D
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mata Pelajaran
              </label>
              <select
                value={genSubject}
                onChange={(e) => setGenSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                <option value="ALL_SMP">
                  Semua Mata Pelajaran SMP Lengkap ({availableSubjectNames.length} Mapel)
                </option>
                {availableSubjectNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kelas</label>
                <select
                  value={genGrade}
                  onChange={(e) => setGenGrade(e.target.value as '7' | '8' | '9')}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                >
                  <option value="7">Kelas 7 (VII)</option>
                  <option value="8">Kelas 8 (VIII)</option>
                  <option value="9">Kelas 9 (IX)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Semester</label>
                <select
                  value={genSemester}
                  onChange={(e) => setGenSemester(e.target.value as 'Ganjil' | 'Genap')}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                >
                  <option value="Ganjil">Ganjil</option>
                  <option value="Genap">Genap</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tahun Pelajaran
              </label>
              <input
                type="text"
                value={genAcademicYear}
                onChange={(e) => setGenAcademicYear(e.target.value)}
                placeholder="2025/2026"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Model Pembelajaran
              </label>
              <select
                value={genModel}
                onChange={(e) => setGenModel(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                {LEARNING_MODELS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Alokasi Waktu
              </label>
              <select
                value={genDuration}
                onChange={(e) => setGenDuration(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                {DURATION_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Topik Khusus (Opsional · 1 Mapel)
              </label>
              <input
                type="text"
                value={genCustomTopic}
                onChange={(e) => setGenCustomTopic(e.target.value)}
                disabled={genSubject === 'ALL_SMP'}
                placeholder={
                  genSubject === 'ALL_SMP'
                    ? 'Otomatis sesuai topik tiap mapel'
                    : 'Kosongkan untuk topik Kurikulum Merdeka'
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white disabled:bg-slate-50 disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleGenerateToForm}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <BookOpen className="w-4 h-4 text-blue-700 shrink-0" />
              Generate ke Form Editor
            </button>
            <button
              type="button"
              onClick={() => void handleGenerateAndSaveAutomatic()}
              disabled={generatingBulk}
              className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs transition-colors"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              {generatingBulk
                ? 'Sedang Memproses...'
                : genSubject === 'ALL_SMP'
                ? `Generate & Simpan Semua Mapel (${availableSubjectNames.length})`
                : 'Generate & Simpan Modul'}
            </button>
          </div>
        </section>

        {/* Form Tambah / Edit Modul Ajar */}
        {showForm && (
          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingId !== null ? 'Edit Modul Ajar' : 'Tambah Modul Ajar Baru'}
                </h3>
                <p className="text-xs text-slate-500">
                  Lengkapi atau sesuaikan komponen Kurikulum Merdeka SMP (Fase D), lalu tekan tombol Simpan.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleAutoFillCurrentForm}
                  className="px-3 py-1.5 rounded-xl border border-blue-200 bg-sky-50 hover:bg-sky-100 text-blue-800 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  Isi Otomatis Mapel Ini
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap"
                >
                  Tutup Form
                </button>
              </div>
            </div>

            <form id="modul-ajar-form" onSubmit={(e) => void handleSaveModule(e)} className="space-y-4">
              {/* Identitas & Informasi Umum */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mata Pelajaran *
                  </label>
                  <select
                    value={
                      availableSubjectNames.includes(formData.subject_name)
                        ? formData.subject_name
                        : '__CUSTOM__'
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '__CUSTOM__') return;
                      const auto = generateSingleModulAjar({
                        subjectName: val,
                        grade: formData.grade,
                        className: formData.class_name,
                        semester: formData.semester,
                        academicYear: formData.academic_year,
                        teacherName: formData.teacher_name,
                        learningModel: formData.learning_model,
                        duration: formData.duration,
                      });
                      setFormData(auto);
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    {availableSubjectNames.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                    {!availableSubjectNames.includes(formData.subject_name) && (
                      <option value="__CUSTOM__">{formData.subject_name}</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jenjang Kelas *
                  </label>
                  <select
                    value={formData.grade}
                    onChange={(e) => {
                      const nextGrade = e.target.value as '7' | '8' | '9';
                      setFormData((prev) => ({
                        ...prev,
                        grade: nextGrade,
                        class_name: `${nextGrade}${prev.class_name.slice(1) || 'A'}`,
                        phase: `Fase D (Kelas ${nextGrade} SMP)`,
                      }));
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    <option value="7">Kelas 7 (VII)</option>
                    <option value="8">Kelas 8 (VIII)</option>
                    <option value="9">Kelas 9 (IX)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Rombel</label>
                  <input
                    type="text"
                    value={formData.class_name}
                    onChange={(e) => setFormData({ ...formData, class_name: e.target.value })}
                    placeholder="7A"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Semester *
                  </label>
                  <select
                    value={formData.semester}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        semester: e.target.value as 'Ganjil' | 'Genap',
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    <option value="Ganjil">Ganjil</option>
                    <option value="Genap">Genap</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tahun Pelajaran
                  </label>
                  <input
                    type="text"
                    value={formData.academic_year}
                    onChange={(e) => setFormData({ ...formData, academic_year: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Guru Penyusun
                  </label>
                  <input
                    type="text"
                    value={formData.teacher_name}
                    onChange={(e) => setFormData({ ...formData, teacher_name: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Alokasi Waktu
                  </label>
                  <input
                    type="text"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Model Pembelajaran
                  </label>
                  <select
                    value={formData.learning_model}
                    onChange={(e) => setFormData({ ...formData, learning_model: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    {LEARNING_MODELS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Judul Modul Ajar *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Topik / Materi Pokok *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Profil Pelajar Pancasila
                  </label>
                  <input
                    type="text"
                    value={formData.pancasila_profile}
                    onChange={(e) => setFormData({ ...formData, pancasila_profile: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Peserta Didik
                  </label>
                  <input
                    type="text"
                    value={formData.target_students}
                    onChange={(e) => setFormData({ ...formData, target_students: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kompetensi Awal
                  </label>
                  <textarea
                    rows={2}
                    value={formData.initial_competency}
                    onChange={(e) =>
                      setFormData({ ...formData, initial_competency: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Sarana dan Prasarana
                  </label>
                  <textarea
                    rows={2}
                    value={formData.facilities}
                    onChange={(e) => setFormData({ ...formData, facilities: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Komponen Inti */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Capaian Pembelajaran (CP Fase D)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.learning_outcome}
                    onChange={(e) => setFormData({ ...formData, learning_outcome: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tujuan Pembelajaran (TP)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.learning_objectives}
                    onChange={(e) =>
                      setFormData({ ...formData, learning_objectives: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pemahaman Bermakna
                  </label>
                  <textarea
                    rows={2}
                    value={formData.meaningful_understanding}
                    onChange={(e) =>
                      setFormData({ ...formData, meaningful_understanding: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pertanyaan Pemantik
                  </label>
                  <textarea
                    rows={2}
                    value={formData.trigger_questions}
                    onChange={(e) => setFormData({ ...formData, trigger_questions: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kegiatan Pembelajaran (Pendahuluan, Inti, Penutup)
                </label>
                <textarea
                  rows={7}
                  value={formData.learning_activities}
                  onChange={(e) => setFormData({ ...formData, learning_activities: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Asesmen (Diagnostik, Formatif, Sumatif)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.assessment}
                    onChange={(e) => setFormData({ ...formData, assessment: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pengayaan dan Remedial
                  </label>
                  <textarea
                    rows={3}
                    value={formData.enrichment_remedial}
                    onChange={(e) =>
                      setFormData({ ...formData, enrichment_remedial: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Refleksi Guru dan Peserta Didik
                  </label>
                  <textarea
                    rows={2}
                    value={formData.reflection}
                    onChange={(e) => setFormData({ ...formData, reflection: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ringkasan LKPD &amp; Bahan Ajar
                  </label>
                  <textarea
                    rows={2}
                    value={formData.lkpd_summary}
                    onChange={(e) => setFormData({ ...formData, lkpd_summary: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Daftar Pustaka
                </label>
                <input
                  type="text"
                  value={formData.bibliography}
                  onChange={(e) => setFormData({ ...formData, bibliography: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Menyimpan...' : 'Simpan Modul'}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* List Tabel Modul Ajar */}
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Daftar Modul Ajar ({filteredModules.length}
                {filteredModules.length !== modules.length ? ` dari ${modules.length}` : ''})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Gunakan aksi Edit, Preview, atau Cetak Modul pada setiap baris data.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full lg:w-auto lg:min-w-[540px]">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari judul, topik, mapel..."
                  className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
              <select
                value={filterGrade}
                onChange={(e) => setFilterGrade(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
              >
                <option value="">Semua Kelas (7, 8, 9)</option>
                <option value="7">Kelas 7 (VII)</option>
                <option value="8">Kelas 8 (VIII)</option>
                <option value="9">Kelas 9 (IX)</option>
              </select>
              <select
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
              >
                <option value="">Semua Mata Pelajaran</option>
                {availableSubjectNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                  <th className="px-4 py-3 w-12 text-center">No</th>
                  <th className="px-4 py-3 min-w-[160px]">Mata Pelajaran</th>
                  <th className="px-4 py-3 min-w-[240px]">Judul &amp; Topik Modul</th>
                  <th className="px-4 py-3 whitespace-nowrap">Kelas / Semester</th>
                  <th className="px-4 py-3 min-w-[170px]">Model &amp; Alokasi</th>
                  <th className="px-4 py-3 min-w-[130px]">Penyusun</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                      Memuat daftar modul ajar...
                    </td>
                  </tr>
                ) : modules.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center">
                      <div className="max-w-md mx-auto space-y-2">
                        <p className="text-sm font-semibold text-slate-700">
                          Belum ada Modul Ajar tersimpan
                        </p>
                        <p className="text-xs text-slate-500">
                          Klik tombol <strong>Tambah</strong> di atas atau gunakan{' '}
                          <strong>Generator Modul Ajar Otomatis</strong> untuk membuat modul seluruh mata pelajaran SMP secara instan.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : filteredModules.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                      Tidak ada modul ajar yang cocok dengan kata kunci atau filter yang dipilih.
                    </td>
                  </tr>
                ) : (
                  filteredModules.map((mod, idx) => (
                    <tr key={mod.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3.5 text-center text-slate-500 font-mono-tabular tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        <div>{mod.subject_name}</div>
                        <div className="text-[11px] font-normal text-slate-500 mt-0.5">
                          {mod.phase}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-900 line-clamp-2">{mod.title}</div>
                        <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">{mod.topic}</div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="font-medium text-slate-800 tabular-nums">
                          Kelas {mod.class_name || mod.grade}
                        </div>
                        <div className="text-xs text-slate-500">
                          {mod.semester} · {mod.academic_year}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="text-slate-800 font-medium">{mod.learning_model}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{mod.duration}</div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">{mod.teacher_name}</td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEditModule(mod)}
                            title="Edit Modul"
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-blue-700" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewModule(mod)}
                            title="Preview Modul"
                            className="px-2.5 py-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-blue-800 text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePrintModule(mod)}
                            title="Cetak Modul"
                            className="px-2.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            Cetak Modul
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(mod.id)}
                            title="Hapus Modul"
                            aria-label={`Hapus ${mod.title}`}
                            className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Preview Modal */}
      {previewModule && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-3 sm:p-6 no-print">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                  Preview Modul Ajar · {previewModule.subject_name}
                </h3>
                <p className="text-xs text-slate-500 truncate">
                  {previewModule.phase} · Kelas {previewModule.class_name} · Semester{' '}
                  {previewModule.semester}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const m = previewModule;
                    setPreviewModule(null);
                    handleEditModule(m);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Edit3 className="w-3.5 h-3.5 text-blue-700" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadPdf(previewModule)}
                  className="px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-800 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintModule(previewModule)}
                  className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Cetak Modul
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewModule(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70"
                  aria-label="Tutup preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-7 overflow-y-auto bg-slate-100/70">
              <ModulAjarDocument mod={previewModule} settings={settings} />
            </div>
          </div>
        </div>
      )}

      {/* Printable Document Area (Visible Only During Print) */}
      {activePrintModule && (
        <div className="hidden print-only">
          <ModulAjarDocument mod={activePrintModule} settings={settings} forPrint />
        </div>
      )}

      {/* Delete One Confirm */}
      <ConfirmModal
        open={confirmDeleteId !== null}
        title="Hapus Modul Ajar"
        message="Apakah Anda yakin ingin menghapus modul ajar ini secara permanen?"
        confirmLabel="Hapus Modul"
        onConfirm={() => void handleDeleteOne()}
        onCancel={() => setConfirmDeleteId(null)}
      />

      {/* Delete All Confirm */}
      <ConfirmModal
        open={confirmDeleteAll}
        title="Hapus Semua Modul Ajar"
        message={`Seluruh ${modules.length} modul ajar akan dihapus dari database dan Google Spreadsheet. Lanjutkan?`}
        confirmLabel="Ya, Hapus Semua"
        onConfirm={() => void handleDeleteAll()}
        onCancel={() => setConfirmDeleteAll(false)}
      />
    </>
  );
};

const ModulAjarDocument: React.FC<{
  mod: TeachingModule;
  settings: SchoolSettings | null;
  forPrint?: boolean;
}> = ({ mod, settings, forPrint = false }) => {
  return (
    <article
      className={`bg-white text-slate-900 ${
        forPrint ? 'p-0' : 'border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs max-w-3xl mx-auto'
      } space-y-5 text-xs sm:text-sm leading-relaxed`}
    >
      {/* Kop Sekolah */}
      <header className="border-b-2 border-slate-900 pb-3 flex items-center gap-4">
        {settings?.logo_data && (
          <img
            src={settings.logo_data}
            alt="Logo Sekolah"
            referrerPolicy="no-referrer"
            className="w-14 h-14 object-contain shrink-0"
          />
        )}
        <div className="flex-1 text-center">
          <div className="text-base font-bold uppercase tracking-wide">
            {settings?.school_name || 'SMP KURIKULUM MERDEKA'}
          </div>
          <div className="text-xs text-slate-600">
            {[
              settings?.address,
              settings?.postal_code ? `Kode Pos ${settings.postal_code}` : '',
              settings?.phone ? `Telp. ${settings.phone}` : '',
            ]
              .filter(Boolean)
              .join(' · ')}
          </div>
          {settings?.npsn && (
            <div className="text-[11px] text-slate-600 tabular-nums">
              NPSN: {settings.npsn} · Akreditasi {settings.accreditation || 'A'}
            </div>
          )}
        </div>
      </header>

      <div className="text-center space-y-1">
        <h4 className="text-sm sm:text-base font-bold uppercase tracking-wide">
          MODUL AJAR KURIKULUM MERDEKA
        </h4>
        <div className="text-xs font-semibold text-slate-700">{mod.title}</div>
      </div>

      {/* I. Informasi Umum */}
      <section className="space-y-2">
        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1">
          I. Informasi Umum
        </h5>
        <table className="w-full border-collapse border border-slate-300 text-xs">
          <tbody>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50 w-48">
                Mata Pelajaran
              </td>
              <td className="border border-slate-300 px-3 py-1.5">{mod.subject_name}</td>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50 w-40">
                Fase / Kelas
              </td>
              <td className="border border-slate-300 px-3 py-1.5">
                {mod.phase} ({mod.class_name})
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Penyusun
              </td>
              <td className="border border-slate-300 px-3 py-1.5">{mod.teacher_name}</td>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Semester / Tahun
              </td>
              <td className="border border-slate-300 px-3 py-1.5 tabular-nums">
                {mod.semester} / {mod.academic_year}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Alokasi Waktu
              </td>
              <td className="border border-slate-300 px-3 py-1.5">{mod.duration}</td>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Model Pembelajaran
              </td>
              <td className="border border-slate-300 px-3 py-1.5">{mod.learning_model}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Topik / Materi Pokok
              </td>
              <td colSpan={3} className="border border-slate-300 px-3 py-1.5 font-medium">
                {mod.topic}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Kompetensi Awal
              </td>
              <td colSpan={3} className="border border-slate-300 px-3 py-1.5 whitespace-pre-line">
                {mod.initial_competency}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Profil Pelajar Pancasila
              </td>
              <td colSpan={3} className="border border-slate-300 px-3 py-1.5">
                {mod.pancasila_profile}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Sarana dan Prasarana
              </td>
              <td colSpan={3} className="border border-slate-300 px-3 py-1.5">
                {mod.facilities}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Target Peserta Didik
              </td>
              <td colSpan={3} className="border border-slate-300 px-3 py-1.5">
                {mod.target_students}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* II. Komponen Inti */}
      <section className="space-y-3">
        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1">
          II. Komponen Inti
        </h5>

        <div>
          <div className="text-xs font-bold text-slate-800">A. Capaian Pembelajaran (CP)</div>
          <p className="text-xs text-slate-700 mt-1 whitespace-pre-line">{mod.learning_outcome}</p>
        </div>

        <div>
          <div className="text-xs font-bold text-slate-800">B. Tujuan Pembelajaran (TP)</div>
          <p className="text-xs text-slate-700 mt-1 whitespace-pre-line">
            {mod.learning_objectives}
          </p>
        </div>

        <div>
          <div className="text-xs font-bold text-slate-800">C. Pemahaman Bermakna</div>
          <p className="text-xs text-slate-700 mt-1 whitespace-pre-line">
            {mod.meaningful_understanding}
          </p>
        </div>

        <div>
          <div className="text-xs font-bold text-slate-800">D. Pertanyaan Pemantik</div>
          <p className="text-xs text-slate-700 mt-1 whitespace-pre-line">{mod.trigger_questions}</p>
        </div>

        <div>
          <div className="text-xs font-bold text-slate-800">E. Kegiatan Pembelajaran</div>
          <p className="text-xs text-slate-700 mt-1 whitespace-pre-line">
            {mod.learning_activities}
          </p>
        </div>

        <div>
          <div className="text-xs font-bold text-slate-800">F. Asesmen / Penilaian</div>
          <p className="text-xs text-slate-700 mt-1 whitespace-pre-line">{mod.assessment}</p>
        </div>

        <div>
          <div className="text-xs font-bold text-slate-800">G. Pengayaan dan Remedial</div>
          <p className="text-xs text-slate-700 mt-1 whitespace-pre-line">
            {mod.enrichment_remedial}
          </p>
        </div>

        <div>
          <div className="text-xs font-bold text-slate-800">
            H. Refleksi Guru dan Peserta Didik
          </div>
          <p className="text-xs text-slate-700 mt-1 whitespace-pre-line">{mod.reflection}</p>
        </div>
      </section>

      {/* III. Lampiran */}
      <section className="space-y-2">
        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1">
          III. Lampiran
        </h5>
        <div>
          <div className="text-xs font-bold text-slate-800">
            1. Lembar Kerja Peserta Didik (LKPD)
          </div>
          <p className="text-xs text-slate-700 mt-0.5 whitespace-pre-line">{mod.lkpd_summary}</p>
        </div>
        <div>
          <div className="text-xs font-bold text-slate-800">2. Daftar Pustaka</div>
          <p className="text-xs text-slate-700 mt-0.5 whitespace-pre-line">{mod.bibliography}</p>
        </div>
      </section>

      {/* Pengesahan */}
      <footer className="pt-6 grid grid-cols-2 gap-8 text-xs break-inside-avoid">
        <div>
          <div>Mengetahui,</div>
          <div>Kepala Sekolah</div>
          <div className="h-16" />
          <div className="font-bold underline">
            {settings?.principal_name || '________________________'}
          </div>
          {settings?.nuptk && <div className="text-[11px] tabular-nums">NUPTK. {settings.nuptk}</div>}
        </div>
        <div>
          <div>&nbsp;</div>
          <div>Guru Mata Pelajaran</div>
          <div className="h-16" />
          <div className="font-bold underline">{mod.teacher_name || '________________________'}</div>
        </div>
      </footer>
    </article>
  );
};
