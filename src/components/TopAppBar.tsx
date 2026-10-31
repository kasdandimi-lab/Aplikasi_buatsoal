/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { UserProfile } from '../types';
import { Database, ShieldCheck, User } from 'lucide-react';

interface TopAppBarProps {
  title: string;
  subtitle?: string;
  user: UserProfile;
  onOpenAuth: () => void;
  onOpenSpreadsheetTab: () => void;
  isSyncingSpreadsheet?: boolean;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  title,
  subtitle,
  user,
  onOpenAuth,
  onOpenSpreadsheetTab,
  isSyncingSpreadsheet = false,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-gradient-to-r from-[#EE4D2D] via-[#F05330] to-[#FF5E3A] text-white px-4 py-3 shadow-sm select-none shrink-0">
      <div className="flex items-center justify-between gap-2">
        {/* Left: Brand & App Title */}
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-8 h-8 rounded-lg bg-white/15 backdrop-blur-sm flex items-center justify-center shrink-0 border border-white/20">
            <span className="font-extrabold text-sm tracking-tight text-white">AP</span>
          </div>
          <div className="overflow-hidden">
            <div className="flex items-center gap-1.5">
              <h1 className="font-bold text-sm tracking-tight truncate leading-tight">{title}</h1>
              <span className="text-[9px] bg-white/20 text-white font-bold px-1.5 py-0.2 rounded uppercase tracking-wider shrink-0">
                PRO
              </span>
            </div>
            {subtitle && (
              <p className="text-[10px] text-orange-100 truncate leading-tight mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>

        {/* Right: Spreadsheet Sync Badge & User Profile */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Spreadsheet Database Quick Action */}
          <button
            onClick={onOpenSpreadsheetTab}
            className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 border border-white/20 px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors"
            title="Basis Data Spreadsheet Real-time"
          >
            <Database size={12} className={isSyncingSpreadsheet ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Spreadsheet</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
          </button>

          {/* Teacher Profile Trigger */}
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-full bg-white text-slate-800 hover:bg-orange-50 transition-colors shadow-sm text-[11px] font-semibold"
            title="Kelola Akun Guru & Privasi"
          >
            <div
              className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
              style={{ backgroundColor: user.avatarColor || '#EE4D2D' }}
            >
              {user.name.charAt(0).toUpperCase()}
            </div>
            <span className="max-w-[70px] truncate hidden xs:inline">{user.name.split(' ')[0]}</span>
            <ShieldCheck size={12} className="text-[#EE4D2D]" />
          </button>
        </div>
      </div>
    </header>
  );
};
