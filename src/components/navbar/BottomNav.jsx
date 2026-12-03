import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  Home, 
  ShoppingBag, 
  BadgeCheck, 
  Users, 
  User, 
  Plus, 
  X, 
  Tag, 
  MessageCircle, 
  Info, 
  Mail, 
  Sparkles,
  Zap,
  LogIn
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import { useLanguage } from "../../context/LanguageContext";

export default function BottomNav() {
  const location = useLocation();
  const { currentUser, isAdmin } = useAuth();
  const { settings } = useData();
  const { t } = useLanguage();
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);

  const phone = settings.whatsappNumber?.replace(/[^0-9]/g, "") || "917005322423";

  const handleWhatsAppHelp = () => {
    setQuickMenuOpen(false);
    const text = encodeURIComponent("Hello Zyren Store! I need help with an MLBB account / escrow.");
    const url = `https://api.whatsapp.com/send?phone=${phone}&text=${text}`;
    const isIOS =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (isIOS || /Android/i.test(navigator.userAgent)) {
      window.location.href = url;
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const navItems = [
    {
      name: t("nav.home") || "Home",
      path: "/",
      icon: Home,
    },
    {
      name: t("nav.accounts") || "Accounts",
      path: "/accounts",
      icon: ShoppingBag,
    },
    // Center FAB will be placed here
    {
      name: t("nav.soldOut") || "Sold Out",
      path: "/sold-out",
      icon: BadgeCheck,
    },
    {
      name: currentUser ? (t("nav.profile") || "Profile") : (t("nav.signIn") || "Sign In"),
      path: currentUser ? "/profile" : "/login",
      icon: User,
    },
  ];

  return (
    <>
      {/* Floating Quick Actions Sheet (Triggered by Center FAB) */}
      {quickMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop overlay */}
          <div 
            onClick={() => setQuickMenuOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200" 
          />

          {/* Quick Menu Card */}
          <div className="absolute bottom-20 inset-x-4 max-w-sm mx-auto bg-[#0d0d18] border border-[#24243a] rounded-3xl p-4 shadow-2xl z-10 animate-in slide-in-from-bottom-5 duration-200 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#1c1c2e]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#00f2fe] animate-pulse" />
                <span className="text-xs font-black uppercase tracking-wider text-white">
                  Quick Actions
                </span>
              </div>
              <button
                type="button"
                onClick={() => setQuickMenuOpen(false)}
                className="w-7 h-7 rounded-full bg-[#151524] text-slate-400 hover:text-white flex items-center justify-center transition"
                aria-label="Close Quick Actions"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {/* Sell Account */}
              <Link
                to="/sell"
                onClick={() => setQuickMenuOpen(false)}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-gradient-to-br from-[#7c5cfc]/20 to-[#7c5cfc]/5 border border-[#7c5cfc]/30 text-white hover:border-[#7c5cfc] transition text-center group"
              >
                <div className="w-9 h-9 rounded-xl bg-[#7c5cfc]/30 text-[#c4b5fd] flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
                  <Tag className="w-4 h-4" />
                </div>
                <span className="text-xs font-extrabold text-white">Sell Account</span>
                <span className="text-[10px] text-slate-400">Get Cash Valuation</span>
              </Link>

              {/* Community */}
              <Link
                to="/community"
                onClick={() => setQuickMenuOpen(false)}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#141422] border border-[#202034] text-white hover:border-[#00f2fe]/40 transition text-center group"
              >
                <div className="w-9 h-9 rounded-xl bg-[#00f2fe]/10 text-[#00f2fe] flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
                  <Users className="w-4 h-4" />
                </div>
                <span className="text-xs font-extrabold text-white">Community</span>
                <span className="text-[10px] text-slate-400">Posts & Discussions</span>
              </Link>

              {/* WhatsApp Escrow */}
              <button
                type="button"
                onClick={handleWhatsAppHelp}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#141422] border border-[#202034] text-white hover:border-[#25D366]/40 transition text-center group"
              >
                <div className="w-9 h-9 rounded-xl bg-[#25D366]/10 text-[#25D366] flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <span className="text-xs font-extrabold text-white">WhatsApp Escrow</span>
                <span className="text-[10px] text-slate-400">24/7 Verified Support</span>
              </button>

              {/* Contact / Support */}
              <Link
                to="/contact"
                onClick={() => setQuickMenuOpen(false)}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#141422] border border-[#202034] text-white hover:border-[#7c5cfc]/40 transition text-center group"
              >
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
                  <Mail className="w-4 h-4" />
                </div>
                <span className="text-xs font-extrabold text-white">Contact & Help</span>
                <span className="text-[10px] text-slate-400">Direct Assistance</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Modern Center FAB Bottom Navigation Bar */}
      <nav 
        className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#090912]/95 backdrop-blur-2xl border-t border-[#1b1b2c] shadow-[0_-8px_30px_rgba(0,0,0,0.7)] px-2 pt-1.5 pb-[calc(0.4rem+env(safe-area-inset-bottom))]"
        aria-label="Mobile Bottom Navigation"
      >
        <div className="relative max-w-md mx-auto flex items-center justify-between">
          
          {/* Tab 1: Home */}
          {(() => {
            const item = navItems[0];
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setQuickMenuOpen(false)}
                className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
                  isActive ? "text-[#7c5cfc]" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <div className="relative">
                  <Icon className={`w-4 h-4 transition-transform duration-200 ${isActive ? "scale-110 text-[#7c5cfc]" : ""}`} />
                  {isActive && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#7c5cfc] shadow-[0_0_6px_#7c5cfc]" />
                  )}
                </div>
                <span className={`text-[10px] mt-1 font-bold ${isActive ? "text-white font-extrabold" : "text-slate-400"}`}>
                  {item.name}
                </span>
              </Link>
            );
          })()}

          {/* Tab 2: Accounts */}
          {(() => {
            const item = navItems[1];
            const Icon = item.icon;
            const isActive = location.pathname.startsWith("/account");
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setQuickMenuOpen(false)}
                className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
                  isActive ? "text-[#7c5cfc]" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <div className="relative">
                  <Icon className={`w-4 h-4 transition-transform duration-200 ${isActive ? "scale-110 text-[#7c5cfc]" : ""}`} />
                  {isActive && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#7c5cfc] shadow-[0_0_6px_#7c5cfc]" />
                  )}
                </div>
                <span className={`text-[10px] mt-1 font-bold ${isActive ? "text-white font-extrabold" : "text-slate-400"}`}>
                  {item.name}
                </span>
              </Link>
            );
          })()}

          {/* Center Elevated FAB (+) Button */}
          <div className="relative -top-5 flex-1 flex flex-col items-center justify-center">
            {/* Cutout Ring Backdrop */}
            <div className="absolute w-14 h-14 rounded-full bg-[#08080c] -top-1 pointer-events-none" />

            <button
              type="button"
              onClick={() => setQuickMenuOpen(!quickMenuOpen)}
              className="relative w-12 h-12 rounded-full bg-gradient-to-tr from-[#7c5cfc] via-[#6a46fc] to-[#00f2fe] text-white flex items-center justify-center shadow-[0_0_20px_rgba(124,92,252,0.65)] border-2 border-[#1c1c2e] transform active:scale-95 transition-all duration-300 z-10"
              aria-label="Quick Actions Menu"
              title="Quick Actions"
            >
              <Plus 
                className={`w-6 h-6 text-white transition-transform duration-300 ${
                  quickMenuOpen ? "rotate-45" : ""
                }`} 
              />
            </button>
          </div>

          {/* Tab 3: Sold Out */}
          {(() => {
            const item = navItems[2];
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setQuickMenuOpen(false)}
                className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
                  isActive ? "text-[#7c5cfc]" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <div className="relative">
                  <Icon className={`w-4 h-4 transition-transform duration-200 ${isActive ? "scale-110 text-[#7c5cfc]" : ""}`} />
                  {isActive && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#7c5cfc] shadow-[0_0_6px_#7c5cfc]" />
                  )}
                </div>
                <span className={`text-[10px] mt-1 font-bold ${isActive ? "text-white font-extrabold" : "text-slate-400"}`}>
                  {item.name}
                </span>
              </Link>
            );
          })()}

          {/* Tab 4: Profile / Sign In */}
          {(() => {
            const item = navItems[3];
            const Icon = item.icon;
            const isActive = location.pathname === item.path || location.pathname.startsWith("/profile");
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setQuickMenuOpen(false)}
                className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
                  isActive ? "text-[#7c5cfc]" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <div className="relative">
                  {currentUser?.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt="User Profile"
                      className={`w-4 h-4 rounded-full object-cover border ${
                        isActive ? "border-[#7c5cfc]" : "border-slate-500"
                      }`}
                    />
                  ) : (
                    <Icon className={`w-4 h-4 transition-transform duration-200 ${isActive ? "scale-110 text-[#7c5cfc]" : ""}`} />
                  )}
                  {isActive && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#7c5cfc] shadow-[0_0_6px_#7c5cfc]" />
                  )}
                </div>
                <span className={`text-[10px] mt-1 font-bold ${isActive ? "text-white font-extrabold" : "text-slate-400"}`}>
                  {item.name}
                </span>
              </Link>
            );
          })()}

        </div>
      </nav>
    </>
  );
}
