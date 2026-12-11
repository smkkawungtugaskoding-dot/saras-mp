import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Download,
  Edit3,
  Eye,
  FilePlus2,
  ListChecks,
  Plus,
  Printer,
  Save,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { apiFetch } from '../../lib/api';
import {
  generateAllSmpAtpTp,
  generateSingleAtpTp,
  parseTpDetailsJson,
} from '../../lib/atpTpGenerator';
import { SMP_KURIKULUM_MERDEKA_SUBJECTS } from '../../lib/modulAjarGenerator';
import { ConfirmModal } from '../ConfirmModal';
import type { AtpTpPlan, AtpTpRow, AuthUser, SchoolSettings, Subject } from '../../types';

interface AtpTpManagerProps {
  token: string;
  user: AuthUser;
  settings: SchoolSettings | null;
  focusGeneratorToken?: number;
}

type AtpTpFormData = Omit<AtpTpPlan, 'id' | 'created_at' | 'updated_at'>;

function createDefaultAtpTp(teacherName: string): AtpTpFormData {
  return generateSingleAtpTp({
    subjectName: SMP_KURIKULUM_MERDEKA_SUBJECTS[0].name,
    grade: '7',
    semester: 'Ganjil',
    academicYear: '2025/2026',
    teacherName,
  });
}

function syncTextFieldsFromRows(rows: AtpTpRow[], semester: 'Ganjil' | 'Genap'): {
  learning_objectives: string;
  atp_flow: string;
  tp_details: string;
} {
  const learning_objectives = rows.map((r) => `[${r.code}] ${r.tp}`).join('\n');
  const atp_flow = rows
    .map(
      (r, idx) =>
        `Tahap ${idx + 1} (${r.code} · ${r.jp}): ${r.tp} — Lingkup Materi: ${r.material} (${semester})`
    )
    .join('\n');
  return {
    learning_objectives,
    atp_flow,
    tp_details: JSON.stringify(rows),
  };
}

