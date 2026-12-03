import React, { useState } from "react";
import { MessageCircle, Mail, MapPin, Send, Clock, Instagram } from "lucide-react";
import { useData } from "../context/DataContext";
import { useLanguage } from "../context/LanguageContext";
import toast from "react-hot-toast";

export default function ContactPage() {
  const { settings } = useData();
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success(t("contact.messageSentToast"));
    setName("");
    setEmail("");
    setMessage("");
  };

  const handleWhatsApp = () => {
    const phone = settings.whatsappNumber?.replace(/[^0-9]/g, "") || "917005322423";
    const text = encodeURIComponent("Hello Zyren Store! I have a question regarding the marketplace.");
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
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="text-center space-y-3">
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
          {t("contact.title")}
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
          {t("contact.subtitle")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-start">
        {/* Left: Contact Info & WhatsApp */}
        <div className="space-y-6">
          <div className="bg-[#0e0e18] p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#1b1b2a] shadow-card space-y-4">
            <h3 className="font-black text-base text-white">
              {t("contact.whatsAppDirect")}
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t("contact.whatsAppDesc")}
            </p>

            <button
              type="button"
              onClick={handleWhatsApp}
              className="w-full py-3.5 px-4 sm:px-6 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-emerald-600/25"
            >
              <MessageCircle className="w-5 h-5 fill-white text-emerald-600 shrink-0" />
              <span className="truncate">{t("contact.startWhatsAppChat")} ({settings.whatsappNumber})</span>
            </button>
          </div>

          <div className="bg-[#0e0e18] p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#1b1b2a] shadow-card space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#7c5cfc]/15 text-[#7c5cfc] flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-bold">{t("contact.emailInquiries")}</p>
                <a
                  href={`mailto:${settings.contactEmail || "Zyrenstoremlbb@gmail.com"}`}
                  className="text-xs font-bold text-white hover:text-[#7c5cfc] transition"
                >
                  {settings.contactEmail || "Zyrenstoremlbb@gmail.com"}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-pink-500/15 text-pink-400 flex items-center justify-center shrink-0">
                <Instagram className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-bold">Instagram Official</p>
                <a
                  href={settings.instagramUrl || "https://www.instagram.com/zyren_official_store/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-white hover:text-pink-400 transition"
                >
                  @zyren_official_store
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#7c5cfc]/15 text-[#7c5cfc] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-bold">{t("contact.operatingHours")}</p>
                <p className="text-xs font-bold text-white">{t("contact.hoursDesc")}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Contact Form */}
        <div className="bg-[#0e0e18] p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-[#1b1b2a] shadow-card space-y-5">
          <h3 className="font-black text-lg text-white">
            {t("contact.sendMessageTitle")}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">{t("contact.nameLabel")}</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">{t("contact.emailLabel")}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">{t("contact.messageLabel")}</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="..."
                className="w-full px-4 py-2.5 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc] resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 px-6 rounded-full bg-[#7c5cfc] hover:bg-[#6b47f5] text-white font-black text-xs shadow-lg shadow-[#7c5cfc]/25 transition"
            >
              {t("contact.sendBtn")}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}