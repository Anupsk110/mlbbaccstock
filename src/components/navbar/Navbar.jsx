import React from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  Home, 
  Users, 
  ShoppingBag, 
  Info, 
  Mail, 
  ShieldCheck, 
  Search, 
  BadgeCheck 
} from "lucide-react";
import UserMenu from "./UserMenu";
import BottomNav from "./BottomNav";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import LanguageSelector from "../common/LanguageSelector";

export default function Navbar() {
  const location = useLocation();
  const { isAdmin } = useAuth();
  const { t, isRTL } = useLanguage();

  const navLinks = [
    { name: t("nav.home"), path: "/", icon: Home },
    { name: t("nav.accounts"), path: "/accounts", icon: ShoppingBag },
    { name: t("nav.soldOut") || "Sold Out", path: "/sold-out", icon: BadgeCheck },
    { name: t("nav.community"), path: "/community", icon: Users },
    { name: t("nav.about"), path: "/about", icon: Info },
    { name: t("nav.contact"), path: "/contact", icon: Mail },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#08080c]/85 backdrop-blur-xl border-b border-[#1c1c2e]/90 transition-colors">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-12 sm:h-16 md:h-18 flex items-center justify-between">
          
          {/* Brand Logo - Compact & sleek on mobile */}
          <Link to="/" className="flex items-center gap-2 sm:gap-3 group py-1 shrink-0">
            <img
              src="/website logo/ZYREN STORE FINAL LOGO DESIGN.jpg (1).jpeg"
              alt="Zyren Store"
              className="h-7 sm:h-9 md:h-10 w-auto rounded-lg sm:rounded-xl object-contain transition-all duration-300 group-hover:scale-105 drop-shadow-[0_0_12px_rgba(237,5,7,0.35)] shrink-0"
              onError={(e) => {
                e.currentTarget.src = "/zyren-logo.jpeg";
              }}
            />
            <span className="font-black text-xs sm:text-lg md:text-xl tracking-wider uppercase text-white font-sans flex items-center gap-1 leading-none select-none shrink-0">
              <span>ZYREN</span>
              <span className="text-red-500">STORE</span>
            </span>
          </Link>

          {/* Desktop Center Navigation */}
          <nav className="hidden lg:flex items-center bg-[#0d0d16]/90 border border-[#1c1c2e] rounded-full p-1 shadow-card">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 transform hover:scale-[1.03] active:scale-95 ${
                    isActive
                      ? "bg-[#7c5cfc] text-white shadow-[0_0_18px_rgba(124,92,252,0.6)] font-bold"
                      : "text-slate-300 hover:text-white hover:bg-[#151524]"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 transition-colors ${isActive ? "text-white" : "text-slate-400 group-hover:text-white"}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Language & Profile on mobile and desktop */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <Link
              to="/accounts"
              className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full bg-[#0f0f18] border border-[#1e1e30] text-slate-300 hover:text-white hover:border-[#7c5cfc]/50 transition"
              title={t("nav.search")}
            >
              <Search className="w-3.5 h-3.5" />
            </Link>

            {/* Language Selector: Directly accessible on mobile instead of hamburger */}
            <LanguageSelector />

            {/* Admin shortcut badge if logged in as admin */}
            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-1 px-2 py-1 sm:px-3 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-bold bg-[#7c5cfc]/20 text-[#a78bfa] border border-[#7c5cfc]/40 hover:bg-[#7c5cfc]/30 hover:border-[#7c5cfc] transition shadow-[0_0_15px_rgba(124,92,252,0.2)]"
                title={t("nav.adminPanel")}
              >
                <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#00f2fe]" />
                <span className="hidden sm:inline">{t("nav.admin")}</span>
              </Link>
            )}

            {/* Profile / Sign In User Menu */}
            <UserMenu />
          </div>
        </div>
      </header>

      {/* Modern Center FAB Bottom Navigation Tab Bar for Mobile Layout */}
      <BottomNav />
    </>
  );
}
