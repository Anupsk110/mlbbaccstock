import React, { useState } from "react";
import { Link } from "react-router-dom";
import { 
  ArrowRight, 
  MessageCircle, 
  Youtube,
  Instagram,
  Twitter,
  Disc as DiscordIcon 
} from "lucide-react";
import { useData } from "../../context/DataContext";
import { useLanguage } from "../../context/LanguageContext";
import toast from "react-hot-toast";

export default function Footer() {
  const { settings } = useData();
  const { t, isRTL } = useLanguage();
  const [newsletterEmail, setNewsletterEmail] = useState("");

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    toast.success("Thank you! You're now subscribed to new listing alerts.");
    setNewsletterEmail("");
  };

  const openWhatsApp = () => {
    const phone = settings.whatsappNumber?.replace(/[^0-9]/g, "") || "917005322423";
    const text = encodeURIComponent("Hello Zyren Store! I need some assistance with an account / marketplace.");
    const url = `https://api.whatsapp.com/send?phone=${phone}&text=${text}`;
    const isIOS =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isMobile = isIOS || /Android/i.test(navigator.userAgent);
    if (isMobile) {
      window.location.href = url;
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <footer className="relative w-full bg-[#06060a] border-t border-[#161626] transition-colors mt-8 sm:mt-16 overflow-hidden">
      {/* Subtle background crest watermark */}
      <div className="absolute right-4 bottom-2 opacity-5 pointer-events-none">
        <img src="/crest.svg" alt="" className="w-24 h-24 sm:w-32 sm:h-32" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-5 sm:pb-8">
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6 lg:gap-8">
          
          {/* Col 1: Brand Info */}
          <div className="col-span-2 lg:col-span-2 space-y-2 sm:space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5 sm:gap-3 group">
              <img
                src="/website logo/ZYREN STORE FINAL LOGO DESIGN.jpg (1).jpeg"
                alt="Zyren Store"
                className="h-9 sm:h-10 w-auto rounded-xl object-contain transition-transform group-hover:scale-105 drop-shadow-[0_0_12px_rgba(237,5,7,0.35)]"
                onError={(e) => {
                  e.currentTarget.src = "/zyren-logo.jpeg";
                }}
              />
              <span className="font-black text-lg sm:text-xl tracking-wider uppercase text-white font-sans flex items-center gap-1.5 leading-none select-none">
                <span>ZYREN</span>
                <span className="text-red-500">STORE</span>
              </span>
            </Link>

            <p className="text-[11px] sm:text-xs text-slate-400 leading-relaxed max-w-sm">
              {t("footer.brandDesc")}
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-1.5 sm:gap-2 pt-0.5 text-slate-300">
              <a
                href={settings.discordUrl || "https://discord.com"}
                target="_blank"
                rel="noreferrer"
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#0d0d16] border border-[#1e1e30] flex items-center justify-center hover:text-[#7c5cfc] hover:border-[#7c5cfc]/60 transition"
                aria-label="Discord"
              >
                <DiscordIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </a>
              <a
                href={settings.youtubeUrl || "https://youtube.com"}
                target="_blank"
                rel="noreferrer"
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#0d0d16] border border-[#1e1e30] flex items-center justify-center hover:text-rose-400 hover:border-rose-400/60 transition"
                aria-label="YouTube"
              >
                <Youtube className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </a>
              <a
                href={settings.instagramUrl || "https://www.instagram.com/zyren_official_store/"}
                target="_blank"
                rel="noreferrer"
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#0d0d16] border border-[#1e1e30] flex items-center justify-center hover:text-pink-400 hover:border-pink-400/60 transition"
                aria-label="Instagram"
              >
                <Instagram className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </a>
              <a
                href={settings.twitterUrl || "https://x.com"}
                target="_blank"
                rel="noreferrer"
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#0d0d16] border border-[#1e1e30] flex items-center justify-center hover:text-[#00f2fe] hover:border-[#00f2fe]/60 transition"
                aria-label="Twitter X"
              >
                <Twitter className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </a>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="col-span-1">
            <h4 className="font-bold text-[10px] sm:text-xs uppercase tracking-wider text-white mb-2 sm:mb-2.5">
              {t("footer.quickLinks")}
            </h4>
            <ul className="space-y-1 sm:space-y-1.5 text-[11px] sm:text-xs text-slate-400">
              <li>
                <Link to="/" className="hover:text-[#7c5cfc] transition">
                  {t("nav.home")}
                </Link>
              </li>
              <li>
                <Link to="/accounts" className="hover:text-[#7c5cfc] transition">
                  {t("nav.accounts")}
                </Link>
              </li>
              <li>
                <Link to="/sold-out" className="hover:text-[#7c5cfc] transition">
                  {t("nav.soldOut") || "Sold Out"}
                </Link>
              </li>
              <li>
                <Link to="/community" className="hover:text-[#7c5cfc] transition">
                  {t("nav.community")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Support */}
          <div className="col-span-1">
            <h4 className="font-bold text-[10px] sm:text-xs uppercase tracking-wider text-white mb-2 sm:mb-2.5">
              {t("footer.legal")}
            </h4>
            <ul className="space-y-1 sm:space-y-1.5 text-[11px] sm:text-xs text-slate-400">
              <li>
                <Link to="/about" className="hover:text-[#7c5cfc] transition">
                  {t("nav.about")}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#7c5cfc] transition">
                  {t("nav.contact")}
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#7c5cfc] transition">
                  {t("footer.terms")}
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#7c5cfc] transition">
                  {t("footer.privacy")}
                </Link>
              </li>
              <li>
                <Link to="/refund" className="hover:text-[#7c5cfc] transition">
                  {t("footer.refund")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Stay Updated Newsletter */}
          <div className="col-span-2 sm:col-span-1 lg:col-span-1 space-y-1.5 sm:space-y-2">
            <h4 className="font-bold text-[10px] sm:text-xs uppercase tracking-wider text-white">
              Stay Updated
            </h4>
            <p className="text-[11px] sm:text-xs text-slate-400">
              Get notified about newly listed accounts & drops.
            </p>

            <form onSubmit={handleNewsletterSubmit} className="relative flex items-center max-w-sm">
              <input
                type="email"
                placeholder="Enter your email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                required
                className="w-full text-[11px] sm:text-xs rounded-lg pl-3 pr-8 py-1.5 sm:py-2 bg-[#0d0d16] border border-[#1e1e30] text-white focus:outline-none focus:border-[#7c5cfc] shadow-sm"
              />
              <button
                type="submit"
                className="absolute right-1 w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-[#7c5cfc] hover:bg-[#6b47fc] text-white flex items-center justify-center transition shadow-sm"
                aria-label="Subscribe"
              >
                <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
            </form>
          </div>

          {/* Col 5: Need Help WhatsApp (Compact & inline on mobile) */}
          <div className="col-span-2 sm:col-span-1 lg:col-span-1 flex flex-col justify-center">
            <div className="bg-[#0e0e18] rounded-xl p-2.5 sm:p-3.5 border border-[#1c1c2e] shadow-sm flex items-center justify-between sm:flex-col sm:items-stretch gap-2">
              <div className="flex items-center gap-2 sm:mb-1">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-emerald-400/30 text-emerald-400" />
                </div>
                <div>
                  <h5 className="text-[11px] sm:text-xs font-bold text-white leading-tight">
                    {t("footer.needHelp")}
                  </h5>
                  <p className="text-[9px] sm:text-[10px] text-slate-400">
                    {t("footer.whatsApp247")}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={openWhatsApp}
                className="py-1 px-3 sm:py-1.5 sm:px-4 rounded-lg bg-[#7c5cfc] hover:bg-[#6b47fc] text-white text-[11px] sm:text-xs font-bold text-center transition shadow-sm shrink-0"
              >
                {t("footer.chatNow")}
              </button>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-6 sm:mt-8 pt-3 sm:pt-4 border-t border-[#151522] flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] sm:text-[11px] text-slate-500">
          <p>© 2026 Zyren Store. {t("footer.copyright")}</p>
          
          <div className="flex items-center gap-1 text-slate-400">
            <span>Developed By</span>
            <a
              href="https://synkstudio.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#7c5cfc] hover:text-[#a089fc] transition hover:underline"
            >
              SYNK STUDIO
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
