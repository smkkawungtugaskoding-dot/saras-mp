import type { TeachingModule } from '../types';

export interface SmpSubjectTemplate {
  code: string;
  name: string;
  phaseOutcome: string;
  pancasilaProfile: string;
  facilities: string;
  bibliography: string;
  topicsByGrade: Record<
    '7' | '8' | '9',
    {
      Ganjil: Array<{
        topic: string;
        initialCompetency: string;
        objectives: string[];
        meaningfulUnderstanding: string;
        triggerQuestions: string[];
        lkpdFocus: string;
      }>;
      Genap: Array<{
        topic: string;
        initialCompetency: string;
        objectives: string[];
        meaningfulUnderstanding: string;
        triggerQuestions: string[];
        lkpdFocus: string;
      }>;
    }
  >;
}

export const LEARNING_MODELS = [
  'Problem Based Learning (PBL)',
  'Project Based Learning (PjBL)',
  'Discovery Learning',
  'Inquiry Learning',
  'Cooperative Learning (STAD / Jigsaw)',
] as const;

export const SMP_KURIKULUM_MERDEKA_SUBJECTS: SmpSubjectTemplate[] = [
  {
    code: 'PAI',
    name: 'Pendidikan Agama dan Budi Pekerti',
    phaseOutcome:
      'Peserta didik memahami ayat Al-Qur’an dan hadis tentang toleransi, iman kepada kitab dan rasul, ibadah salat, zakat, serta perilaku jujur, amanah, dan hormat kepada orang tua dan guru dalam kehidupan sehari-hari.',
    pancasilaProfile: 'Beriman, Bertakwa kepada Tuhan YME dan Berakhlak Mulia; Berkebinekaan Global; Gotong Royong',
    facilities: 'Al-Qur’an/Terjemahan, LCD Proyektor, Papan Tulis, LKPD, Kartu Ayat/Hadis, Buku Paket PAI SMP Kemendikbudristek',
    bibliography: 'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi. Buku Panduan Guru & Siswa PAI dan Budi Pekerti SMP Fase D.',
    topicsByGrade: {
      '7': {
        Ganjil: [
          {
            topic: 'Al-Qur’an dan Sunnah sebagai Pedoman Hidup serta Hukum Bacaan Tajwid',
            initialCompetency: 'Peserta didik mampu membaca huruf hijaiyah dengan lancar dan mengenal rukun iman.',
            objectives: [
              'Membaca QS. An-Nisa/4: 59 dan QS. An-Nahl/16: 64 dengan tartil sesuai kaidah tajwid (Alif Lam Syamsiyah & Qamariyah).',
              'Menjelaskan kedudukan Al-Qur’an dan Hadis sebagai sumber hukum utama ajaran Islam.',
              'Menampilkan perilaku taat aturan dalam kehidupan di rumah dan sekolah.',
            ],
            meaningfulUnderstanding: 'Al-Qur’an dan sunnah membimbing manusia agar hidup terarah, damai, dan bermartabat.',
            triggerQuestions: [
              'Mengapa umat Islam membutuhkan pedoman hidup yang jelas dalam mengambil keputusan?',
              'Bagaimana cara membedakan bacaan Alif Lam Syamsiyah dan Qamariyah saat membaca Al-Qur’an?',
            ],
            lkpdFocus: 'Analisis hukum bacaan tajwid dan studi kasus penerapan nilai Al-Qur’an di lingkungan sekolah.',
          },
        ],
        Genap: [
          {
            topic: 'Menghadirkan Salat dan Zikir dalam Kehidupan serta Alam Semesta sebagai Tanda Kekuasaan Allah',
            initialCompetency: 'Peserta didik memahami tata cara bersuci (thaharah) dan gerakan dasar salat fardu.',
            objectives: [
              'Menjelaskan hikmah salat fardu dan zikir dalam mencegah perbuatan keji dan mungkar.',
              'Mempraktikkan bacaan serta gerakan salat dengan khusyuk dan tuma’ninah.',
              'Menunjukkan kepedulian sosial dan kedisiplinan waktu sebagai cerminan pribadi yang rajin beribadah.',
            ],
            meaningfulUnderstanding: 'Salat dan zikir menenangkan jiwa serta melatih kedisiplinan dan kepedulian sosial.',
            triggerQuestions: [
              'Mengapa salat yang dilaksanakan dengan khusyuk dapat membentuk karakter jujur dan disiplin?',
              'Bagaimana cara menjaga konsistensi zikir di tengah kesibukan belajar?',
            ],
            lkpdFocus: 'Lembar observasi praktik bacaan salat, refleksi kedisiplinan ibadah harian, dan diskusi hikmah zikir.',
          },
        ],
      },
      '8': {
        Ganjil: [
          {
            topic: 'Melestarikan Alam, Menjaga Kehidupan, dan Mengonsumsi Makanan Halal lagi Bergizi',
            initialCompetency: 'Peserta didik mengenal konsep amanah sebagai khalifah di bumi.',
            objectives: [
              'Menganalisis pesan QS. Ar-Rum/30: 41 tentang larangan merusak lingkungan.',
              'Membedakan kriteria makanan dan minuman halal, haram, serta thayyib sesuai syariat.',
              'Merancang aksi nyata menjaga kebersihan dan kelestarian lingkungan sekolah.',
            ],
            meaningfulUnderstanding: 'Menjaga alam dan memilih konsumsi halal-thayyib adalah wujud syukur dan tanggung jawab kepada Allah SWT.',
            triggerQuestions: [
              'Apa dampak perilaku membuang sampah sembarangan terhadap keseimbangan alam menurut ajaran agama?',
              'Mengapa makanan halal juga harus memenuhi unsur thayyib (bergizi dan bersih)?',
            ],
            lkpdFocus: 'Audit kebiasaan ramah lingkungan kelas dan identifikasi label halal produk pangan.',
          },
        ],
        Genap: [
          {
            topic: 'Meneladani Semangat Literasi Ilmuwan Muslim pada Masa Bani Abbasiyah dan Sikap Toleransi',
            initialCompetency: 'Peserta didik mengenal sejarah dakwah Nabi Muhammad SAW periode Mekah dan Madinah.',
            objectives: [
              'Mendeskripsikan peran ilmuwan Muslim masa keemasan Bani Abbasiyah dalam kemajuan ilmu pengetahuan.',
              'Mengimplementasikan sikap toleransi beragama dan bermasyarakat sesuai teladan Rasulullah.',
              'Menyajikan biografi singkat tokoh ilmuwan Muslim dalam bentuk poster/infografis kreatif.',
            ],
            meaningfulUnderstanding: 'Semangat mencari ilmu dan sikap saling menghormati merupakan kunci kemajuan peradaban.',
            triggerQuestions: [
              'Bagaimana peradaban Islam pada masa Abbasiyah dapat melahirkan banyak penemuan besar dunia?',
              'Bagaimana wujud nyata toleransi antarumat beragama di lingkungan sekolah?',
            ],
            lkpdFocus: 'Pembuatan peta konsep kontribusi ilmuwan Muslim dan simulasi dialog toleransi.',
          },
        ],
      },
      '9': {
        Ganjil: [
          {
            topic: 'Beriman kepada Hari Akhir dan Menyempurnakan Ibadah Penyembelihan, Kurban, dan Akikah',
            initialCompetency: 'Peserta didik telah mempelajari rukun iman ke-1 hingga ke-4.',
            objectives: [
              'Menjelaskan hikmah beriman kepada Hari Akhir dalam menumbuhkan sikap mawas diri dan tanggung jawab.',
              'Membedakan ketentuan syariat penyembelihan hewan, kurban, dan akikah.',
              'Menunjukkan kepedulian sosial melalui pemahaman nilai berbagi pada ibadah kurban.',
            ],
            meaningfulUnderstanding: 'Kesadaran akan hari akhir mendorong manusia berbuat kebaikan dan berbagi kepada sesama.',
            triggerQuestions: [
              'Bagaimana keimanan kepada Hari Akhir memengaruhi cara kita bersikap kepada sesama setiap hari?',
              'Apa perbedaan utama antara tujuan dan pelaksanaan ibadah kurban dan akikah?',
            ],
            lkpdFocus: 'Studi kasus ketentuan hewan kurban/akikah dan refleksi tanggung jawab moral pribadi.',
          },
        ],
        Genap: [
          {
            topic: 'Beriman kepada Qada dan Qadar serta Mengenal Sejarah Peradaban Islam di Nusantara',
            initialCompetency: 'Peserta didik memahami konsep ikhtiar dan tawakal.',
            objectives: [
              'Menjelaskan hubungan antara ikhtiar, doa, tawakal, dan takdir (Qada dan Qadar).',
              'Menganalisis jalur masuknya Islam ke Nusantara dengan cara damai dan akulturasi budaya.',
              'Menunjukkan sikap optimis dalam menghadapi ujian akhir dan meraih cita-cita.',
            ],
            meaningfulUnderstanding: 'Kesuksesan diraih melalui ikhtiar sungguh-sungguh yang diiringi doa dan tawakal.',
            triggerQuestions: [
              'Mengapa seseorang tetap wajib berusaha keras meskipun takdir telah ditetapkan?',
              'Mengapa penyebaran Islam di Nusantara dapat diterima luas oleh masyarakat?',
            ],
            lkpdFocus: 'Peta jalur masuknya Islam di Nusantara dan rencana aksi ikhtiar belajar menghadapi kelulusan.',
          },
        ],
      },
    },
  },
  {
    code: 'PPKN',
    name: 'Pendidikan Pancasila',
    phaseOutcome:
      'Peserta didik memahami sejarah kelahiran Pancasila, kedudukan Pancasila sebagai dasar negara dan pandangan hidup bangsa, UUD NRI Tahun 1945, norma dan hukum, keberagaman dalam bingkai Bhinneka Tunggal Ika, serta menjaga keutuhan NKRI.',
    pancasilaProfile: 'Berkebinekaan Global; Gotong Royong; Bernalar Kritis; Mandiri',
    facilities: 'Teks Pancasila & UUD NRI 1945, Peta Indonesia, LCD Proyektor, Kartu Kasus Norma, LKPD',
    bibliography: 'Kemendikbudristek. Buku Panduan Guru & Siswa Pendidikan Pancasila SMP/MTs Kelas VII, VIII, IX.',
    topicsByGrade: {
      '7': {
        Ganjil: [
          {
            topic: 'Sejarah Kelahiran Pancasila dan Penerapan Nilai-Nilai Pancasila serta Norma Masyarakat',
            initialCompetency: 'Peserta didik hafal bunyi sila-sila Pancasila dan mengenal aturan dasar di sekolah.',
            objectives: [
              'Menguraikan proses perumusan Pancasila dalam sidang BPUPKI hingga pengesahan oleh PPKI.',
              'Membedakan jenis-jenis norma (agama, kesusilaan, kesopanan, dan hukum) di masyarakat.',
              'Menerapkan nilai keteladanan para pendiri bangsa dan kepatuhan norma di lingkungan sekolah.',
            ],
            meaningfulUnderstanding: 'Pancasila dan norma sosial menjaga harmoni, keadilan, dan persatuan dalam kehidupan bersama.',
            triggerQuestions: [
              'Apa jadinya jika sebuah masyarakat atau sekolah hidup tanpa aturan dan norma yang disepakati?',
              'Nilai keteladanan apa yang paling relevan dari sidang BPUPKI untuk pelajar masa kini?',
            ],
            lkpdFocus: 'Tabel identifikasi pelanggaran norma dan solusi penyelesaian berdasarkan nilai Pancasila.',
          },
        ],
        Genap: [
          {
            topic: 'Kebinekaan Indonesia dan Kerja Sama Gotong Royong dalam Kehidupan Bermasyarakat',
            initialCompetency: 'Peserta didik mengenal keragaman suku, bahasa, dan budaya di Indonesia.',
            objectives: [
              'Mengidentifikasi keberagaman gender, suku, budaya, agama, dan antargolongan di Indonesia.',
              'Menganalisis pentingnya sikap saling menghargai dalam mencegah konflik sosial.',
              'Melaksanakan proyek mini gotong royong di lingkungan kelas/sekolah.',
            ],
            meaningfulUnderstanding: 'Keberagaman merupakan kekayaan bangsa yang menguatkan persatuan melalui gotong royong.',
            triggerQuestions: [
              'Bagaimana cara menyikapi perbedaan budaya antarteman di sekolah tanpa menimbulkan perpecahan?',
              'Mengapa budaya gotong royong tetap relevan di era digital?',
            ],
            lkpdFocus: 'Eksplorasi keragaman budaya daerah Indonesia dan rancangan proyek kolaborasi kelas.',
          },
        ],
      },
      '8': {
        Ganjil: [
          {
            topic: 'Kedudukan Pancasila sebagai Dasar Negara, Pandangan Hidup, serta Tata Urutan Peraturan Perundang-undangan',
            initialCompetency: 'Peserta didik memahami proses perumusan Pancasila dan pembukaan UUD 1945.',
            objectives: [
              'Menjelaskan fungsi Pancasila sebagai dasar negara, ideologi nasional, dan pandangan hidup bangsa.',
              'Mengurutkan hierarki peraturan perundang-undangan nasional sesuai UU No. 12 Tahun 2011.',
              'Menunjukkan sikap sadar hukum dan disiplin terhadap tata tertib sekolah maupun lalu lintas.',
            ],
            meaningfulUnderstanding: 'Sistem hukum yang tertib berlandaskan Pancasila menjamin kepastian hukum dan keadilan bagi seluruh warga negara.',
            triggerQuestions: [
              'Mengapa tidak boleh ada peraturan daerah atau sekolah yang bertentangan dengan UUD NRI Tahun 1945?',
              'Contoh sikap sadar hukum apa yang dapat langsung diterapkan siswa SMP?',
            ],
            lkpdFocus: 'Diagram hierarki peraturan perundang-undangan dan analisis studi kasus tata tertib.',
          },
        ],
        Genap: [
          {
            topic: 'Kebangkitan Nasional 1908, Sumpah Pemuda 1928, dan Literasi Digital Beretika Pancasila',
            initialCompetency: 'Peserta didik mengenal peristiwa proklamasi dan tokoh pahlawan nasional.',
            objectives: [
              'Menganalisis makna persatuan dalam kebangkitan nasional dan ikrar Sumpah Pemuda 1928.',
              'Menunjukkan komitmen persatuan pemuda dalam menangkal hoaks dan ujaran kebencian di media sosial.',
              'Membuat kampanye literasi digital sehat berbasis nilai-nilai Pancasila.',
            ],
            meaningfulUnderstanding: 'Semangat persatuan pemuda harus terus hidup dalam ruang nyata maupun ruang digital.',
            triggerQuestions: [
              'Apa peran generasi muda SMP dalam menjaga persatuan Indonesia di era media sosial?',
              'Bagaimana membedakan informasi fakta dan hoaks sebelum membagikannya?',
            ],
            lkpdFocus: 'Poster kampanye etika digital pelajar Pancasila dan refleksi makna Sumpah Pemuda.',
          },
        ],
      },
      '9': {
        Ganjil: [
          {
            topic: 'Hubungan Pancasila dengan UUD NRI 1945, Bhinneka Tunggal Ika, dan Hak serta Kewajiban Warga Negara',
            initialCompetency: 'Peserta didik memahami fungsi Pancasila dan struktur tata negara dasar.',
            objectives: [
              'Menganalisis keterkaitan antara nilai Pancasila, Pembukaan UUD 1945, dan pasal-pasal UUD 1945.',
              'Menyeimbangkan pelaksanaan hak dan kewajiban sebagai pelajar serta warga negara.',
              'Merumuskan solusi demokratis atas permasalahan kewarganegaraan di tingkat sekolah/komunitas.',
            ],
            meaningfulUnderstanding: 'Hak dan kewajiban warga negara berjalan beriringan untuk mewujudkan keadilan sosial.',
            triggerQuestions: [
              'Mengapa seseorang harus menunaikan kewajiban sebelum menuntut hak secara berlebihan?',
              'Bagaimana wujud kemerdekaan berpendapat yang bertanggung jawab di lingkungan sekolah?',
            ],
            lkpdFocus: 'Debat terstruktur tentang keseimbangan hak dan kewajiban warga negara muda.',
          },
        ],
        Genap: [
          {
            topic: 'Menjaga Keutuhan NKRI dan Peran Indonesia dalam Perdamaian Dunia',
            initialCompetency: 'Peserta didik memahami konsep negara kesatuan dan wawasan nusantara.',
            objectives: [
              'Mengidentifikasi tantangan terhadap keutuhan NKRI dari aspek ideologi, sosial, budaya, dan pertahanan.',
              'Menjelaskan kontribusi aktif Indonesia dalam kerja sama internasional dan perdamaian dunia.',
              'Menunjukkan perilaku bela negara sesuai peran sebagai pelajar yang berprestasi dan berkarakter.',
            ],
            meaningfulUnderstanding: 'Bela negara dimulai dari menjaga persatuan, belajar sungguh-sungguh, dan mencintai produk dalam negeri.',
            triggerQuestions: [
              'Bagaimana pelajar SMP dapat berpartisipasi nyata dalam upaya bela negara?',
              'Mengapa kerja sama internasional penting bagi Indonesia?',
            ],
            lkpdFocus: 'Analisis tantangan keutuhan NKRI dan rencana kontribusi positif pelajar bagi masyarakat.',
          },
        ],
      },
    },
  },
  {
    code: 'BIND',
    name: 'Bahasa Indonesia',
    phaseOutcome:
      'Peserta didik memiliki kemampuan berbahasa untuk berkomunikasi dan bernalar sesuai dengan tujuan, konteks sosial, dan akademis dalam menyimak, membaca/memirsa, berbicara/mempresentasikan, serta menulis berbagai genre teks.',
    pancasilaProfile: 'Bernalar Kritis; Kreatif; Mandiri; Berkebinekaan Global',
    facilities: 'Teks bacaan cetak/digital, Kamus Besar Bahasa Indonesia (KBBI), PUEBI/EYD V, LCD Proyektor, LKPD',
    bibliography: 'Kemendikbudristek. Buku Panduan Guru & Siswa Bahasa Indonesia SMP Fase D.',
    topicsByGrade: {
      '7': {
        Ganjil: [
          {
            topic: 'Teks Deskripsi dan Teks Prosedur dalam Konteks Wisata dan Kuliner Nusantara',
            initialCompetency: 'Peserta didik mampu menulis kalimat efektif sederhana menggunakan huruf kapital dan tanda baca dasar.',
            objectives: [
              'Mengidentifikasi ciri, tujuan, dan struktur teks deskripsi objek wisata atau budaya sekitar.',
              'Menelaah kaidah kebahasaan (kata konkret, majas personifikasi, kalimat perincian) secara tepat.',
              'Menulis dan mempresentasikan teks deskripsi atau prosedur secara runtut sesuai EYD V.',
            ],
            meaningfulUnderstanding: 'Pemilihan kata yang tepat dan terstruktur membuat informasi mudah dipahami dan menggugah pembaca.',
            triggerQuestions: [
              'Bagaimana cara menggambarkan tempat favoritmu agar pembaca seolah-olah ikut melihat dan merasakannya?',
              'Mengapa urutan langkah dalam teks prosedur tidak boleh terbalik?',
            ],
            lkpdFocus: 'Menyunting kesalahan EYD V dan menyusun teks deskripsi tempat/kuliner lokal.',
          },
        ],
        Genap: [
          {
            topic: 'Teks Berita, Surat Pribadi/Resmi, dan Apresiasi Buku Fiksi serta Nonfiksi',
            initialCompetency: 'Peserta didik mampu menentukan ide pokok paragraf.',
            objectives: [
              'Menemukan unsur adiksimba (5W+1H) dalam teks berita media cetak maupun daring.',
              'Membedakan struktur dan ragam bahasa surat pribadi dengan surat resmi/dinas.',
              'Menyajikan tanggapan kritis terhadap isi buku fiksi maupun nonfiksi.',
            ],
            meaningfulUnderstanding: 'Kemampuan membaca kritis membantu kita memilah informasi yang faktual dan berkomunikasi secara santun.',
            triggerQuestions: [
              'Bagaimana cara mengenali berita yang akurat dan bukan sekadar judul sensasional (clickbait)?',
              'Kapan kita perlu menggunakan bahasa baku dalam menulis surat?',
            ],
            lkpdFocus: 'Analisis unsur adiksimba berita aktual dan penulisan surat resmi kegiatan OSIS.',
          },
        ],
      },
      '8': {
        Ganjil: [
          {
            topic: 'Teks Laporan Hasil Observasi (LHO) dan Iklan, Slogan, serta Poster Persuasif',
            initialCompetency: 'Peserta didik mampu membedakan kalimat fakta dan kalimat opini.',
            objectives: [
              'Mengklasifikasikan struktur teks LHO (definisi umum, deskripsi bagian, simpulan) berbasis fakta.',
              'Menganalisis pesan persuasif dan keefektifan bahasa dalam iklan, slogan, dan poster.',
              'Merancang poster layanan masyarakat atau teks LHO lingkungan sekolah secara kreatif.',
            ],
            meaningfulUnderstanding: 'Laporan berbasis fakta dan komunikasi visual yang persuasif membantu menyampaikan gagasan dengan kuat.',
            triggerQuestions: [
              'Mengapa teks laporan hasil observasi tidak boleh berisi opini pribadi tanpa data?',
              'Apa yang membuat sebuah poster atau slogan langsung diingat oleh pembacanya?',
            ],
            lkpdFocus: 'Observasi lingkungan sekolah untuk menyusun teks LHO dan mendesain poster persuasif.',
          },
        ],
        Genap: [
          {
            topic: 'Teks Ulasan Karya, Karya Ilmiah Populer, dan Puisi Modern',
            initialCompetency: 'Peserta didik mengenal unsur intrinsik karya sastra sederhana.',
            objectives: [
              'Menilai kelebihan dan kekurangan karya film/buku dalam bentuk teks ulasan yang objektif.',
              'Menulis artikel ilmiah populer dengan data pendukung yang valid.',
              'Membacakan dan menciptakan puisi dengan pilihan diksi dan majas yang ekspresif.',
            ],
            meaningfulUnderstanding: 'Mengulas karya melatih objektivitas berpikir, sedangkan sastra mengasah kepekaan rasa.',
            triggerQuestions: [
              'Bagaimana memberikan kritik terhadap sebuah karya agar tetap membangun dan objektif?',
              'Apa perbedaan artikel ilmiah populer dengan laporan penelitian resmi?',
            ],
            lkpdFocus: 'Penyusunan kerangka artikel ilmiah populer dan antologi puisi kelas.',
          },
        ],
      },
      '9': {
        Ganjil: [
          {
            topic: 'Teks Laporan Percobaan, Teks Pidato Persuasif, dan Teks Rekon',
            initialCompetency: 'Peserta didik mampu menyampaikan pendapat secara lisan di depan kelas.',
            objectives: [
              'Menyusun teks laporan percobaan ilmiah sederhana secara sistematis dan objektif.',
              'Menelaah struktur pidato persuasif (pembukaan, isi argumen etika/emosi/logika, penutup).',
              'Mempresentasikan pidato persuasif bertema kepedulian remaja dengan intonasi dan gestur yang tepat.',
            ],
            meaningfulUnderstanding: 'Kemampuan berargumen secara logis dan santun membuat gagasan lebih mudah diterima audiens.',
            triggerQuestions: [
              'Bagaimana cara meyakinkan pendengar saat berpidato tanpa terdengar memaksa?',
              'Mengapa laporan percobaan harus mencantumkan alat, bahan, dan hasil pengamatan secara akurat?',
            ],
            lkpdFocus: 'Naskah pidato persuasif dan rubrik penilaian praktik pidato di kelas.',
          },
        ],
        Genap: [
          {
            topic: 'Teks Diskusi, Teks Tanggapan Kritis, dan Teks Eksplanasi Fenomena Terkini',
            initialCompetency: 'Peserta didik memahami struktur paragraf argumentasi.',
            objectives: [
              'Mengidentifikasi argumen pro dan kontra secara berimbang dalam teks diskusi.',
              'Menyusun tanggapan kritis terhadap isu sosial/teknologi dengan bukti yang dapat dipertanggungjawabkan.',
              'Menghasilkan esai singkat atau teks diskusi tentang literasi digital dan masa depan remaja.',
            ],
            meaningfulUnderstanding: 'Berpikir terbuka terhadap dua sisi argumen melahirkan keputusan yang bijaksana.',
            triggerQuestions: [
              'Mengapa penulis teks diskusi wajib menyajikan sudut pandang pro dan kontra secara adil?',
              'Bagaimana cara merumuskan simpulan jalan tengah yang logis dalam sebuah perdebatan?',
            ],
            lkpdFocus: 'Simulasi forum diskusi kelas mengenai isu teknologi remaja dan penulisan simpulan.',
          },
        ],
      },
    },
  },
  {
    code: 'MTK',
    name: 'Matematika',
    phaseOutcome:
      'Peserta didik dapat mengoperasikan bilangan bulat, rasional, dan aljabar; menganalisis hubungan persamaan linear, fungsi, geometri bangun datar/ruang, Teorema Pythagoras, serta mengolah data statistika dan peluang untuk memecahkan masalah kontekstual.',
    pancasilaProfile: 'Bernalar Kritis; Mandiri; Kreatif; Gotong Royong',
    facilities: 'Penggaris, Busur, Jangka, Kertas Berpetak, Alat Peraga Bangun Ruang, Kalkulator Ilmiah/GeoGebra, LKPD',
    bibliography: 'Kemendikbudristek. Buku Panduan Guru & Siswa Matematika SMP/MTs Kelas VII, VIII, IX.',
    topicsByGrade: {
      '7': {
        Ganjil: [
          {
            topic: 'Bilangan Bulat, Bilangan Rasional, Rasio/Perbandingan, dan Bentuk Aljabar',
            initialCompetency: 'Peserta didik menguasai operasi hitung dasar bilangan cacah dan pecahan sederhana.',
            objectives: [
              'Melakukan operasi hitung bilangan bulat dan bilangan rasional (pecahan & desimal) dalam masalah nyata.',
              'Menyederhanakan bentuk aljabar dan melakukan operasi penjumlahan, pengurangan, serta perkalian suku.',
              'Menyelesaikan masalah perbandingan senilai, berbalik nilai, dan skala peta.',
            ],
            meaningfulUnderstanding: 'Aljabar dan rasio memodelkan hubungan kuantitatif nyata menjadi bentuk matematis yang mudah diselesaikan.',
            triggerQuestions: [
              'Bagaimana cara menghitung selisih suhu di daerah pegunungan dan pantai menggunakan garis bilangan?',
              'Mengapa penggunaan variabel huruf dalam aljabar memudahkan pemecahan soal cerita?',
            ],
            lkpdFocus: 'Eksplorasi operasi bilangan bulat dengan kartu muatan dan pemodelan soal rasio harga barang.',
          },
        ],
        Genap: [
          {
            topic: 'Garis dan Sudut, Kesebangunan Dasar, serta Penyajian Data Statistika',
            initialCompetency: 'Peserta didik mengenal bangun datar dasar dan pengukuran panjang.',
            objectives: [
              'Menentukan hubungan sudut berpelurus, berpenyiku, bertolak belakang, dan sudut pada garis sejajar.',
              'Mengolah data menjadi diagram batang, diagram garis, dan diagram lingkaran.',
              'Menafsirkan kecenderungan data untuk mengambil keputusan sederhana.',
            ],
            meaningfulUnderstanding: 'Geometri sudut dan penyajian data membantu kita memahami bentuk ruang serta pola informasi.',
            triggerQuestions: [
              'Di mana saja kita menemukan hubungan sudut pada bangunan di sekitar sekolah?',
              'Diagram apa yang paling tepat untuk menampilkan persentase hobi siswa sekelas?',
            ],
            lkpdFocus: 'Pengukuran sudut langsung pada gambar arsitektur dan survei mini data kelas.',
          },
        ],
      },
      '8': {
        Ganjil: [
          {
            topic: 'Bilangan Berpangkat, Bentuk Akar, Teorema Pythagoras, dan Persamaan Linear Satu/Dua Variabel',
            initialCompetency: 'Peserta didik menguasai penyederhanaan bentuk aljabar dan perkalian kuadrat.',
            objectives: [
              'Menggunakan sifat-sifat bilangan berpangkat dan notasi ilmiah untuk bilangan sangat besar atau kecil.',
              'Membuktikan dan menerapkan Teorema Pythagoras serta Tripel Pythagoras dalam masalah jarak.',
              'Menyelesaikan Sistem Persamaan Linear Dua Variabel (SPLDV) dengan metode grafik, substitusi, dan eliminasi.',
            ],
            meaningfulUnderstanding: 'Teorema Pythagoras dan SPLDV membantu menentukan jarak terpendek serta solusi optimal dua kondisi sekaligus.',
            triggerQuestions: [
              'Bagaimana tukang bangunan memastikan sudut dinding benar-benar siku-siku 90 derajat?',
              'Bagaimana menentukan harga satuan dua jenis jajanan jika diketahui total harga dua paket berbeda?',
            ],
            lkpdFocus: 'Pembuktian visual Teorema Pythagoras dengan kertas berpetak dan pemodelan SPLDV belanja kantin.',
          },
        ],
        Genap: [
          {
            topic: 'Relasi dan Fungsi Linear, Persamaan Garis Lurus, serta Ukuran Pemusatan Statistika',
            initialCompetency: 'Peserta didik mampu membaca koordinat Cartesius.',
            objectives: [
              'Membedakan relasi dan fungsi serta menyajikannya dalam diagram panah, tabel, dan grafik.',
              'Menentukan gradien dan persamaan garis lurus yang melalui dua titik atau sejajar/tegak lurus.',
              'Menghitung mean, median, modus, serta jangkauan dan kuartil dari kumpulan data.',
            ],
            meaningfulUnderstanding: 'Fungsi linear memprediksi perubahan nilai secara teratur, sedangkan ukuran pemusatan merangkum data secara objektif.',
            triggerQuestions: [
              'Bagaimana tarif ojek daring yang memiliki biaya awal dan tarif per kilometer dapat ditulis sebagai fungsi?',
              'Mengapa rata-rata saja terkadang kurang tepat jika ada nilai data yang terlalu ekstrem?',
            ],
            lkpdFocus: 'Pembuatan grafik tarif linear pada bidang Cartesius dan analisis data nilai kelas.',
          },
        ],
      },
      '9': {
        Ganjil: [
          {
            topic: 'Sistem Persamaan Linear Dua Variabel Lanjut, Bangun Ruang Sisi Lengkung, dan Kesebangunan',
            initialCompetency: 'Peserta didik memahami luas dan keliling lingkaran serta luas permukaan prisma/limas.',
            objectives: [
              'Menghitung luas permukaan dan volume tabung, kerucut, dan bola beserta bangun gabungannya.',
              'Membuktikan kekongruenan dan kesebangunan dua bangun datar untuk mengukur tinggi benda tak terjangkau.',
              'Menyelesaikan masalah kontekstual transformasi geometri (translasi, refleksi, rotasi, dilatasi).',
            ],
            meaningfulUnderstanding: 'Konsep kesebangunan dan bangun ruang memungkinkan perhitungan ukuran objek besar secara tidak langsung.',
            triggerQuestions: [
              'Bagaimana cara mengetahui tinggi tiang bendera sekolah hanya menggunakan panjang bayangan?',
              'Berapa minimal karton yang dibutuhkan untuk membuat kemasan berbentuk tabung dan kerucut?',
            ],
            lkpdFocus: 'Proyek pengukuran tinggi tiang menggunakan kesebangunan segitiga dan jaring-jaring bangun ruang.',
          },
        ],
        Genap: [
          {
            topic: 'Persamaan & Fungsi Kuadrat serta Peluang Empirik dan Teoretik',
            initialCompetency: 'Peserta didik menguasai pemfaktoran bentuk aljabar.',
            objectives: [
              'Menentukan akar-akar persamaan kuadrat melalui pemfaktoran, melengkapkan kuadrat, dan rumus kuadratik.',
              'Menganalisis titik puncak grafik fungsi kuadrat dalam masalah nilai maksimum/minimum.',
              'Menghitung peluang empirik, peluang teoretik, dan frekuensi harapan kejadian majemuk sederhana.',
            ],
            meaningfulUnderstanding: 'Peluang mengukur tingkat kemungkinan suatu kejadian secara ilmiah, sementara fungsi kuadrat memodelkan lintasan lengkung dan optimasi.',
            triggerQuestions: [
              'Mengapa lintasan bola yang dilempar ke atas selalu membentuk kurva parabola?',
              'Bagaimana menghitung peluang munculnya angka tertentu pada pelemparan dua dadu?',
            ],
            lkpdFocus: 'Percobaan pelemparan koin/dadu untuk membandingkan peluang empirik dengan teoretik.',
          },
        ],
      },
    },
  },
  {
    code: 'IPA',
    name: 'Ilmu Pengetahuan Alam (IPA)',
    phaseOutcome:
      'Peserta didik memahami hakikat sains dan metode ilmiah, klasifikasi materi dan perubahannya, sel dan sistem organ makhluk hidup, ekosistem, gerak dan gaya, energi, tata surya, getaran-gelombang, listrik-magnet, serta bioteknologi dan isu lingkungan.',
    pancasilaProfile: 'Bernalar Kritis; Kreatif; Gotong Royong; Mandiri',
    facilities: 'Alat Laboratorium IPA (Mikroskop, Termometer, Neraca, Multimeter/Rangkaian Listrik), Kit Praktikum, LCD Proyektor, LKPD',
    bibliography: 'Kemendikbudristek. Buku Panduan Guru & Siswa Ilmu Pengetahuan Alam SMP/MTs Kelas VII, VIII, IX.',
    topicsByGrade: {
      '7': {
        Ganjil: [
          {
            topic: 'Hakikat Ilmu Sains, Metode Ilmiah, Pengukuran, Zat dan Perubahannya',
            initialCompetency: 'Peserta didik mengenal alat ukur panjang dan massa sederhana serta wujud benda padat, cair, gas.',
            objectives: [
              'Merancang langkah metode ilmiah serta menggunakan alat ukur panjang, massa, waktu, dan suhu secara tepat.',
              'Membedakan karakteristik zat padat, cair, dan gas berdasarkan susunan partikel dan massa jenisnya.',
              'Mengklasifikasikan perubahan fisika dan perubahan kimia dalam kehidupan sehari-hari.',
            ],
            meaningfulUnderstanding: 'Pengukuran yang akurat dan pemahaman sifat zat menjadi dasar bagi seluruh penyelidikan ilmiah.',
            triggerQuestions: [
              'Mengapa peneliti di seluruh dunia harus menggunakan Satuan Internasional (SI) yang sama?',
              'Apa perbedaan mencairnya es batu dengan membakar selembar kertas jika ditinjau dari zat barunya?',
            ],
            lkpdFocus: 'Praktikum pengukuran massa jenis benda tak beraturan dan uji perubahan fisika/kimia.',
          },
        ],
        Genap: [
          {
            topic: 'Suhu, Kalor, Gerak dan Gaya, Klasifikasi Makhluk Hidup, serta Ekologi & Tata Surya',
            initialCompetency: 'Peserta didik mengenal ragam makhluk hidup dan benda langit.',
            objectives: [
              'Menjelaskan konsep perpindahan kalor (konduksi, konveksi, radiasi) dan Hukum Newton tentang gerak.',
              'Menggunakan kunci dikotomi untuk mengklasifikasikan makhluk hidup dan menganalisis interaksi ekosistem.',
              'Mendeskripsikan dampak rotasi dan revolusi Bumi terhadap kehidupan di Tata Surya.',
            ],
            meaningfulUnderstanding: 'Setiap makhluk hidup dan fenomena alam saling berinteraksi menjaga keseimbangan di Bumi.',
            triggerQuestions: [
              'Mengapa saat mobil direm mendadak tubuh kita terdorong ke depan?',
              'Apa yang terjadi pada rantai makanan jika satu spesies konsumen punah?',
            ],
            lkpdFocus: 'Identifikasi komponen biotik-abiotik halaman sekolah dan simulasi Hukum Newton.',
          },
        ],
      },
      '8': {
        Ganjil: [
          {
            topic: 'Pengenalan Sel, Struktur dan Fungsi Tubuh Makhluk Hidup (Pencernaan, Pernapasan, Peredaran Darah)',
            initialCompetency: 'Peserta didik mengenal ciri-ciri makhluk hidup dan organ tubuh dasar.',
            objectives: [
              'Membedakan struktur sel hewan dan sel tumbuhan melalui pengamatan mikroskop/gambar.',
              'Menganalisis keterkaitan sistem pencernaan, pernapasan, dan peredaran darah dalam menghasilkan energi.',
              'Menyusun pola hidup sehat dan menu gizi seimbang untuk mencegah gangguan organ tubuh.',
            ],
            meaningfulUnderstanding: 'Kesehatan tubuh terjaga ketika setiap sistem organ bekerja selaras dengan asupan gizi seimbang.',
            triggerQuestions: [
              'Mengapa saat berolahraga detak jantung dan frekuensi napas kita meningkat secara bersamaan?',
              'Bagaimana zat gizi dari makanan yang kita makan dapat sampai ke ujung jari kaki?',
            ],
            lkpdFocus: 'Pengamatan sel bawang merah/preparat awetan dan uji kandungan zat makanan (amilum, glukosa, protein).',
          },
        ],
        Genap: [
          {
            topic: 'Usaha, Energi, Pesawat Sederhana, Getaran-Gelombang-Cahaya, serta Unsur-Senyawa-Campuran',
            initialCompetency: 'Peserta didik memahami konsep gaya dorong/tarik dan perubahan energi.',
            objectives: [
              'Menghitung usaha, daya, dan keuntungan mekanis tuas, bidang miring, serta katrol.',
              'Menganalisis hubungan frekuensi, periode, cepat rambat gelombang, serta sifat pemantulan/pembiasan cahaya.',
              'Membedakan unsur, senyawa, dan campuran serta metode pemisahannya (filtrasi, distilasi, kromatografi).',
            ],
            meaningfulUnderstanding: 'Prinsip pesawat sederhana, gelombang, dan pemisahan campuran mempermudah pekerjaan manusia sehari-hari.',
            triggerQuestions: [
              'Mengapa jalan menanjak di pegunungan dibuat berkelok-kelok?',
              'Bagaimana cara menjernihkan air keruh secara sederhana menggunakan bahan di sekitar?',
            ],
            lkpdFocus: 'Praktikum pemisahan campuran (filtrasi & kromatografi) dan pengukuran ayunan bandul sederhana.',
          },
        ],
      },
      '9': {
        Ganjil: [
          {
            topic: 'Pertumbuhan & Perkembangan, Sistem Koordinasi, Tekanan Zat, serta Listrik-Magnet dan Energi Alternatif',
            initialCompetency: 'Peserta didik memahami sumber energi dan sifat benda cair/gas.',
            objectives: [
              'Menjelaskan prinsip tekanan hidrostatis, hukum Pascal, dan hukum Archimedes pada teknologi.',
              'Menganalisis rangkaian listrik seri-paralel, hukum Ohm, daya listrik, dan prinsip induksi elektromagnetik.',
              'Merancang solusi hemat energi listrik rumah tangga dan pemanfaatan energi terbarukan.',
            ],
            meaningfulUnderstanding: 'Pemahaman hukum fluida dan kelistrikan mendorong inovasi teknologi ramah lingkungan dan hemat energi.',
            triggerQuestions: [
              'Mengapa kapal laut yang terbuat dari baja berat dapat terapung di lautan?',
              'Mengapa lampu di rumah umumnya dirangkai secara paralel, bukan seri?',
            ],
            lkpdFocus: 'Merangkai sirkuit listrik seri-paralel dan menghitung estimasi tagihan listrik rumah.',
          },
        ],
        Genap: [
          {
            topic: 'Reaksi Kimia, Pewarisan Sifat & Bioteknologi, serta Isu Lingkungan dan Perubahan Iklim',
            initialCompetency: 'Peserta didik memahami konsep sel dan sifat zat.',
            objectives: [
              'Mengidentifikasi ciri reaksi kimia, sifat asam-basa, dan penerapan persilangan monohibrid/dihibrid.',
              'Menganalisis manfaat dan dampak bioteknologi konvensional (fermentasi) dan modern bagi manusia.',
              'Merumuskan proyek mitigasi perubahan iklim dan pengelolaan limbah berkelanjutan.',
            ],
            meaningfulUnderstanding: 'Sains berperan besar dalam ketahanan pangan dan penyelamatan bumi dari krisis iklim.',
            triggerQuestions: [
              'Mengapa anak sering memiliki kemiripan sifat fisik dengan kedua orang tuanya?',
              'Bagaimana mikroorganisme berperan dalam pembuatan tempe, tape, dan yoghurt?',
            ],
            lkpdFocus: 'Proyek bioteknologi konvensional (fermentasi pangan) dan simulasi persilangan sifat.',
          },
        ],
      },
    },
  },
  {
    code: 'IPS',
    name: 'Ilmu Pengetahuan Sosial (IPS)',
    phaseOutcome:
      'Peserta didik memahami keberadaan diri dan keluarga dalam ruang dan waktu, interaksi sosial dan lembaga sosial, kelangkaan dan aktivitas ekonomi, kondisi geografis Indonesia dan dunia, sejarah pergerakan kebangsaan, hingga dinamika pembangunan di era globalisasi.',
    pancasilaProfile: 'Berkebinekaan Global; Bernalar Kritis; Mandiri; Kreatif',
    facilities: 'Peta/Atlas/Globe, Infografis Ekonomi & Demografi, LCD Proyektor, Surat Kabar/Artikel Ekonomi, LKPD',
    bibliography: 'Kemendikbudristek. Buku Panduan Guru & Siswa Ilmu Pengetahuan Sosial SMP/MTs Kelas VII, VIII, IX.',
    topicsByGrade: {
      '7': {
        Ganjil: [
          {
            topic: 'Keluarga Awal Kehidupan, Letak Geografis Indonesia, dan Kebutuhan Manusia serta Kelangkaan',
            initialCompetency: 'Peserta didik mengenal sejarah keluarga dan kondisi lingkungan tempat tinggal.',
            objectives: [
              'Menjelaskan pengaruh letak geografis dan geologis Indonesia terhadap keragaman alam dan budaya.',
              'Menganalisis hubungan antara kebutuhan manusia yang tidak terbatas dengan kelangkaan sumber daya.',
              'Menyusun skala prioritas kebutuhan pribadi sebagai pelajar yang bijak.',
            ],
            meaningfulUnderstanding: 'Kondisi geografis membentuk budaya masyarakat, sementara skala prioritas membantu mengatasi kelangkaan.',
            triggerQuestions: [
              'Mengapa Indonesia memiliki banyak gunung berapi dan kekayaan hayati yang melimpah?',
              'Bagaimana caramu menentukan barang mana yang harus dibeli lebih dulu jika uang saku terbatas?',
            ],
            lkpdFocus: 'Pembacaan peta letak Indonesia dan penyusunan daftar skala prioritas kebutuhan pelajar.',
          },
        ],
        Genap: [
          {
            topic: 'Potensi Ekonomi Lingkungan, Interaksi Sosial, dan Pemberdayaan Masyarakat',
            initialCompetency: 'Peserta didik mengenal kegiatan jual beli sederhana di pasar.',
            objectives: [
              'Mengidentifikasi potensi ekonomi daerah serta peran pelaku ekonomi (produsen, distributor, konsumen).',
              'Membedakan bentuk interaksi sosial asosiatif dan disosiatif dalam masyarakat.',
              'Merancang ide kewirausahaan sederhana berbasis potensi lokal sekolah.',
            ],
            meaningfulUnderstanding: 'Kreativitas ekonomi dan interaksi sosial yang sehat mendorong kemandirian masyarakat.',
            triggerQuestions: [
              'Mengapa potensi alam di desa dan kota melahirkan mata pencaharian yang berbeda?',
              'Bagaimana cara membiasakan literasi keuangan dan menabung sejak SMP?',
            ],
            lkpdFocus: 'Observasi kegiatan ekonomi di sekitar rumah dan perencanaan usaha mikro siswa.',
          },
        ],
      },
      '8': {
        Ganjil: [
          {
            topic: 'Kondisi Geografis & Pelestarian Sumber Daya Alam serta Kemajemukan Masyarakat Indonesia',
            initialCompetency: 'Peserta didik memahami peta Indonesia dan ragam budaya lokal.',
            objectives: [
              'Menganalisis pemanfaatan sumber daya hutan, tambang, dan kemaritiman secara berkelanjutan.',
              'Menjelaskan proses mobilitas sosial dan integrasi dalam masyarakat multikultural.',
              'Menunjukkan sikap menghargai keragaman profesi dan budaya daerah.',
            ],
            meaningfulUnderstanding: 'Sumber daya alam harus dikelola berkelanjutan agar tetap dinikmati generasi mendatang.',
            triggerQuestions: [
              'Apa risiko eksploitasi tambang atau hutan tanpa melakukan reklamasi dan reboisasi?',
              'Bagaimana pendidikan dapat mendorong mobilitas sosial ke arah yang lebih baik?',
            ],
            lkpdFocus: 'Peta sebaran potensi SDA Indonesia dan studi kasus mobilitas sosial inspiratif.',
          },
        ],
        Genap: [
          {
            topic: 'Nasionalisme dan Jati Diri Bangsa serta Pembangunan Perekonomian Indonesia',
            initialCompetency: 'Peserta didik mengenal tokoh pahlawan nasional.',
            objectives: [
              'Menganalisis latar belakang kedatangan bangsa Barat dan lahirnya pergerakan nasional Indonesia.',
              'Menjelaskan peran perdagangan antarpulau, koperasi, serta UMKM dalam perekonomian nasional.',
              'Menyajikan lini masa perjuangan kemerdekaan Indonesia secara kronologis.',
            ],
            meaningfulUnderstanding: 'Perekonomian bangsa yang kuat lahir dari semangat kemandirian dan persatuan nasional.',
            triggerQuestions: [
              'Mengapa strategi perjuangan setelah tahun 1908 berubah dari perlawanan bersenjata daerah menjadi organisasi modern?',
              'Mengapa perdagangan antarpulau penting bagi pemerataan harga barang di Indonesia?',
            ],
            lkpdFocus: 'Garis waktu pergerakan nasional dan analisis peran UMKM lokal.',
          },
        ],
      },
      '9': {
        Ganjil: [
          {
            topic: 'Perubahan Sosial Masyarakat dan Perkembangan Ekonomi Digital serta Literasi Finansial',
            initialCompetency: 'Peserta didik mengenal transaksi pembayaran tunai dan nontunai.',
            objectives: [
              'Menganalisis faktor pendorong dan penghambat perubahan sosial akibat globalisasi dan teknologi.',
              'Memahami mekanisme sistem pembayaran modern (QRIS, dompet digital) serta kewaspadaan penipuan daring.',
              'Merencanakan pengelolaan keuangan pribadi yang aman dan produktif.',
            ],
            meaningfulUnderstanding: 'Adaptasi terhadap teknologi digital harus diimbangi kecakapan literasi finansial dan menjaga jati diri bangsa.',
            triggerQuestions: [
              'Apa perubahan paling terasa di lingkungan sekitarmu sejak hadirnya internet dan belanja daring?',
              'Bagaimana cara melindungi data pribadi saat menggunakan layanan keuangan digital?',
            ],
            lkpdFocus: 'Debat dampak media sosial terhadap perubahan sosial dan simulasi anggaran keuangan aman.',
          },
        ],
        Genap: [
          {
            topic: 'Tantangan Pembangunan Indonesia dan Kerja Sama Internasional di Era Globalisasi',
            initialCompetency: 'Peserta didik memahami konsep ekspor, impor, dan organisasi ASEAN.',
            objectives: [
              'Menganalisis perjalanan pembangunan Indonesia dari masa ke masa hingga menuju Indonesia Emas 2045.',
              'Menjelaskan manfaat kerja sama ekonomi internasional dan perdagangan bebas bagi Indonesia.',
              'Merumuskan gagasan peran pelajar dalam mendukung Tujuan Pembangunan Berkelanjutan (SDGs).',
            ],
            meaningfulUnderstanding: 'Sumber daya manusia yang terampil dan berdaya saing menentukan keberhasilan bangsa di kancah global.',
            triggerQuestions: [
              'Komoditas unggulan apa dari Indonesia yang paling dibutuhkan oleh negara lain?',
              'Keterampilan apa yang perlu disiapkan pelajar SMP agar mampu bersaing di masa depan?',
            ],
            lkpdFocus: 'Pemetaan kontribusi target SDGs di lingkungan sekolah dan analisis ekspor-impor Indonesia.',
          },
        ],
      },
    },
  },
  {
    code: 'BING',
    name: 'Bahasa Inggris',
    phaseOutcome:
      'Peserta didik menggunakan bahasa Inggris untuk berinteraksi dan saling bertukar ide, pengalaman, minat, pendapat, serta memahami teks multimoda lisan dan tulisan (descriptive, recount, procedure, narrative, report) dalam konteks kehidupan remaja dan sekolah.',
    pancasilaProfile: 'Berkebinekaan Global; Kreatif; Mandiri; Gotong Royong',
    facilities: 'Audio/Speaker, Flashcards, Kamus Inggris-Indonesia, LCD Proyektor, LKPD',
    bibliography: 'Kemendikbudristek. English for Nusantara SMP/MTs Kelas VII, VIII, IX.',
    topicsByGrade: {
      '7': {
        Ganjil: [
          {
            topic: 'About Me, Culinary & Me, and Home Sweet Home (Introducing Oneself & Simple Present Tense)',
            initialCompetency: 'Peserta didik mengenal kosakata sapaan (greetings), angka, dan nama hari dasar.',
            objectives: [
              'Menggunakan ungkapan perkenalan diri, hobi, dan mendeskripsikan makanan favorit secara lisan maupun tertulis.',
              'Menerapkan struktur Simple Present Tense dan kata sifat (adjectives) dalam kalimat deskriptif sederhana.',
              'Menyusun kartu identitas diri atau deskripsi ruangan rumah favorit dalam bahasa Inggris.',
            ],
            meaningfulUnderstanding: 'Kemampuan memperkenalkan diri dan mendeskripsikan keseharian membuka jembatan komunikasi lintas budaya.',
            triggerQuestions: [
              'How do you introduce yourself politely to a new friend from another country?',
              'What is your favorite Indonesian food and how does it taste?',
            ],
            lkpdFocus: 'Roleplay perkenalan berpasangan dan penulisan paragraf pendek deskripsi makanan tradisional.',
          },
        ],
        Genap: [
          {
            topic: 'My School Activities & This Is My School (Imperative, Time, and Prepositions of Place)',
            initialCompetency: 'Peserta didik mampu menyebutkan kosakata benda-benda di kelas.',
            objectives: [
              'Mendeskripsikan jadwal pelajaran, kegiatan ekstrakurikuler, dan lokasi ruangan di sekolah.',
              'Menggunakan preposisi tempat (in, on, under, next to, between) dan ungkapan meminta/memberi petunjuk arah.',
              'Membuat denah sekolah sederhana beserta deskripsi singkat dalam bahasa Inggris.',
            ],
            meaningfulUnderstanding: 'Kosakata lingkungan sekolah mempermudah komunikasi sehari-hari dalam konteks pendidikan.',
            triggerQuestions: [
              'How do you tell a visitor where the library or principal office is?',
              'What extracurricular activity do you join after school?',
            ],
            lkpdFocus: 'Peta mini sekolah dan dialog menanyakan arah serta jadwal pelajaran.',
          },
        ],
      },
      '8': {
        Ganjil: [
          {
            topic: 'Celebrating Independence Day & Kindness Begins with Me (Recount Text & Simple Past Tense)',
            initialCompetency: 'Peserta didik mengenal kata kerja beraturan dan tidak beraturan dasar.',
            objectives: [
              'Mengidentifikasi struktur Recount Text (Orientation, Events, Re-orientation) tentang pengalaman masa lampau.',
              'Menggunakan Simple Past Tense (Verb 2 dan was/were) dengan tepat dalam menceritakan pengalaman.',
              'Menulis dan menceritakan kembali pengalaman lomba 17 Agustus atau kisah kebaikan dalam bahasa Inggris.',
            ],
            meaningfulUnderstanding: 'Recount text melatih kita berbagi pengalaman bermakna dengan runtut dan tepat waktu kejadiannya.',
            triggerQuestions: [
              'What memorable event did you experience during the last Independence Day celebration?',
              'Why do verbs change when we talk about yesterday or last year?',
            ],
            lkpdFocus: 'Lini masa pengalaman pribadi (past events) dan penulisan paragraf recount text.',
          },
        ],
        Genap: [
          {
            topic: 'Love Our World & Embrace Yourself (Procedure Text & Giving Opinions)',
            initialCompetency: 'Peserta didik memahami kalimat perintah (imperative sentences).',
            objectives: [
              'Memahami tujuan komunikatif dan langkah-langkah Procedure Text bertema kepedulian lingkungan.',
              'Menggunakan ungkapan bertanya dan menyampaikan pendapat (asking and giving opinion) secara santun.',
              'Membuat poster tips menjaga lingkungan atau menghemat air dalam bahasa Inggris.',
            ],
            meaningfulUnderstanding: 'Instruksi yang jelas dan pendapat yang santun membantu menggerakkan aksi positif bersama.',
            triggerQuestions: [
              'What simple steps can we take at school to reduce plastic waste?',
              'How do you express disagreement politely in English?',
            ],
            lkpdFocus: 'Penyusunan poster tips ramah lingkungan (Procedure Text) dan diskusi pendapat kelompok.',
          },
        ],
      },
      '9': {
        Ganjil: [
          {
            topic: 'Exploring Fauna of Indonesia & Taking Trips (Report Text & Passive Voice)',
            initialCompetency: 'Peserta didik memahami perbedaan kata kerja aktif dan kalimat deskriptif.',
            objectives: [
              'Membedakan Report Text (fakta umum ilmiah) dengan Descriptive Text (objek spesifik).',
              'Menggunakan Passive Voice (be + V3) untuk mendeskripsikan fakta dan habitat satwa dilindungi Indonesia.',
              'Menyajikan laporan singkat tentang satwa endemik Indonesia seperti Komodo atau Bekantan.',
            ],
            meaningfulUnderstanding: 'Report text memperkaya pengetahuan global tentang kekayaan hayati dan pelestarian alam Indonesia.',
            triggerQuestions: [
              'What makes Indonesian endemic animals unique compared to animals in other countries?',
              'When do we use Passive Voice instead of Active Voice?',
            ],
            lkpdFocus: 'Infografis Report Text satwa endemik Nusantara dan latihan transformasi kalimat aktif ke pasif.',
          },
        ],
        Genap: [
          {
            topic: 'Journeys to the Fantasy Worlds & Upcycling Used Materials (Narrative Text & Digital Story)',
            initialCompetency: 'Peserta didik menguasai Simple Past Tense dan struktur cerita dasar.',
            objectives: [
              'Menganalisis struktur Narrative Text (Orientation, Complication, Resolution, Coda) dan pesan moralnya.',
              'Mempresentasikan cerita rakyat atau ide daur ulang kreatif menggunakan bahasa Inggris yang komunikatif.',
              'Menginterpretasikan makna tersirat dari cerita naratif multimoda.',
            ],
            meaningfulUnderstanding: 'Cerita naratif mengajarkan empati, imajinasi, dan nilai moral universal.',
            triggerQuestions: [
              'What moral lesson can we learn from Indonesian folktales?',
              'How can used bottles or cardboard be turned into useful items?',
            ],
            lkpdFocus: 'Storytelling cerita rakyat Nusantara dan proyek langkah daur ulang kreatif.',
          },
        ],
      },
    },
  },
  {
    code: 'PJOK',
    name: 'Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)',
    phaseOutcome:
      'Peserta didik menganalisis dan mempraktikkan keterampilan gerak spesifik permainan bola besar/kecil, atletik, bela diri, senam lantai, gerak berirama, kebugaran jasmani, serta menerapkan pola hidup sehat, P3K, dan pencegahan pergaulan berisiko.',
    pancasilaProfile: 'Mandiri; Gotong Royong; Bernalar Kritis',
    facilities: 'Lapangan Olahraga, Bola Sepak/Voli/Basket, Matras Senam, Stopwatch, Peluit, Cones, Alat P3K, LKPD',
    bibliography: 'Kemendikbudristek. Buku Panduan Guru & Siswa PJOK SMP/MTs Kelas VII, VIII, IX.',
    topicsByGrade: {
      '7': {
        Ganjil: [
          {
            topic: 'Permainan Invasi (Sepak Bola/Basket), Permainan Net (Bola Voli), dan Atletik Lari Jarak Pendek',
            initialCompetency: 'Peserta didik mampu melakukan gerak lokomotor, nonlokomotor, dan manipulatif dasar.',
            objectives: [
              'Mempraktikkan gerak spesifik menendang/mengoper bola dan passing bawah bola voli secara benar.',
              'Menerapkan teknik start jongkok dan berlari cepat jarak pendek dengan koordinasi baik.',
              'Menunjukkan sportivitas, kerja sama tim, dan kepatuhan terhadap aturan permainan.',
            ],
            meaningfulUnderstanding: 'Penguasaan teknik gerak dasar yang benar meningkatkan performa fisik sekaligus mencegah cedera.',
            triggerQuestions: [
              'Mengapa komunikasi dan kerja sama tim lebih menentukan kemenangan daripada bermain individu?',
              'Bagaimana posisi tubuh saat melakukan passing bawah agar bola terarah?',
            ],
            lkpdFocus: 'Lembar observasi teknik dasar berpasangan dan refleksi sportivitas permainan.',
          },
        ],
        Genap: [
          {
            topic: 'Senam Lantai (Guling Depan/Belakang), Gerak Berirama, Kebugaran Jasmani, dan Pola Makan Sehat',
            initialCompetency: 'Peserta didik memahami pentingnya pemanasan sebelum berolahraga.',
            objectives: [
              'Mempraktikkan rangkaian gerak guling depan dan sikap keseimbangan pada senam lantai secara aman.',
              'Melakukan latihan kebugaran jasmani terkait kesehatan (daya tahan, kekuatan, kelenturan).',
              'Merancang menu sarapan sehat dan seimbang untuk menunjang aktivitas pelajar.',
            ],
            meaningfulUnderstanding: 'Kebugaran jasmani dan gizi seimbang menjaga tubuh bugar, fokus belajar, dan siap beraktivitas.',
            triggerQuestions: [
              'Mengapa pemanasan dan pendinginan wajib dilakukan pada setiap sesi olahraga?',
              'Zat gizi apa saja yang harus ada dalam piring makan sehat remaja?',
            ],
            lkpdFocus: 'Catatan pengukuran denyut nadi latihan kebugaran dan jurnal gizi harian.',
          },
        ],
      },
      '8': {
        Ganjil: [
          {
            topic: 'Variasi & Kombinasi Permainan Bola Besar, Bulu Tangkis, dan Bela Diri Pencak Silat',
            initialCompetency: 'Peserta didik menguasai gerak dasar permainan bola dan kuda-kuda dasar.',
            objectives: [
              'Mengombinasikan teknik menggiring, mengumpan, dan menembak ke sasaran dalam permainan invasi.',
              'Mempraktikkan kuda-kuda, pukulan, tangkisan, dan elakan dasar pencak silat dengan sikap disiplin.',
              'Menghargai lawan dan mengutamakan keselamatan bersama selama praktik olahraga.',
            ],
            meaningfulUnderstanding: 'Seni bela diri dan olahraga beregu melatih pengendalian diri, ketangkasan, serta saling menghormati.',
            triggerQuestions: [
              'Mengapa dalam pencak silat keterampilan menangkis dan mengelak sama pentingnya dengan menyerang?',
              'Bagaimana mengatur strategi bertahan dan menyerang dalam permainan tim?',
            ],
            lkpdFocus: 'Penilaian keterampilan kombinasi gerak dan refleksi etika bertanding.',
          },
        ],
        Genap: [
          {
            topic: 'Atletik Lompat Jauh/Tolak Peluru, Kebugaran Komponen Keterampilan, dan Pencegahan Pergaulan Bebas',
            initialCompetency: 'Peserta didik mampu melakukan lari dan lompat dasar.',
            objectives: [
              'Mempraktikkan tahapan awalan, tolakan, melayang, dan mendarat pada lompat jauh gaya jongkok.',
              'Mengukur tingkat kebugaran jasmani melalui tes lari bolak-balik (shuttle run) dan push-up/sit-up.',
              'Menjelaskan bahaya penyalahgunaan NAPZA serta cara menjaga diri dalam pergaulan remaja sehat.',
            ],
            meaningfulUnderstanding: 'Kesehatan jasmani dan ketahanan mental remaja melindungi masa depan dari perilaku berisiko.',
            triggerQuestions: [
              'Bagaimana menjaga jarak aman agar pendaratan lompat jauh tidak mencederai lutut?',
              'Cara tegas apa yang dapat dilakukan remaja untuk menolak ajakan pergaulan tidak sehat?',
            ],
            lkpdFocus: 'Tabel pencatatan hasil tes kebugaran pribadi dan poster kampanye remaja anti-NAPZA.',
          },
        ],
      },
      '9': {
        Ganjil: [
          {
            topic: 'Strategi Permainan Bola Besar/Kecil, Senam Berirama Kreasi, dan Pengukuran Kebugaran Mandiri',
            initialCompetency: 'Peserta didik menguasai variasi teknik dasar olahraga permainan.',
            objectives: [
              'Menerapkan taktik penyerangan dan pertahanan dalam permainan bola besar maupun bulu tangkis/tenis meja.',
              'Merancang dan mempraktikkan rangkaian gerak berirama secara berkelompok sesuai ketukan musik.',
              'Mengevaluasi tingkat kebugaran jasmani pribadi secara berkala.',
            ],
            meaningfulUnderstanding: 'Aktivitas gerak terencana membantu menjaga kebugaran dan kerja sama kelompok secara kreatif.',
            triggerQuestions: [
              'Bagaimana menyusun formasi permainan yang sesuai dengan kekuatan masing-masing anggota tim?',
              'Unsur apa yang membuat koreografi senam berirama terlihat kompak dan bertenaga?',
            ],
            lkpdFocus: 'Perancangan koreografi senam irama kelompok dan evaluasi kebugaran individu.',
          },
        ],
        Genap: [
          {
            topic: 'Aktivitas Air/Keselamatan Diri, Pertolongan Pertama Pada Kecelakaan (P3K), dan Budaya Hidup Sehat',
            initialCompetency: 'Peserta didik mengenal jenis luka ringan dan alat kebersihan diri.',
            objectives: [
              'Menjelaskan prinsip dasar keselamatan di air serta penanganan pertama cedera olahraga (metode RICE).',
              'Mempraktikkan langkah P3K sederhana pada luka lecet, mimisan, dan kram otot.',
              'Menyusun rencana aktivitas fisik rutin untuk menjaga kesehatan jangka panjang.',
            ],
            meaningfulUnderstanding: 'Pengetahuan P3K yang tepat dapat mencegah cedera ringan menjadi kondisi yang lebih fatal.',
            triggerQuestions: [
              'Apa langkah pertama yang harus dilakukan jika teman mengalami terkilir saat berolahraga?',
              'Mengapa tidak boleh langsung menarik korban kram di air tanpa alat bantu keselamatan?',
            ],
            lkpdFocus: 'Simulasi praktik P3K berpasangan (metode RICE) dan penyusunan program kebugaran mingguan.',
          },
        ],
      },
    },
  },
  {
    code: 'INF',
    name: 'Informatika',
    phaseOutcome:
      'Peserta didik mampu menerapkan berpikir komputasional (dekomposisi, pengenalan pola, abstraksi, algoritma), mengoperasikan teknologi informasi dan komunikasi secara aman, memahami sistem komputer dan jaringan, mengolah data spreadsheet, serta membuat program visual/teks sederhana dan memahami dampak sosial informatika.',
    pancasilaProfile: 'Bernalar Kritis; Kreatif; Mandiri; Gotong Royong',
    facilities: 'Komputer/Laptop/Tablet, Aplikasi Perkantoran & Spreadsheet, Scratch/Blockly, Jaringan Internet/Lokal, LKPD Unplugged & Plugged',
    bibliography: 'Kemendikbudristek. Buku Panduan Guru & Siswa Informatika SMP/MTs Kelas VII, VIII, IX.',
    topicsByGrade: {
      '7': {
        Ganjil: [
          {
            topic: 'Berpikir Komputasional, Teknologi Informasi & Komunikasi (TIK), dan Sistem Komputer',
            initialCompetency: 'Peserta didik pernah menggunakan gawai atau aplikasi pengolah kata dasar.',
            objectives: [
              'Menyelesaikan persoalan logika penjadwalan dan optimasi menggunakan prinsip berpikir komputasional.',
              'Mengorganisasi file/folder secara rapi serta menggunakan aplikasi pengolah kata dan presentasi.',
              'Mengidentifikasi komponen perangkat keras (input, proses, output, storage) serta perangkat lunak komputer.',
            ],
            meaningfulUnderstanding: 'Berpikir komputasional melatih cara memecahkan masalah kompleks menjadi langkah-langkah yang sistematis.',
            triggerQuestions: [
              'Bagaimana cara mengatur urutan tugas harian agar semuanya selesai tepat waktu dengan langkah paling efisien?',
              'Apa perbedaan fungsi RAM dan SSD/Harddisk dalam sebuah komputer?',
            ],
            lkpdFocus: 'Aktivitas unplugged optimasi rute/jadwal dan penyusunan struktur folder dokumen terpadu.',
          },
        ],
        Genap: [
          {
            topic: 'Jaringan Komputer & Internet, Analisis Data Dasar, serta Algoritma Pemrograman Visual (Scratch)',
            initialCompetency: 'Peserta didik mampu mengoperasikan peramban web dan sistem operasi dasar.',
            objectives: [
              'Menjelaskan cara kerja koneksi internet, proteksi kata sandi yang kuat, serta keamanan data dasar.',
              'Menggunakan rumus dasar pengolah angka (SUM, AVERAGE, COUNT, MIN, MAX) untuk mengolah data tabel.',
              'Membuat animasi atau gim edukatif sederhana menggunakan blok logika percabangan dan perulangan di Scratch.',
            ],
            meaningfulUnderstanding: 'Pemrograman visual dan pengolah data mengubah pengguna teknologi pasif menjadi kreator digital.',
            triggerQuestions: [
              'Bagaimana cara komputer mengetahui posisi karakter harus bergerak dan memantul di layar?',
              'Mengapa penggunaan rumus otomatis di spreadsheet lebih akurat daripada menghitung manual?',
            ],
            lkpdFocus: 'Proyek mini gim edukasi Scratch dan tabel rekap data nilai/kas kelas di spreadsheet.',
          },
        ],
      },
      '8': {
        Ganjil: [
          {
            topic: 'Berpikir Komputasional (Himpunan & Sistem Bilangan Biner), TIK Terintegrasi, dan Jaringan Lokal',
            initialCompetency: 'Peserta didik memahami konsep logika berurutan dan penggunaan pengolah angka.',
            objectives: [
              'Mengonversi bilangan desimal ke biner/oktal serta menyelesaikan soal logika himpunan dan antrean.',
              'Mengintegrasikan grafik spreadsheet ke dalam laporan pengolah kata dan presentasi secara dinamis.',
              'Memahami konfigurasi jaringan lokal, rute paket data, dan risiko keamanan jaringan nirkabel publik.',
            ],
            meaningfulUnderstanding: 'Seluruh teks, gambar, dan suara di komputer direpresentasikan dalam kode biner 0 dan 1.',
            triggerQuestions: [
              'Mengapa komputer hanya mengenal angka 0 dan 1 untuk memproses semua informasi?',
              'Apa bahaya terhubung ke Wi-Fi publik tanpa enkripsi saat membuka akun pribadi?',
            ],
            lkpdFocus: 'Konversi bilangan biner menggunakan kartu titik (unplugged) dan laporan terintegrasi Word-Excel.',
          },
        ],
        Genap: [
          {
            topic: 'Analisis Data Lanjut (Sort, Filter, IF/VLOOKUP), Pemrograman Modular, dan Dampak Sosial Informatika',
            initialCompetency: 'Peserta didik menguasai blok perulangan dan percabangan di Scratch.',
            objectives: [
              'Mengolah dataset menggunakan fitur pengurutan (sort), penyaringan (filter), dan fungsi logika IF.',
              'Menerapkan subprogram/fungsi (custom block) untuk menyederhanakan kode program.',
              'Mengevaluasi etika media sosial, jejak digital, dan pencegahan perundungan siber (cyberbullying).',
            ],
            meaningfulUnderstanding: 'Setiap aktivitas daring meninggalkan jejak digital permanen yang harus dijaga dengan bijak.',
            triggerQuestions: [
              'Bagaimana fungsi IF membantu mengklasifikasikan status kelulusan siswa secara otomatis?',
              'Mengapa jejak digital kita di internet sulit dihapus sepenuhnya?',
            ],
            lkpdFocus: 'Analisis data menggunakan formula IF dan studi kasus pengelolaan jejak digital aman.',
          },
        ],
      },
      '9': {
        Ganjil: [
          {
            topic: 'Berpikir Komputasional (Struktur Data Graf & Pohon), Integrasi Konten Digital, dan Keamanan Informasi',
            initialCompetency: 'Peserta didik menguasai integrasi aplikasi perkantoran dan dasar jaringan.',
            objectives: [
              'Memodelkan jaringan jalur dan struktur hierarki menggunakan representasi graf dan pohon (tree).',
              'Membuat blog/publikasi digital atau laporan proyek terstruktur dengan tautan dan multimedia.',
              'Menerapkan autentikasi dua faktor (2FA) dan teknik mengenali phising.',
            ],
            meaningfulUnderstanding: 'Struktur data graf membantu memetakan rute peta digital hingga jaringan pertemanan secara efisien.',
            triggerQuestions: [
              'Bagaimana aplikasi peta daring dapat menemukan jalur tercepat di antara ribuan persimpangan jalan?',
              'Ciri-ciri apa yang menandakan sebuah tautan atau pesan merupakan upaya penipuan phising?',
            ],
            lkpdFocus: 'Pemodelan rute terpendek berbasis graf dan audit keamanan akun digital.',
          },
        ],
        Genap: [
          {
            topic: 'Pemrograman Terstruktur (Scratch/Python Dasar), Praktik Lintas Bidang (PLB), dan Kecerdasan Artifisial Etis',
            initialCompetency: 'Peserta didik menguasai algoritma dasar dan pengolahan data.',
            objectives: [
              'Menerjemahkan algoritma alur logika (flowchart) menjadi program interaktif dengan variabel dan array sederhana.',
              'Berkolaborasi dalam tim merancang solusi teknologi tepat guna untuk masalah sekolah (Praktik Lintas Bidang).',
              'Memahami cara kerja dasar otomasi dan pemanfaatan teknologi secara etis serta bertanggung jawab.',
            ],
            meaningfulUnderstanding: 'Kolaborasi lintas bidang menghasilkan solusi teknologi yang benar-benar bermanfaat bagi masyarakat.',
            triggerQuestions: [
              'Masalah apa di lingkungan sekolah yang bisa dipermudah dengan aplikasi atau otomasi sederhana?',
              'Bagaimana memastikan penggunaan teknologi tetap jujur dan tidak melanggar hak cipta?',
            ],
            lkpdFocus: 'Proyek tim Praktik Lintas Bidang (dokumentasi alur, purwarupa, dan presentasi karya).',
          },
        ],
      },
    },
  },
  {
    code: 'SBK',
    name: 'Seni Budaya',
    phaseOutcome:
      'Peserta didik mampu mengalami, merefleksikan, berpikir dan bekerja artistik, menciptakan, serta berdampak melalui eksplorasi unsur rupa, musik, tari, atau teater berakar pada tradisi Nusantara dan konteks kreatif masa kini.',
    pancasilaProfile: 'Kreatif; Berkebinekaan Global; Gotong Royong; Mandiri',
    facilities: 'Kertas Gambar, Alat Warna/Alat Musik Sederhana, Speaker, Ruang Praktik Seni, LCD Proyektor, LKPD',
    bibliography: 'Kemendikbudristek. Buku Panduan Guru Seni Rupa / Seni Musik / Seni Tari SMP Fase D.',
    topicsByGrade: {
      '7': {
        Ganjil: [
          {
            topic: 'Menggambar Flora, Fauna, Alam Benda serta Unsur Ragam Hias Nusantara dan Teknik Vokal Dasar',
            initialCompetency: 'Peserta didik mengenal bentuk geometris dasar dan lagu wajib/daerah populer.',
            objectives: [
              'Mengidentifikasi komposisi, proporsi, dan perspektif sederhana dalam menggambar alam benda.',
              'Menciptakan motif ragam hias Nusantara yang dipadukan pada media gambar atau kriya sederhana.',
              'Menyanyikan lagu daerah dengan teknik pernapasan diafragma dan intonasi yang tepat.',
            ],
            meaningfulUnderstanding: 'Karya seni rupa dan musik daerah merekam kekayaan alam serta nilai kearifan lokal Nusantara.',
            triggerQuestions: [
              'Mengapa proporsi dan pencahayaan (gelap-terang) membuat gambar benda terlihat lebih hidup?',
              'Bagaimana teknik pernapasan memengaruhi kestabilan suara saat bernyanyi?',
            ],
            lkpdFocus: 'Sketsa alam benda dengan arsiran gelap-terang dan praktik bernyanyi lagu daerah.',
          },
        ],
        Genap: [
          {
            topic: 'Desain Tipografi/Poster Kreatif dan Ansambel Musik Sederhana serta Gerak Tari Tradisi',
            initialCompetency: 'Peserta didik menguasai unsur garis, warna, dan ketukan irama dasar.',
            objectives: [
              'Merancang tipografi dan tata letak poster bertema budaya atau lingkungan dengan harmonisasi warna.',
              'Memainkan pola ritmis dan melodi sederhana secara berkelompok dalam ansambel musik.',
              'Mengapresiasi makna simbolik gerak tari tradisional Indonesia.',
            ],
            meaningfulUnderstanding: 'Harmoni visual dan musikal tercipta ketika setiap unsur berpadu secara seimbang.',
            triggerQuestions: [
              'Bagaimana memilih kombinasi warna agar pesan pada poster terbaca jelas dari kejauhan?',
              'Mengapa kekompakan tempo sangat penting saat bermain musik bersama?',
            ],
            lkpdFocus: 'Pembuatan karya poster manual/digital dan latihan ansambel ritmis kelas.',
          },
        ],
      },
      '8': {
        Ganjil: [
          {
            topic: 'Menggambar Ilustrasi & Perspektif serta Apresiasi Lagu Daerah Nusantara',
            initialCompetency: 'Peserta didik mampu menggambar bentuk dasar dan membaca notasi angka sederhana.',
            objectives: [
              'Menerapkan prinsip titik hilang dalam menggambar perspektif ruang/arsitektur sederhana.',
              'Membuat gambar ilustrasi cerita yang komunikatif dan ekspresif.',
              'Menyanyikan atau mengiringi lagu daerah Nusantara dengan dinamika dan ekspresi yang sesuai.',
            ],
            meaningfulUnderstanding: 'Gambar ilustrasi dan musik tradisi memperkuat penyampaian pesan dan emosi budaya.',
            triggerQuestions: [
              'Bagaimana aturan garis perspektif membuat jalan atau bangunan tampak menjauh?',
              'Apa ciri khas tangga nada pentatonis pada lagu-lagu daerah di Indonesia?',
            ],
            lkpdFocus: 'Gambar perspektif satu titik hilang dan praktik penyajian lagu daerah.',
          },
        ],
        Genap: [
          {
            topic: 'Seni Grafis Cetak Sederhana, Tata Panggung, dan Kreasi Tari Berkelompok',
            initialCompetency: 'Peserta didik mengenal prinsip komposisi desain.',
            objectives: [
              'Membuat karya seni cetak tinggi/stensil sederhana menggunakan bahan aman di sekitar.',
              'Merancang pola lantai dan gerak tari kreasi baru berbasis ragam gerak tradisi.',
              'Melaksanakan pameran atau pergelaran mini karya seni kelas secara kolaboratif.',
            ],
            meaningfulUnderstanding: 'Pameran dan pergelaran melatih rasa percaya diri, tanggung jawab tim, dan apresiasi seni.',
            triggerQuestions: [
              'Bagaimana cara merancang pola lantai agar panggung terlihat dinamis?',
              'Apa perbedaan teknik cetak tinggi dengan teknik menggambar langsung?',
            ],
            lkpdFocus: 'Proyek cetak stensil sederhana dan desain pola lantai tari kelompok.',
          },
        ],
      },
      '9': {
        Ganjil: [
          {
            topic: 'Seni Lukis, Seni Patung Kontemporer, dan Aransemen Vokal Grup/Musik Modern',
            initialCompetency: 'Peserta didik menguasai teknik pewarnaan dan dasar ritme musik.',
            objectives: [
              'Mengeksplorasi gaya dan teknik berkarya seni lukis atau patung menggunakan bahan lunak/daur ulang.',
              'Menyusun aransemen sederhana lagu populer/daerah dalam format vokal grup atau ansambel.',
              'Merefleksikan gagasan artistik di balik karya yang diciptakan.',
            ],
            meaningfulUnderstanding: 'Seni kontemporer memberi ruang ekspresi personal atas isu sosial dan lingkungan masa kini.',
            triggerQuestions: [
              'Bagaimana seorang seniman menuangkan pesan sosial ke dalam sebuah lukisan atau karya tiga dimensi?',
              'Bagaimana pembagian suara (suara 1, 2, 3) menciptakan harmoni dalam vokal grup?',
            ],
            lkpdFocus: 'Karya lukis/patung bertema lingkungan dan latihan aransemen vokal grup.',
          },
        ],
        Genap: [
          {
            topic: 'Manajemen Pameran Seni Rupa dan Pertunjukan Karya Terpadu SMP',
            initialCompetency: 'Peserta didik memiliki portofolio karya seni dari kelas 7–9.',
            objectives: [
              'Menyusun kurasi karya terbaik untuk dipamerkan dalam pameran akhir tahun sekolah.',
              'Merencanakan kepanitiaan, tata ruang pameran/pentas, serta katalog karya seni.',
              'Mempresentasikan dan mengevaluasi hasil pameran/pertunjukan secara objektif.',
            ],
            meaningfulUnderstanding: 'Manajemen pameran mengajarkan kepemimpinan, estetika penyajian, dan penghargaan terhadap karya orang lain.',
            triggerQuestions: [
              'Bagaimana menata alur pengunjung pameran agar setiap karya dapat diapresiasi dengan nyaman?',
              'Mengapa penulisan keterangan karya (katalog) penting dalam sebuah pameran seni?',
            ],
            lkpdFocus: 'Proposal mini pameran seni kelas, label katalog karya, dan lembar apresiasi pengunjung.',
          },
        ],
      },
    },
  },
  {
    code: 'PKY',
    name: 'Prakarya',
    phaseOutcome:
      'Peserta didik mampu mengeksplorasi, merencanakan, membuat, dan mengevaluasi produk kerajinan, rekayasa, budidaya, atau pengolahan pangan/nonpangan berbasis potensi bahan alam maupun bahan daur ulang lokal dengan nilai guna dan nilai ekonomis.',
    pancasilaProfile: 'Kreatif; Mandiri; Gotong Royong; Bernalar Kritis',
    facilities: 'Alat Potong/Ukur Aman, Bahan Alam/Limbah Bersih, Alat Memasak/Budidaya Sekolah, LCD Proyektor, LKPD',
    bibliography: 'Kemendikbudristek. Buku Panduan Guru Prakarya (Kerajinan, Pengolahan, Rekayasa, Budidaya) SMP Fase D.',
    topicsByGrade: {
      '7': {
        Ganjil: [
          {
            topic: 'Kerajinan Bahan Serat & Tekstil serta Pengolahan Pangan Buah dan Sayur Segar',
            initialCompetency: 'Peserta didik mengenal jenis bahan alam di sekitar rumah.',
            objectives: [
              'Mengidentifikasi karakteristik serat alam (eceng gondok, pandan, sabut kelapa) atau bahan tekstil.',
              'Merancang dan membuat produk kerajinan tangan sederhana yang fungsional serta rapi.',
              'Membuat olahan minuman atau makanan sehat berbahan buah/sayur lokal dengan memperhatikan higiene.',
            ],
            meaningfulUnderstanding: 'Kreativitas mengolah bahan alam sekitar mampu menciptakan produk bermanfaat sekaligus peluang usaha.',
            triggerQuestions: [
              'Bahan alam apa di daerah kita yang sering terbuang padahal bisa diolah menjadi kerajinan bernilai jual?',
              'Mengapa kebersihan alat dan bahan sangat menentukan mutu produk olahan pangan?',
            ],
            lkpdFocus: 'Desain sketsa produk kerajinan dan lembar perencanaan biaya serta langkah pembuatan.',
          },
        ],
        Genap: [
          {
            topic: 'Budidaya Tanaman Sayuran/Obat Keluarga dan Rekayasa Miniatur Konstruksi Jembatan',
            initialCompetency: 'Peserta didik mengenal cara menanam biji dan menyusun struktur kertas/stik.',
            objectives: [
              'Mempraktikkan persiapan media tanam, penyemaian, dan pemeliharaan tanaman sayuran/toga di polibag.',
              'Merancang miniatur konstruksi kokoh menggunakan stik es krim/bambu dengan prinsip segitiga struktural.',
              'Mengevaluasi kekuatan dan estetika hasil produk rekayasa maupun budidaya.',
            ],
            meaningfulUnderstanding: 'Ketekunan merawat tanaman dan ketelitian merancang struktur menghasilkan karya yang tangguh dan berguna.',
            triggerQuestions: [
              'Bagaimana memanfaatkan lahan sempit di rumah/sekolah untuk menanam sayuran sehat?',
              'Mengapa bentuk segitiga banyak dipakai pada rangka jembatan agar tidak mudah roboh?',
            ],
            lkpdFocus: 'Jurnal pertumbuhan tanaman polibag dan uji beban miniatur jembatan.',
          },
        ],
      },
      '8': {
        Ganjil: [
          {
            topic: 'Kerajinan Bahan Lunak & Limbah Anorganik serta Pengolahan Serealia dan Umbi-Umbian',
            initialCompetency: 'Peserta didik menguasai teknik dasar membentuk dan mengemas produk.',
            objectives: [
              'Membuat produk kerajinan bernilai guna dari limbah plastik/kardus/kaleng atau bahan lunak.',
              'Mengolah bahan serealia/umbi lokal menjadi camilan sehat bernilai jual dengan kemasan menarik.',
              'Menghitung harga pokok produksi sederhana untuk produk prakarya.',
            ],
            meaningfulUnderstanding: 'Daur ulang limbah menjadi produk kreatif membantu mengurangi sampah sekaligus melatih jiwa wirausaha.',
            triggerQuestions: [
              'Bagaimana cara mengubah botol plastik atau kardus bekas menjadi barang yang tahan lama dan estetik?',
              'Apa peran kemasan dan label dalam meningkatkan daya tarik sebuah produk kuliner?',
            ],
            lkpdFocus: 'Prototipe produk kerajinan limbah dan perhitungan harga jual sederhana.',
          },
        ],
        Genap: [
          {
            topic: 'Rekayasa Penjernihan Air Sederhana dan Budidaya Tanaman Hias/Ikan Hias',
            initialCompetency: 'Peserta didik memahami sifat bahan penyaring alami.',
            objectives: [
              'Merancang alat penjernih air sederhana menggunakan lapisan kerikil, pasir kuarsa, arang aktif, dan ijuk.',
              'Menjelaskan teknik pemeliharaan tanaman hias atau ikan hias yang ramah lingkungan.',
              'Menguji kejernihan air hasil penyaringan serta mengevaluasi efektivitas susunan bahan.',
            ],
            meaningfulUnderstanding: 'Rekayasa sederhana berbasis bahan alam memberi solusi praktis untuk kebutuhan air bersih.',
            triggerQuestions: [
              'Mengapa arang aktif mampu menyerap bau dan warna pada air keruh?',
              'Bagaimana urutan lapisan penyaring yang paling efektif dalam alat penjernih air?',
            ],
            lkpdFocus: 'Laporan uji coba alat penjernih air buatan kelompok dan rancangan kemasan produk.',
          },
        ],
      },
      '9': {
        Ganjil: [
          {
            topic: 'Kerajinan Bahan Keras (Kayu/Bambu/Logam) dan Rekayasa Kelistrikan Sederhana',
            initialCompetency: 'Peserta didik memahami penggunaan alat keselamatan kerja prakarya.',
            objectives: [
              'Merancang dan membuat kerajinan berbasis bahan keras alam maupun buatan dengan teknik sambung/finishing rapi.',
              'Merakit rangkaian kelistrikan sederhana atau lampu hias hemat energi untuk kebutuhan rumah tangga.',
              'Menerapkan prinsip K3 (Keselamatan dan Kesehatan Kerja) selama praktik pembuatan produk.',
            ],
            meaningfulUnderstanding: 'Ketelitian teknik sambung dan penerapan K3 menjamin kualitas karya serta keamanan pembuatnya.',
            triggerQuestions: [
              'Mengapa tahap pengamplasan dan pelapisan (finishing) sangat menentukan keawetan kerajinan kayu/bambu?',
              'Aturan keselamatan apa yang wajib dipatuhi saat bekerja dengan alat potong dan listrik?',
            ],
            lkpdFocus: 'Gambar kerja produk bahan keras/lampu hias dan daftar periksa keselamatan kerja.',
          },
        ],
        Genap: [
          {
            topic: 'Pengolahan Pangan Lokal Siap Saji & Kewirausahaan Produk Kreatif Sekolah',
            initialCompetency: 'Peserta didik menguasai perhitungan biaya produksi dasar.',
            objectives: [
              'Mengembangkan produk olahan pangan lokal atau kerajinan inovatif siap dipasarkan.',
              'Menyusun strategi pemasaran produk kreatif secara luring maupun daring melalui bazar sekolah.',
              'Mengevaluasi umpan balik konsumen dan laporan laba-rugi sederhana.',
            ],
            meaningfulUnderstanding: 'Prakarya melatih kemandirian berkarya dari tahap ide, produksi, pengemasan, hingga pemasaran.',
            triggerQuestions: [
              'Bagaimana menentukan harga jual yang adil sekaligus menarik bagi pembeli?',
              'Informasi apa yang wajib tercantum pada label kemasan makanan?',
            ],
            lkpdFocus: 'Proposal mini bazar kewirausahaan siswa dan catatan evaluasi hasil penjualan.',
          },
        ],
      },
    },
  },
  {
    code: 'MULOK',
    name: 'Bahasa Daerah / Muatan Lokal',
    phaseOutcome:
      'Peserta didik mampu menyimak, berbicara, membaca, dan menulis teks lisan maupun tulisan berbahasa daerah dengan unggah-ungguh/kesantunan bahasa yang baik, serta mengapresiasi sastra dan budaya kearifan lokal daerah.',
    pancasilaProfile: 'Berkebinekaan Global; Berakhlak Mulia; Kreatif',
    facilities: 'Teks Cerita Rakyat/Aksara Daerah, Kamus Bahasa Daerah, Audio Pelafalan, LCD Proyektor, LKPD',
    bibliography: 'Dinas Pendidikan Daerah & Kemendikbudristek. Buku Muatan Lokal Bahasa & Sastra Daerah SMP.',
    topicsByGrade: {
      '7': {
        Ganjil: [
          {
            topic: 'Unggah-Ungguh/Kesantunan Berbahasa Daerah dan Teks Cerita Rakyat Setempat',
            initialCompetency: 'Peserta didik mengenal kosakata sapaan dasar dalam bahasa daerah.',
            objectives: [
              'Membedakan ragam bahasa santun (halus/krama) dan ragam akrab saat berbicara dengan orang tua/guru.',
              'Mengidentifikasi tokoh, latar, dan nilai moral dalam cerita rakyat daerah setempat.',
              'Mempraktikkan dialog santun berbahasa daerah secara berpasangan.',
            ],
            meaningfulUnderstanding: 'Kesantunan berbahasa daerah mencerminkan penghormatan terhadap sesama dan keluhuran budaya.',
            triggerQuestions: [
              'Mengapa penting memilih kata yang santun saat berbicara dengan guru atau orang yang lebih tua?',
              'Pesan kebaikan apa yang diwariskan oleh cerita rakyat dari daerah kita?',
            ],
            lkpdFocus: 'Latihan alih ragam kalimat santun dan ringkasan nilai moral cerita rakyat.',
          },
        ],
        Genap: [
          {
            topic: 'Membaca dan Menulis Aksara Daerah serta Tembang/Puisi Tradisional',
            initialCompetency: 'Peserta didik mengenal bunyi vokal dan konsonan dasar bahasa daerah.',
            objectives: [
              'Mengenali huruf dasar dan sandangan/tanda baca pada aksara daerah.',
              'Menyalin kata dan kalimat sederhana ke dalam aksara daerah dengan benar.',
              'Menemukan pesan kebijaksanaan dalam tembang atau puisi tradisional daerah.',
            ],
            meaningfulUnderstanding: 'Menguasai aksara dan tembang daerah menjaga warisan intelektual leluhur tetap lestari.',
            triggerQuestions: [
              'Di mana saja kita masih dapat menjumpai penggunaan aksara daerah di ruang publik saat ini?',
              'Bagaimana cara mudah mengingat bentuk pasangan atau sandangan aksara daerah?',
            ],
            lkpdFocus: 'Lembar latihan menulis aksara daerah dan analisis arti syair tembang tradisional.',
          },
        ],
      },
      '8': {
        Ganjil: [
          {
            topic: 'Teks Warta/Berita Daerah, Upacara Adat Lokal, dan Paribasan/Peribahasa Daerah',
            initialCompetency: 'Peserta didik memahami struktur dialog sopan bahasa daerah.',
            objectives: [
              'Menjelaskan makna filosofis peribahasa atau ungkapan tradisional daerah.',
              'Mendeskripsikan nilai gotong royong dalam tradisi/upacara adat masyarakat lokal.',
              'Membacakan warta atau laporan kegiatan berbahasa daerah dengan pelafalan yang jelas.',
            ],
            meaningfulUnderstanding: 'Peribahasa dan adat istiadat menyimpan kearifan lokal tentang hidup rukun dan bijaksana.',
            triggerQuestions: [
              'Peribahasa daerah apa yang sering kamu dengar dari orang tua dan apa maknanya?',
              'Bagaimana cara generasi muda melestarikan tradisi lokal agar tetap menarik?',
            ],
            lkpdFocus: 'Kamus mini peribahasa daerah bergambar dan naskah warta pendek sekolah.',
          },
        ],
        Genap: [
          {
            topic: 'Teks Wawancara Berbahasa Daerah dan Seni Pertunjukan Tradisi Lokal',
            initialCompetency: 'Peserta didik mampu menyusun kalimat tanya santun.',
            objectives: [
              'Menyusun daftar pertanyaan wawancara menggunakan bahasa daerah yang santun.',
              'Melakukan wawancara dengan tokoh masyarakat/perajin/guru tentang pelestarian budaya lokal.',
              'Menyajikan laporan hasil wawancara dalam bentuk tulisan atau presentasi singkat.',
            ],
            meaningfulUnderstanding: 'Wawancara melatih keberanian berkomunikasi santun sekaligus menggali pengetahuan budaya langsung dari sumbernya.',
            triggerQuestions: [
              'Bagaimana tata cara membuka dan menutup wawancara dengan narasumber yang lebih tua?',
              'Pertanyaan apa yang tepat untuk menggali sejarah kesenian tradisional daerah?',
            ],
            lkpdFocus: 'Panduan wawancara santun berbahasa daerah dan laporan singkat hasil wawancara.',
          },
        ],
      },
      '9': {
        Ganjil: [
          {
            topic: 'Teks Pidato (Sesorah) Berbahasa Daerah dan Drama/Sandiwara Rakyat',
            initialCompetency: 'Peserta didik menguasai ragam bahasa halus dalam percakapan formal.',
            objectives: [
              'Menyusun kerangka pidato berbahasa daerah untuk acara resmi sekolah (pembukaan, isi, penutup).',
              'Mempraktikkan pidato singkat berbahasa daerah dengan intonasi dan sikap yang berwibawa.',
              'Mengekspresikan watak tokoh dalam naskah drama pendek bernuansa lokal.',
            ],
            meaningfulUnderstanding: 'Keterampilan berpidato dalam bahasa daerah melatih kepemimpinan yang berakar pada budaya santun.',
            triggerQuestions: [
              'Mengapa pembawa acara atau pemimpin upacara adat memerlukan struktur bahasa yang runtut dan halus?',
              'Bagaimana ekspresi wajah dan intonasi membantu menyampaikan amanat cerita drama?',
            ],
            lkpdFocus: 'Naskah pidato acara perpisahan/kebudayaan sekolah dan latihan praktik pidato.',
          },
        ],
        Genap: [
          {
            topic: 'Teks Pranatacara/MC Acara Sekolah dan Proyek Pelestarian Budaya Digital',
            initialCompetency: 'Peserta didik mampu menyusun teks pidato sederhana berbahasa daerah.',
            objectives: [
              'Merancang teks pembawa acara (MC) kegiatan sekolah dengan bahasa daerah yang komunikatif dan santun.',
              'Membuat konten digital kreatif (poster/video/buletin) bertema pelestarian bahasa dan aksara daerah.',
              'Merefleksikan pentingnya menjaga identitas budaya daerah di tengah arus globalisasi.',
            ],
            meaningfulUnderstanding: 'Memadukan bahasa daerah dengan media digital menjadikan kearifan lokal tetap hidup bagi generasi muda.',
            triggerQuestions: [
              'Bagaimana teknologi digital dapat dimanfaatkan untuk memperkenalkan bahasa daerah ke generasi muda?',
              'Apa perbedaan susunan tugas pembawa acara (MC) dengan pembicara utama?',
            ],
            lkpdFocus: 'Susunan teks MC kegiatan sekolah dan buletin digital aksara/budaya daerah.',
          },
        ],
      },
    },
  },
];

