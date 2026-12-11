import type { AtpTpPlan, AtpTpRow } from '../types';
import {
  SMP_KURIKULUM_MERDEKA_SUBJECTS,
  findMatchingSubjectTemplate,
} from './modulAjarGenerator';

interface SubjectAtpMeta {
  elements: string;
  semesterJp: number;
  assessmentFocus: string;
}

const SUBJECT_ATP_META: Record<string, SubjectAtpMeta> = {
  PAI: {
    elements: 'Al-Qur’an dan Hadis; Akidah; Akhlak; Fikih; Sejarah Peradaban Islam',
    semesterJp: 36,
    assessmentFocus: 'Penilaian hafalan/tajwid lisan, observasi akhlak, praktik ibadah, dan tes uraian pemahaman.',
  },
  PPKN: {
    elements: 'Pancasila; Undang-Undang Dasar Negara Republik Indonesia Tahun 1945; Bhinneka Tunggal Ika; Negara Kesatuan Republik Indonesia',
    semesterJp: 36,
    assessmentFocus: 'Penilaian studi kasus norma/hukum, observasi sikap kewarganegaraan, unjuk kerja diskusi, dan tes tertulis.',
  },
  BIND: {
    elements: 'Menyimak; Membaca dan Memirsa; Berbicara dan Mempresentasikan; Menulis',
    semesterJp: 72,
    assessmentFocus: 'Penilaian produk tulisan sesuai EYD V, unjuk kerja presentasi lisan, dan tes pemahaman bacaan.',
  },
  MTK: {
    elements: 'Bilangan; Aljabar; Pengukuran; Geometri; Analisis Data dan Peluang',
    semesterJp: 60,
    assessmentFocus: 'Asesmen diagnostik numerasi, kuis pemecahan masalah kontekstual, unjuk kerja proyek, dan tes sumatif.',
  },
  IPA: {
    elements: 'Pemahaman IPA; Keterampilan Proses (Mengamati, Mempertanyakan, Merencanakan Penyelidikan, Mengolah Data, Mengomunikasikan)',
    semesterJp: 60,
    assessmentFocus: 'Penilaian laporan praktikum/eksperimen, unjuk kerja keterampilan proses sains, dan tes sumatif konsep.',
  },
  IPS: {
    elements: 'Pemahaman Konsep (Manusia, Ruang, Waktu, Interaksi Sosial, Ekonomi); Keterampilan Proses',
    semesterJp: 48,
    assessmentFocus: 'Penilaian analisis peta/grafik data sosial-ekonomi, presentasi studi kasus, dan tes evaluasi sumatif.',
  },
  BING: {
    elements: 'Menyimak – Berbicara; Membaca – Memirsa; Menulis – Mempresentasikan',
    semesterJp: 48,
    assessmentFocus: 'Penilaian performa dialog/speaking, pemahaman teks multimoda, dan penyusunan teks tulis terstruktur.',
  },
  PJOK: {
    elements: 'Terampil Bergerak; Belajar Melalui Gerak; Bergaya Hidup Aktif; Memilih Hidup yang Menyehatkan',
    semesterJp: 36,
    assessmentFocus: 'Penilaian praktik keterampilan gerak dasar & olahraga, observasi sportivitas, dan kuis pengetahuan kebugaran.',
  },
  INF: {
    elements: 'Berpikir Komputasional (BK); Teknologi Informasi dan Komunikasi (TIK); Sistem Komputer; Jaringan Komputer & Internet; Analisis Data; Algoritma & Pemrograman; Dampak Sosial Informatika',
    semesterJp: 36,
    assessmentFocus: 'Penilaian praktik logika/algoritma, karya aplikasi/olah data, kerja tim proyek informatika, dan tes konsep.',
  },
  SBK: {
    elements: 'Mengalami (Experiencing); Merefleksikan (Reflecting); Berpikir dan Bekerja Artistik; Menciptakan (Making/Creating); Berdampak (Impacting)',
    semesterJp: 36,
    assessmentFocus: 'Penilaian portofolio karya seni, observasi proses berkarya, apresiasi pameran, dan refleksi artistik.',
  },
  PKY: {
    elements: 'Observasi dan Eksplorasi; Desain/Perencanaan; Produksi; Refleksi dan Evaluasi',
    semesterJp: 36,
    assessmentFocus: 'Penilaian proposal desain produk, keterampilan kerja/produksi karya, uji kelayakan, dan presentasi.',
  },
  MULOK: {
    elements: 'Menyimak; Membaca dan Memirsa; Berbicara dan Bersastra Santun; Menulis Aksara/Karya Lokal',
    semesterJp: 36,
    assessmentFocus: 'Penilaian pelafalan/unggah-ungguh lisan, penulisan teks/aksara daerah, dan proyek pelestarian budaya.',
  },
};

export function parseTpDetailsJson(raw: string | undefined): AtpTpRow[] {
  if (!raw || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item, idx) => ({
      code: String(item?.code || `TP.${idx + 1}`),
      tp: String(item?.tp || ''),
      material: String(item?.material || ''),
      jp: String(item?.jp || '8 JP'),
      assessment: String(item?.assessment || 'Formatif & Sumatif'),
    }));
  } catch {
    return [];
  }
}

export interface GenerateAtpTpParams {
  subjectName: string;
  grade: '7' | '8' | '9';
  semester: 'Ganjil' | 'Genap';
  academicYear?: string;
  teacherName?: string;
  teacherId?: number | null;
  customTopic?: string;
}

