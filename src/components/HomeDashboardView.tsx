/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { UserProfile, ExamPackage, SpreadsheetRow } from '../types';
import {
  Wand2,
  Table2,
  Gamepad2,
  FileDown,
  Sparkles,
  ChevronRight,
  Database,
  Trash2,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
} from 'lucide-react';

interface HomeDashboardViewProps {
  user: UserProfile;
  packages: ExamPackage[];
  spreadsheetRows: SpreadsheetRow[];
  onNavigateToTab: (tab: 'create' | 'result' | 'quiz' | 'spreadsheet') => void;
  onSelectPackage: (pkg: ExamPackage) => void;
  onDeletePackage: (id: string) => void;
}

export const HomeDashboardView: React.FC<HomeDashboardViewProps> = ({
  user,
  packages,
  spreadsheetRows,
  onNavigateToTab,
  onSelectPackage,
  onDeletePackage,
}) => {
  const totalQuestions = spreadsheetRows.length;

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar pb-6">
      {/* 1. Shopee-Styled Hero Greeting Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#EE4D2D] via-[#F15531] to-[#FF6B47] text-white p-4 shadow-md">
        <div className="absolute top-0 right-0 -mr-6 -mt-6 w-32 h-32 rounded-full bg-white/10 blur-xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-orange-100 flex items-center gap-1">
              <Sparkles size={12} className="text-yellow-300" />
              Portal Guru & Bank Soal
            </span>
            <span className="text-[10px] bg-white/20 backdrop-blur-xs px-2 py-0.5 rounded-full font-bold">
              Kurikulum Merdeka
            </span>
          </div>

          <h2 className="text-lg font-extrabold tracking-tight">Halo, {user.name}!</h2>
          <p className="text-xs text-orange-100 mt-0.5 line-clamp-1">{user.institution}</p>

          {/* Quick Metrics Bar */}
          <div className="mt-3 grid grid-cols-3 gap-2 bg-black/15 backdrop-blur-xs p-2.5 rounded-xl border border-white/10 text-center">
            <div>
              <p className="text-[10px] text-orange-200">Total Paket</p>
              <p className="text-base font-extrabold text-white tabular-nums">{packages.length}</p>
            </div>
            <div className="border-x border-white/15">
              <p className="text-[10px] text-orange-200">Soal Spreadsheet</p>
              <p className="text-base font-extrabold text-yellow-300 tabular-nums">{totalQuestions}</p>
            </div>
            <div>
              <p className="text-[10px] text-orange-200">Status Sync</p>
              <p className="text-xs font-bold text-emerald-200 flex items-center justify-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Real-time
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Shopee-like Quick Feature Buttons */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Layanan Utama</h3>
          <span className="text-[10px] text-slate-400">Efisiensi Guru</span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {/* Action 1: Buat Soal */}
          <button
            onClick={() => onNavigateToTab('create')}
            className="flex flex-col items-center justify-center p-2.5 bg-white rounded-xl border border-orange-100 shadow-xs hover:border-[#EE4D2D] active:scale-95 transition-all text-center"
          >
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#EE4D2D] flex items-center justify-center mb-1.5 shadow-xs">
              <Wand2 size={20} />
            </div>
            <span className="text-[11px] font-bold text-slate-800 leading-tight">Buat Soal</span>
            <span className="text-[9px] text-slate-400">AI Gemini</span>
          </button>

          {/* Action 2: Spreadsheet */}
          <button
            onClick={() => onNavigateToTab('spreadsheet')}
            className="flex flex-col items-center justify-center p-2.5 bg-white rounded-xl border border-orange-100 shadow-xs hover:border-[#EE4D2D] active:scale-95 transition-all text-center"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-1.5 shadow-xs">
              <Table2 size={20} />
            </div>
            <span className="text-[11px] font-bold text-slate-800 leading-tight">Spreadsheet</span>
            <span className="text-[9px] text-slate-400">Live DB</span>
          </button>

          {/* Action 3: Kuis Interaktif */}
          <button
            onClick={() => onNavigateToTab('quiz')}
            className="flex flex-col items-center justify-center p-2.5 bg-white rounded-xl border border-orange-100 shadow-xs hover:border-[#EE4D2D] active:scale-95 transition-all text-center"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-1.5 shadow-xs">
              <Gamepad2 size={20} />
            </div>
            <span className="text-[11px] font-bold text-slate-800 leading-tight">Mode Kuis</span>
            <span className="text-[9px] text-slate-400">Kelas Seru</span>
          </button>

          {/* Action 4: Naskah Soal */}
          <button
            onClick={() => onNavigateToTab('result')}
            className="flex flex-col items-center justify-center p-2.5 bg-white rounded-xl border border-orange-100 shadow-xs hover:border-[#EE4D2D] active:scale-95 transition-all text-center"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-1.5 shadow-xs">
              <FileDown size={20} />
            </div>
            <span className="text-[11px] font-bold text-slate-800 leading-tight">Naskah .DOC</span>
            <span className="text-[9px] text-slate-400">Unduh Word</span>
          </button>
        </div>
      </div>

      {/* 3. Live Spreadsheet Sync Notice */}
      <div className="p-3 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-200/80 flex items-center gap-3">
        <div className="p-2 bg-[#EE4D2D] text-white rounded-lg shrink-0">
          <Database size={16} />
        </div>
        <div className="flex-1 overflow-hidden">
          <p className="text-xs font-bold text-slate-900 leading-tight">Basis Data Spreadsheet Terkoneksi</p>
          <p className="text-[10px] text-slate-600 leading-tight mt-0.5 truncate">
            {spreadsheetRows.length} butir soal tersimpan dan siap diekspor ke Google Sheets & Excel.
          </p>
        </div>
        <button
          onClick={() => onNavigateToTab('spreadsheet')}
          className="text-xs font-bold text-[#EE4D2D] hover:underline shrink-0 flex items-center"
        >
          Lihat <ChevronRight size={14} />
        </button>
      </div>

      {/* 4. Daftar Paket Soal Saya */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Paket Soal Saya ({packages.length})
          </h3>
          <button
            onClick={() => onNavigateToTab('create')}
            className="text-[11px] font-bold text-[#EE4D2D] hover:underline"
          >
            + Buat Baru
          </button>
        </div>

        <div className="space-y-2">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white rounded-xl p-3 border border-slate-200 shadow-xs hover:border-orange-300 transition-all flex flex-col gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 overflow-hidden">
                  <div className="p-2 bg-orange-50 rounded-lg text-[#EE4D2D] shrink-0 mt-0.5">
                    <BookOpen size={16} />
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="font-bold text-xs text-slate-900 leading-snug line-clamp-1">
                      {pkg.title}
                    </h4>
                    <p className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <span>{pkg.subject}</span>
                      <span>•</span>
                      <span className="font-semibold text-slate-700">{pkg.grade}</span>
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => onDeletePackage(pkg.id)}
                  className="text-slate-400 hover:text-red-500 p-1 rounded-md transition-colors shrink-0"
                  title="Hapus paket ini"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              {/* Status and Action Row */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2 text-slate-500 text-[10px]">
                  <span className="flex items-center gap-1">
                    <Clock size={10} />
                    {pkg.updatedAt.slice(0, 10)}
                  </span>
                  <span>•</span>
                  <span className="font-bold text-slate-700">{pkg.totalSoal} Butir Soal</span>
                  <span className="hidden xs:inline-flex items-center gap-0.5 text-emerald-600 font-semibold">
                    <CheckCircle2 size={10} /> In Spreadsheet
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      onSelectPackage(pkg);
                      onNavigateToTab('result');
                    }}
                    className="px-2.5 py-1 bg-orange-50 text-[#EE4D2D] hover:bg-orange-100 rounded-md font-bold text-[11px] transition-colors"
                  >
                    Buka Naskah
                  </button>
                  <button
                    onClick={() => {
                      onSelectPackage(pkg);
                      onNavigateToTab('quiz');
                    }}
                    className="px-2.5 py-1 bg-[#EE4D2D] text-white hover:bg-[#D93D1E] rounded-md font-bold text-[11px] shadow-2xs transition-colors"
                  >
                    Kuis
                  </button>
                </div>
              </div>
            </div>
          ))}

          {packages.length === 0 && (
            <div className="text-center py-8 bg-white rounded-xl border border-dashed border-slate-200 p-4">
              <p className="text-xs text-slate-500 font-medium">Belum ada paket soal tersimpan.</p>
              <button
                onClick={() => onNavigateToTab('create')}
                className="mt-2 text-xs font-bold text-[#EE4D2D] hover:underline"
              >
                Mulai buat naskah soal pertama Anda
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
