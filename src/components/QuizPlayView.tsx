/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ExamPackage, QuestionItem } from '../types';
import {
  Gamepad2,
  Check,
  X,
  ArrowRight,
  RotateCcw,
  Trophy,
  Sparkles,
  ArrowLeft,
  Eye,
} from 'lucide-react';
import { cleanOptionText } from '../services/geminiService';

interface QuizPlayViewProps {
  examPackage: ExamPackage | null;
  onBackToResult: () => void;
}

interface FlatQuestion extends QuestionItem {
  sectionTitle: string;
  type: string;
}

export const QuizPlayView: React.FC<QuizPlayViewProps> = ({ examPackage, onBackToResult }) => {
  if (!examPackage || !examPackage.data?.ujian?.length) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
          <Gamepad2 size={28} />
        </div>
        <h3 className="font-bold text-sm text-slate-800 uppercase">Belum Ada Soal untuk Kuis</h3>
        <p className="text-xs text-slate-500 max-w-xs mt-1">
          Silakan buat naskah soal terlebih dahulu untuk memulai kuis kelas interaktif.
        </p>
      </div>
    );
  }

  // Flatten questions from all sections
  const flatQuestions: FlatQuestion[] = [];
  examPackage.data.ujian.forEach((part) => {
    part.soal.forEach((q) => {
      flatQuestions.push({
        ...q,
        sectionTitle: part.judul_bagian,
        type: part.tipe,
      });
    });
  });

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOptIdx, setSelectedOptIdx] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showManualAnswer, setShowManualAnswer] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const currentQ = flatQuestions[currentIdx];
  const isMC = currentQ?.type?.toLowerCase().includes('pilihan ganda') && currentQ.opsi && currentQ.opsi.length > 0;

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedOptIdx(idx);
    setIsAnswered(true);

    const correctLetter = currentQ.kunci.trim().charAt(0).toUpperCase();
    const selectedLetter = String.fromCharCode(65 + idx);

    if (selectedLetter === correctLetter) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx < flatQuestions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOptIdx(null);
      setIsAnswered(false);
      setShowManualAnswer(false);
    } else {
      setIsFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOptIdx(null);
    setIsAnswered(false);
    setShowManualAnswer(false);
    setCorrectCount(0);
    setIsFinished(false);
  };

  // Score Celebration Screen
  if (isFinished) {
    const scorePct = Math.round((correctCount / flatQuestions.length) * 100);

    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-slate-900 via-slate-900 to-black text-white relative">
        <div className="w-20 h-20 rounded-full bg-yellow-400/20 text-yellow-400 flex items-center justify-center mb-4 shadow-lg ring-8 ring-yellow-400/10">
          <Trophy size={40} />
        </div>
        <h2 className="text-2xl font-extrabold tracking-tight">Kuis Selesai!</h2>
        <p className="text-xs text-slate-400 mt-1">Pembelajaran {examPackage.subject}</p>

        <div className="my-6 p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 w-full max-w-xs">
          <p className="text-[11px] text-orange-200 font-semibold uppercase tracking-wider">Skor Kuis Kelas</p>
          <p className="text-5xl font-extrabold text-yellow-300 mt-1 tabular-nums">{scorePct}%</p>
          <p className="text-xs text-slate-300 mt-2">
            Benar <b>{correctCount}</b> dari <b>{flatQuestions.length}</b> butir soal
          </p>
        </div>

        <div className="flex gap-2.5 w-full max-w-xs">
          <button
            onClick={handleRestart}
            className="flex-1 py-3 bg-[#EE4D2D] hover:bg-[#D93D1E] text-white font-bold text-xs uppercase rounded-xl flex items-center justify-center gap-1.5 shadow-md"
          >
            <RotateCcw size={14} /> Main Lagi
          </button>
          <button
            onClick={onBackToResult}
            className="flex-1 py-3 bg-white/15 hover:bg-white/25 text-white font-bold text-xs uppercase rounded-xl border border-white/20 flex items-center justify-center gap-1.5"
          >
            Naskah Soal
          </button>
        </div>
      </div>
    );
  }

  const progressPct = Math.round(((currentIdx + 1) / flatQuestions.length) * 100);

  return (
    <div className="flex-1 flex flex-col overflow-y-auto bg-slate-900 text-white relative custom-scrollbar">
      {/* Top Header Strip */}
      <div className="sticky top-0 z-20 bg-slate-950/80 backdrop-blur-md border-b border-white/10 px-4 py-2.5 flex items-center justify-between">
        <button
          onClick={onBackToResult}
          className="text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1"
        >
          <ArrowLeft size={14} /> Keluar
        </button>
        <span className="text-xs font-bold text-orange-400 uppercase tracking-widest">
          Soal {currentIdx + 1} / {flatQuestions.length}
        </span>
        <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded font-mono">
          Benar: {correctCount}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-800 h-1.5">
        <div
          className="bg-gradient-to-r from-[#EE4D2D] to-yellow-400 h-1.5 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Question Content */}
      <div className="p-4 flex-1 flex flex-col justify-center max-w-md mx-auto w-full space-y-4">
        {/* Section Badge */}
        <div className="text-center">
          <span className="text-[10px] uppercase font-bold tracking-wider text-orange-300 bg-orange-950/50 px-2.5 py-1 rounded-full border border-orange-800/60 inline-flex items-center gap-1">
            <Sparkles size={10} /> {currentQ.sectionTitle}
          </span>
        </div>

        {/* Optional Illustration */}
        {currentQ.image && (
          <div className="flex justify-center">
            <div className="max-h-40 bg-white p-2 rounded-xl shadow-md border border-white/20 overflow-hidden">
              <img src={currentQ.image} alt="Soal" className="max-h-36 object-contain rounded-lg" />
            </div>
          </div>
        )}

        {/* Question Text */}
        <div
          className="text-sm xs:text-base font-bold text-center text-white leading-relaxed px-2"
          dangerouslySetInnerHTML={{ __html: currentQ.pertanyaan }}
        />

        {/* Options Grid (If Multiple Choice) */}
        {isMC ? (
          <div className="space-y-2 mt-2">
            {currentQ.opsi!.map((opt, oIdx) => {
              const letter = String.fromCharCode(65 + oIdx);
              const clean = cleanOptionText(opt);
              const isSelected = selectedOptIdx === oIdx;
              const isCorrect = letter === currentQ.kunci.trim().charAt(0).toUpperCase();

              let btnStyle = 'bg-white/10 hover:bg-white/15 border-white/10 text-white';
              if (isAnswered) {
                if (isCorrect) {
                  btnStyle = 'bg-emerald-600 border-emerald-400 text-white shadow-lg ring-2 ring-emerald-400';
                } else if (isSelected && !isCorrect) {
                  btnStyle = 'bg-red-600/80 border-red-500 text-white opacity-80';
                } else {
                  btnStyle = 'bg-white/5 border-white/5 text-slate-500 opacity-40';
                }
              }

              return (
                <button
                  key={oIdx}
                  onClick={() => handleSelectOption(oIdx)}
                  disabled={isAnswered}
                  className={`w-full p-3 rounded-xl border text-left text-xs font-semibold flex items-center gap-3 transition-all ${btnStyle}`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                      isAnswered && isCorrect ? 'bg-white text-emerald-800' : 'bg-white/15 text-white'
                    }`}
                  >
                    {letter}
                  </span>
                  <div
                    className="flex-1 leading-snug"
                    dangerouslySetInnerHTML={{ __html: clean }}
                  />
                  {isAnswered && isCorrect && <Check size={16} className="text-white shrink-0" />}
                  {isAnswered && isSelected && !isCorrect && <X size={16} className="text-white shrink-0" />}
                </button>
              );
            })}
          </div>
        ) : (
          /* Non-MC Fallback (Uraian/Isian) */
          <div className="p-4 bg-white/10 rounded-2xl border border-white/10 text-center space-y-3">
            <p className="text-xs text-slate-300">
              Pertanyaan ini berbentuk <b>{currentQ.type}</b>. Diskusikan dan jawab bersama peserta didik.
            </p>
            {!showManualAnswer ? (
              <button
                onClick={() => {
                  setShowManualAnswer(true);
                  setIsAnswered(true);
                }}
                className="py-2.5 px-4 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 mx-auto"
              >
                <Eye size={14} /> Buka Kunci Jawaban
              </button>
            ) : (
              <div className="p-3 bg-emerald-950/60 rounded-xl border border-emerald-500/40 text-left">
                <span className="text-[10px] text-emerald-300 font-bold uppercase block mb-1">
                  Kunci Jawaban Guru:
                </span>
                <p className="text-xs text-white leading-relaxed">{currentQ.kunci}</p>
              </div>
            )}
          </div>
        )}

        {/* Next Question CTA */}
        {isAnswered && (
          <div className="pt-2">
            <button
              onClick={handleNext}
              className="w-full py-3 bg-[#EE4D2D] hover:bg-[#D93D1E] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg flex items-center justify-center gap-2 animate-in fade-in"
            >
              <span>{currentIdx < flatQuestions.length - 1 ? 'Soal Berikutnya' : 'Lihat Hasil Akhir'}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