export function findMatchingSubjectTemplate(subjectName: string): SmpSubjectTemplate {
  const clean = subjectName.trim().toLowerCase();
  const exact = SMP_KURIKULUM_MERDEKA_SUBJECTS.find(
    (s) => s.name.toLowerCase() === clean || s.code.toLowerCase() === clean
  );
  if (exact) return exact;

  const partial = SMP_KURIKULUM_MERDEKA_SUBJECTS.find((s) => {
    const sLower = s.name.toLowerCase();
    return (
      clean.includes(sLower) ||
      sLower.includes(clean) ||
      (clean.includes('agama') && s.code === 'PAI') ||
      ((clean.includes('pancasila') || clean.includes('ppkn') || clean.includes('pkn')) && s.code === 'PPKN') ||
      (clean.includes('indonesia') && s.code === 'BIND') ||
      ((clean.includes('matematika') || clean.includes('mtk')) && s.code === 'MTK') ||
      ((clean.includes('ipa') || clean.includes('alam') || clean.includes('biologi') || clean.includes('fisika')) && s.code === 'IPA') ||
      ((clean.includes('ips') || clean.includes('sosial') || clean.includes('sejarah') || clean.includes('ekonomi')) && s.code === 'IPS') ||
      ((clean.includes('inggris') || clean.includes('english')) && s.code === 'BING') ||
      ((clean.includes('pjok') || clean.includes('olahraga') || clean.includes('penjas')) && s.code === 'PJOK') ||
      ((clean.includes('informatika') || clean.includes('tik') || clean.includes('komputer')) && s.code === 'INF') ||
      ((clean.includes('seni') || clean.includes('musik') || clean.includes('tari') || clean.includes('rupa')) && s.code === 'SBK') ||
      (clean.includes('prakarya') && s.code === 'PKY') ||
      ((clean.includes('daerah') || clean.includes('jawa') || clean.includes('sunda') || clean.includes('mulok')) && s.code === 'MULOK')
    );
  });
  if (partial) return partial;

  // Custom subject fallback using authentic Kurikulum Merdeka Fase D structure
  return {
    code: 'MAPEL',
    name: subjectName.trim() || 'Mata Pelajaran Pilihan',
    phaseOutcome: `Pada akhir Fase D, peserta didik mampu memahami konsep fundamental, menganalisis permasalahan kontekstual, dan menghasilkan karya atau solusi aplikatif pada mata pelajaran ${subjectName.trim() || 'terkait'} secara mandiri dan kolaboratif.`,
    pancasilaProfile: 'Bernalar Kritis; Kreatif; Mandiri; Gotong Royong',
    facilities: 'Buku Referensi Mata Pelajaran, LCD Proyektor, Papan Tulis, LKPD, Alat Peraga Kontekstual',
    bibliography: `Kemendikbudristek. Panduan Pembelajaran dan Asesmen Kurikulum Merdeka SMP/MTs (Fase D) & Modul ${subjectName.trim() || 'Sekolah'}.`,
    topicsByGrade: {
      '7': {
        Ganjil: [
          {
            topic: `Konsep Dasar dan Eksplorasi Kontekstual ${subjectName.trim() || 'Materi Pokok'}`,
            initialCompetency: 'Peserta didik memiliki pengetahuan awal dasar sesuai pengamatan lingkungan sekitar.',
            objectives: [
              `Mengidentifikasi konsep inti dan ruang lingkup materi ${subjectName.trim() || 'pembelajaran'} dengan tepat.`,
              'Menganalisis penerapannya dalam permasalahan nyata di lingkungan sekolah dan keluarga.',
              'Menyajikan hasil diskusi dan karya sederhana secara sistematis.',
            ],
            meaningfulUnderstanding: `Penguasaan konsep dasar ${subjectName.trim() || 'materi'} membantu peserta didik berpikir terstruktur dan kreatif.`,
            triggerQuestions: [
              `Mengapa pemahaman ${subjectName.trim() || 'materi ini'} penting dalam kehidupan sehari-hari?`,
              'Bagaimana cara kita menerapkan pengetahuan ini untuk menyelesaikan tantangan di sekitar kita?',
            ],
            lkpdFocus: `Lembar eksplorasi konsep, latihan terbimbing, dan proyek mini ${subjectName.trim() || 'kelas'}.`,
          },
        ],
        Genap: [
          {
            topic: `Penerapan dan Kolaborasi Proyek ${subjectName.trim() || 'Materi Lanjutan'}`,
            initialCompetency: 'Peserta didik memahami konsep dasar semester ganjil.',
            objectives: [
              `Mengembangkan keterampilan analisis dan pemecahan masalah pada topik ${subjectName.trim() || 'lanjutan'}.`,
              'Berkolaborasi dalam kelompok untuk merancang proyek aplikatif.',
              'Mempresentasikan hasil proyek dengan percaya diri.',
            ],
            meaningfulUnderstanding: 'Pembelajaran kolaboratif melatih kemampuan bernalar kritis dan komunikasi efektif.',
            triggerQuestions: [
              'Bagaimana mengaitkan materi ini dengan tantangan nyata di masyarakat?',
              'Strategi apa yang paling efektif untuk menyelesaikan proyek kelompok tepat waktu?',
            ],
            lkpdFocus: 'Panduan proyek kelompok, rubrik presentasi, dan refleksi belajar.',
          },
        ],
      },
      '8': {
        Ganjil: [
          {
            topic: `Analisis Mendalam dan Studi Kasus ${subjectName.trim() || 'Materi Kelas VIII'}`,
            initialCompetency: 'Peserta didik telah menguasai capaian pembelajaran awal Fase D di kelas VII.',
            objectives: [
              `Menganalisis keterkaitan antarkonsep dalam mata pelajaran ${subjectName.trim() || 'terkait'}.`,
              'Mengevaluasi studi kasus nyata menggunakan data atau argumen yang logis.',
              'Menghasilkan laporan atau produk kreatif sebagai wujud pemahaman.',
            ],
            meaningfulUnderstanding: 'Kemampuan menganalisis studi kasus membekali peserta didik keterampilan berpikir tingkat tinggi.',
            triggerQuestions: [
              'Faktor apa saja yang memengaruhi keberhasilan penerapan konsep ini di lapangan?',
              'Bagaimana membuktikan kebenaran suatu gagasan melalui pengamatan?',
            ],
            lkpdFocus: 'Lembar analisis studi kasus dan rubrik penilaian produk.',
          },
        ],
        Genap: [
          {
            topic: `Inovasi dan Pengembangan Karya ${subjectName.trim() || 'Materi Kelas VIII'}`,
            initialCompetency: 'Peserta didik mampu menyusun laporan analisis sederhana.',
            objectives: [
              'Merancang inovasi sederhana berdasarkan konsep yang dipelajari.',
              'Menguji dan memperbaiki rancangan berdasarkan umpan balik teman dan guru.',
              'Menunjukkan kemandirian serta tanggung jawab selama proses belajar.',
            ],
            meaningfulUnderstanding: 'Inovasi muncul ketika pengetahuan dipadukan dengan kepedulian terhadap solusi sekitar.',
            triggerQuestions: [
              'Perbaikan apa yang dapat dilakukan dari rancangan awal kelompokmu?',
              'Bagaimana menyampaikan hasil inovasi secara menarik?',
            ],
            lkpdFocus: 'Jurnal proses perancangan karya dan lembar evaluasi sejawat.',
          },
        ],
      },
      '9': {
        Ganjil: [
          {
            topic: `Sintesis Konsep dan Pemecahan Masalah Kompleks ${subjectName.trim() || 'Materi Kelas IX'}`,
            initialCompetency: 'Peserta didik menguasai keterampilan analisis tingkat menengah Fase D.',
            objectives: [
              'Mengintegrasikan berbagai konsep Fase D untuk memecahkan permasalahan kontekstual.',
              'Menyusun argumen berbasis bukti secara kritis dan runtut.',
              'Mempresentasikan solusi lintas konteks dengan bahasa yang jelas.',
            ],
            meaningfulUnderstanding: 'Kemampuan menyintesis berbagai konsep mempersiapkan peserta didik menuju jenjang pendidikan lanjut.',
            triggerQuestions: [
              'Bagaimana keterkaitan antara materi kelas VII, VIII, dan IX dalam menyelesaikan persoalan ini?',
              'Bukti apa yang paling kuat untuk mendukung kesimpulanmu?',
            ],
            lkpdFocus: 'Soal pemecahan masalah berbasis HOTS dan panduan diskusi panel.',
          },
        ],
        Genap: [
          {
            topic: `Proyek Akhir Fase D dan Refleksi Penguasaan ${subjectName.trim() || 'Materi SMP'}`,
            initialCompetency: 'Peserta didik siap menunjukkan portofolio kompetensi Fase D.',
            objectives: [
              'Menyelesaikan proyek akhir yang memadukan pengetahuan, keterampilan, dan karakter Pelajar Pancasila.',
              'Melakukan refleksi capaian pembelajaran untuk persiapan jenjang SMA/SMK.',
              'Menunjukkan sikap jujur, kolaboratif, dan percaya diri.',
            ],
            meaningfulUnderstanding: 'Kematangan kompetensi Fase D menjadi bekal kokoh untuk tantangan akademik berikutnya.',
            triggerQuestions: [
              'Keterampilan paling berharga apa yang telah kamu kuasai selama belajar di jenjang SMP?',
              'Bagaimana rencana tindak lanjutmu untuk mengembangkan potensi diri di jenjang berikutnya?',
            ],
            lkpdFocus: 'Portofolio proyek akhir dan lembar refleksi kesiapan kelulusan Fase D.',
          },
        ],
      },
    },
  };
}

