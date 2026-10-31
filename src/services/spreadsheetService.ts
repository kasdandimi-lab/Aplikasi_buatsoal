/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExamPackage, ExamData, GlobalConfig, SectionConfig, SpreadsheetRow } from '../types';

const SPREADSHEET_PREFIX = 'apal_spreadsheet_rows_';
const PACKAGES_PREFIX = 'apal_exam_packages_';

// Initial sample data if user hasn't generated any yet
const getSeedPackage = (userId: string, userInstitution: string, userName: string): ExamPackage => {
  const globalConfig: GlobalConfig = {
    teacherName: userName || 'Kasdan Dimi, M.Pd.',
    institution: userInstitution || 'SMA Negeri Unggulan 1',
    educationLevel: 'SMA/MA',
    phase: 'Fase F',
    grade: 'Kelas 11',
    subject: 'Biologi & Sains Terapan',
    topic: 'Sistem Metabolisme Sel, Fotosintesis, dan Respirasi Seluler',
  };

  const sections: SectionConfig[] = [
    {
      id: 1,
      questionType: 'Pilihan Ganda',
      optionCount: '4',
      withImage: false,
      difficulties: { Mudah: true, Sedang: true, Sulit: false },
      difficultyCounts: { Mudah: 2, Sedang: 2, Sulit: 0 },
      cognitiveLevels: { C1: false, C2: true, C3: true, C4: true, C5: false, C6: false },
      totalQuestions: 4,
      selectedCognitive: ['C2', 'C3', 'C4'],
      customInstruction: 'Kaitkan dengan proses fotosintesis tumbuhan tropis.',
    },
    {
      id: 2,
      questionType: 'Uraian/Essai',
      optionCount: '4',
      withImage: false,
      difficulties: { Mudah: false, Sedang: true, Sulit: true },
      difficultyCounts: { Mudah: 0, Sedang: 1, Sulit: 1 },
      cognitiveLevels: { C1: false, C2: false, C3: false, C4: true, C5: true, C6: false },
      totalQuestions: 2,
      selectedCognitive: ['C4', 'C5'],
    },
  ];

  const data: ExamData = {
    ujian: [
      {
        judul_bagian: 'Bagian 1: Pilihan Ganda',
        tipe: 'Pilihan Ganda',
        soal: [
          {
            no: 1,
            pertanyaan: 'Reaksi terang dalam fotosintesis berlangsung di bagian kloroplas yang disebut...',
            opsi: ['Stroma', 'Grana / Tilakoid', 'Membran luar', 'Krista mitokondria'],
            kunci: 'B. Grana / Tilakoid',
            kisi_kisi: {
              materi: 'Fotosintesis',
              indikator: 'Mengidentifikasi lokasi reaksi terang kloroplas',
              level: 'C2',
            },
          },
          {
            no: 2,
            pertanyaan: 'Pada siklus Calvin (reaksi gelap), senyawa awal yang bertindak sebagai pengikat molekul CO<sub>2</sub> adalah...',
            opsi: ['Asam fosfogliserat (PGA)', 'Ribulose-1,5-bisfosfat (RuBP)', 'Glukosa murni', 'ATP Sintase'],
            kunci: 'B. Ribulose-1,5-bisfosfat (RuBP)',
            kisi_kisi: {
              materi: 'Reaksi Gelap',
              indikator: 'Menjelaskan peran RuBP pada fiksasi karbon',
              level: 'C3',
            },
          },
          {
            no: 3,
            pertanyaan: 'Seorang siswa mengamati tanaman air <i>Hydrilla verticillata</i> yang disinari matahari langsung menghasilkan gelembung gas lebih banyak dibandingkan tanaman di tempat teduh. Gas yang dihasilkan tersebut adalah...',
            opsi: ['Karbondioksida (CO<sub>2</sub>)', 'Oksigen (O<sub>2</sub>)', 'Nitrogen (N<sub>2</sub>)', 'Uap air (H<sub>2</sub>O)'],
            kunci: 'B. Oksigen (O<sub>2</sub>)',
            kisi_kisi: {
              materi: 'Percobaan Ingenhousz',
              indikator: 'Menganalisis hasil eksperimen fotosintesis',
              level: 'C4',
            },
          },
          {
            no: 4,
            pertanyaan: 'Fosforilasi siklik pada reaksi terang fotosintesis terutama menghasilkan senyawa berenergi berupa...',
            opsi: ['NADPH saja', 'ATP saja', 'Glukosa dan O<sub>2</sub>', 'ATP dan NADPH'],
            kunci: 'B. ATP saja',
            kisi_kisi: {
              materi: 'Fosforilasi Siklik',
              indikator: 'Menentukan produk fosforilasi siklik',
              level: 'C3',
            },
          },
        ],
        kisi_kisi: [
          { no: 1, materi: 'Fotosintesis', indikator: 'Mengidentifikasi lokasi reaksi terang kloroplas', level: 'C2' },
          { no: 2, materi: 'Reaksi Gelap', indikator: 'Menjelaskan peran RuBP pada fiksasi karbon', level: 'C3' },
          { no: 3, materi: 'Percobaan Ingenhousz', indikator: 'Menganalisis hasil eksperimen fotosintesis', level: 'C4' },
          { no: 4, materi: 'Fosforilasi Siklik', indikator: 'Menentukan produk fosforilasi siklik', level: 'C3' },
        ],
      },
      {
        judul_bagian: 'Bagian 2: Uraian/Essai',
        tipe: 'Uraian/Essai',
        soal: [
          {
            no: 5,
            pertanyaan: 'Jelaskan perbedaan mendasar antara respirasi aerob dan respirasi anaerob (fermentasi) ditinjau dari akseptor elektron terakhir dan jumlah ATP bersih yang dihasilkan!',
            opsi: [],
            kunci: 'Respirasi aerob menggunakan oksigen bebas (O2) sebagai akseptor elektron terakhir dan menghasilkan sekitar 30-32 ATP per molekul glukosa. Sedangkan respirasi anaerob menggunakan senyawa organik/anorganik selain O2 (misal asetaldehid/asam piruvat) dan hanya menghasilkan 2 ATP.',
            kisi_kisi: {
              materi: 'Respirasi Seluler',
              indikator: 'Membandingkan mekanisme aerob dan anaerob',
              level: 'C4',
            },
          },
          {
            no: 6,
            pertanyaan: 'Bagaimanakah dampak kenaikan suhu global terhadap laju fotosintesis pada tumbuhan C3 dibandingkan tumbuhan C4? Evaluasi implikasinya terhadap ketahanan pangan!',
            opsi: [],
            kunci: 'Pada suhu tinggi, tumbuhan C3 mengalami peningkatan fotorespirasi karena enzim Rubisco cenderung mengikat O2 daripada CO2, menurunkan efisiensi fotosintesis. Tumbuhan C4 memiliki mekanisme spasial konsentrasi CO2 dengan enzim PEP karboksilase sehingga lebih adaptif pada suhu tinggi dan kekeringan.',
            kisi_kisi: {
              materi: 'Adaptasi Fotosintesis C3 & C4',
              indikator: 'Mengevaluasi pengaruh iklim terhadap fotosintesis',
              level: 'C5',
            },
          },
        ],
        kisi_kisi: [
          { no: 5, materi: 'Respirasi Seluler', indikator: 'Membandingkan mekanisme aerob dan anaerob', level: 'C4' },
          { no: 6, materi: 'Adaptasi Fotosintesis C3 & C4', indikator: 'Mengevaluasi pengaruh iklim terhadap fotosintesis', level: 'C5' },
        ],
      },
    ],
  };

  return {
    id: 'pkg-seed-01',
    userId,
    title: 'Paket Ujian Biologi Metabolisme & Sel (Contoh)',
    subject: globalConfig.subject,
    grade: `${globalConfig.educationLevel} ${globalConfig.phase} - ${globalConfig.grade}`,
    institution: globalConfig.institution,
    totalSoal: 6,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    globalConfig,
    sections,
    data,
    isSyncedToSpreadsheet: true,
  };
};

