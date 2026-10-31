/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  UserProfile,
  ExamPackage,
  SpreadsheetRow,
  GlobalConfig,
  SectionConfig,
  QuestionItem,
  KisiKisiItem,
  ExamData,
} from './types';
import { getCurrentUser } from './services/authService';
import {
  getStoredPackages,
  saveExamPackage,
  deleteExamPackage,
  getStoredSpreadsheetRows,
} from './services/spreadsheetService';
import {
  generateSectionBatch,
  generateImageWithImagen,
  regenerateSingleQuestion,
} from './services/geminiService';

import { PhoneFrame } from './components/PhoneFrame';
import { TopAppBar } from './components/TopAppBar';
import { BottomNavBar, TabType } from './components/BottomNavBar';
import { AuthModal } from './components/AuthModal';
import { HomeDashboardView } from './components/HomeDashboardView';
import { CreateExamView } from './components/CreateExamView';
import { ExamResultView } from './components/ExamResultView';
import { QuizPlayView } from './components/QuizPlayView';
import { SpreadsheetView } from './components/SpreadsheetView';

import { Loader2 } from 'lucide-react';

export default function App() {
  // 1. User & Auth State
  const [user, setUser] = useState<UserProfile>(getCurrentUser());
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // 2. Display Mode: Device Frame vs Fullscreen
  const [isFullscreen, setIsFullscreen] = useState(false);

  // 3. Navigation State
  const [activeTab, setActiveTab] = useState<TabType>('home');

  // 4. Data State
  const [packages, setPackages] = useState<ExamPackage[]>([]);
  const [currentPackage, setCurrentPackage] = useState<ExamPackage | null>(null);
  const [spreadsheetRows, setSpreadsheetRows] = useState<SpreadsheetRow[]>([]);
  const [isSyncingSpreadsheet, setIsSyncingSpreadsheet] = useState(false);

  // 5. Exam Builder State (Global Config & Sections)
  const [globalConfig, setGlobalConfig] = useState<GlobalConfig>({
    teacherName: user.name,
    institution: user.institution,
    educationLevel: 'SMA/MA',
    phase: 'Fase F',
    grade: 'Kelas 11',
    subject: 'Biologi & Sains Terapan',
    topic: 'Metabolisme Sel, Fotosintesis, dan Respirasi',
  });

  const [sections, setSections] = useState<SectionConfig[]>([
    {
      id: 1,
      questionType: 'Pilihan Ganda',
      optionCount: '4',
      withImage: false,
      difficulties: { Mudah: true, Sedang: true, Sulit: false },
      difficultyCounts: { Mudah: 2, Sedang: 3, Sulit: 0 },
      cognitiveLevels: { C1: false, C2: true, C3: true, C4: true, C5: false, C6: false },
      totalQuestions: 5,
      selectedCognitive: ['C2', 'C3', 'C4'],
      customInstruction: '',
    },
  ]);

  // 6. Generation & Background Processing State
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('');
  const [regeneratingIds, setRegeneratingIds] = useState<{ [key: string]: boolean }>({});
  const [regeneratingQuestionIds, setRegeneratingQuestionIds] = useState<{ [key: string]: boolean }>({});
  const [imageProgress, setImageProgress] = useState({ active: false, current: 0, total: 0 });

  // Load packages & spreadsheet on user load or switch
  useEffect(() => {
    const loadedPackages = getStoredPackages(user.id, user.institution, user.name);
    setPackages(loadedPackages);
    if (loadedPackages.length > 0 && !currentPackage) {
      setCurrentPackage(loadedPackages[0]);
    }
    const loadedRows = getStoredSpreadsheetRows(user.id);
    setSpreadsheetRows(loadedRows);
    setGlobalConfig((prev) => ({
      ...prev,
      teacherName: user.name,
      institution: user.institution,
    }));
  }, [user]);

  // Handle User Change
  const handleUserChanged = (newUser: UserProfile) => {
    setUser(newUser);
    const loadedPackages = getStoredPackages(newUser.id, newUser.institution, newUser.name);
    setPackages(loadedPackages);
    setCurrentPackage(loadedPackages[0] || null);
    setSpreadsheetRows(getStoredSpreadsheetRows(newUser.id));
  };

  const handleUpdateGlobalConfig = (field: keyof GlobalConfig, value: string) => {
    setGlobalConfig((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddSection = (newSec: SectionConfig) => {
    setSections((prev) => [...prev, newSec]);
  };

  const handleRemoveSection = (id: string | number) => {
    setSections((prev) => prev.filter((s) => s.id !== id));
  };

  // Background Image Processing (Incremental)
  const processBackgroundImages = async (examData: ExamData, pkgId: string) => {
    let pendingImages = 0;
    examData.ujian.forEach((part) => {
      part.soal.forEach((q) => {
        if (q.image_prompt && !q.image) pendingImages++;
      });
    });

    if (pendingImages === 0) return;

    setImageProgress({ active: true, current: 0, total: pendingImages });
    let completed = 0;

    for (let i = 0; i < examData.ujian.length; i++) {
      for (let j = 0; j < examData.ujian[i].soal.length; j++) {
        const q = examData.ujian[i].soal[j];
        if (q.image_prompt && !q.image) {
          try {
            const img = await generateImageWithImagen(q.image_prompt);
            if (img) {
              setCurrentPackage((prev) => {
                if (!prev) return prev;
                const updated = JSON.parse(JSON.stringify(prev));
                if (updated.data.ujian[i]?.soal[j]) {
                  updated.data.ujian[i].soal[j].image = img;
                }
                saveExamPackage(user.id, updated);
                return updated;
              });
            }
          } catch (e) {
            console.error('Image generation error:', e);
          } finally {
            completed++;
            setImageProgress((prev) => ({ ...prev, current: completed }));
          }
        }
      }
    }

    setImageProgress((prev) => ({ ...prev, active: false }));
  };

  // Main Generator Function (Batching)
  const handleGenerateExam = async () => {
    if (sections.length === 0) return;

    setIsGenerating(true);
    setLoadingStatus('Mempersiapkan parameter kurikulum...');
    setActiveTab('result');

    const BATCH_SIZE = 15;
    const finalExamStructure: ExamData = { ujian: [] };

    try {
      for (let i = 0; i < sections.length; i++) {
        const sec = sections[i];
        const totalQ = sec.totalQuestions;
        let accumulatedSoal: QuestionItem[] = [];
        let accumulatedKisi: KisiKisiItem[] = [];

        const totalBatches = Math.ceil(totalQ / BATCH_SIZE);

        for (let b = 0; b < totalBatches; b++) {
          const startNo = b * BATCH_SIZE + 1;
          const count = Math.min(BATCH_SIZE, totalQ - b * BATCH_SIZE);

          setLoadingStatus(`Menyusun Bagian ${i + 1} (${sec.questionType})\nBatch ${b + 1} dari ${totalBatches}...`);

          const batchRes = await generateSectionBatch(globalConfig, sec, startNo, count);
          accumulatedSoal = [...accumulatedSoal, ...batchRes.soal_batch];
          accumulatedKisi = [...accumulatedKisi, ...batchRes.kisi_batch];
        }

        finalExamStructure.ujian.push({
          judul_bagian: `Bagian ${i + 1}: ${sec.questionType}`,
          tipe: sec.questionType,
          customInstruction: sec.customInstruction || '',
          soal: accumulatedSoal,
          kisi_kisi: accumulatedKisi,
        });
      }

      // Create new package object
      const totalAll = finalExamStructure.ujian.reduce((acc, p) => acc + p.soal.length, 0);
      const newPkg: ExamPackage = {
        id: `pkg-${Date.now()}`,
        userId: user.id,
        title: `Naskah Soal ${globalConfig.subject} - ${globalConfig.topic.slice(0, 30)}...`,
        subject: globalConfig.subject,
        grade: `${globalConfig.educationLevel} ${globalConfig.phase} ${globalConfig.grade}`,
        institution: globalConfig.institution,
        totalSoal: totalAll,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        globalConfig: { ...globalConfig },
        sections: [...sections],
        data: finalExamStructure,
        isSyncedToSpreadsheet: true,
      };

      // Save to package list & sync to spreadsheet
      saveExamPackage(user.id, newPkg);
      setCurrentPackage(newPkg);
      const updatedPackages = getStoredPackages(user.id);
      setPackages(updatedPackages);
      setSpreadsheetRows(getStoredSpreadsheetRows(user.id));

      setIsGenerating(false);

      // Trigger background image generation if any
      processBackgroundImages(finalExamStructure, newPkg.id);
    } catch (err: any) {
      console.error('Generation error:', err);
      setIsGenerating(false);
      setLoadingStatus('');
    }
  };

  // Regenerate Single Question
  const handleRegenerateQuestion = async (secIdx: number, qIdx: number) => {
    if (!currentPackage) return;
    const key = `${secIdx}-${qIdx}`;
    setRegeneratingQuestionIds((prev) => ({ ...prev, [key]: true }));

    const sec = currentPackage.data.ujian[secIdx];
    const oldQ = sec.soal[qIdx];

    try {
      const newQ = await regenerateSingleQuestion(currentPackage.globalConfig, sec.tipe, oldQ);

      const updated = JSON.parse(JSON.stringify(currentPackage));
      updated.data.ujian[secIdx].soal[qIdx] = newQ;

      // Update kisi-kisi if provided
      if (newQ.kisi_kisi && updated.data.ujian[secIdx].kisi_kisi) {
        const kIdx = updated.data.ujian[secIdx].kisi_kisi.findIndex((k: any) => k.no === oldQ.no);
        if (kIdx !== -1) {
          updated.data.ujian[secIdx].kisi_kisi[kIdx] = {
            no: oldQ.no,
            materi: newQ.kisi_kisi.materi,
            indikator: newQ.kisi_kisi.indikator,
            level: newQ.kisi_kisi.level,
          };
        }
      }

      saveExamPackage(user.id, updated);
      setCurrentPackage(updated);
      setPackages(getStoredPackages(user.id));
      setSpreadsheetRows(getStoredSpreadsheetRows(user.id));
    } catch (err) {
      console.error(err);
    } finally {
      setRegeneratingQuestionIds((prev) => ({ ...prev, [key]: false }));
    }
  };

  // Regenerate Single Image
  const handleRegenerateImage = async (secIdx: number, qIdx: number, prompt: string) => {
    if (!currentPackage) return;
    const key = `${secIdx}-${qIdx}`;
    setRegeneratingIds((prev) => ({ ...prev, [key]: true }));

    try {
      const img = await generateImageWithImagen(prompt);
      if (img) {
        const updated = JSON.parse(JSON.stringify(currentPackage));
        if (updated.data.ujian[secIdx]?.soal[qIdx]) {
          updated.data.ujian[secIdx].soal[qIdx].image = img;
        }
        saveExamPackage(user.id, updated);
        setCurrentPackage(updated);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRegeneratingIds((prev) => ({ ...prev, [key]: false }));
    }
  };

  // Delete Image
  const handleDeleteImage = (secIdx: number, qIdx: number) => {
    if (!currentPackage) return;
    const updated = JSON.parse(JSON.stringify(currentPackage));
    if (updated.data.ujian[secIdx]?.soal[qIdx]) {
      updated.data.ujian[secIdx].soal[qIdx].image = null;
    }
    saveExamPackage(user.id, updated);
    setCurrentPackage(updated);
  };

  // Update image prompt text
  const handleUpdateImagePrompt = (secIdx: number, qIdx: number, newPrompt: string) => {
    if (!currentPackage) return;
    const updated = JSON.parse(JSON.stringify(currentPackage));
    if (updated.data.ujian[secIdx]?.soal[qIdx]) {
      updated.data.ujian[secIdx].soal[qIdx].image_prompt = newPrompt;
    }
    saveExamPackage(user.id, updated);
    setCurrentPackage(updated);
  };

  // Delete Exam Package
  const handleDeletePackage = (id: string) => {
    deleteExamPackage(user.id, id);
    const updated = getStoredPackages(user.id);
    setPackages(updated);
    setSpreadsheetRows(getStoredSpreadsheetRows(user.id));
    if (currentPackage?.id === id) {
      setCurrentPackage(updated[0] || null);
    }
  };

  // Sync to spreadsheet manually
  const handleSyncSpreadsheet = () => {
    if (!currentPackage) return;
    setIsSyncingSpreadsheet(true);
    saveExamPackage(user.id, currentPackage);
    setSpreadsheetRows(getStoredSpreadsheetRows(user.id));
    setTimeout(() => {
      setIsSyncingSpreadsheet(false);
    }, 600);
  };

  // Export Word Document
  const handleExportWord = () => {
    if (!currentPackage || !currentPackage.data?.ujian) return;

    let html = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset="utf-8"><title>Naskah Soal - ${currentPackage.subject}</title>
      <style>
        body { font-family: 'Times New Roman', serif; font-size: 11pt; line-height: 1.25; }
        h1, h2, h3 { text-align: center; margin-bottom: 5px; margin-top: 10px; }
        .part-header { font-weight: bold; margin-top: 15px; border-bottom: 1.5px solid #000; text-transform: uppercase; margin-bottom: 10px; font-size: 11pt; }
        .question { margin-bottom: 10px; page-break-inside: avoid; }
        table.data-table { width: 100%; border-collapse: collapse; margin-top: 5px; }
        table.data-table th, table.data-table td { 
            border: 1px solid #000000 !important; 
            padding: 3px 6px; 
            text-align: left; 
            vertical-align: middle;
            font-size: 10pt; 
        }
        table.data-table th { background-color: #f0f0f0; text-align: center; font-weight: bold; }
        table.identity-table { width: 100%; border: none; margin-bottom: 15px; }
        table.identity-table td { border: none; padding: 2px; vertical-align: top; font-size: 10.5pt; }
        sup { vertical-align: super; font-size: smaller; }
        sub { vertical-align: sub; font-size: smaller; }
      </style></head><body>
      
      <h1>NASKAH SOAL PENILAIAN PEMBELAJARAN</h1>
      
      <table class="identity-table">
        <tr>
          <td style="width:20%"><strong>Satuan Pendidikan</strong></td><td style="width:2%">:</td><td>${currentPackage.institution}</td>
          <td style="width:20%"><strong>Jenjang & Kelas</strong></td><td style="width:2%">:</td><td>${currentPackage.grade}</td>
        </tr>
        <tr>
          <td><strong>Mata Pelajaran</strong></td><td>:</td><td>${currentPackage.subject}</td>
          <td><strong>Penyusun</strong></td><td>:</td><td>${currentPackage.globalConfig.teacherName}</td>
        </tr>
      </table>
      <hr style="border: 1px solid #000;"/>
    `;

    currentPackage.data.ujian.forEach((part) => {
      html += `<div class="part-header">${part.judul_bagian}</div>`;
      part.soal.forEach((q) => {
        html += `<div class="question"><div><strong>${q.no}.</strong> ${q.pertanyaan}</div>`;
        if (q.image) {
          html += `<div><img src="${q.image}" width="220" style="margin: 6px 0;" /></div>`;
        }
        if (q.opsi && part.tipe.toLowerCase().includes('pilihan ganda')) {
          html += `<div style="margin-left:20px; margin-top:4px;">`;
          q.opsi.forEach((opt, idx) => {
            const letter = String.fromCharCode(65 + idx);
            const cleanOpt = opt.replace(/^[A-Ea-e][\.\)\s]\s*/, '');
            html += `<div style="margin-bottom: 2px;"><strong>${letter}.</strong> ${cleanOpt}</div>`;
          });
          html += `</div>`;
        }
        html += `</div>`;
      });
    });

    html += `<br clear=all style='page-break-before:always'><h2>KUNCI JAWABAN</h2>`;
    currentPackage.data.ujian.forEach((part) => {
      html += `<h3>${part.judul_bagian}</h3><table class="data-table" border="1" cellspacing="0" cellpadding="0"><thead><tr><th width="10%">No</th><th>Jawaban</th></tr></thead><tbody>`;
      part.soal.forEach((q) => {
        html += `<tr><td align="center"><b>${q.no}</b></td><td>${q.kunci}</td></tr>`;
      });
      html += `</tbody></table>`;
    });

    html += `<br clear=all style='page-break-before:always'><h2>KISI-KISI SOAL</h2>`;
    html += `<table class="data-table" border="1" cellspacing="0" cellpadding="0"><thead><tr><th>Bagian</th><th>No</th><th>Materi Pokok</th><th>Indikator</th><th>Level</th></tr></thead><tbody>`;
    currentPackage.data.ujian.forEach((part) => {
      if (part.kisi_kisi) {
        part.kisi_kisi.forEach((row) => {
          html += `<tr><td>${part.tipe}</td><td align="center"><b>${row.no}</b></td><td>${row.materi}</td><td>${row.indikator}</td><td align="center">${row.level}</td></tr>`;
        });
      }
    });
    html += `</tbody></table></body></html>`;

    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Naskah_Soal_${currentPackage.subject.replace(/\s+/g, '_')}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const currentQuestionsCount = currentPackage
    ? currentPackage.data.ujian.reduce((acc, p) => acc + p.soal.length, 0)
    : 0;

  return (
    <PhoneFrame isFullscreen={isFullscreen} onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}>
      {/* 1. Shopee Orange Top App Bar */}
      <TopAppBar
        title="APAL Mobile"
        subtitle={
          activeTab === 'home'
            ? 'Portal Bank Soal Guru'
            : activeTab === 'create'
            ? 'Penyusun Soal Otomatis'
            : activeTab === 'result'
            ? 'Pratinjau & Ekspor Naskah'
            : activeTab === 'quiz'
            ? 'Mode Kuis Interaktif'
            : 'Basis Data Spreadsheet'
        }
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenSpreadsheetTab={() => setActiveTab('spreadsheet')}
        isSyncingSpreadsheet={isSyncingSpreadsheet}
      />

      {/* 2. Floating Background Image Indicator */}
      {imageProgress.active && (
        <div className="absolute top-12 left-4 right-4 z-40 bg-white/95 backdrop-blur-md border border-orange-200 p-2.5 rounded-xl shadow-lg flex items-center justify-between text-xs animate-in slide-in-from-top-3">
          <div className="flex items-center gap-2 text-slate-800 font-bold">
            <Loader2 size={14} className="text-[#EE4D2D] animate-spin" />
            <span>Membuat Gambar Edukasi ({imageProgress.current}/{imageProgress.total})...</span>
          </div>
          <span className="text-[10px] bg-orange-50 text-[#EE4D2D] font-extrabold px-2 py-0.5 rounded-full">
            {Math.round((imageProgress.current / imageProgress.total) * 100)}%
          </span>
        </div>
      )}

      {/* 3. Main Views Switched by Active Tab */}
      <main className="flex-1 overflow-hidden flex flex-col relative bg-[#F8F9FA]">
        {activeTab === 'home' && (
          <HomeDashboardView
            user={user}
            packages={packages}
            spreadsheetRows={spreadsheetRows}
            onNavigateToTab={(tab) => setActiveTab(tab)}
            onSelectPackage={(pkg) => setCurrentPackage(pkg)}
            onDeletePackage={handleDeletePackage}
          />
        )}

        {activeTab === 'create' && (
          <CreateExamView
            globalConfig={globalConfig}
            onUpdateGlobalConfig={handleUpdateGlobalConfig}
            sections={sections}
            onAddSection={handleAddSection}
            onRemoveSection={handleRemoveSection}
            onGenerateExam={handleGenerateExam}
            isGenerating={isGenerating}
            loadingStatus={loadingStatus}
          />
        )}

        {activeTab === 'result' && (
          <ExamResultView
            examPackage={currentPackage}
            onExportWord={handleExportWord}
            onStartQuiz={() => setActiveTab('quiz')}
            onSyncSpreadsheet={handleSyncSpreadsheet}
            onRegenerateQuestion={handleRegenerateQuestion}
            onRegenerateImage={handleRegenerateImage}
            onDeleteImage={handleDeleteImage}
            onUpdateImagePrompt={handleUpdateImagePrompt}
            regeneratingIds={regeneratingIds}
            regeneratingQuestionIds={regeneratingQuestionIds}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizPlayView
            examPackage={currentPackage}
            onBackToResult={() => setActiveTab('result')}
          />
        )}

        {activeTab === 'spreadsheet' && (
          <SpreadsheetView
            rows={spreadsheetRows}
            onRefreshSync={handleSyncSpreadsheet}
            isSyncing={isSyncingSpreadsheet}
          />
        )}
      </main>

      {/* 4. Bottom Tab Bar (Shopee Orange Style) */}
      <BottomNavBar
        activeTab={activeTab}
        onChangeTab={(tab) => setActiveTab(tab)}
        examQuestionCount={currentQuestionsCount}
        spreadsheetRowCount={spreadsheetRows.length}
      />

      {/* 5. User Profile & Data Privacy Modal */}
      <AuthModal
        currentUser={user}
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onUserChanged={handleUserChanged}
      />
    </PhoneFrame>
  );
}