export function generateSingleAtpTp(params: GenerateAtpTpParams): Omit<AtpTpPlan, 'id'> {
  const template = findMatchingSubjectTemplate(params.subjectName);
  const subjectLabel = params.subjectName.trim() || template.name;
  const meta: SubjectAtpMeta = SUBJECT_ATP_META[template.code] || {
    elements: 'Pemahaman Konsep Esensial; Keterampilan Proses dan Penerapan Kontekstual',
    semesterJp: 36,
    assessmentFocus: 'Asesmen Diagnostik, Asesmen Formatif (observasi, LKPD, diskusi), dan Asesmen Sumatif.',
  };

  const gradeTopicEntry = template.topicsByGrade[params.grade][params.semester][0];
  const topicFocus = params.customTopic?.trim() || gradeTopicEntry.topic;
  const semNum = params.semester === 'Ganjil' ? '1' : '2';
  const atpCode = `ATP-${template.code}-${params.grade}.${semNum}`;
  const cleanObjectives = gradeTopicEntry.objectives;

  // Build progressive Kurikulum Merdeka TP matrix (4 structured sequential TPs)
  const jpSlice = Math.max(4, Math.floor(meta.semesterJp / 4));
  const lastJp = Math.max(4, meta.semesterJp - jpSlice * 3);

  const tpRows: AtpTpRow[] = [
    {
      code: `${params.grade}.${semNum}.1`,
      tp: cleanObjectives[0] || `Memahami konsep dasar pada materi ${topicFocus}.`,
      material: `Konsep Dasar & Pemahaman Awal: ${topicFocus}`,
      jp: `${jpSlice} JP`,
      assessment: 'Asesmen Diagnostik & Lembar Kerja Eksplorasi',
    },
    {
      code: `${params.grade}.${semNum}.2`,
      tp: cleanObjectives[1] || `Menganalisis permasalahan kontekstual terkait ${topicFocus}.`,
      material: `Analisis Konsep & Studi Kasus: ${topicFocus}`,
      jp: `${jpSlice} JP`,
      assessment: 'Asesmen Formatif (Diskusi Kelompok & Kuis)',
    },
    {
      code: `${params.grade}.${semNum}.3`,
      tp: cleanObjectives[2] || `Menerapkan atau menyajikan karya terkait ${topicFocus}.`,
      material: `Penerapan Praktis / Proyek: ${gradeTopicEntry.lkpdFocus}`,
      jp: `${jpSlice} JP`,
      assessment: 'Penilaian Unjuk Kerja / Produk & Rubrik KKTP',
    },
    {
      code: `${params.grade}.${semNum}.4`,
      tp: `Mengevaluasi, merefleksikan, dan mengomunikasikan hasil penguasaan materi ${topicFocus} secara mandiri maupun kolaboratif.`,
      material: `Penguatan, Evaluasi, & Refleksi Semester ${params.semester}`,
      jp: `${lastJp} JP`,
      assessment: 'Asesmen Sumatif Lingkup Materi / Akhir Semester',
    },
  ];

  const learningObjectivesText = tpRows.map((row) => `[${row.code}] ${row.tp}`).join('\n');
  const atpFlowText = tpRows
    .map(
      (row, idx) =>
        `Tahap ${idx + 1} (${row.code} · ${row.jp}): ${row.tp} — Lingkup Materi: ${row.material}`
    )
    .join('\n');

  return {
    teacher_id: params.teacherId ?? null,
    teacher_name: params.teacherName?.trim() || 'Guru Mata Pelajaran',
    subject_name: subjectLabel,
    grade: params.grade,
    semester: params.semester,
    academic_year: params.academicYear?.trim() || '2025/2026',
    phase: `Fase D (Kelas ${params.grade} SMP)`,
    atp_code: atpCode,
    atp_title: `Alur Tujuan Pembelajaran (ATP) & TP ${subjectLabel} Kelas ${params.grade} Semester ${params.semester}`,
    element: meta.elements,
    learning_outcome: template.phaseOutcome,
    material_scope: `${topicFocus}\nFokus Aktivitas/LKPD: ${gradeTopicEntry.lkpdFocus}`,
    total_jp: `${meta.semesterJp} JP (1 Semester)`,
    pancasila_profile: template.pancasilaProfile,
    learning_objectives: learningObjectivesText,
    atp_flow: atpFlowText,
    tp_details: JSON.stringify(tpRows),
    assessment_plan: meta.assessmentFocus,
    resources: `${template.bibliography}\nSarana: ${template.facilities}`,
  };
}

export function generateAllSmpAtpTp(params: {
  grades: Array<'7' | '8' | '9'>;
  semesters: Array<'Ganjil' | 'Genap'>;
  academicYear?: string;
  teacherName?: string;
  teacherId?: number | null;
  extraSubjects?: string[];
}): Array<Omit<AtpTpPlan, 'id'>> {
  const names = new Set<string>(SMP_KURIKULUM_MERDEKA_SUBJECTS.map((s) => s.name));
  if (Array.isArray(params.extraSubjects)) {
    for (const s of params.extraSubjects) {
      const clean = s.trim();
      if (clean) {
        const alreadyCovered = Array.from(names).some((n) => n.toLowerCase() === clean.toLowerCase());
        if (!alreadyCovered) names.add(clean);
      }
    }
  }

  const results: Array<Omit<AtpTpPlan, 'id'>> = [];
  for (const grade of params.grades) {
    for (const semester of params.semesters) {
      for (const subjectName of names) {
        results.push(
          generateSingleAtpTp({
            subjectName,
            grade,
            semester,
            academicYear: params.academicYear,
            teacherName: params.teacherName,
            teacherId: params.teacherId,
          })
        );
      }
    }
  }
  return results;
}
