/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Home, Wand2, FileText, Gamepad2, Table2 } from 'lucide-react';

export type TabType = 'home' | 'create' | 'result' | 'quiz' | 'spreadsheet';

interface BottomNavBarProps {
  activeTab: TabType;
  onChangeTab: (tab: TabType) => void;
  examQuestionCount: number;
  spreadsheetRowCount: number;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeTab,
  onChangeTab,
  examQuestionCount,
  spreadsheetRowCount,
}) => {
  const tabs = [
    { id: 'home' as TabType, label: 'Beranda', icon: Home },
    { id: 'create' as TabType, label: 'Buat Soal', icon: Wand2 },
    {
      id: 'result' as TabType,
      label: 'Naskah',
      icon: FileText,
      badge: examQuestionCount > 0 ? examQuestionCount : undefined,
    },
    { id: 'quiz' as TabType, label: 'Kuis', icon: Gamepad2 },
    {
      id: 'spreadsheet' as TabType,
      label: 'Basis Data',
      icon: Table2,
      badge: spreadsheetRowCount > 0 ? spreadsheetRowCount : undefined,
    },
  ];

  return (
    <nav className="sticky bottom-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-lg px-2 py-1 select-none shrink-0">
      <div className="grid grid-cols-5 items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onChangeTab(tab.id)}
              className={`flex flex-col items-center justify-center py-1 px-1 transition-all relative ${
                isActive ? 'text-[#EE4D2D] font-bold scale-105' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <div className="relative">
                <Icon
                  size={20}
                  className={`transition-transform duration-200 ${isActive ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`}
                />
                {tab.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2.5 bg-[#EE4D2D] text-white text-[9px] font-extrabold px-1 rounded-full min-w-4 text-center border-2 border-white shadow-xs">
                    {tab.badge > 99 ? '99+' : tab.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] mt-0.5 tracking-tight ${isActive ? 'font-bold text-[#EE4D2D]' : 'font-medium'}`}>
                {tab.label}
              </span>
              {isActive && (
                <div className="w-1.5 h-1.5 rounded-full bg-[#EE4D2D] mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
