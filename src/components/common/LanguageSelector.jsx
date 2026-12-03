import React, { useState, useRef, useEffect } from "react";
import { Globe, Check, ChevronDown } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

export default function LanguageSelector({ variant = "compact", className = "" }) {
  const { language, setLanguage, languages, isRTL } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const activeLang = languages.find((l) => l.code === language) || languages[0];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (variant === "pills") {
    // Horizontal switch pills (e.g. For mobile menu or footer)
    return (
      <div className={`inline-flex items-center p-1 rounded-xl bg-[#0f0f18] border border-[#1e1e30] ${className}`}>
        {languages.map((l) => {
          const isActive = l.code === language;
          return (
            <button
              key={l.code}
              type="button"
              onClick={() => setLanguage(l.code)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                isActive
                  ? "bg-[#7c5cfc] text-white shadow-md shadow-[#7c5cfc]/30"
                  : "text-slate-400 hover:text-white hover:bg-[#181828]"
              }`}
            >
              <span>{l.flag}</span>
              <span>{l.nativeName}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Selector Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-full bg-[#0f0f18] border border-[#1e1e30] hover:border-[#7c5cfc]/60 text-slate-200 hover:text-white text-xs font-bold transition-all shadow-sm group"
        aria-label="Change Website Language"
        title="Change Website Language / تغيير اللغة"
      >
        <Globe className="w-3.5 h-3.5 text-[#7c5cfc] group-hover:rotate-45 transition-transform duration-300" />
        <span className="text-sm leading-none">{activeLang.flag}</span>
        <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider">
          {activeLang.code}
        </span>
        <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className={`absolute top-full mt-2 w-44 rounded-2xl bg-[#0e0e18] border border-[#242438] p-1.5 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150 ${
            isRTL ? "left-0" : "right-0"
          }`}
        >
          <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 border-b border-[#1b1b2a] mb-1 flex items-center justify-between">
            <span>Select Language</span>
            <span>اختر اللغة</span>
          </div>

          <div className="space-y-0.5">
            {languages.map((item) => {
              const isSelected = item.code === language;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    setLanguage(item.code);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    isSelected
                      ? "bg-[#7c5cfc]/20 text-[#a78bfa] border border-[#7c5cfc]/40"
                      : "text-slate-300 hover:bg-[#161626] hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base leading-none">{item.flag}</span>
                    <div className="text-start leading-tight">
                      <div className="text-white text-xs">{item.nativeName}</div>
                      <div className="text-[10px] text-slate-400 font-normal">{item.name}</div>
                    </div>
                  </div>

                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-[#7c5cfc]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

