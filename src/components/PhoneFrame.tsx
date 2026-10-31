/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Smartphone, Monitor, Wifi, Battery, Signal } from 'lucide-react';

interface PhoneFrameProps {
  children: React.ReactNode;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export const PhoneFrame: React.FC<PhoneFrameProps> = ({
  children,
  isFullscreen,
  onToggleFullscreen,
}) => {
  const [currentTime, setCurrentTime] = useState('09:41');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      setCurrentTime(`${hours}:${minutes}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  // When in fullscreen mode, render without device frame
  if (isFullscreen) {
    return (
      <div className="w-full min-h-screen bg-slate-50 flex flex-col relative">
        {/* Floating Switcher on top right */}
        <div className="fixed top-3 right-4 z-50 hidden md:block">
          <button
            onClick={onToggleFullscreen}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/90 backdrop-blur-md border border-orange-200 shadow-md rounded-full text-xs font-semibold text-slate-700 hover:text-[#EE4D2D] hover:border-[#EE4D2D] transition-all"
            title="Beralih ke tampilan frame smartphone"
          >
            <Smartphone size={14} className="text-[#EE4D2D]" />
            <span>Mode Frame HP</span>
          </button>
        </div>
        <div className="w-full flex-1 flex flex-col max-w-5xl mx-auto shadow-sm min-h-screen bg-white">
          {children}
        </div>
      </div>
    );
  }

  // Mobile Device Frame Mode (Default on desktop, seamless on native mobile)
  return (
    <div className="min-h-screen w-full bg-slate-900/90 py-0 md:py-6 flex items-center justify-center p-0 md:px-4">
      {/* Floating Mode Switcher Button on Desktop */}
      <div className="fixed top-4 right-6 z-50 hidden md:flex items-center gap-2">
        <button
          onClick={onToggleFullscreen}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white/95 backdrop-blur-md border border-slate-200 shadow-lg rounded-full text-xs font-semibold text-slate-800 hover:text-[#EE4D2D] hover:border-[#EE4D2D] transition-all"
        >
          <Monitor size={14} className="text-[#EE4D2D]" />
          <span>Tampilan Layar Penuh</span>
        </button>
      </div>

      {/* Smartphone Device Mockup Container */}
      <div className="w-full md:w-[430px] h-screen md:h-[890px] bg-black md:rounded-[52px] shadow-2xl p-0 md:p-3 relative flex flex-col border-0 md:border-[4px] md:border-slate-700">
        
        {/* Hardware side buttons representation (Desktop only) */}
        <div className="hidden md:block absolute -left-2 top-28 w-1 h-12 bg-slate-700 rounded-l-md" />
        <div className="hidden md:block absolute -left-2 top-44 w-1 h-12 bg-slate-700 rounded-l-md" />
        <div className="hidden md:block absolute -right-2 top-36 w-1 h-16 bg-slate-700 rounded-r-md" />

        {/* Screen Outer Glass */}
        <div className="w-full h-full bg-slate-50 md:rounded-[44px] overflow-hidden flex flex-col relative shadow-inner">
          
          {/* iOS / Smartphone Top Status Bar (Clock, Dynamic Island, Signals) */}
          <div className="h-10 bg-white border-b border-orange-50 px-6 flex items-center justify-between text-slate-800 text-xs font-semibold select-none z-40 shrink-0">
            <span className="tabular-nums tracking-tight font-bold">{currentTime}</span>

            {/* Dynamic Island / Speaker Pill */}
            <div className="w-24 h-5 bg-black rounded-full flex items-center justify-center gap-2 shadow-inner">
              <div className="w-2 h-2 rounded-full bg-slate-800" />
              <div className="w-2.5 h-2.5 rounded-full bg-blue-950/80 border border-slate-800" />
            </div>

            {/* Battery & Signal Icons */}
            <div className="flex items-center gap-1.5 text-slate-700">
              <Signal size={12} />
              <Wifi size={12} />
              <Battery size={14} className="text-[#EE4D2D]" />
            </div>
          </div>

          {/* Actual Application Content */}
          <div className="flex-1 w-full overflow-hidden flex flex-col relative bg-[#F8F9FA]">
            {children}
          </div>

          {/* Smartphone Home Indicator Bar at the bottom */}
          <div className="h-4 bg-white flex items-center justify-center shrink-0">
            <div className="w-32 h-1 bg-slate-300 rounded-full" />
          </div>

        </div>
      </div>
    </div>
  );
};
