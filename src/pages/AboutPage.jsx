import React from "react";
import { ShieldCheck, Award, HeartHandshake } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function AboutPage() {
  const { t } = useLanguage();

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="text-center space-y-3">
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
          {t("about.title")}
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto">
          {t("about.subtitle")}
        </p>
      </div>

      <div className="bg-[#0e0e18] p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-[#1b1b2a] shadow-card space-y-6">
        <h2 className="text-2xl font-black text-white">
          {t("about.missionTitle")}
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {t("about.missionDesc")}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          <div className="p-5 rounded-2xl bg-[#131320] border border-[#1b1b2a] space-y-2">
            <ShieldCheck className="w-7 h-7 text-[#7c5cfc]" />
            <h3 className="font-extrabold text-sm text-white">{t("about.card1Title")}</h3>
            <p className="text-xs text-slate-400">
              {t("about.card1Desc")}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#131320] border border-[#1b1b2a] space-y-2">
            <Award className="w-7 h-7 text-amber-400" />
            <h3 className="font-extrabold text-sm text-white">{t("about.card2Title")}</h3>
            <p className="text-xs text-slate-400">
              {t("about.card2Desc")}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#131320] border border-[#1b1b2a] space-y-2">
            <HeartHandshake className="w-7 h-7 text-emerald-400" />
            <h3 className="font-extrabold text-sm text-white">{t("about.card3Title")}</h3>
            <p className="text-xs text-slate-400">
              {t("about.card3Desc")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}