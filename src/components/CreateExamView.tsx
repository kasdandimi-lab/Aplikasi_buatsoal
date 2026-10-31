/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GlobalConfig, SectionConfig } from '../types';
import {
  BookOpen,
  Settings,
  Plus,
  Trash2,
  Wand2,
  AlertTriangle,
  Image as ImageIcon,
  Check,
  X,
  ArrowRight,
  ArrowLeft,
  Loader2,
} from 'lucide-react';

interface CreateExamViewProps {
  globalConfig: GlobalConfig;
  onUpdateGlobalConfig: (field: keyof GlobalConfig, value: string) => void;
  sections: SectionConfig[];
  onAddSection: (section: SectionConfig) => void;
  onRemoveSection: (id: string | number) => void;
  onGenerateExam: () => void;
  isGenerating: boolean;
  loadingStatus: string;
}

export const educationMap: { [key: string]: { [key: string]: string[] } } = {
  'SD/MI': {
    'Fase A': ['Kelas 1', 'Kelas 2'],
    'Fase B': ['Kelas 3', 'Kelas 4'],
    'Fase C': ['Kelas 5', 'Kelas 6'],
  },
  'SMP/MTs': {
    'Fase D': ['Kelas 7', 'Kelas 8', 'Kelas 9'],
  },
  'SMA/MA': {
    'Fase E': ['Kelas 10'],
    'Fase F': ['Kelas 11', 'Kelas 12'],
  },
  'SMK': {
    'Fase E': ['Kelas 10'],
    'Fase F': ['Kelas 11', 'Kelas 12', 'Kelas 13'],
  },
  'Kesetaraan': {
    'Paket A': ['Setara Kelas 1', 'Setara Kelas 2', 'Setara Kelas 3', 'Setara Kelas 4', 'Setara Kelas 5', 'Setara Kelas 6'],
    'Paket B': ['Setara Kelas 7', 'Setara Kelas 8', 'Setara Kelas 9'],
    'Paket C': ['Setara Kelas 10', 'Setara Kelas 11', 'Setara Kelas 12'],
  },
  'SDLB': {
    'Fase A': ['Kelas 1', 'Kelas 2'],
    'Fase B': ['Kelas 3', 'Kelas 4'],
    'Fase C': ['Kelas 5', 'Kelas 6'],
  },
  'SMPLB': {
    'Fase D': ['Kelas 7', 'Kelas 8', 'Kelas 9'],
  },
  'SMALB': {
    'Fase E': ['Kelas 10'],
    'Fase F': ['Kelas 11', 'Kelas 12'],
  },
};

const questionTypes = ['Pilihan Ganda', 'Pilihan Ganda Kompleks', 'Benar Salah', 'Isian Singkat', 'Uraian/Essai'];

const cognitiveLabels: { [key: string]: string } = {
  C1: 'Mengingat',
  C2: 'Memahami',
  C3: 'Menerapkan',
  C4: 'Menganalisis',
  C5: 'Mengevaluasi',
  C6: 'Mencipta',
};