export const convertExamToSpreadsheetRows = (pkg: ExamPackage): SpreadsheetRow[] => {
  const rows: SpreadsheetRow[] = [];
  const cleanHtml = (txt: string) => txt.replace(/<\/?[^>]+(>|$)/g, '').trim();

  pkg.data.ujian.forEach((section) => {
    section.soal.forEach((q) => {
      // Find corresponding kisi-kisi item
      const kisi = section.kisi_kisi?.find(k => k.no === q.no) || q.kisi_kisi;
      
      const cleanOpts = (q.opsi || []).map(opt => cleanHtml(opt).replace(/^[A-Ea-e][\.\)\s]\s*/, ''));

      rows.push({
        id: `row-${pkg.id}-${q.no}`,
        packageId: pkg.id,
        packageTitle: pkg.title,
        mataPelajaran: pkg.subject,
        jenjangKelas: pkg.grade,
        bagianTipe: section.tipe,
        nomorSoal: q.no,
        pertanyaan: cleanHtml(q.pertanyaan),
        opsiA: cleanOpts[0] || '-',
        opsiB: cleanOpts[1] || '-',
        opsiC: cleanOpts[2] || '-',
        opsiD: cleanOpts[3] || '-',
        opsiE: cleanOpts[4] || '-',
        kunciJawaban: cleanHtml(q.kunci),
        dimensiKognitif: kisi?.level || 'C3',
        indikatorSoal: kisi?.indikator || 'Mengukur capaian pembelajaran',
        materiPokok: kisi?.materi || pkg.globalConfig.topic,
        adaIlustrasi: !!q.image || !!q.image_prompt,
        tanggalInput: pkg.updatedAt.slice(0, 10),
      });
    });
  });

  return rows;
};

