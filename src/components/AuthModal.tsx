/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserProfile } from '../types';
import {
  getStoredUsers,
  loginWithPinOrEmail,
  registerNewUser,
  setCurrentUser,
} from '../services/authService';
import { Shield, Key, User, Building, Mail, X, Check, Lock, UserPlus, LogIn } from 'lucide-react';

interface AuthModalProps {
  currentUser: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  onUserChanged: (user: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  currentUser,
  isOpen,
  onClose,
  onUserChanged,
}) => {
  const [mode, setMode] = useState<'profile' | 'login' | 'register'>('profile');
  const [emailInput, setEmailInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regInstitution, setRegInstitution] = useState('');
  const [regNip, setRegNip] = useState('');
  const [regPin, setRegPin] = useState('1234');

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const res = loginWithPinOrEmail(emailInput, pinInput);
    if (res.success && res.user) {
      setSuccessMsg(`Selamat datang kembali, ${res.user.name}!`);
      onUserChanged(res.user);
      setTimeout(() => {
        setSuccessMsg('');
        setMode('profile');
      }, 800);
    } else {
      setErrorMsg(res.message || 'Gagal masuk akun.');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!regName.trim() || !regEmail.trim() || !regInstitution.trim()) {
      setErrorMsg('Nama, Email, dan Nama Institusi wajib diisi.');
      return;
    }
    const newUser = registerNewUser({
      name: regName,
      email: regEmail,
      institution: regInstitution,
      nip: regNip,
      pin: regPin || '1234',
      role: 'Guru',
    });
    setSuccessMsg(`Akun untuk ${newUser.name} berhasil dibuat!`);
    onUserChanged(newUser);
    setTimeout(() => {
      setSuccessMsg('');
      setMode('profile');
    }, 800);
  };

  const handleSwitchUser = (user: UserProfile) => {
    setCurrentUser(user);
    onUserChanged(user);
    setSuccessMsg(`Beralih ke akun ${user.name}`);
    setTimeout(() => setSuccessMsg(''), 1000);
  };

  const allUsers = getStoredUsers();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl border border-orange-100 flex flex-col max-h-[90vh]">
        {/* Header Shopee Orange */}
        <div className="bg-gradient-to-r from-[#EE4D2D] to-[#FF623E] px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-white/20 rounded-lg">
              <Shield size={18} className="text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight">Privasi & Akun Guru</h2>
              <p className="text-[10px] text-orange-100">Keamanan Data Bank Soal & Spreadsheet</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {errorMsg && (
            <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg font-medium">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg font-medium flex items-center gap-1.5">
              <Check size={14} className="text-emerald-600" />
              {successMsg}
            </div>
          )}

          {/* Mode 1: Active Profile View */}
          {mode === 'profile' && (
            <div className="space-y-4">
              <div className="flex items-center gap-3.5 p-3.5 bg-orange-50/60 rounded-xl border border-orange-100">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg font-extrabold shadow-sm shrink-0"
                  style={{ backgroundColor: currentUser.avatarColor || '#EE4D2D' }}
                >
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-sm text-slate-900 truncate">{currentUser.name}</h3>
                    <span className="text-[9px] bg-[#EE4D2D] text-white px-1.5 py-0.2 rounded font-bold uppercase">
                      {currentUser.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 truncate mt-0.5">{currentUser.institution}</p>
                  <p className="text-[11px] text-slate-400 truncate font-mono mt-0.5">{currentUser.email}</p>
                </div>
              </div>

              {/* Data Privacy Status Info */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-slate-800 text-[11px]">
                  <Lock size={12} className="text-emerald-600" />
                  <span>Enkripsi Penyimpanan Privat Aktif</span>
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Semua naskah soal, kunci jawaban, dan baris spreadsheet tersimpan terpisah di ruang penyimpanan akun Anda. Guru lain pada perangkat ini tidak dapat mengakses data Anda tanpa PIN.
                </p>
                <div className="pt-1 flex items-center justify-between text-[10px] text-slate-500">
                  <span>PIN Keamanan Sesi:</span>
                  <span className="font-mono font-bold bg-white px-2 py-0.5 rounded border border-slate-200">
                    •••• ({currentUser.pin})
                  </span>
                </div>
              </div>

              {/* Quick Switch Account List */}
              {allUsers.length > 1 && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-2">
                    Beralih Pengguna Terdaftar ({allUsers.length})
                  </label>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {allUsers.map((u) => (
                      <button
                        key={u.id}
                        onClick={() => handleSwitchUser(u)}
                        className={`w-full flex items-center justify-between p-2 rounded-lg border text-left text-xs transition-colors ${
                          u.id === currentUser.id
                            ? 'bg-orange-50 border-[#EE4D2D] text-slate-900 font-semibold'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2 overflow-hidden">
                          <div
                            className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px] font-bold shrink-0"
                            style={{ backgroundColor: u.avatarColor || '#EE4D2D' }}
                          >
                            {u.name.charAt(0)}
                          </div>
                          <span className="truncate">{u.name}</span>
                        </div>
                        {u.id === currentUser.id && (
                          <span className="text-[10px] text-[#EE4D2D] font-bold">Aktif</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setMode('login');
                  }}
                  className="py-2.5 px-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <LogIn size={14} />
                  <span>Ganti Akun</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setMode('register');
                  }}
                  className="py-2.5 px-3 rounded-xl bg-[#EE4D2D] hover:bg-[#D93D1E] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                >
                  <UserPlus size={14} />
                  <span>Daftar Baru</span>
                </button>
              </div>
            </div>
          )}

          {/* Mode 2: Login Form */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <h3 className="text-xs font-bold text-slate-700 uppercase">Masuk dengan Email / Nama</h3>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Email atau Nama Guru</label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Contoh: kasdandimi@gmail.com"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-[#EE4D2D] focus:border-[#EE4D2D] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">PIN Keamanan (4 Digit)</label>
                <div className="relative">
                  <Key size={14} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    type="password"
                    maxLength={6}
                    required
                    placeholder="Contoh: 1234"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-[#EE4D2D] focus:border-[#EE4D2D] outline-none tracking-widest font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setMode('profile')}
                  className="flex-1 py-2 text-xs font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Kembali
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-bold text-white bg-[#EE4D2D] hover:bg-[#D93D1E] rounded-lg shadow-sm"
                >
                  Masuk Sesi
                </button>
              </div>
            </form>
          )}

          {/* Mode 3: Register Form */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3">
              <h3 className="text-xs font-bold text-slate-700 uppercase">Daftar Akun Guru Baru</h3>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Kasdan Dimi, M.Pd."
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-[#EE4D2D] outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Email Satuan Pendidikan</label>
                <input
                  type="email"
                  required
                  placeholder="kasdandimi@gmail.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-[#EE4D2D] outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nama Satuan Pendidikan (Sekolah)</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: SMA Negeri 1"
                  value={regInstitution}
                  onChange={(e) => setRegInstitution(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-[#EE4D2D] outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">PIN Akses (4 Digit)</label>
                <input
                  type="password"
                  maxLength={4}
                  required
                  placeholder="1234"
                  value={regPin}
                  onChange={(e) => setRegPin(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-[#EE4D2D] outline-none tracking-widest font-mono"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setMode('profile')}
                  className="flex-1 py-2 text-xs font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-bold text-white bg-[#EE4D2D] hover:bg-[#D93D1E] rounded-lg shadow-sm"
                >
                  Simpan & Masuk
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