export const CreateExamView: React.FC<CreateExamViewProps> = ({
  globalConfig,
  onUpdateGlobalConfig,
  sections,
  onAddSection,
  onRemoveSection,
  onGenerateExam,
  isGenerating,
  loadingStatus,
}) => {
  const [activeStep, setActiveStep] = useState<'identity' | 'technical'>('identity');
  const [identityErrors, setIdentityErrors] = useState<{ [key: string]: string | null }>({});
  const [formErrors, setFormErrors] = useState<{ [key: string]: string | null }>({});

  // Current section builder
  const [currentSection, setCurrentSection] = useState<SectionConfig>({
    id: Date.now(),
    questionType: 'Pilihan Ganda',
    optionCount: '4',
    withImage: false,
    difficulties: { Mudah: true, Sedang: true, Sulit: false },
    difficultyCounts: { Mudah: 2, Sedang: 3, Sulit: 0 },
    cognitiveLevels: { C1: false, C2: true, C3: true, C4: true, C5: false, C6: false },
    totalQuestions: 5,
    selectedCognitive: ['C2', 'C3', 'C4'],
  });

  // Modal Custom Instruction
  const [isCustomInstrModalOpen, setIsCustomInstrModalOpen] = useState(false);
  const [tempCustomInstruction, setTempCustomInstruction] = useState('');

  const validateIdentity = () => {
    const errs: { [key: string]: string } = {};
    if (!globalConfig.teacherName.trim()) errs.teacherName = 'Nama Guru harus diisi.';
    if (!globalConfig.institution.trim()) errs.institution = 'Nama Satuan Pendidikan harus diisi.';
    if (!globalConfig.educationLevel) errs.educationLevel = 'Pilih Jenjang Pendidikan.';
    if (!globalConfig.phase) errs.phase = 'Pilih Fase.';
    if (!globalConfig.grade) errs.grade = 'Pilih Kelas.';
    if (!globalConfig.subject.trim()) errs.subject = 'Mata Pelajaran harus diisi.';
    if (!globalConfig.topic.trim()) errs.topic = 'Topik materi harus diisi.';
    return errs;
  };

  const handleNextStep = () => {
    const errs = validateIdentity();
    if (Object.keys(errs).length > 0) {
      setIdentityErrors(errs);
      return;
    }
    setIdentityErrors({});
    setActiveStep('technical');
  };

  const handleLevelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onUpdateGlobalConfig('educationLevel', e.target.value);
    onUpdateGlobalConfig('phase', '');
    onUpdateGlobalConfig('grade', '');
    if (identityErrors.educationLevel) setIdentityErrors(prev => ({ ...prev, educationLevel: null }));
  };

  const handlePhaseChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onUpdateGlobalConfig('phase', e.target.value);
    onUpdateGlobalConfig('grade', '');
    if (identityErrors.phase) setIdentityErrors(prev => ({ ...prev, phase: null }));
  };

  const availablePhases = globalConfig.educationLevel ? Object.keys(educationMap[globalConfig.educationLevel] || {}) : [];
  const availableGrades =
    globalConfig.educationLevel && globalConfig.phase
      ? educationMap[globalConfig.educationLevel][globalConfig.phase] || []
      : [];

  // Toggle difficulty
  const handleDiffCheck = (level: string) => {
    const checked = !currentSection.difficulties[level];
    setCurrentSection({
      ...currentSection,
      difficulties: { ...currentSection.difficulties, [level]: checked },
      difficultyCounts: { ...currentSection.difficultyCounts, [level]: checked ? 1 : 0 },
    });
    if (formErrors.difficulties) setFormErrors(prev => ({ ...prev, difficulties: null }));
  };

  const handleDiffCountChange = (level: string, count: number) => {
    setCurrentSection({
      ...currentSection,
      difficultyCounts: { ...currentSection.difficultyCounts, [level]: Math.max(0, count) },
    });
  };

  // Toggle cognitive
  const handleCogCheck = (level: string) => {
    setCurrentSection({
      ...currentSection,
      cognitiveLevels: { ...currentSection.cognitiveLevels, [level]: !currentSection.cognitiveLevels[level] },
    });
    if (formErrors.cognitive) setFormErrors(prev => ({ ...prev, cognitive: null }));
  };

  const validateCurrentSection = () => {
    const errs: { [key: string]: string } = {};
    if (!currentSection.questionType) errs.questionType = 'Pilih bentuk soal.';
    const selectedDiffs = Object.keys(currentSection.difficulties).filter(k => currentSection.difficulties[k]);
    const totalQ = selectedDiffs.reduce((acc, curr) => acc + (currentSection.difficultyCounts[curr] || 0), 0);
    if (selectedDiffs.length === 0 || totalQ <= 0) {
      errs.difficulties = 'Pilih minimal satu tingkat kesulitan & isi jumlah soal.';
    }
    const selectedCogs = Object.keys(currentSection.cognitiveLevels).filter(k => currentSection.cognitiveLevels[k]);
    if (selectedCogs.length === 0) {
      errs.cognitive = 'Pilih minimal satu dimensi kognitif.';
    }
    return { errs, totalQ, selectedCogs };
  };

  const handleOpenAddModal = () => {
    const { errs } = validateCurrentSection();
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }
    setFormErrors({});
    setIsCustomInstrModalOpen(true);
  };

  const handleConfirmSection = (customText: string) => {
    const { totalQ, selectedCogs } = validateCurrentSection();
    const newSec: SectionConfig = {
      ...currentSection,
      id: Date.now(),
      totalQuestions: totalQ,
      selectedCognitive: selectedCogs,
      customInstruction: customText.trim(),
    };
    onAddSection(newSec);
    setIsCustomInstrModalOpen(false);
    setTempCustomInstruction('');
  };

  const totalAllQuestions = sections.reduce((acc, s) => acc + s.totalQuestions, 0);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar pb-8">
      {/* Step Switcher Navigation Bar (Shopee Orange Style) */}
      <div className="flex items-center bg-white rounded-xl p-1 border border-orange-100 shadow-xs">
        <button
          onClick={() => setActiveStep('identity')}
          className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeStep === 'identity'
              ? 'bg-[#EE4D2D] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BookOpen size={14} />
          <span>1. Identitas Soal</span>
        </button>
        <button
          onClick={handleNextStep}
          className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeStep === 'technical'
              ? 'bg-[#EE4D2D] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Settings size={14} />
          <span>2. Teknis & Struktur</span>
        </button>
      </div>

      {/* STEP 1: FORM IDENTITAS SOAL */}
      {activeStep === 'identity' && (
        <div className="space-y-3.5 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3.5">
            <div className="border-b border-slate-100 pb-2">
              <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen size={14} className="text-[#EE4D2D]" />
                Identitas Naskah Soal
              </h3>
              <p className="text-[10px] text-slate-500 mt-0.5">
                Data ini dicetak otomatis pada kop naskah ujian dan header basis data spreadsheet.
              </p>
            </div>

            {/* Nama Guru & Satuan Pendidikan */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1 uppercase">
                Nama Guru / Penyusun <span className="text-[#EE4D2D]">*</span>
              </label>
              <input
                type="text"
                placeholder="Contoh: Kasdan Dimi, M.Pd."
                value={globalConfig.teacherName}
                onChange={(e) => onUpdateGlobalConfig('teacherName', e.target.value)}
                className={`w-full px-3 py-2 text-xs border rounded-lg outline-none focus:ring-1 focus:ring-[#EE4D2D] ${
                  identityErrors.teacherName ? 'border-red-500 bg-red-50' : 'border-slate-300'
                }`}
              />
              {identityErrors.teacherName && (
                <p className="text-red-500 text-[10px] mt-1 font-semibold">{identityErrors.teacherName}</p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1 uppercase">
                Nama Satuan Pendidikan (Sekolah) <span className="text-[#EE4D2D]">*</span>
              </label>
              <input
                type="text"
                placeholder="Contoh: SMA Negeri Unggulan 1"
                value={globalConfig.institution}
                onChange={(e) => onUpdateGlobalConfig('institution', e.target.value)}
                className={`w-full px-3 py-2 text-xs border rounded-lg outline-none focus:ring-1 focus:ring-[#EE4D2D] ${
                  identityErrors.institution ? 'border-red-500 bg-red-50' : 'border-slate-300'
                }`}
              />
              {identityErrors.institution && (
                <p className="text-red-500 text-[10px] mt-1 font-semibold">{identityErrors.institution}</p>
              )}
            </div>

            {/* Jenjang, Fase, Kelas */}
            <div className="bg-orange-50/50 p-3 rounded-xl border border-orange-100 space-y-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">1. Jenjang Pendidikan</label>
                <select
                  value={globalConfig.educationLevel}
                  onChange={handleLevelChange}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg outline-none focus:ring-1 focus:ring-[#EE4D2D]"
                >
                  <option value="">-- Pilih Jenjang --</option>
                  {Object.keys(educationMap).map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
                {identityErrors.educationLevel && (
                  <p className="text-red-500 text-[10px] mt-1 font-semibold">{identityErrors.educationLevel}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">2. Fase / Paket</label>
                  <select
                    value={globalConfig.phase}
                    onChange={handlePhaseChange}
                    disabled={!globalConfig.educationLevel}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg outline-none focus:ring-1 focus:ring-[#EE4D2D] disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="">-- Pilih Fase --</option>
                    {availablePhases.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  {identityErrors.phase && (
                    <p className="text-red-500 text-[10px] mt-1 font-semibold">{identityErrors.phase}</p>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">3. Kelas</label>
                  <select
                    value={globalConfig.grade}
                    onChange={(e) => onUpdateGlobalConfig('grade', e.target.value)}
                    disabled={!globalConfig.phase}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg outline-none focus:ring-1 focus:ring-[#EE4D2D] disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="">-- Pilih Kelas --</option>
                    {availableGrades.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                  {identityErrors.grade && (
                    <p className="text-red-500 text-[10px] mt-1 font-semibold">{identityErrors.grade}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Mata Pelajaran & Topik */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1 uppercase">
                Mata Pelajaran <span className="text-[#EE4D2D]">*</span>
              </label>
              <input
                type="text"
                placeholder="Contoh: Biologi, Matematika, Bahasa Indonesia"
                value={globalConfig.subject}
                onChange={(e) => onUpdateGlobalConfig('subject', e.target.value)}
                className={`w-full px-3 py-2 text-xs border rounded-lg outline-none focus:ring-1 focus:ring-[#EE4D2D] ${
                  identityErrors.subject ? 'border-red-500 bg-red-50' : 'border-slate-300'
                }`}
              />
              {identityErrors.subject && (
                <p className="text-red-500 text-[10px] mt-1 font-semibold">{identityErrors.subject}</p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1 uppercase">
                Topik / Lingkup Materi Pokok <span className="text-[#EE4D2D]">*</span>
              </label>
              <textarea
                placeholder="Tuliskan materi pembelajaran secara spesifik agar AI menyusun soal dengan tepat..."
                value={globalConfig.topic}
                onChange={(e) => onUpdateGlobalConfig('topic', e.target.value)}
                className={`w-full px-3 py-2 text-xs border rounded-lg outline-none h-20 resize-none focus:ring-1 focus:ring-[#EE4D2D] ${
                  identityErrors.topic ? 'border-red-500 bg-red-50' : 'border-slate-300'
                }`}
              />
              {identityErrors.topic && (
                <p className="text-red-500 text-[10px] mt-1 font-semibold">{identityErrors.topic}</p>
              )}
            </div>
          </div>

          {/* Bottom Next Action */}
          <button
            onClick={handleNextStep}
            className="w-full py-3 bg-[#EE4D2D] hover:bg-[#D93D1E] text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md flex items-center justify-center gap-2 transition-transform active:scale-[0.99]"
          >
            <span>Lanjut ke Teknis Soal</span>
            <ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* STEP 2: TEKNIS SOAL & STRUKTUR */}
      {activeStep === 'technical' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <button
                onClick={() => setActiveStep('identity')}
                className="text-xs font-semibold text-slate-500 hover:text-[#EE4D2D] flex items-center gap-1"
              >
                <ArrowLeft size={14} /> Kembali
              </button>
              <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                Konfigurasi Butir Soal
              </h3>
            </div>

            {/* Bentuk Soal */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1 uppercase">Bentuk Soal</label>
              <select
                value={currentSection.questionType}
                onChange={(e) => setCurrentSection({ ...currentSection, questionType: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg outline-none focus:ring-1 focus:ring-[#EE4D2D]"
              >
                {questionTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {/* Jumlah Opsi jika PG */}
            {currentSection.questionType.includes('Pilihan Ganda') && (
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1 uppercase">Jumlah Opsi Jawaban</label>
                <div className="grid grid-cols-3 gap-2">
                  {['3', '4', '5'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setCurrentSection({ ...currentSection, optionCount: opt })}
                      className={`py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                        currentSection.optionCount === opt
                          ? 'bg-[#EE4D2D] text-white border-[#EE4D2D]'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {opt === '3' ? 'ABC (3 Opsi)' : opt === '4' ? 'ABCD (4 Opsi)' : 'ABCDE (5 Opsi)'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Ilustrasi Gambar */}
            <div
              onClick={() => setCurrentSection({ ...currentSection, withImage: !currentSection.withImage })}
              className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between transition-colors ${
                currentSection.withImage ? 'bg-orange-50 border-orange-300' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className={`p-1.5 rounded-lg ${currentSection.withImage ? 'bg-[#EE4D2D] text-white' : 'bg-slate-200 text-slate-600'}`}>
                  <ImageIcon size={16} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">Sertakan Gambar Edukasi</p>
                  <p className="text-[10px] text-slate-500">AI Imagen akan membuat ilustrasi visual per butir.</p>
                </div>
              </div>
              <div
                className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                  currentSection.withImage ? 'bg-[#EE4D2D] border-[#EE4D2D]' : 'bg-white border-slate-300'
                }`}
              >
                {currentSection.withImage && <Check size={14} className="text-white" />}
              </div>
            </div>

            {/* Tingkat Kesulitan */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1 uppercase">
                Tingkat Kesulitan & Jumlah Butir
              </label>
              <div className="space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                {['Mudah', 'Sedang', 'Sulit'].map((lvl) => (
                  <div key={lvl} className="flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={currentSection.difficulties[lvl]}
                        onChange={() => handleDiffCheck(lvl)}
                        className="w-4 h-4 rounded text-[#EE4D2D] focus:ring-[#EE4D2D] border-slate-300"
                      />
                      <span>{lvl}</span>
                    </label>
                    {currentSection.difficulties[lvl] && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDiffCountChange(lvl, (currentSection.difficultyCounts[lvl] || 1) - 1)}
                          className="w-6 h-6 rounded-md bg-white border border-slate-300 text-slate-700 font-bold flex items-center justify-center hover:bg-slate-100"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-xs font-bold tabular-nums">
                          {currentSection.difficultyCounts[lvl] || 0}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDiffCountChange(lvl, (currentSection.difficultyCounts[lvl] || 0) + 1)}
                          className="w-6 h-6 rounded-md bg-white border border-slate-300 text-slate-700 font-bold flex items-center justify-center hover:bg-slate-100"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {formErrors.difficulties && (
                <p className="text-red-500 text-[10px] mt-1 font-semibold">{formErrors.difficulties}</p>
              )}
            </div>

            {/* Dimensi Kognitif */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1 uppercase">Target Kognitif (Bloom)</label>
              <div className="grid grid-cols-3 gap-1.5">
                {['C1', 'C2', 'C3', 'C4', 'C5', 'C6'].map((cog) => (
                  <button
                    key={cog}
                    type="button"
                    onClick={() => handleCogCheck(cog)}
                    className={`py-1.5 px-2 rounded-lg border text-center transition-colors ${
                      currentSection.cognitiveLevels[cog]
                        ? 'bg-[#EE4D2D] text-white border-[#EE4D2D]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-xs font-bold block">{cog}</span>
                    <span className="text-[9px] opacity-80 block truncate">{cognitiveLabels[cog]}</span>
                  </button>
                ))}
              </div>
              {formErrors.cognitive && (
                <p className="text-red-500 text-[10px] mt-1 font-semibold">{formErrors.cognitive}</p>
              )}
            </div>

            {/* Tombol Masukkan ke Keranjang */}
            <button
              onClick={handleOpenAddModal}
              className="w-full py-2.5 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-xs"
            >
              <Plus size={16} />
              <span>Tambahkan Bagian ke Paket</span>
            </button>
          </div>

          {/* KERANJANG STRUKTUR PAKET SOAL */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                Struktur Paket Soal ({sections.length} Bagian)
              </h3>
              <span className="text-xs font-extrabold text-[#EE4D2D]">Total: {totalAllQuestions} Butir</span>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto">
              {sections.map((sec, idx) => (
                <div
                  key={sec.id}
                  className="p-3 rounded-xl border border-orange-100 bg-orange-50/40 relative flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] bg-[#EE4D2D] text-white px-2 py-0.5 rounded font-bold uppercase">
                      Bagian {idx + 1}
                    </span>
                    <button
                      onClick={() => onRemoveSection(sec.id)}
                      className="text-slate-400 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <h4 className="font-bold text-xs text-slate-800">{sec.questionType}</h4>
                  <div className="flex items-center gap-2 text-[10px] text-slate-600 flex-wrap">
                    <span>{sec.totalQuestions} Soal</span>
                    <span>•</span>
                    <span>Kognitif: {sec.selectedCognitive.join(', ')}</span>
                    {sec.withImage && <span>• Ada Gambar</span>}
                  </div>
                  {sec.customInstruction && (
                    <p className="text-[10px] text-amber-800 bg-amber-100/60 p-1.5 rounded line-clamp-2">
                      <b>Instruksi:</b> {sec.customInstruction}
                    </p>
                  )}
                </div>
              ))}

              {sections.length === 0 && (
                <div className="text-center py-6 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
                  Belum ada bagian soal. Klik "Tambahkan Bagian ke Paket" di atas.
                </div>
              )}
            </div>

            {/* TOMBOL UTAMA GENERATOR */}
            <button
              onClick={onGenerateExam}
              disabled={isGenerating || sections.length === 0}
              className="w-full py-3.5 bg-gradient-to-r from-[#EE4D2D] via-[#F05330] to-[#FF5E3A] hover:opacity-95 text-white font-extrabold text-sm uppercase tracking-wider rounded-xl shadow-md flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isGenerating ? (
                <>
                  <Loader2 size={18} className="animate-spin text-white" />
                  <span className="text-xs truncate">{loadingStatus || 'Menyusun Soal & Sync Spreadsheet...'}</span>
                </>
              ) : (
                <>
                  <Wand2 size={18} className="text-yellow-300" />
                  <span>Generate Naskah Soal</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* MODAL CUSTOM INSTRUCTION */}
      {isCustomInstrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl border border-orange-100 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold text-slate-800 uppercase">Instruksi Khusus (Opsional)</h3>
              <button onClick={() => setIsCustomInstrModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Anda dapat memberikan instruksi khusus untuk bagian ini (misal: "Wajib dalam Bahasa Inggris", "Sertakan stimulus kasus kontekstual", dsb).
            </p>
            <textarea
              placeholder="Ketik instruksi khusus tambahan Anda di sini..."
              value={tempCustomInstruction}
              onChange={(e) => setTempCustomInstruction(e.target.value)}
              className="w-full p-2.5 text-xs border border-slate-300 rounded-lg outline-none h-24 resize-none focus:ring-1 focus:ring-[#EE4D2D]"
            />
            <div className="flex gap-2">
              <button
                onClick={() => handleConfirmSection('')}
                className="flex-1 py-2 text-xs font-bold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Tanpa Instruksi
              </button>
              <button
                onClick={() => handleConfirmSection(tempCustomInstruction)}
                className="flex-1 py-2 text-xs font-bold text-white bg-[#EE4D2D] hover:bg-[#D93D1E] rounded-lg shadow-xs"
              >
                Simpan & Tambah
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
