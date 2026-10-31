/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  id: string;
  name: string;
  nip?: string;
  institution: string;
  email: string;
  pin: string;
  role: 'Guru' | 'Pendidik' | 'Admin';
  avatarColor: string;
  createdAt: string;
  lastLogin: string;
}

export interface GlobalConfig {
  teacherName: string;
  institution: string;
  educationLevel: string;
  phase: string;
  grade: string;
  subject: string;
  topic: string;
}

export interface SectionConfig {
  id: number | string;
  questionType: string;
  optionCount: string;
  withImage: boolean;
  difficulties: {
    Mudah: boolean;
    Sedang: boolean;
    Sulit: boolean;
    [key: string]: boolean;
  };
  difficultyCounts: {
    Mudah: number;
    Sedang: number;
    Sulit: number;
    [key: string]: number;
  };
  cognitiveLevels: {
    C1: boolean;
    C2: boolean;
    C3: boolean;
    C4: boolean;
    C5: boolean;
    C6: boolean;
    [key: string]: boolean;
  };
  totalQuestions: number;
  selectedCognitive: string[];
  customInstruction?: string;
}

export interface QuestionItem {
  no: number;
  pertanyaan: string;
  opsi?: string[];
  kunci: string;
  image_prompt?: string;
  image?: string | null;
  kisi_kisi?: {
    materi: string;
    indikator: string;
    level: string;
  };
}

export interface KisiKisiItem {
  no: number;
  materi: string;
  indikator: string;
  level: string;
}

export interface ExamSection {
  judul_bagian: string;
  tipe: string;
  customInstruction?: string;
  soal: QuestionItem[];
  kisi_kisi?: KisiKisiItem[];
}

export interface ExamData {
  ujian: ExamSection[];
}

export interface ExamPackage {
  id: string;
  userId: string;
  title: string;
  subject: string;
  grade: string;
  institution: string;
  totalSoal: number;
  createdAt: string;
  updatedAt: string;
  globalConfig: GlobalConfig;
  sections: SectionConfig[];
  data: ExamData;
  isSyncedToSpreadsheet: boolean;
}

export interface SpreadsheetRow {
  id: string;
  packageId: string;
  packageTitle: string;
  mataPelajaran: string;
  jenjangKelas: string;
  bagianTipe: string;
  nomorSoal: number;
  pertanyaan: string;
  opsiA?: string;
  opsiB?: string;
  opsiC?: string;
  opsiD?: string;
  opsiE?: string;
  kunciJawaban: string;
  dimensiKognitif: string;
  indikatorSoal: string;
  materiPokok: string;
  adaIlustrasi: boolean;
  tanggalInput: string;
}

export interface QuizHistory {
  id: string;
  userId: string;
  packageId: string;
  packageTitle: string;
  totalQuestions: number;
  correctAnswers: number;
  score: number;
  completedAt: string;
}