export const getStoredPackages = (userId: string, institution = '', userName = ''): ExamPackage[] => {
  try {
    const raw = localStorage.getItem(`${PACKAGES_PREFIX}${userId}`);
    if (!raw) {
      const seed = getSeedPackage(userId, institution, userName);
      const initial = [seed];
      localStorage.setItem(`${PACKAGES_PREFIX}${userId}`, JSON.stringify(initial));
      // Save rows too
      const rows = convertExamToSpreadsheetRows(seed);
      saveSpreadsheetRows(userId, rows);
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    const seed = getSeedPackage(userId, institution, userName);
    return [seed];
  }
};

export const saveExamPackage = (userId: string, pkg: ExamPackage): void => {
  const pkgs = getStoredPackages(userId);
  const existingIdx = pkgs.findIndex(p => p.id === pkg.id);
  if (existingIdx !== -1) {
    pkgs[existingIdx] = { ...pkg, updatedAt: new Date().toISOString() };
  } else {
    pkgs.unshift({ ...pkg, updatedAt: new Date().toISOString() });
  }
  localStorage.setItem(`${PACKAGES_PREFIX}${userId}`, JSON.stringify(pkgs));

  // Sync to spreadsheet rows
  const newRows = convertExamToSpreadsheetRows(pkg);
  const currentRows = getStoredSpreadsheetRows(userId);
  // Filter out older rows of this package
  const otherRows = currentRows.filter(r => r.packageId !== pkg.id);
  const combined = [...newRows, ...otherRows];
  saveSpreadsheetRows(userId, combined);
};

export const deleteExamPackage = (userId: string, packageId: string): void => {
  const pkgs = getStoredPackages(userId).filter(p => p.id !== packageId);
  localStorage.setItem(`${PACKAGES_PREFIX}${userId}`, JSON.stringify(pkgs));

  const rows = getStoredSpreadsheetRows(userId).filter(r => r.packageId !== packageId);
  saveSpreadsheetRows(userId, rows);
};

export const getStoredSpreadsheetRows = (userId: string): SpreadsheetRow[] => {
  try {
    const raw = localStorage.getItem(`${SPREADSHEET_PREFIX}${userId}`);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

export const saveSpreadsheetRows = (userId: string, rows: SpreadsheetRow[]): void => {
  localStorage.setItem(`${SPREADSHEET_PREFIX}${userId}`, JSON.stringify(rows));
};

export const exportRowsToCSV = (rows: SpreadsheetRow[]): void => {
  const headers = [
    'No',
    'Paket Soal',
    'Mata Pelajaran',
    'Jenjang & Kelas',
    'Bentuk Soal',
    'No Soal',
    'Pertanyaan',
    'Opsi A',
    'Opsi B',
    'Opsi C',
    'Opsi D',
    'Opsi E',
    'Kunci Jawaban',
    'Level Kognitif',
    'Indikator Soal',
    'Materi Pokok',
    'Ada Gambar',
    'Tanggal Input',
  ];

  const escapeCSV = (str: string | number | boolean | undefined) => {
    if (str === undefined || str === null) return '""';
    const s = String(str).replace(/"/g, '""');
    return `"${s}"`;
  };

  const csvContent = [
    headers.join(','),
    ...rows.map((r, i) =>
      [
        i + 1,
        escapeCSV(r.packageTitle),
        escapeCSV(r.mataPelajaran),
        escapeCSV(r.jenjangKelas),
        escapeCSV(r.bagianTipe),
        r.nomorSoal,
        escapeCSV(r.pertanyaan),
        escapeCSV(r.opsiA),
        escapeCSV(r.opsiB),
        escapeCSV(r.opsiC),
        escapeCSV(r.opsiD),
        escapeCSV(r.opsiE),
        escapeCSV(r.kunciJawaban),
        escapeCSV(r.dimensiKognitif),
        escapeCSV(r.indikatorSoal),
        escapeCSV(r.materiPokok),
        r.adaIlustrasi ? 'Ya' : 'Tidak',
        escapeCSV(r.tanggalInput),
      ].join(',')
    ),
  ].join('\r\n');

  // Add UTF-8 BOM so Excel and Google Sheets open Indonesian special characters correctly
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Basis_Data_Soal_APAL_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const copyRowsForGoogleSheets = async (rows: SpreadsheetRow[]): Promise<boolean> => {
  const headers = [
    'No',
    'Paket Soal',
    'Mata Pelajaran',
    'Jenjang & Kelas',
    'Bentuk Soal',
    'No Soal',
    'Pertanyaan',
    'Opsi A',
    'Opsi B',
    'Opsi C',
    'Opsi D',
    'Opsi E',
    'Kunci Jawaban',
    'Level Kognitif',
    'Indikator Soal',
    'Materi Pokok',
  ];

  const tsvLines = [
    headers.join('\t'),
    ...rows.map((r, i) =>
      [
        i + 1,
        r.packageTitle,
        r.mataPelajaran,
        r.jenjangKelas,
        r.bagianTipe,
        r.nomorSoal,
        r.pertanyaan.replace(/\t|\r?\n/g, ' '),
        (r.opsiA || '').replace(/\t|\r?\n/g, ' '),
        (r.opsiB || '').replace(/\t|\r?\n/g, ' '),
        (r.opsiC || '').replace(/\t|\r?\n/g, ' '),
        (r.opsiD || '').replace(/\t|\r?\n/g, ' '),
        (r.opsiE || '').replace(/\t|\r?\n/g, ' '),
        r.kunciJawaban.replace(/\t|\r?\n/g, ' '),
        r.dimensiKognitif,
        r.indikatorSoal.replace(/\t|\r?\n/g, ' '),
        r.materiPokok.replace(/\t|\r?\n/g, ' '),
      ].join('\t')
    ),
  ].join('\n');

  try {
    await navigator.clipboard.writeText(tsvLines);
    return true;
  } catch (err) {
    console.error('Failed to copy TSV to clipboard', err);
    return false;
  }
};
