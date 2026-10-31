/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ExamPackage, QuestionItem } from '../types';
import {
  FileDown,
  Database,
  Gamepad2,
  Image as ImageIcon,
  Repeat,
  Trash2,
  Edit3,
  Save,
  CheckCircle2,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { cleanOptionText } from '../services/geminiService';

interface ExamResultViewProps {
  examPackage: ExamPackage | null;
  onExportWord: () => void;
  onStartQuiz: () => void;
  onSyncSpreadsheet: () => void;
  onRegenerateQuestion: (sectionIdx: number, questionIdx: number) => void;
  onRegenerateImage: (sectionIdx: number, questionIdx: number, prompt: string) => void;
  onDeleteImage: (sectionIdx: number, questionIdx: number) => void;
  onUpdateImagePrompt: (sectionIdx: number, questionIdx: number, newPrompt: string) => void;
  regeneratingIds: { [key: string]: boolean };
  regeneratingQuestionIds: { [key: string]: boolean };
}

export const ExamResultView: React.FC<ExamResultViewProps> = ({
  examPackage,
  onExportWord,
  onStartQuiz,
  onSyncSpreadsheet,
  onRegenerateQuestion,
  onRegenerateImage,
  onDeleteImage,
  onUpdateImagePrompt,
  regeneratingIds,
  regeneratingQuestionIds,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'soal' | 'kunci' | 'kisi'>('soal');
  const [editingPromptKey, setEditingPromptKey] = useState<string | null>(null);
  const [tempPromptText, setTempPromptText] = useState('');

  if (!examPackage || !examPackage.data?.ujian?.length) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-orange-50 text-[#EE4D2D] flex items-center justify-center mb-3">
          <FileDown size={28} />
        </div>
        <h3 className="font-bold text-sm text-slate-800 uppercase">Belum Ada Naskah Soal</h3>
        <p className="text-xs text-slate-500 max-w-xs mt-1">
          Silakan susun spesifikasi soal di tab <b>Buat Soal</b> dan klik tombol Generate.
        </p>
      </div>
    );
  }

  const { data, globalConfig } = examPackage;

  const handleStartEditPrompt = (key: string, currentPrompt: string) => {
    setEditingPromptKey(key);
    setTempPromptText(currentPrompt || '');
  };

  const handleSavePrompt = (secIdx: number, qIdx: number) => {
    onUpdateImagePrompt(secIdx, qIdx, tempPromptText);
    setEditingPromptKey(null);
    onRegenerateImage(secIdx, qIdx, tempPromptText);
  };

  return (
    <div className="flex-1 overflow-y-auto flex flex-col custom-scrollbar bg-slate-50">
      {/* Top Floating Action Strip */}
      <div className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 py-2.5 shadow-xs flex items-center justify-between gap-2 shrink-0">
        {/* Sub-tabs */}
        <div className="flex bg-slate-100 rounded-lg p-0.5 text-[11px] font-bold">
          <button
            onClick={() => setActiveSubTab('soal')}
            className={`px-3 py-1 rounded-md transition-colors ${
              activeSubTab === 'soal' ? 'bg-white text-[#EE4D2D] shadow-xs' : 'text-slate-600'
            }`}
          >
            Naskah Soal
          </button>
          <button
            onClick={() => setActiveSubTab('kunci')}
            className={`px-3 py-1 rounded-md transition-colors ${
              activeSubTab === 'kunci' ? 'bg-white text-[#EE4D2D] shadow-xs' : 'text-slate-600'
            }`}
          >
            Kunci
          </button>
          <button
            onClick={() => setActiveSubTab('kisi')}
            className={`px-3 py-1 rounded-md transition-colors ${
              activeSubTab === 'kisi' ? 'bg-white text-[#EE4D2D] shadow-xs' : 'text-slate-600'
            }`}
          >
            Kisi-Kisi
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onSyncSpreadsheet}
            className="flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-xs font-bold transition-colors"
            title="Sinkronkan ke Spreadsheet DB"
          >
            <Database size={12} />
            <span className="hidden xs:inline">Sync DB</span>
          </button>
          <button
            onClick={onStartQuiz}
            className="flex items-center gap-1 px-2.5 py-1 bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 rounded-lg text-xs font-bold transition-colors"
            title="Mulai Kuis Interaktif"
          >
            <Gamepad2 size={12} />
            <span className="hidden xs:inline">Kuis</span>
          </button>
          <button
            onClick={onExportWord}
            className="flex items-center gap-1 px-3 py-1 bg-[#EE4D2D] hover:bg-[#D93D1E] text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
          >
            <FileDown size={12} />
            <span>.DOC</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-4 space-y-4 flex-1">
        {/* Naskah Header Box */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
          <div className="text-center border-b border-slate-200 pb-3 mb-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
              Naskah Penilaian Pembelajaran
            </h2>
            <p className="text-[11px] text-slate-600 font-semibold">{globalConfig.institution}</p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
            <div>
              <span className="text-slate-400">Mata Pelajaran:</span>{' '}
              <span className="font-bold text-slate-800">{globalConfig.subject}</span>
            </div>
            <div>
              <span className="text-slate-400">Kelas / Fase:</span>{' '}
              <span className="font-bold text-slate-800">{globalConfig.grade} ({globalConfig.phase})</span>
            </div>
            <div>
              <span className="text-slate-400">Penyusun:</span>{' '}
              <span className="font-bold text-slate-800">{globalConfig.teacherName}</span>
            </div>
            <div>
              <span className="text-slate-400">Status Sync:</span>{' '}
              <span className="font-bold text-emerald-600 inline-flex items-center gap-1">
                <CheckCircle2 size={12} /> Real-time
              </span>
            </div>
          </div>
        </div>

        {/* SUBTAB 1: SOAL LENGKAP */}
        {activeSubTab === 'soal' && (
          <div className="space-y-4">
            {data.ujian.map((part, secIdx) => (
              <div key={secIdx} className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-orange-100 pb-2">
                  <h3 className="text-xs font-extrabold text-[#EE4D2D] uppercase tracking-wider">
                    {part.judul_bagian}
                  </h3>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {part.soal.length} Butir Soal
                  </span>
                </div>

                <div className="space-y-4">
                  {part.soal.map((q, qIdx) => {
                    const uniqueKey = `${secIdx}-${qIdx}`;
                    const isRegenImg = regeneratingIds[uniqueKey];
                    const isRegenQ = regeneratingQuestionIds[uniqueKey];
                    const isEditing = editingPromptKey === uniqueKey;

                    return (
                      <div
                        key={q.no}
                        className={`p-3.5 rounded-xl border border-slate-200 transition-opacity ${
                          isRegenQ ? 'opacity-40 bg-slate-50' : 'bg-white'
                        }`}
                      >
                        {/* Number & Question Text */}
                        <div className="flex items-start gap-2.5">
                          <span className="w-6 h-6 rounded-md bg-orange-50 text-[#EE4D2D] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                            {q.no}
                          </span>
                          <div className="flex-1 overflow-hidden">
                            <div
                              className="text-xs font-medium text-slate-800 leading-relaxed"
                              dangerouslySetInnerHTML={{ __html: q.pertanyaan }}
                            />

                            {/* Image Section if available */}
                            {(q.image || q.image_prompt) && (
                              <div className="my-3 p-2.5 bg-orange-50/50 rounded-xl border border-orange-100 flex flex-col xs:flex-row items-center gap-3">
                                <div className="relative w-28 h-24 bg-white rounded-lg border border-orange-200 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                                  {isRegenImg ? (
                                    <Loader2 className="animate-spin text-[#EE4D2D]" size={20} />
                                  ) : q.image ? (
                                    <img src={q.image} alt="Ilustrasi Soal" className="w-full h-full object-contain" />
                                  ) : (
                                    <div className="text-center p-1">
                                      <ImageIcon size={20} className="text-slate-300 mx-auto" />
                                      <span className="text-[9px] text-slate-400 block mt-0.5">Sedang dibuat</span>
                                    </div>
                                  )}
                                </div>

                                <div className="flex-1 w-full space-y-1.5">
                                  {isEditing ? (
                                    <div className="space-y-1.5">
                                      <textarea
                                        value={tempPromptText}
                                        onChange={(e) => setTempPromptText(e.target.value)}
                                        className="w-full p-1.5 text-[11px] border border-orange-300 rounded-lg outline-none h-14 resize-none"
                                        placeholder="Deskripsikan gambar ilustrasi dalam Bahasa Inggris..."
                                      />
                                      <div className="flex gap-1.5 justify-end">
                                        <button
                                          onClick={() => setEditingPromptKey(null)}
                                          className="px-2 py-1 text-[10px] text-slate-500 font-bold"
                                        >
                                          Batal
                                        </button>
                                        <button
                                          onClick={() => handleSavePrompt(secIdx, qIdx)}
                                          className="px-2 py-1 bg-[#EE4D2D] text-white text-[10px] font-bold rounded"
                                        >
                                          Simpan & Gambar
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <>
                                      <p className="text-[10px] text-slate-500 italic line-clamp-2">
                                        Prompt: "{q.image_prompt || 'Educational diagram'}"
                                      </p>
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <button
                                          onClick={() => handleStartEditPrompt(uniqueKey, q.image_prompt || '')}
                                          className="px-2 py-0.5 bg-white border border-slate-200 text-slate-700 text-[10px] font-bold rounded flex items-center gap-1 hover:bg-slate-50"
                                        >
                                          <Edit3 size={10} /> Edit Prompt
                                        </button>
                                        <button
                                          onClick={() => onRegenerateImage(secIdx, qIdx, q.image_prompt || '')}
                                          disabled={isRegenImg}
                                          className="px-2 py-0.5 bg-orange-50 border border-orange-200 text-[#EE4D2D] text-[10px] font-bold rounded flex items-center gap-1 hover:bg-orange-100 disabled:opacity-50"
                                        >
                                          <RefreshCw size={10} className={isRegenImg ? 'animate-spin' : ''} />
                                          Gambar Ulang
                                        </button>
                                        {q.image && (
                                          <button
                                            onClick={() => onDeleteImage(secIdx, qIdx)}
                                            className="px-2 py-0.5 text-red-600 hover:text-red-700 text-[10px] font-bold flex items-center gap-1"
                                          >
                                            <Trash2 size={10} /> Hapus
                                          </button>
                                        )}
                                      </div>
                                    </>
                                  )}
                                </div>
                              </div>
                            )}

                            {/* Opsi Jawaban PG */}
                            {q.opsi && part.tipe.toLowerCase().includes('pilihan ganda') && (
                              <div className="mt-2 space-y-1.5 pl-1">
                                {q.opsi.map((opt, oIdx) => {
                                  const letter = String.fromCharCode(65 + oIdx);
                                  const clean = cleanOptionText(opt);
                                  return (
                                    <div key={oIdx} className="flex items-start gap-2 text-xs text-slate-700">
                                      <span className="font-bold text-slate-900 w-4">{letter}.</span>
                                      <div
                                        className="leading-snug"
                                        dangerouslySetInnerHTML={{ __html: clean }}
                                      />
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {/* Regenerate Question Text Button */}
                            <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                              <span className="text-[10px] text-slate-400">
                                Level: <b className="text-slate-700">{q.kisi_kisi?.level || 'C3'}</b>
                              </span>
                              <button
                                onClick={() => onRegenerateQuestion(secIdx, qIdx)}
                                disabled={isRegenQ || isRegenImg}
                                className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-slate-600 hover:text-[#EE4D2D] bg-slate-50 hover:bg-orange-50 border border-slate-200 rounded-md transition-colors disabled:opacity-50"
                              >
                                <Repeat size={10} className={isRegenQ ? 'animate-spin' : ''} />
                                <span>{isRegenQ ? 'Menyusun Soal Baru...' : 'Buat Soal Ulang'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* SUBTAB 2: KUNCI JAWABAN */}
        {activeSubTab === 'kunci' && (
          <div className="space-y-4">
            {data.ujian.map((part, pIdx) => (
              <div key={pIdx} className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
                <h3 className="text-xs font-bold text-slate-800 uppercase border-b border-slate-100 pb-2 mb-3">
                  {part.judul_bagian}
                </h3>
                <div className="divide-y divide-slate-100 text-xs">
                  {part.soal.map((q) => (
                    <div key={q.no} className="py-2 flex items-start gap-3">
                      <span className="font-bold text-[#EE4D2D] w-6 shrink-0 text-center">{q.no}</span>
                      <div className="font-medium text-slate-800 leading-relaxed">{q.kunci}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* SUBTAB 3: KISI-KISI SOAL */}
        {activeSubTab === 'kisi' && (
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs overflow-x-auto">
            <h3 className="text-xs font-bold text-slate-800 uppercase border-b border-slate-100 pb-2 mb-3">
              Matriks Kisi-Kisi Soal (Bloom Revisi)
            </h3>
            <table className="w-full text-[11px] text-left border-collapse">
              <thead>
                <tr className="bg-orange-50/60 text-slate-800 border-b border-orange-100">
                  <th className="p-2 w-8 text-center">No</th>
                  <th className="p-2">Materi Pokok</th>
                  <th className="p-2">Indikator Soal</th>
                  <th className="p-2 w-12 text-center">Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.ujian.flatMap((part) =>
                  (part.kisi_kisi || []).map((row, rIdx) => (
                    <tr key={`${part.tipe}-${rIdx}`} className="hover:bg-slate-50">
                      <td className="p-2 text-center font-bold text-[#EE4D2D]">{row.no}</td>
                      <td className="p-2 font-medium text-slate-800">{row.materi}</td>
                      <td className="p-2 text-slate-600">{row.indikator}</td>
                      <td className="p-2 text-center font-bold text-slate-700">{row.level}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