function buildModelActivities(model: string, topic: string, duration: string): string {
  const pendahuluan =
    '1. Pendahuluan (15 Menit)\n' +
    '- Guru membuka pembelajaran dengan salam, doa bersama, dan mengecek kehadiran serta kesiapan fisik dan psikis peserta didik.\n' +
    `- Apersepsi: Guru mengaitkan pengetahuan awal peserta didik dengan topik "${topic}".\n` +
    '- Motivasi & Tujuan: Guru menyampaikan pertanyaan pemantik, tujuan pembelajaran, serta alur asesmen yang akan dilakukan.';

  let inti = '';
  if (model.includes('Project Based Learning')) {
    inti =
      '2. Kegiatan Inti — Sintaks Project Based Learning (PjBL)\n' +
      `- Pertanyaan Mendasar: Peserta didik mengamati stimulus masalah nyata terkait "${topic}" dan merumuskan tantangan proyek.\n` +
      '- Mendesain Perencanaan Proyek: Kelompok kecil (4–5 orang) menentukan pembagian peran, alat/bahan, dan jadwal penyelesaian proyek.\n' +
      '- Menyusun Jadwal & Pelaksanaan: Peserta didik mengerjakan produk/karya proyek sementara guru memantau kemajuan dan memberi bimbingan.\n' +
      '- Menguji Hasil & Presentasi: Setiap kelompok memamerkan/mempresentasikan hasil karya untuk ditanggapi kelompok lain.\n' +
      '- Evaluasi Pengalaman: Guru dan peserta didik mengevaluasi proses pengerjaan proyek.';
  } else if (model.includes('Discovery Learning')) {
    inti =
      '2. Kegiatan Inti — Sintaks Discovery Learning\n' +
      `- Pemberian Rangsangan (Stimulation): Guru menampilkan media/fenomena kontekstual mengenai "${topic}".\n` +
      '- Identifikasi Masalah (Problem Statement): Peserta didik merumuskan pertanyaan atau dugaan sementara.\n' +
      '- Pengumpulan Data (Data Collection): Peserta didik membaca sumber belajar, melakukan pengamatan/eksperimen, dan mengisi LKPD.\n' +
      '- Pengolahan Data & Pembuktian: Kelompok mengolah temuan dan membandingkannya dengan teori pada buku pegangan.\n' +
      '- Menarik Simpulan (Generalization): Perwakilan kelompok memaparkan kesimpulan yang dikuatkan oleh guru.';
  } else if (model.includes('Inquiry Learning')) {
    inti =
      '2. Kegiatan Inti — Sintaks Inquiry Learning\n' +
      `- Orientasi & Merumuskan Masalah: Peserta didik menelaah fenomena terkait "${topic}" dan menyusun rumusan masalah.\n` +
      '- Merumuskan Hipotesis: Peserta didik mengajukan jawaban sementara berdasarkan pengetahuan awal.\n' +
      '- Mengumpulkan & Menguji Data: Peserta didik melakukan penyelidikan terarah melalui literatur maupun praktik langsung.\n' +
      '- Merumuskan Kesimpulan: Peserta didik mempresentasikan hasil pembuktian hipotesis di hadapan kelas.';
  } else if (model.includes('Cooperative Learning')) {
    inti =
      '2. Kegiatan Inti — Sintaks Cooperative Learning\n' +
      `- Penyampaian Tujuan & Informasi: Guru menjelaskan konsep inti "${topic}" secara singkat.\n` +
      '- Pengorganisasian Kelompok Heterogen: Peserta didik dibagi ke dalam kelompok kolaboratif dan menerima lembar tugas berbeda/berpasangan.\n' +
      '- Bimbingan Bekerja & Belajar: Setiap anggota saling berbagi pemahaman (tutor sebaya) untuk menuntaskan LKPD.\n' +
      '- Evaluasi & Penghargaan Kelompok: Kelompok mempresentasikan hasil diskusi dan memperoleh umpan balik konstruktif.';
  } else {
    inti =
      '2. Kegiatan Inti — Sintaks Problem Based Learning (PBL)\n' +
      `- Orientasi pada Masalah: Peserta didik mengamati studi kasus nyata mengenai "${topic}".\n` +
      '- Mengorganisasi Peserta Didik: Guru membagi kelompok heterogen dan membagikan LKPD untuk penyelidikan.\n' +
      '- Membimbing Penyelidikan: Peserta didik mencari data, berdiskusi, dan merumuskan alternatif solusi secara kolaboratif.\n' +
      '- Mengembangkan & Menyajikan Hasil: Kelompok menyajikan solusi permasalahan melalui presentasi kelas.\n' +
      '- Menganalisis & Mengevaluasi Pemecahan Masalah: Guru mengklarifikasi konsep esensial dan memberi penguatan.';
  }

  const penutup =
    `3. Penutup (10 Menit · Total Alokasi ${duration})\n` +
    '- Peserta didik bersama guru menyimpulkan poin-poin penting pembelajaran hari ini.\n' +
    '- Guru memberikan asesmen formatif singkat (kuis/refleksi) dan umpan balik.\n' +
    '- Guru menyampaikan informasi materi pertemuan berikutnya serta menutup kegiatan dengan doa dan salam.';

  return `${pendahuluan}\n\n${inti}\n\n${penutup}`;
}

