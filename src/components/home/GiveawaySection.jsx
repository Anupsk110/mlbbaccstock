import React from "react";
import { Gift, ExternalLink, Sparkles, Trophy, Users, CheckCircle2 } from "lucide-react";
import { useData } from "../../context/DataContext";

export default function GiveawaySection() {
  const { settings } = useData();

  const isEnabled = settings.giveawayEnabled !== false;
  const posterImage = settings.giveawayImage || "/banners/giveaway-poster.jpg";
  const buttonText = settings.giveawayButtonText || "Join our giveaways";
  const giveawayUrl = settings.giveawayLinkUrl || "https://whatsapp.com/channel/0029Vb8sj0RBqbr9WrPOQY30";
  const title = settings.giveawayTitle || "GIVEAWAY ALERT";

  if (!isEnabled) return null;

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="relative rounded-3xl overflow-hidden border border-rose-500/30 bg-gradient-to-br from-[#120b18] via-[#0d0d18] to-[#0b101c] p-6 sm:p-8 md:p-10 shadow-2xl shadow-rose-950/20">
        
        {/* Glow Effects */}
        <div className="absolute top-0 right-1/4 w-80 h-80 bg-rose-600/15 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-72 h-72 bg-[#7c5cfc]/15 rounded-full blur-[90px] pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Text & CTA */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-black uppercase tracking-wider">
              <Gift className="w-4 h-4 text-amber-300 animate-bounce" />
              <span>{title}</span>
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-tight">
                Official Zyren Store <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-purple-300 to-amber-300">Mega Giveaway</span>!
              </h2>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                Win any MLBB Collector account of your choice, free MLBB weekly diamond passes, and exclusive member discounts. Follow the simple rules to participate!
              </p>
            </div>

            {/* Prize Pool Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-black/40 border border-white/5">
                <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="text-xs font-bold text-white">#1 Any Account of Your Choice</span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-black/40 border border-white/5">
                <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
                <span className="text-xs font-bold text-white">#2 5X MLBB Weekly Diamond Passes</span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-black/40 border border-white/5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-xs font-bold text-white">#3 3X MLBB Weekly Passes</span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-black/40 border border-white/5">
                <Users className="w-4 h-4 text-purple-400 shrink-0" />
                <span className="text-xs font-bold text-white">#4 & #5 Weekly Passes for Winners</span>
              </div>
            </div>

            {/* Prominent CTA Button under the details */}
            <div className="pt-2">
              <a
                href={giveawayUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 via-[#7c5cfc] to-emerald-600 hover:from-rose-500 hover:via-[#8d71fc] hover:to-emerald-500 text-white font-black text-sm tracking-wide shadow-xl shadow-rose-900/30 hover:scale-105 active:scale-95 transition duration-200 border border-white/20"
              >
                <Gift className="w-4 h-4 text-amber-300" />
                <span>{buttonText}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <span className="block text-[11px] text-slate-400 mt-2">
                Tap button to open the official Zyren Store WhatsApp giveaway channel.
              </span>
            </div>
          </div>

          {/* Right Column: Full Giveaway Poster */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-[340px] rounded-2xl overflow-hidden border-2 border-rose-500/40 shadow-2xl shadow-rose-900/30 group">
              <img
                src={posterImage}
                alt={title}
                className="w-full h-auto object-cover rounded-2xl group-hover:scale-105 transition duration-300"
                onError={(e) => {
                  e.target.src = "/banners/giveaway-poster.jpg";
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition flex items-end justify-center pb-4">
                <a
                  href={giveawayUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold shadow-lg"
                >
                  Join on WhatsApp →
                </a>
              </div>
            </div>

            {/* Button right under the poster */}
            <a
              href={giveawayUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 w-full max-w-[340px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#171728] hover:bg-[#202035] border border-rose-500/30 text-rose-300 hover:text-white text-xs font-bold transition"
            >
              <Gift className="w-3.5 h-3.5 text-amber-300" />
              <span>{buttonText}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

        </div>
      </div>
    </section>
  );
}
