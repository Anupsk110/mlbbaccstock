import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Trophy } from "lucide-react";
import { formatINR, formatUSD } from "../../utils/formatters";
import { useLanguage } from "../../context/LanguageContext";
import { getCollectorIconPath, getCollectorLevelName } from "../../utils/collectorIcons";

export default function AccountCard({ account }) {
  const { t, translateCategory, translateRank, isRTL } = useLanguage();
  const isSold = account.status === "sold";
  const collectorIcon = getCollectorIconPath(account);
  const collectorName = getCollectorLevelName(account);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -6, scale: 1.015 }}
      className="group relative bg-[#0e0e18] rounded-2xl sm:rounded-3xl border border-[#1c1c2e] hover:border-[#7c5cfc] shadow-card hover:shadow-[0_0_35px_rgba(124,92,252,0.3)] transition-all duration-300 flex flex-col justify-between overflow-hidden"
    >
      {/* Top Image & Badges */}
      <div className="shine-effect relative aspect-[4/3] w-full overflow-hidden bg-[#141422]">
        <img
          src={account.mainImage}
          alt={account.title}
          className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-700 ease-out"
          loading="lazy"
        />

        {/* Center Sold Out Stamp */}
        {isSold && (
          <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none p-4 bg-black/35 backdrop-blur-[1px]">
            <img
              src="/sold-stamp.png"
              alt="Sold Out - Zyren Store"
              className="w-24 sm:w-28 md:w-32 object-contain drop-shadow-[0_4px_20px_rgba(220,38,38,0.85)] transform -rotate-12 animate-in zoom-in-75 duration-200 select-none"
            />
          </div>
        )}

        {/* Availability Badge with glowing radar ping dot */}
        <div className="absolute top-1.5 right-1.5 sm:top-3 sm:right-3 z-10">
          {!isSold ? (
            <span className="inline-flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-0.5 sm:py-1 rounded-md sm:rounded-xl text-[8px] sm:text-[11px] font-bold bg-[#090910]/90 text-emerald-400 border border-emerald-500/40 shadow-sm backdrop-blur-md">
              <span className="relative flex h-1 w-1 sm:h-2 sm:w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1 w-1 sm:h-2 sm:w-2 bg-emerald-400 shadow-[0_0_8px_#10b981]" />
              </span>
              {t("common.available")}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-0.5 sm:py-1 rounded-md sm:rounded-xl text-[8px] sm:text-[11px] font-bold bg-[#090910]/90 text-rose-400 border border-rose-500/40 shadow-sm backdrop-blur-md">
              {t("common.sold")}
            </span>
          )}
        </div>

        {/* Category Pill on top left */}
        <div className="absolute top-1.5 left-1.5 sm:top-3 sm:left-3 z-10 flex items-center gap-1">
          <span className="inline-flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-0.5 rounded-md sm:rounded-lg text-[8px] sm:text-[10px] font-extrabold uppercase tracking-wide bg-black/85 border border-[#7c5cfc]/30 text-white backdrop-blur-md shadow-sm">
            {collectorIcon && (
              <img
                src={collectorIcon}
                alt="Collector Level"
                className="w-3 h-3 sm:w-4 sm:h-4 object-contain shrink-0 drop-shadow-[0_0_6px_rgba(124,92,252,0.6)]"
              />
            )}
            <span>{translateCategory(account.category)}</span>
          </span>
        </div>

        {/* Skin strip banner overlay along bottom of thumbnail */}
        <div className="absolute bottom-0 inset-x-0 h-5 sm:h-7 bg-gradient-to-t from-[#0e0e18] via-[#0e0e18]/80 to-transparent flex items-center px-1.5 sm:px-3">
          <div className="flex -space-x-1 sm:-space-x-1.5 overflow-hidden">
            {(account.galleryImages || []).slice(0, 5).map((img, i) => (
              <img
                key={i}
                src={img}
                alt="skin preview"
                className="w-3 h-3 sm:w-4 sm:h-4 rounded-full border border-white/40 object-cover"
              />
            ))}
          </div>
          <span className="text-[8px] sm:text-[10px] text-slate-300 font-medium ml-1 sm:ml-2 rtl:mr-1 rtl:ml-0 truncate">
            {t("common.safeHandover")}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-2 sm:p-4 md:p-5 flex-1 flex flex-col justify-between relative z-10">
        <div>
          {/* Title */}
          <Link to={`/account/${account.id}`} className="block">
            <h3 className="font-extrabold text-[11px] sm:text-sm md:text-base text-white line-clamp-1 group-hover:text-[#7c5cfc] transition-colors leading-tight">
              {account.title}
            </h3>
          </Link>

          {/* Stats Bar */}
          <div className="mt-1.5 sm:mt-3 space-y-1 text-[9px] sm:text-xs text-slate-400">
            {/* Skins */}
            <div className="flex items-center gap-1 sm:gap-2">
              <img
                src="/skins-icon.png"
                alt="Skins"
                className="w-3 h-3 sm:w-4.5 sm:h-4.5 object-contain drop-shadow-[0_0_4px_rgba(0,242,254,0.4)] shrink-0"
              />
              <span className="font-semibold text-slate-200">
                {account.totalSkins} {t("common.skins")}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Price & Action */}
        <div className="mt-2 sm:mt-4 pt-1.5 sm:pt-3 border-t border-[#1c1c2e] flex items-center justify-between">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-[11px] sm:text-base md:text-lg font-black text-white group-hover:text-[#a78bfa] transition-colors">
                {formatINR(account.priceINR)}
              </span>
            </div>
            <p className="text-[8px] sm:text-[11px] text-slate-400 font-medium">
              ≈ {formatUSD(account.priceUSD)}
            </p>
          </div>

          <Link
            to={`/account/${account.id}`}
            className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#131320] border border-[#242438] text-slate-300 group-hover:bg-[#7c5cfc] group-hover:text-white group-hover:border-[#7c5cfc] group-hover:shadow-[0_0_15px_rgba(124,92,252,0.6)] flex items-center justify-center transition-all shadow-sm"
            aria-label={`View details for ${account.title}`}
          >
            <ArrowRight className="w-2.5 h-2.5 sm:w-4 sm:h-4 rtl:rotate-180 transition-transform" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