export const AtpTpManager: React.FC<AtpTpManagerProps> = ({
  token,
  user,
  settings,
  focusGeneratorToken = 0,
}) => {
  const generatorSectionRef = useRef<HTMLElement | null>(null);

  const [plans, setPlans] = useState<AtpTpPlan[]>([]);
  const [schoolSubjects, setSchoolSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generatingBulk, setGeneratingBulk] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Table Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterGrade, setFilterGrade] = useState('');
  const [filterSemester, setFilterSemester] = useState('');
  const [filterSubject, setFilterSubject] = useState('');

  // Generator Controls
  const [genSubject, setGenSubject] = useState<string>('ALL_SMP');
  const [genGrade, setGenGrade] = useState<'7' | '8' | '9' | 'ALL_GRADES'>('7');
  const [genSemester, setGenSemester] = useState<'Ganjil' | 'Genap' | 'ALL_SEMESTERS'>('Ganjil');
  const [genAcademicYear, setGenAcademicYear] = useState('2025/2026');
  const [genCustomTopic, setGenCustomTopic] = useState('');

  // Form Tambah / Edit
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<AtpTpFormData>(() => createDefaultAtpTp(user.fullName));
  const [tpRows, setTpRows] = useState<AtpTpRow[]>(() =>
    parseTpDetailsJson(createDefaultAtpTp(user.fullName).tp_details)
  );

  // Preview, Print & Confirmations
  const [previewPlan, setPreviewPlan] = useState<AtpTpPlan | null>(null);
  const [printTarget, setPrintTarget] = useState<AtpTpPlan | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  useEffect(() => {
    if (focusGeneratorToken > 0 && generatorSectionRef.current) {
      generatorSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [focusGeneratorToken]);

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
      const [atpData, subsData] = await Promise.all([
        apiFetch<AtpTpPlan[]>('/api/atp-tp', {}, token),
        apiFetch<Subject[]>('/api/subjects', {}, token).catch(() => [] as Subject[]),
      ]);
      setPlans(atpData);
      setSchoolSubjects(subsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar ATP dan TP.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredPlans = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return plans.filter((a) => {
      if (filterGrade && a.grade !== filterGrade) return false;
      if (filterSemester && a.semester !== filterSemester) return false;
      if (filterSubject && a.subject_name !== filterSubject) return false;
      if (
        q &&
        !a.atp_title.toLowerCase().includes(q) &&
        !a.atp_code.toLowerCase().includes(q) &&
        !a.subject_name.toLowerCase().includes(q) &&
        !a.element.toLowerCase().includes(q) &&
        !a.learning_objectives.toLowerCase().includes(q) &&
        !a.teacher_name.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [plans, filterGrade, filterSemester, filterSubject, searchQuery]);

  const activePrintPlan = printTarget || previewPlan;

  const updateTpRowsAndSync = (nextRows: AtpTpRow[]) => {
    setTpRows(nextRows);
    const synced = syncTextFieldsFromRows(nextRows, formData.semester);
    setFormData((prev) => ({
      ...prev,
      ...synced,
    }));
  };

  const applyGeneratedToForm = (generated: AtpTpFormData) => {
    setFormData(generated);
    setTpRows(parseTpDetailsJson(generated.tp_details));
  };

  const handleOpenAddForm = () => {
    setError('');
    setSuccessMsg('');
    const targetSubject =
      genSubject === 'ALL_SMP' ? SMP_KURIKULUM_MERDEKA_SUBJECTS[0].name : genSubject;
    const targetGrade = genGrade === 'ALL_GRADES' ? '7' : genGrade;
    const targetSemester = genSemester === 'ALL_SEMESTERS' ? 'Ganjil' : genSemester;
    const generated = generateSingleAtpTp({
      subjectName: targetSubject,
      grade: targetGrade,
      semester: targetSemester,
      academicYear: genAcademicYear,
      teacherName: user.fullName,
      customTopic: genCustomTopic,
    });
    setEditingId(null);
    applyGeneratedToForm(generated);
    setShowForm(true);
  };

  const handleGenerateToForm = () => {
    setError('');
    setSuccessMsg('');
    const targetSubject =
      genSubject === 'ALL_SMP' ? SMP_KURIKULUM_MERDEKA_SUBJECTS[0].name : genSubject;
    const targetGrade = genGrade === 'ALL_GRADES' ? '7' : genGrade;
    const targetSemester = genSemester === 'ALL_SEMESTERS' ? 'Ganjil' : genSemester;
    const generated = generateSingleAtpTp({
      subjectName: targetSubject,
      grade: targetGrade,
      semester: targetSemester,
      academicYear: genAcademicYear,
      teacherName: user.fullName,
      customTopic: genCustomTopic,
    });
    setEditingId(null);
    applyGeneratedToForm(generated);
    setShowForm(true);
    setSuccessMsg(
      `Draft ATP & TP ${targetSubject} Kelas ${targetGrade} (${targetSemester}) berhasil dibuat otomatis.`
    );
  };

  const handleAutoFillCurrentForm = () => {
    const generated = generateSingleAtpTp({
      subjectName: formData.subject_name || SMP_KURIKULUM_MERDEKA_SUBJECTS[0].name,
      grade: formData.grade,
      semester: formData.semester,
      academicYear: formData.academic_year,
      teacherName: formData.teacher_name || user.fullName,
    });
    applyGeneratedToForm(generated);
    setSuccessMsg('ATP & TP berhasil diisi otomatis sesuai Kurikulum Merdeka SMP Fase D.');
  };

  const handleGenerateAutomaticSave = async () => {
    setError('');
    setSuccessMsg('');
    setGeneratingBulk(true);
    try {
      const targetGrades: Array<'7' | '8' | '9'> =
        genGrade === 'ALL_GRADES' ? ['7', '8', '9'] : [genGrade];
      const targetSemesters: Array<'Ganjil' | 'Genap'> =
        genSemester === 'ALL_SEMESTERS' ? ['Ganjil', 'Genap'] : [genSemester];

      if (genSubject === 'ALL_SMP') {
        const extraSubjects = schoolSubjects.map((s) => s.name);
        const generatedList = generateAllSmpAtpTp({
          grades: targetGrades,
          semesters: targetSemesters,
          academicYear: genAcademicYear,
          teacherName: user.fullName,
          extraSubjects,
        });
        const res = await apiFetch<{ inserted: number }>(
          '/api/atp-tp/bulk',
          {
            method: 'POST',
            body: JSON.stringify({ items: generatedList }),
          },
          token
        );
        await loadData();
        setSuccessMsg(
          `${res.inserted} perangkat ATP & TP Kurikulum Merdeka lengkap berhasil dibuat dan disimpan otomatis.`
        );
      } else {
        const batch: Array<Omit<AtpTpPlan, 'id'>> = [];
        for (const g of targetGrades) {
          for (const sem of targetSemesters) {
            batch.push(
              generateSingleAtpTp({
                subjectName: genSubject,
                grade: g,
                semester: sem,
                academicYear: genAcademicYear,
                teacherName: user.fullName,
                customTopic: targetGrades.length === 1 && targetSemesters.length === 1 ? genCustomTopic : '',
              })
            );
          }
        }
        if (batch.length === 1) {
          await apiFetch<AtpTpPlan>(
            '/api/atp-tp',
            {
              method: 'POST',
              body: JSON.stringify(batch[0]),
            },
            token
          );
          await loadData();
          setSuccessMsg(
            `ATP & TP ${genSubject} Kelas ${targetGrades[0]} (${targetSemesters[0]}) berhasil dibuat dan disimpan otomatis.`
          );
        } else {
          const res = await apiFetch<{ inserted: number }>(
            '/api/atp-tp/bulk',
            {
              method: 'POST',
              body: JSON.stringify({ items: batch }),
            },
            token
          );
          await loadData();
          setSuccessMsg(
            `${res.inserted} ATP & TP untuk ${genSubject} berhasil dibuat dan disimpan otomatis.`
          );
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat ATP & TP otomatis.');
    } finally {
      setGeneratingBulk(false);
    }
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!formData.subject_name.trim() || !formData.atp_title.trim()) {
      setError('Mata pelajaran dan judul ATP wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      const payload: AtpTpFormData = {
        ...formData,
        ...syncTextFieldsFromRows(tpRows, formData.semester),
      };
      if (editingId !== null) {
        await apiFetch<AtpTpPlan>(
          `/api/atp-tp/${editingId}`,
          {
            method: 'PUT',
            body: JSON.stringify(payload),
          },
          token
        );
        setSuccessMsg('Perubahan ATP & TP berhasil disimpan.');
      } else {
        await apiFetch<AtpTpPlan>(
          '/api/atp-tp',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          },
          token
        );
        setSuccessMsg('ATP & TP baru berhasil disimpan.');
      }
      setShowForm(false);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan ATP & TP.');
    } finally {
      setSaving(false);
    }
  };

  const handleEditPlan = (plan: AtpTpPlan) => {
    setError('');
    setSuccessMsg('');
    setEditingId(plan.id);
    setFormData({
      teacher_id: plan.teacher_id,
      teacher_name: plan.teacher_name,
      subject_name: plan.subject_name,
      grade: plan.grade,
      semester: plan.semester,
      academic_year: plan.academic_year,
      phase: plan.phase,
      atp_code: plan.atp_code,
      atp_title: plan.atp_title,
      element: plan.element,
      learning_outcome: plan.learning_outcome,
      material_scope: plan.material_scope,
      total_jp: plan.total_jp,
      pancasila_profile: plan.pancasila_profile,
      learning_objectives: plan.learning_objectives,
      atp_flow: plan.atp_flow,
      tp_details: plan.tp_details,
      assessment_plan: plan.assessment_plan,
      resources: plan.resources,
    });
    const parsedRows = parseTpDetailsJson(plan.tp_details);
    setTpRows(
      parsedRows.length > 0
        ? parsedRows
        : [
            {
              code: `${plan.grade}.1`,
              tp: plan.learning_objectives || '',
              material: plan.material_scope || '',
              jp: plan.total_jp || '36 JP',
              assessment: plan.assessment_plan || '',
            },
          ]
    );
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteOne = async () => {
    if (confirmDeleteId === null) return;
    const id = confirmDeleteId;
    setConfirmDeleteId(null);
    setError('');
    try {
      await apiFetch(`/api/atp-tp/${id}`, { method: 'DELETE' }, token);
      if (previewPlan?.id === id) setPreviewPlan(null);
      if (editingId === id) {
        setShowForm(false);
        setEditingId(null);
      }
      setSuccessMsg('Data ATP & TP berhasil dihapus.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus ATP & TP.');
    }
  };

  const handleDeleteAll = async () => {
    setConfirmDeleteAll(false);
    setError('');
    setSuccessMsg('');
    try {
      await apiFetch('/api/atp-tp/all', { method: 'DELETE' }, token);
      setShowForm(false);
      setEditingId(null);
      setPreviewPlan(null);
      setPrintTarget(null);
      setSuccessMsg('Semua data ATP & TP berhasil dihapus.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus semua ATP & TP.');
    }
  };

  const handlePrintPlan = (plan: AtpTpPlan) => {
    setPrintTarget(plan);
    window.setTimeout(() => {
      window.print();
    }, 100);
  };

  const handleDownloadPdf = (plan: AtpTpPlan) => {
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
    if (addrLine) doc.text(addrLine, 14, 20);
    doc.setDrawColor(29, 78, 216);
    doc.setLineWidth(0.5);
    doc.line(14, 23, 196, 23);

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('ALUR TUJUAN PEMBELAJARAN (ATP) & TUJUAN PEMBELAJARAN (TP)', 14, 30);

    autoTable(doc, {
      startY: 34,
      head: [['IDENTITAS PERANGKAT KURIKULUM MERDEKA', 'KETERANGAN']],
      body: [
        ['Kode & Judul ATP', `${plan.atp_code} · ${plan.atp_title}`],
        ['Mata Pelajaran', plan.subject_name],
        ['Fase / Kelas / Semester', `${plan.phase} / Semester ${plan.semester}`],
        ['Tahun Pelajaran', plan.academic_year],
        ['Alokasi Waktu Total', plan.total_jp],
        ['Penyusun', plan.teacher_name],
        ['Elemen CP', plan.element],
        ['Capaian Pembelajaran (CP)', plan.learning_outcome],
        ['Dimensi Profil Pelajar Pancasila', plan.pancasila_profile],
      ],
      styles: { fontSize: 8.5, cellPadding: 2.2, overflow: 'linebreak' },
      columnStyles: { 0: { cellWidth: 52, fontStyle: 'bold' } },
      headStyles: { fillColor: [29, 78, 216] },
    });

    const rows = parseTpDetailsJson(plan.tp_details);
    const afterInfoY =
      (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 110;

    autoTable(doc, {
      startY: afterInfoY + 5,
      head: [['No', 'Kode TP', 'Tujuan Pembelajaran (TP)', 'Lingkup Materi', 'JP', 'Asesmen']],
      body:
        rows.length > 0
          ? rows.map((r, i) => [i + 1, r.code, r.tp, r.material, r.jp, r.assessment])
          : [['1', '-', plan.learning_objectives, plan.material_scope, plan.total_jp, plan.assessment_plan]],
      styles: { fontSize: 8, cellPadding: 2.2, overflow: 'linebreak' },
      columnStyles: {
        0: { cellWidth: 9, halign: 'center' },
        1: { cellWidth: 16 },
        4: { cellWidth: 16, halign: 'center' },
      },
      headStyles: { fillColor: [29, 78, 216] },
    });

    const afterMatrixY =
      (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 190;

    autoTable(doc, {
      startY: afterMatrixY + 5,
      head: [['RENCANA ASESMEN & SUMBER BELAJAR', 'URAIAN']],
      body: [
        ['Rencana Asesmen', plan.assessment_plan],
        ['Sumber Belajar & Sarana', plan.resources],
      ],
      styles: { fontSize: 8.5, cellPadding: 2.2, overflow: 'linebreak' },
      columnStyles: { 0: { cellWidth: 52, fontStyle: 'bold' } },
      headStyles: { fillColor: [30, 41, 59] },
    });

    let sigY =
      ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 235) + 12;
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
    doc.text(plan.teacher_name || '________________________', 132, sigY + 24);

    const safeFileName = `ATP_TP_${plan.subject_name}_Kelas_${plan.grade}_${plan.semester}`
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .slice(0, 80);
    doc.save(`${safeFileName}.pdf`);
  };

  return (
    <>
      <div className="space-y-6 no-print">
        {/* Top Action Bar */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              ATP &amp; TP Kurikulum Merdeka (SMP · Fase D)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Kelola Alur Tujuan Pembelajaran (ATP) dan Tujuan Pembelajaran (TP) lengkap untuk seluruh mata pelajaran SMP secara otomatis, siap cetak PDF maupun sinkronisasi offline.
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
                form="atp-tp-form"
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
              disabled={plans.length === 0}
              className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Trash2 className="w-4 h-4 shrink-0" />
              Hapus Semua
            </button>
          </div>
        </section>

        {/* Alerts */}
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

        {/* Generator ATP & TP Kurikulum Merdeka */}
        <section
          ref={generatorSectionRef}
          className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200 text-blue-700 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Generator ATP &amp; TP Otomatis (Kurikulum Merdeka)
                </h3>
                <p className="text-xs text-slate-500">
                  Pilih mata pelajaran, kelas, dan semester untuk menyusun Elemen CP, Capaian Pembelajaran, Tujuan Pembelajaran (TP), dan Alur Tujuan Pembelajaran (ATP) lengkap secara otomatis.
                </p>
              </div>
            </div>
            <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
              {SMP_KURIKULUM_MERDEKA_SUBJECTS.length} Mapel Wajib Fase D
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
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
                  Semua Mata Pelajaran SMP ({availableSubjectNames.length} Mapel)
                </option>
                {availableSubjectNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jenjang Kelas</label>
              <select
                value={genGrade}
                onChange={(e) =>
                  setGenGrade(e.target.value as '7' | '8' | '9' | 'ALL_GRADES')
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                <option value="7">Kelas 7 (VII)</option>
                <option value="8">Kelas 8 (VIII)</option>
                <option value="9">Kelas 9 (IX)</option>
                <option value="ALL_GRADES">Semua Kelas (7, 8, &amp; 9)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Semester</label>
              <select
                value={genSemester}
                onChange={(e) =>
                  setGenSemester(e.target.value as 'Ganjil' | 'Genap' | 'ALL_SEMESTERS')
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                <option value="Ganjil">Ganjil</option>
                <option value="Genap">Genap</option>
                <option value="ALL_SEMESTERS">Ganjil &amp; Genap (1 Tahun)</option>
              </select>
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
          </div>

          {genSubject !== 'ALL_SMP' &&
            genGrade !== 'ALL_GRADES' &&
            genSemester !== 'ALL_SEMESTERS' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Fokus Topik / Lingkup Materi Khusus (Opsional)
                </label>
                <input
                  type="text"
                  value={genCustomTopic}
                  onChange={(e) => setGenCustomTopic(e.target.value)}
                  placeholder="Kosongkan untuk menggunakan topik standar Kurikulum Merdeka Fase D"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleGenerateToForm}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <ListChecks className="w-4 h-4 text-blue-700 shrink-0" />
              Generate ke Form Editor
            </button>
            <button
              type="button"
              onClick={() => void handleGenerateAutomaticSave()}
              disabled={generatingBulk}
              className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs transition-colors"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              {generatingBulk
                ? 'Sedang Memproses...'
                : genSubject === 'ALL_SMP' || genGrade === 'ALL_GRADES' || genSemester === 'ALL_SEMESTERS'
                ? 'Generate Otomatis Semua Pilihan'
                : 'Generate & Simpan ATP & TP'}
            </button>
          </div>
        </section>

        {/* Form Tambah / Edit ATP & TP */}
        {showForm && (
          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingId !== null ? 'Edit ATP & TP' : 'Tambah ATP & TP Baru'}
                </h3>
                <p className="text-xs text-slate-500">
                  Sesuaikan identitas ATP, Capaian Pembelajaran (CP), dan urutan Tujuan Pembelajaran (TP), lalu klik Simpan.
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

            <form id="atp-tp-form" onSubmit={(e) => void handleSavePlan(e)} className="space-y-4">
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
                      const auto = generateSingleAtpTp({
                        subjectName: val,
                        grade: formData.grade,
                        semester: formData.semester,
                        academicYear: formData.academic_year,
                        teacherName: formData.teacher_name,
                      });
                      applyGeneratedToForm(auto);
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Semester *
                  </label>
                  <select
                    value={formData.semester}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        semester: e.target.value as 'Ganjil' | 'Genap',
                      }))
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
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, academic_year: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kode ATP</label>
                  <input
                    type="text"
                    value={formData.atp_code}
                    onChange={(e) => setFormData((prev) => ({ ...prev, atp_code: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono-tabular"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Total Alokasi JP
                  </label>
                  <input
                    type="text"
                    value={formData.total_jp}
                    onChange={(e) => setFormData((prev) => ({ ...prev, total_jp: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Guru Penyusun
                  </label>
                  <input
                    type="text"
                    value={formData.teacher_name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, teacher_name: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Judul Alur Tujuan Pembelajaran (ATP) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.atp_title}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, atp_title: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Elemen Capaian Pembelajaran (CP)
                  </label>
                  <input
                    type="text"
                    value={formData.element}
                    onChange={(e) => setFormData((prev) => ({ ...prev, element: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Capaian Pembelajaran (CP Fase D)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.learning_outcome}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, learning_outcome: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ringkasan Lingkup Materi
                  </label>
                  <textarea
                    rows={3}
                    value={formData.material_scope}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, material_scope: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Matriks Tujuan Pembelajaran (TP) & Urutan Alur (ATP) */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      Matriks Alur Tujuan Pembelajaran (ATP) &amp; Daftar TP ({tpRows.length} TP)
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Urutan langkah tujuan pembelajaran dari awal hingga akhir semester.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateTpRowsAndSync([
                        ...tpRows,
                        {
                          code: `${formData.grade}.${formData.semester === 'Ganjil' ? '1' : '2'}.${tpRows.length + 1}`,
                          tp: '',
                          material: '',
                          jp: '8 JP',
                          assessment: 'Formatif & Sumatif',
                        },
                      ])
                    }
                    className="px-3 py-1.5 rounded-lg border border-blue-200 bg-white hover:bg-sky-50 text-blue-700 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tambah TP
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50/70 border-b border-slate-200 text-[11px] font-semibold text-slate-600">
                        <th className="px-3 py-2.5 w-24">Kode TP</th>
                        <th className="px-3 py-2.5 min-w-[240px]">Rumusan Tujuan Pembelajaran (TP)</th>
                        <th className="px-3 py-2.5 min-w-[180px]">Lingkup Materi</th>
                        <th className="px-3 py-2.5 w-24">JP</th>
                        <th className="px-3 py-2.5 min-w-[160px]">Asesmen</th>
                        <th className="px-3 py-2.5 w-12 text-center">Hapus</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {tpRows.map((row, rIdx) => (
                        <tr key={rIdx} className="align-top">
                          <td className="p-2">
                            <input
                              type="text"
                              value={row.code}
                              onChange={(e) => {
                                const next = [...tpRows];
                                next[rIdx] = { ...row, code: e.target.value };
                                updateTpRowsAndSync(next);
                              }}
                              className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-mono-tabular"
                            />
                          </td>
                          <td className="p-2">
                            <textarea
                              rows={2}
                              value={row.tp}
                              onChange={(e) => {
                                const next = [...tpRows];
                                next[rIdx] = { ...row, tp: e.target.value };
                                updateTpRowsAndSync(next);
                              }}
                              className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
                            />
                          </td>
                          <td className="p-2">
                            <textarea
                              rows={2}
                              value={row.material}
                              onChange={(e) => {
                                const next = [...tpRows];
                                next[rIdx] = { ...row, material: e.target.value };
                                updateTpRowsAndSync(next);
                              }}
                              className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
                            />
                          </td>
                          <td className="p-2">
                            <input
                              type="text"
                              value={row.jp}
                              onChange={(e) => {
                                const next = [...tpRows];
                                next[rIdx] = { ...row, jp: e.target.value };
                                updateTpRowsAndSync(next);
                              }}
                              className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs tabular-nums"
                            />
                          </td>
                          <td className="p-2">
                            <textarea
                              rows={2}
                              value={row.assessment}
                              onChange={(e) => {
                                const next = [...tpRows];
                                next[rIdx] = { ...row, assessment: e.target.value };
                                updateTpRowsAndSync(next);
                              }}
                              className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
                            />
                          </td>
                          <td className="p-2 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                const next = tpRows.filter((_, idx) => idx !== rIdx);
                                updateTpRowsAndSync(next);
                              }}
                              disabled={tpRows.length <= 1}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                              aria-label="Hapus baris TP"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Dimensi Profil Pelajar Pancasila
                  </label>
                  <textarea
                    rows={2}
                    value={formData.pancasila_profile}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, pancasila_profile: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Rencana Asesmen
                  </label>
                  <textarea
                    rows={2}
                    value={formData.assessment_plan}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, assessment_plan: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Sumber Belajar &amp; Sarana
                  </label>
                  <textarea
                    rows={2}
                    value={formData.resources}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, resources: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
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
                  {saving ? 'Menyimpan...' : 'Simpan ATP & TP'}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Daftar Tabel ATP & TP */}
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Daftar ATP &amp; TP Tersimpan ({filteredPlans.length}
                {filteredPlans.length !== plans.length ? ` dari ${plans.length}` : ''})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Tinjau, sunting, cetak PDF, atau ekspor perangkat ATP dan TP sesuai mata pelajaran.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 w-full xl:w-auto xl:min-w-[660px]">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari kode, mapel, elemen, TP..."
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
                value={filterSemester}
                onChange={(e) => setFilterSemester(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
              >
                <option value="">Semua Semester</option>
                <option value="Ganjil">Semester Ganjil</option>
                <option value="Genap">Semester Genap</option>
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
                  <th className="px-4 py-3 min-w-[165px]">Kode &amp; Mata Pelajaran</th>
                  <th className="px-4 py-3 min-w-[240px]">Judul ATP &amp; Elemen CP</th>
                  <th className="px-4 py-3 whitespace-nowrap">Kelas / Semester</th>
                  <th className="px-4 py-3 whitespace-nowrap">Jumlah TP &amp; JP</th>
                  <th className="px-4 py-3 min-w-[125px]">Penyusun</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                      Memuat daftar ATP &amp; TP...
                    </td>
                  </tr>
                ) : plans.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center">
                      <div className="max-w-md mx-auto space-y-2">
                        <p className="text-sm font-semibold text-slate-700">
                          Belum ada data ATP &amp; TP tersimpan
                        </p>
                        <p className="text-xs text-slate-500">
                          Gunakan panel <strong>Generator ATP &amp; TP Otomatis</strong> di atas untuk membuat ATP &amp; TP Kurikulum Merdeka jenjang SMP secara instan, atau klik tombol <strong>Tambah</strong>.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : filteredPlans.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                      Tidak ada ATP &amp; TP yang cocok dengan pencarian atau filter Anda.
                    </td>
                  </tr>
                ) : (
                  filteredPlans.map((plan, idx) => {
                    const tpCount = parseTpDetailsJson(plan.tp_details).length;
                    return (
                      <tr key={plan.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3.5 text-center text-slate-500 font-mono-tabular tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-slate-900">{plan.subject_name}</div>
                          <div className="text-[11px] font-mono-tabular text-blue-700 mt-0.5">
                            {plan.atp_code} · {plan.phase}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-slate-900 line-clamp-2">
                            {plan.atp_title}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                            Elemen: {plan.element || '-'}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="font-medium text-slate-800 tabular-nums">
                            Kelas {plan.grade}
                          </div>
                          <div className="text-xs text-slate-500">
                            {plan.semester} · {plan.academic_year}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap tabular-nums">
                          <div className="font-medium text-slate-800">
                            {tpCount > 0 ? `${tpCount} Tujuan Pembelajaran` : 'Lihat Detail TP'}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">{plan.total_jp}</div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">{plan.teacher_name}</td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleEditPlan(plan)}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-blue-700" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setPreviewPlan(plan)}
                              className="px-2.5 py-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-blue-800 text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Preview
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePrintPlan(plan)}
                              className="px-2.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              Cetak
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(plan.id)}
                              aria-label={`Hapus ${plan.atp_title}`}
                              className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Preview Modal */}
      {previewPlan && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-3 sm:p-6 no-print">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                  Preview ATP &amp; TP · {previewPlan.subject_name}
                </h3>
                <p className="text-xs text-slate-500 truncate">
                  {previewPlan.atp_code} · Kelas {previewPlan.grade} · Semester{' '}
                  {previewPlan.semester}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const target = previewPlan;
                    setPreviewPlan(null);
                    handleEditPlan(target);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Edit3 className="w-3.5 h-3.5 text-blue-700" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadPdf(previewPlan)}
                  className="px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-800 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintPlan(previewPlan)}
                  className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Cetak ATP &amp; TP
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewPlan(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70"
                  aria-label="Tutup preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-7 overflow-y-auto bg-slate-100/70">
              <AtpTpDocument plan={previewPlan} settings={settings} />
            </div>
          </div>
        </div>
      )}

      {/* Printable Sheet */}
      {activePrintPlan && (
        <div className="hidden print-only">
          <AtpTpDocument plan={activePrintPlan} settings={settings} forPrint />
        </div>
      )}

      {/* Confirm Delete One */}
      <ConfirmModal
        open={confirmDeleteId !== null}
        title="Hapus ATP & TP"
        message="Apakah Anda yakin ingin menghapus data ATP dan TP ini secara permanen?"
        confirmLabel="Hapus Data"
        onConfirm={() => void handleDeleteOne()}
        onCancel={() => setConfirmDeleteId(null)}
      />

      {/* Confirm Delete All */}
      <ConfirmModal
        open={confirmDeleteAll}
        title="Hapus Semua ATP & TP"
        message={`Seluruh ${plans.length} perangkat ATP & TP akan dihapus dari database dan Google Spreadsheet. Lanjutkan?`}
        confirmLabel="Ya, Hapus Semua"
        onConfirm={() => void handleDeleteAll()}
        onCancel={() => setConfirmDeleteAll(false)}
      />
    </>
  );
};

const AtpTpDocument: React.FC<{
  plan: AtpTpPlan;
  settings: SchoolSettings | null;
  forPrint?: boolean;
}> = ({ plan, settings, forPrint = false }) => {
  const rows = parseTpDetailsJson(plan.tp_details);

  return (
    <article
      className={`bg-white text-slate-900 ${
        forPrint ? 'p-0' : 'border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs max-w-4xl mx-auto'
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
          ALUR TUJUAN PEMBELAJARAN (ATP) &amp; TUJUAN PEMBELAJARAN (TP)
        </h4>
        <div className="text-xs font-semibold text-slate-700">{plan.atp_title}</div>
      </div>

      {/* Identitas */}
      <section className="space-y-2">
        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1">
          I. Identitas &amp; Capaian Pembelajaran (CP)
        </h5>
        <table className="w-full border-collapse border border-slate-300 text-xs">
          <tbody>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50 w-44">
                Kode ATP
              </td>
              <td className="border border-slate-300 px-3 py-1.5 font-mono-tabular">
                {plan.atp_code}
              </td>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50 w-40">
                Fase / Kelas
              </td>
              <td className="border border-slate-300 px-3 py-1.5">{plan.phase}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Mata Pelajaran
              </td>
              <td className="border border-slate-300 px-3 py-1.5">{plan.subject_name}</td>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Semester / Tahun
              </td>
              <td className="border border-slate-300 px-3 py-1.5 tabular-nums">
                {plan.semester} / {plan.academic_year}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Penyusun
              </td>
              <td className="border border-slate-300 px-3 py-1.5">{plan.teacher_name}</td>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Total Alokasi JP
              </td>
              <td className="border border-slate-300 px-3 py-1.5 tabular-nums">{plan.total_jp}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Elemen CP
              </td>
              <td colSpan={3} className="border border-slate-300 px-3 py-1.5">
                {plan.element}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Capaian Pembelajaran (CP)
              </td>
              <td colSpan={3} className="border border-slate-300 px-3 py-1.5 whitespace-pre-line">
                {plan.learning_outcome}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Profil Pelajar Pancasila
              </td>
              <td colSpan={3} className="border border-slate-300 px-3 py-1.5">
                {plan.pancasila_profile}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* Matriks ATP & TP */}
      <section className="space-y-2">
        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1">
          II. Matriks Alur Tujuan Pembelajaran (ATP) &amp; Tujuan Pembelajaran (TP)
        </h5>
        <table className="w-full border-collapse border border-slate-300 text-xs">
          <thead>
            <tr className="bg-slate-100 text-slate-800">
              <th className="border border-slate-300 px-2.5 py-2 w-10 text-center">No</th>
              <th className="border border-slate-300 px-2.5 py-2 w-20">Kode TP</th>
              <th className="border border-slate-300 px-2.5 py-2">Tujuan Pembelajaran (TP)</th>
              <th className="border border-slate-300 px-2.5 py-2">Lingkup Materi</th>
              <th className="border border-slate-300 px-2.5 py-2 w-16 text-center">JP</th>
              <th className="border border-slate-300 px-2.5 py-2">Asesmen</th>
            </tr>
          </thead>
          <tbody>
            {rows.length > 0 ? (
              rows.map((r, i) => (
                <tr key={i}>
                  <td className="border border-slate-300 px-2.5 py-1.5 text-center tabular-nums">
                    {i + 1}
                  </td>
                  <td className="border border-slate-300 px-2.5 py-1.5 font-mono-tabular font-semibold">
                    {r.code}
                  </td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{r.tp}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{r.material}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 text-center tabular-nums">
                    {r.jp}
                  </td>
                  <td className="border border-slate-300 px-2.5 py-1.5">{r.assessment}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="border border-slate-300 px-2.5 py-1.5 text-center">1</td>
                <td className="border border-slate-300 px-2.5 py-1.5">-</td>
                <td className="border border-slate-300 px-2.5 py-1.5 whitespace-pre-line">
                  {plan.learning_objectives}
                </td>
                <td className="border border-slate-300 px-2.5 py-1.5 whitespace-pre-line">
                  {plan.material_scope}
                </td>
                <td className="border border-slate-300 px-2.5 py-1.5 text-center">
                  {plan.total_jp}
                </td>
                <td className="border border-slate-300 px-2.5 py-1.5 whitespace-pre-line">
                  {plan.assessment_plan}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {/* III. Asesmen & Sumber Belajar */}
      <section className="space-y-2">
        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1">
          III. Rencana Asesmen &amp; Sumber Belajar
        </h5>
        <div>
          <div className="text-xs font-bold text-slate-800">Rencana Asesmen</div>
          <p className="text-xs text-slate-700 mt-0.5 whitespace-pre-line">
            {plan.assessment_plan}
          </p>
        </div>
        <div>
          <div className="text-xs font-bold text-slate-800">Sumber Belajar &amp; Sarana</div>
          <p className="text-xs text-slate-700 mt-0.5 whitespace-pre-line">{plan.resources}</p>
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
          {settings?.nuptk && (
            <div className="text-[11px] tabular-nums">NUPTK. {settings.nuptk}</div>
          )}
        </div>
        <div>
          <div>&nbsp;</div>
          <div>Guru Mata Pelajaran</div>
          <div className="h-16" />
          <div className="font-bold underline">
            {plan.teacher_name || '________________________'}
          </div>
        </div>
      </footer>
    </article>
  );
};
