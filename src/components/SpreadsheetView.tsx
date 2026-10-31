/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SpreadsheetRow } from '../types';
import {
  Table2,
  Download,
  Copy,
  Check,
  Search,
  Filter,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Database,
  X,
  RefreshCw,
} from 'lucide-react';
import { exportRowsToCSV, copyRowsForGoogleSheets } from '../services/spreadsheetService';

interface SpreadsheetViewProps {
  rows: SpreadsheetRow[];
  onRefreshSync: () => void;
  isSyncing: boolean;
}

export const SpreadsheetView: React.FC<SpreadsheetViewProps> = ({
  rows,
  onRefreshSync,
  isSyncing,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('Semua');
  const [copySuccess, setCopySuccess] = useState(false);
  const [selectedRowDetail, setSelectedRowDetail] = useState<SpreadsheetRow | null>(null);

  // Filtered rows
  const filteredRows = rows.filter((r) => {
    const matchesSearch =
      r.pertanyaan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.mataPelajaran.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.materiPokok.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.packageTitle.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = selectedType === 'Semua' || r.bagianTipe.toLowerCase().includes(selectedType.toLowerCase());

    return matchesSearch && matchesType;
  });

  const handleCopyForSheets = async () => {
    const ok = await copyRowsForGoogleSheets(filteredRows);
    if (ok) {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  };

  const handleExportCSV = () => {
    exportRowsToCSV(filteredRows);
  };

  return (
    <div className="flex-1 overflow-y-auto flex flex-col custom-scrollbar bg-slate-50">
      {/* Top Bar Summary Strip */}
      <div className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 py-3 shadow-xs space-y-2.5 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-orange-50 text-[#EE4D2D] rounded-lg">
              <Table2 size={18} />
            </div>
            <div>
              <h2 className="text-xs font-bold text-slate-800 uppercase tracking-tight">
                Basis Data Spreadsheet
              </h2>
              <p className="text-[10px] text-slate-500">
                {rows.length} Butir Soal Terpetakan Real-time
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={onRefreshSync}
              disabled={isSyncing}
              className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs transition-colors"
              title="Sinkronkan Ulang Basis Data"
            >
              <RefreshCw size={14} className={isSyncing ? 'animate-spin text-[#EE4D2D]' : ''} />
            </button>
            <button
              onClick={handleCopyForSheets}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-[#EE4D2D] border border-orange-200 rounded-lg text-[11px] font-bold transition-colors"
              title="Salin tabel dalam format yang bisa langsung di-paste ke Google Sheets"
            >
              {copySuccess ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
              <span>{copySuccess ? 'Tersalin!' : 'Salin Sheets'}</span>
            </button>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-[#EE4D2D] hover:bg-[#D93D1E] text-white rounded-lg text-[11px] font-bold shadow-xs transition-colors"
              title="Unduh file CSV kompatibel Google Sheets dan Excel"
            >
              <Download size={12} />
              <span>Ekspor CSV</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <Search size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari materi, soal, atau mapel..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-[#EE4D2D]"
            />
          </div>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none font-semibold text-slate-700 shrink-0"
          >
            <option value="Semua">Semua Tipe</option>
            <option value="Pilihan Ganda">Pilihan Ganda</option>
            <option value="Uraian">Uraian/Essai</option>
            <option value="Isian">Isian</option>
          </select>
        </div>
      </div>

      {/* Spreadsheet Status & Sync Banner */}
      <div className="px-4 py-2 bg-emerald-50/70 border-b border-emerald-100 flex items-center justify-between text-[11px] text-emerald-800 shrink-0">
        <div className="flex items-center gap-1.5 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Real-time Sync Aktif • Tersimpan di Ruang Privat</span>
        </div>
        <span className="text-[10px] text-emerald-700 font-bold tabular-nums">
          {filteredRows.length} dari {rows.length} baris
        </span>
      </div>

      {/* Live Spreadsheet Grid View */}
      <div className="flex-1 p-4 overflow-x-auto">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gradient-to-r from-orange-50/80 to-amber-50/80 text-slate-800 border-b border-orange-200 text-[11px]">
                <th className="p-2.5 w-10 text-center font-bold">#</th>
                <th className="p-2.5 font-bold whitespace-nowrap">Mata Pelajaran & Jenjang</th>
                <th className="p-2.5 font-bold whitespace-nowrap">Bentuk</th>
                <th className="p-2.5 font-bold min-w-[200px]">Pertanyaan Soal</th>
                <th className="p-2.5 font-bold min-w-[120px]">Kunci Jawaban</th>
                <th className="p-2.5 font-bold w-16 text-center">Kognitif</th>
                <th className="p-2.5 font-bold min-w-[140px]">Indikator & Materi</th>
                <th className="p-2.5 w-12 text-center font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {filteredRows.map((row, idx) => (
                <tr
                  key={row.id}
                  onClick={() => setSelectedRowDetail(row)}
                  className="hover:bg-orange-50/40 transition-colors cursor-pointer group"
                >
                  <td className="p-2.5 text-center font-bold text-slate-500 text-[11px] tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="p-2.5 whitespace-nowrap">
                    <p className="font-bold text-slate-900">{row.mataPelajaran}</p>
                    <p className="text-[10px] text-slate-500">{row.jenjangKelas}</p>
                  </td>
                  <td className="p-2.5 whitespace-nowrap">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                      {row.bagianTipe}
                    </span>
                  </td>
                  <td className="p-2.5">
                    <p className="line-clamp-2 text-slate-800 leading-snug">{row.pertanyaan}</p>
                  </td>
                  <td className="p-2.5">
                    <p className="line-clamp-1 font-semibold text-[#EE4D2D] leading-snug">
                      {row.kunciJawaban}
                    </p>
                  </td>
                  <td className="p-2.5 text-center">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                        row.dimensiKognitif.startsWith('C4') ||
                        row.dimensiKognitif.startsWith('C5') ||
                        row.dimensiKognitif.startsWith('C6')
                          ? 'bg-orange-100 text-[#EE4D2D]'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {row.dimensiKognitif}
                    </span>
                  </td>
                  <td className="p-2.5">
                    <p className="text-[11px] font-medium text-slate-800 line-clamp-1">{row.materiPokok}</p>
                    <p className="text-[10px] text-slate-400 line-clamp-1">{row.indikatorSoal}</p>
                  </td>
                  <td className="p-2.5 text-center">
                    <ChevronRight size={14} className="text-slate-400 group-hover:text-[#EE4D2D] mx-auto" />
                  </td>
                </tr>
              ))}

              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-400 text-xs">
                    Tidak ada baris data yang cocok dengan kriteria pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Row Detail Modal */}
      {selectedRowDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl border border-orange-100 p-4 space-y-3 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-md bg-[#EE4D2D] text-white text-xs font-bold flex items-center justify-center">
                  {selectedRowDetail.nomorSoal}
                </span>
                <h3 className="text-xs font-bold text-slate-800 uppercase">Detail Baris Spreadsheet</h3>
              </div>
              <button
                onClick={() => setSelectedRowDetail(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X size={16} />
              </button>
            </div>

            <div className="overflow-y-auto space-y-2.5 flex-1 text-xs">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Paket Soal</span>
                <p className="font-bold text-slate-800">{selectedRowDetail.packageTitle}</p>
                <p className="text-[10px] text-slate-500">
                  {selectedRowDetail.mataPelajaran} • {selectedRowDetail.jenjangKelas}
                </p>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                  Pertanyaan Lengkap
                </span>
                <p className="text-slate-800 leading-relaxed font-medium">{selectedRowDetail.pertanyaan}</p>
              </div>

              {/* Options */}
              {selectedRowDetail.opsiA && selectedRowDetail.opsiA !== '-' && (
                <div className="p-2.5 bg-orange-50/50 rounded-xl border border-orange-100 space-y-1">
                  <span className="text-[10px] font-bold text-orange-800 uppercase block">Opsi Jawaban</span>
                  <p className="text-[11px] text-slate-700"><b>A.</b> {selectedRowDetail.opsiA}</p>
                  <p className="text-[11px] text-slate-700"><b>B.</b> {selectedRowDetail.opsiB}</p>
                  {selectedRowDetail.opsiC && selectedRowDetail.opsiC !== '-' && (
                    <p className="text-[11px] text-slate-700"><b>C.</b> {selectedRowDetail.opsiC}</p>
                  )}
                  {selectedRowDetail.opsiD && selectedRowDetail.opsiD !== '-' && (
                    <p className="text-[11px] text-slate-700"><b>D.</b> {selectedRowDetail.opsiD}</p>
                  )}
                  {selectedRowDetail.opsiE && selectedRowDetail.opsiE !== '-' && (
                    <p className="text-[11px] text-slate-700"><b>E.</b> {selectedRowDetail.opsiE}</p>
                  )}
                </div>
              )}

              <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200">
                <span className="text-[10px] font-bold text-emerald-800 uppercase block mb-0.5">
                  Kunci Jawaban
                </span>
                <p className="font-bold text-emerald-900">{selectedRowDetail.kunciJawaban}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 bg-slate-50 rounded-lg">
                  <span className="text-[10px] text-slate-400 block">Level Kognitif</span>
                  <span className="font-bold text-slate-800">{selectedRowDetail.dimensiKognitif}</span>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg">
                  <span className="text-[10px] text-slate-400 block">Tanggal Input</span>
                  <span className="font-bold text-slate-800">{selectedRowDetail.tanggalInput}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedRowDetail(null)}
              className="w-full py-2 bg-slate-900 text-white text-xs font-bold rounded-xl"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
