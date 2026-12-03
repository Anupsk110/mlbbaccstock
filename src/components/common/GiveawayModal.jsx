import React, { useState, useEffect } from "react";
import { X, Gift, ExternalLink, Sparkles } from "lucide-react";
import { useData } from "../../context/DataContext";

export default function GiveawayModal() {
  const { settings } = useData();
  const [isOpen, setIsOpen] = useState(false);

  const isEnabled = settings.giveawayEnabled !== false;
  const posterImage = settings.giveawayImage || "/banners/giveaway-poster.jpg";
  const buttonText = settings.giveawayButtonText || "Join our giveaways";
  const giveawayUrl = settings.giveawayLinkUrl || "https://whatsapp.com/channel/0029Vb8sj0RBqbr9WrPOQY30";
  const title = settings.giveawayTitle || "GIVEAWAY ALERT";

  // Automatically show modal on first landing
  useEffect(() => {
    if (!isEnabled) return;
    // Show modal shortly after mounting so the page renders smoothly first
    const timer = setTimeout(() => {
      const dismissedThisSession = sessionStorage.getItem("zyren_giveaway_modal_seen");
      if (!dismissedThisSession) {
        setIsOpen(true);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [isEnabled]);

  const handleClose = () => {
    setIsOpen(false);
    sessionStorage.setItem("zyren_giveaway_modal_seen", "true");
  };

  const handleJoinClick = () => {
    window.open(giveawayUrl, "_blank", "noopener,noreferrer");
    handleClose();
  };

  if (!isEnabled || !isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      {/* Backdrop click dismiss */}
      <div className="absolute inset-0" onClick={handleClose} />

      {/* Modal Container */}
      <div className="relative z-10 w-full max-w-[420px] sm:max-w-[460px] bg-[#0b0b14] border border-[#262640] rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
            
            {/* Top Bar with Badge and Close */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-purple-950/80 via-[#101020] to-rose-950/80 border-b border-[#222238]">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  <Gift className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-purple-300 to-amber-300">
                  {title}
                </span>
              </div>

              <button
                onClick={handleClose}
                className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition"
                aria-label="Close Giveaway"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Poster Image (Scrollable if height exceeds screen) */}
            <div className="overflow-y-auto p-3 sm:p-4 flex flex-col items-center">
              <div className="relative w-full rounded-2xl overflow-hidden border border-white/10 shadow-lg group">
                <img
                  src={posterImage}
                  alt={title}
                  className="w-full h-auto object-cover max-h-[64vh] rounded-2xl"
                  onError={(e) => {
                    e.target.src = "/banners/giveaway-poster.jpg";
                  }}
                />
              </div>

              {/* Action Button Under the Poster */}
              <div className="w-full pt-4 space-y-2 text-center">
                <a
                  href={giveawayUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleJoinClick}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 via-[#7c5cfc] to-emerald-600 hover:from-rose-500 hover:via-[#8d71fc] hover:to-emerald-500 text-white font-black text-sm tracking-wide shadow-xl shadow-purple-900/40 hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition duration-200 border border-white/20"
                >
                  <Gift className="w-4 h-4 text-amber-300 animate-spin" style={{ animationDuration: "3s" }} />
                  <span>{buttonText}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={handleClose}
                  className="text-xs text-slate-400 hover:text-white transition py-1 inline-block"
                >
                  Continue to Store →
                </button>
              </div>
            </div>

          </div>
        </div>
  );
}