export interface GenerateModuleParams {
  subjectName: string;
  grade: '7' | '8' | '9';
  className?: string;
  semester: 'Ganjil' | 'Genap';
  academicYear?: string;
  teacherName?: string;
  teacherId?: number | null;
  learningModel?: string;
  duration?: string;
  customTopic?: string;
}

export function generateSingleModulAjar(params: GenerateModuleParams): Omit<TeachingModule, 'id'> {
  const template = findMatchingSubjectTemplate(params.subjectName);
  const gradeTopics = template.topicsByGrade[params.grade][params.semester];
  const baseTopic = gradeTopics[0];
  const topic = params.customTopic?.trim() ? params.customTopic.trim() : baseTopic.topic;
  const duration = params.duration?.trim() || '2 x 40 Menit (1 Pertemuan)';
  const learningModel = params.learningModel?.trim() || LEARNING_MODELS[0];
  const className = params.className?.trim() || `${params.grade}A`;

  return {
    teacher_id: params.teacherId ?? null,
    teacher_name: params.teacherName?.trim() || 'Guru Mata Pelajaran',
    subject_name: params.subjectName.trim() || template.name,
    grade: params.grade,
    class_name: className,
    semester: params.semester,
    academic_year: params.academicYear?.trim() || '2025/2026',
    title: `Modul Ajar ${params.subjectName.trim() || template.name} — ${topic}`,
    topic,
    duration,
    phase: `Fase D (Kelas ${params.grade} SMP)`,
    learning_model: learningModel,
    pancasila_profile: template.pancasilaProfile,
    initial_competency: baseTopic.initialCompetency,
    facilities: template.facilities,
    target_students: 'Peserta didik reguler/tipikal (umum, tidak ada kesulitan berarti dalam mencerna dan memahami materi ajar)',
    learning_outcome: template.phaseOutcome,
    learning_objectives: baseTopic.objectives.map((o, idx) => `${idx + 1}. ${o}`).join('\n'),
    meaningful_understanding: baseTopic.meaningfulUnderstanding,
    trigger_questions: baseTopic.triggerQuestions.map((q, idx) => `${idx + 1}. ${q}`).join('\n'),
    learning_activities: buildModelActivities(learningModel, topic, duration),
    assessment:
      '• Asesmen Diagnostik (Awal): Pertanyaan lisan/pemetaan kesiapan belajar sebelum materi inti.\n' +
      '• Asesmen Formatif (Proses): Observasi keaktifan diskusi kelompok, unjuk kerja, dan ketuntasan LKPD.\n' +
      '• Asesmen Sumatif (Akhir): Tes tertulis uraian/pilihan ganda serta penilaian proyek/produk sesuai rubrik KKTP.',
    enrichment_remedial:
      '• Pengayaan: Peserta didik yang telah melampaui KKTP diberikan tugas eksplorasi soal HOTS atau menjadi tutor sebaya.\n' +
      '• Remedial: Peserta didik yang belum mencapai KKTP diberikan pendampingan terbimbing ulang pada tujuan pembelajaran esensial.',
    reflection:
      '• Refleksi Guru: Apakah alur kegiatan, media, dan diferensiasi pembelajaran sudah efektif membantu peserta didik memahami materi?\n' +
      '• Refleksi Peserta Didik: Bagian materi mana yang paling menarik, dan bagian mana yang masih memerlukan penjelasan tambahan?',
    lkpd_summary: `Lembar Kerja Peserta Didik (LKPD): ${baseTopic.lkpdFocus}`,
    bibliography: template.bibliography,
  };
}

export function generateAllSmpModules(params: {
  grade: '7' | '8' | '9';
  semester: 'Ganjil' | 'Genap';
  academicYear?: string;
  teacherName?: string;
  teacherId?: number | null;
  learningModel?: string;
  duration?: string;
  extraSubjects?: string[];
}): Array<Omit<TeachingModule, 'id'>> {
  const names = new Set<string>(SMP_KURIKULUM_MERDEKA_SUBJECTS.map((s) => s.name));
  if (Array.isArray(params.extraSubjects)) {
    for (const s of params.extraSubjects) {
      const clean = s.trim();
      if (clean) {
        // Avoid duplicating an existing standard subject under slightly different casing
        const alreadyCovered = Array.from(names).some((n) => n.toLowerCase() === clean.toLowerCase());
        if (!alreadyCovered) names.add(clean);
      }
    }
  }

  return Array.from(names).map((subjectName) =>
    generateSingleModulAjar({
      subjectName,
      grade: params.grade,
      className: `${params.grade}A`,
      semester: params.semester,
      academicYear: params.academicYear,
      teacherName: params.teacherName,
      teacherId: params.teacherId,
      learningModel: params.learningModel,
      duration: params.duration,
    })
  );
}
