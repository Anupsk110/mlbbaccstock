import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, LogIn, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import toast from "react-hot-toast";

export default function LoginPage() {
  const navigate = useNavigate();
  const { currentUser, loginWithEmail, signInWithGoogle, ADMIN_EMAIL } = useAuth();
  const { t } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // If already authenticated, redirect
  React.useEffect(() => {
    if (currentUser) {
      if (currentUser.role === "admin" || currentUser.email?.toLowerCase() === ADMIN_EMAIL?.toLowerCase()) {
        navigate("/admin", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    }
  }, [currentUser, navigate, ADMIN_EMAIL]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const loggedUser = await loginWithEmail(email, password);
      const isAdm = 
        loggedUser?.role === "admin" || 
        loggedUser?.email?.toLowerCase() === ADMIN_EMAIL?.toLowerCase() ||
        email.toLowerCase().trim() === ADMIN_EMAIL?.toLowerCase();

      if (isAdm) {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err) {
      // error handled in context
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      const loggedUser = await signInWithGoogle();
      const isAdm = 
        loggedUser?.role === "admin" || 
        loggedUser?.email?.toLowerCase() === ADMIN_EMAIL?.toLowerCase();

      if (isAdm) {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err) { }
    finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-3 sm:px-4 py-6 sm:py-12">
      <div className="bg-[#0e0e18] w-full max-w-md p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-[#1b1b2a] shadow-card space-y-5 sm:space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2.5 sm:gap-3 group">
            <img
              src="/website logo/ZYREN STORE FINAL LOGO DESIGN.jpg (1).jpeg"
              alt="Zyren Store"
              className="h-12 sm:h-14 w-auto object-contain drop-shadow-[0_0_15px_rgba(255,42,85,0.35)] transition-transform group-hover:scale-105 rounded-xl"
              onError={(e) => {
                e.currentTarget.src = "/zyren-logo.jpeg";
              }}
            />
            <span className="font-black text-xl sm:text-2xl tracking-wider uppercase text-white font-sans flex items-center gap-1.5 leading-none select-none">
              <span>ZYREN</span>
              <span className="text-red-500">STORE</span>
            </span>
          </Link>
          <h1 className="text-2xl font-black text-white tracking-tight">
            {t("auth.welcomeBack")}
          </h1>
          <p className="text-xs text-slate-400">
            {t("auth.loginSubtitle")}
          </p>
        </div>

        {/* Google One-Click Login */}
        <button
          type="button"
          onClick={handleGoogle}
          disabled={googleLoading || submitting}
          className="w-full py-2.5 px-4 rounded-full border border-[#222238] bg-[#131320] hover:border-[#7c5cfc] text-white font-bold text-xs flex items-center justify-center gap-3 transition shadow-sm disabled:opacity-50"
        >
          {googleLoading ? (
            <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
          )}
          <span>{googleLoading ? "Signing in with Google..." : t("auth.signInWithGoogle")}</span>
        </button>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-[#1b1b2a]" />
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{t("auth.orEmail")}</span>
          <div className="flex-1 h-px bg-[#1b1b2a]" />
        </div>

        {/* Email form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
              {t("auth.emailAddress")}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 rtl:pl-4 rtl:pr-10 pr-4 py-2.5 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white placeholder-slate-500 focus:outline-none focus:border-[#7c5cfc]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold uppercase text-slate-400">
                {t("auth.password")}
              </label>
              <Link to="/forgot-password" className="text-[11px] text-[#7c5cfc] font-semibold hover:underline">
                {t("auth.forgotPassword")}
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-10 rtl:pl-4 rtl:pr-10 pr-4 py-2.5 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white placeholder-slate-500 focus:outline-none focus:border-[#7c5cfc]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || googleLoading}
            className="w-full py-3 px-4 rounded-full bg-[#7c5cfc] hover:bg-[#6b47f5] text-white font-black text-xs shadow-lg shadow-[#7c5cfc]/25 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                <span>{t("auth.signingIn")}</span>
              </>
            ) : (
              <span>{t("auth.signInBtn")}</span>
            )}
          </button>
        </form>

        <p className="text-xs text-slate-400 text-center">
          {t("auth.noAccount")}{" "}
          <Link to="/register" className="text-[#7c5cfc] font-bold hover:underline">
            {t("auth.registerHere")}
          </Link>
        </p>
      </div>
    </div>
  );
}