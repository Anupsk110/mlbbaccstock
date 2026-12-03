import React, { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  Trophy, 
  Check, 
  MessageCircle, 
  Share2, 
  Sparkles, 
  Receipt, 
  Crown, 
  ChevronLeft, 
  ChevronRight,
  XCircle,
  CheckCircle2,
  Copy,
  Image as ImageIcon
} from "lucide-react";
import { useData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { formatINR, formatUSD } from "../utils/formatters";
import { useLanguage } from "../context/LanguageContext";
import { getRankIconPath } from "../utils/rankIcons";
import { getCollectorIconPath, getCollectorLevelName } from "../utils/collectorIcons";
import toast from "react-hot-toast";

export default function AccountDetailPage({ onOpenReceiptModal }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { accounts, settings, markAccountAsSold, restoreAccount } = useData();
  const { currentUser, isAdmin } = useAuth();
  const { t, translateCategory, translateRank, isRTL } = useLanguage();

  const account = (accounts || []).find((a) => a.id === id);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const collectorIcon = getCollectorIconPath(account);
  const collectorName = getCollectorLevelName(account);

  if (!account) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-white">Account Not Found</h2>
        <p className="text-sm text-slate-400 mt-2">The account you are looking for does not exist or has been removed.</p>
        <Link to="/accounts" className="mt-4 inline-block px-5 py-2 rounded-full bg-[#7c5cfc] text-white text-xs font-bold shadow-[0_0_15px_rgba(124,92,252,0.4)]">
          Back to Accounts
        </Link>
      </div>
    );
  }

  const gallery = account.galleryImages && account.galleryImages.length > 0 
    ? account.galleryImages 
    : [account.mainImage];

  const isSold = account.status === "sold";

  // Compute absolute stock image URL
  const getAbsoluteImageUrl = () => {
    let raw = gallery[selectedImageIndex] || account.mainImage || "";
    if (!raw) return "";
    if (raw.startsWith("http") || raw.startsWith("data:")) return raw;
    return `${window.location.origin}${raw.startsWith("/") ? "" : "/"}${raw}`;
  };

  // Copy stock image to clipboard
  const handleCopyStockImage = async () => {
    const fullImageUrl = getAbsoluteImageUrl();
    if (!fullImageUrl) {
      toast.error("No image available to copy");
      return;
    }

    try {
      if (!fullImageUrl.startsWith("data:")) {
        const response = await fetch(fullImageUrl, { mode: "cors" });
        if (response.ok) {
          const blob = await response.blob();
          const img = new Image();
          img.crossOrigin = "anonymous";
          const loaded = await new Promise((resolve) => {
            img.onload = () => resolve(true);
            img.onerror = () => resolve(false);
            img.src = URL.createObjectURL(blob);
          });
          if (loaded) {
            const canvas = document.createElement("canvas");
            canvas.width = img.naturalWidth || 800;
            canvas.height = img.naturalHeight || 600;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0);
            const pngBlob = await new Promise((res) => canvas.toBlob(res, "image/png"));
            if (pngBlob && navigator.clipboard?.write) {
              await navigator.clipboard.write([
                new ClipboardItem({ "image/png": pngBlob }),
              ]);
              toast.success("📸 Stock photo copied to clipboard! Paste with Ctrl+V", {
                icon: "📋",
              });
              return;
            }
          }
        }
      }
    } catch (e) {
      console.warn("Direct clipboard blob write failed:", e);
    }

    // Fallback: copy image link
    if (navigator.clipboard) {
      navigator.clipboard.writeText(fullImageUrl);
      toast.success("Stock photo link copied to clipboard!");
    }
  };

  // WhatsApp Click to Chat with Account Details & Stock Image
  const handleBuyOnWhatsApp = () => {
    if (isSold) {
      toast.error("This account has already been sold.");
      return;
    }

    const phone = settings.whatsappNumber?.replace(/[^0-9]/g, "") || "917005322423";
    const buyerEmail = currentUser?.email || "Guest / Unregistered";
    const buyerName = currentUser?.displayName || "Interested Buyer";
    const priceINR = account.priceINR ? `₹${Number(account.priceINR).toLocaleString("en-IN")}` : "N/A";
    const priceUSD = account.priceUSD ? `$${Number(account.priceUSD).toLocaleString("en-US")}` : "N/A";
    const listingUrl = window.location.href;
    const fullImageUrl = getAbsoluteImageUrl();

    // Compose rich WhatsApp message with all custom account specs AND stock image link
    let message = "";
    if (settings.whatsappPrefillBuy && settings.whatsappPrefillBuy.includes("{image}")) {
      message = settings.whatsappPrefillBuy
        .replace(/\{title\}/g, account.title || "")
        .replace(/\{price\}/g, priceINR)
        .replace(/\{priceUSD\}/g, priceUSD)
        .replace(/\{id\}/g, account.id || "")
        .replace(/\{email\}/g, buyerEmail)
        .replace(/\{buyerName\}/g, buyerName)
        .replace(/\{collectorLevel\}/g, account.collectorLevel || collectorName || account.category || "Collector")
        .replace(/\{category\}/g, account.category || "Collector")
        .replace(/\{skins\}/g, account.totalSkins ? String(account.totalSkins) : "0")
        .replace(/\{image\}/g, fullImageUrl || "[No image attached]")
        .replace(/\{url\}/g, listingUrl);
    } else {
      message = [
        "🎮 *NEW MLBB ACCOUNT PURCHASE INQUIRY* 🎮",
        "━━━━━━━━━━━━━━━━━━━━━",
        `📌 *Account:* ${account.title}`,
        `🆔 *Account ID:* ${account.id}`,
        `👑 *Collector Tier:* ${account.collectorLevel || collectorName || account.category || "Collector"}`,
        `👕 *Collection:* ${account.totalSkins || 0} Skins`,
        `💰 *Listed Price:* ${priceINR} (≈${priceUSD})`,
        `👤 *Buyer:* ${buyerName} (${buyerEmail})`,
        "",
        "🖼️ *Stock Account Photo:*",
        fullImageUrl || "[No image attached]",
        "",
        "🔗 *View Listing on Zyren Store:*",
        listingUrl,
        "━━━━━━━━━━━━━━━━━━━━━",
        "Hello Zyren Store Admin! I want to purchase this account via official WhatsApp Escrow. Please guide me with payment and email surrender!",
      ].join("\n");
    }

    const encoded = encodeURIComponent(message);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${phone}&text=${encoded}`;

    // Detect iOS (iPhone / iPad / iPod) or Android
    // iPad on iOS 13+ reports platform 'MacIntel' with maxTouchPoints > 1
    const isIOS =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isMobile = isIOS || /Android/i.test(navigator.userAgent);

    // CRITICAL for iOS / iPadOS Safari:
    // Synchronously redirect with window.location.href to invoke native WhatsApp Universal Link.
    // Safari strictly suppresses window.open() if called asynchronously or if popup-blocked.
    if (isMobile) {
      window.location.href = whatsappUrl;
    } else {
      // Desktop: Open WhatsApp Web synchronously in a new tab
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    }
  };

  // WhatsApp Click to Chat: Want Similar Account (when current account is sold out)
  const handleWantSimilarAccount = () => {
    const phone = settings.whatsappNumber?.replace(/[^0-9]/g, "") || "917005322423";
    const buyerEmail = currentUser?.email || "Guest / Unregistered";
    const buyerName = currentUser?.displayName || "Interested Buyer";
    const priceINR = account.priceINR ? `₹${Number(account.priceINR).toLocaleString("en-IN")}` : "N/A";
    const priceUSD = account.priceUSD ? `$${Number(account.priceUSD).toLocaleString("en-US")}` : "N/A";
    const listingUrl = window.location.href;
    const fullImageUrl = getAbsoluteImageUrl();
    const collectorTier = account.collectorLevel || collectorName || account.category || "Collector";

    const message = [
      "🔍 *SIMILAR MLBB ACCOUNT INQUIRY* 🔍",
      "━━━━━━━━━━━━━━━━━━━━━",
      "Hello Zyren Store Admin! I saw this account on your store, but it is currently marked as *SOLD*.",
      "I am looking for a similar MLBB account with comparable skins and tier:",
      "",
      `📌 *Reference Account:* ${account.title}`,
      `🆔 *Account ID:* ${account.id}`,
      `👑 *Collector Tier:* ${collectorTier}`,
      `👕 *Skins Range:* ~${account.totalSkins || 0} Skins`,
      `💰 *Target Budget:* ${priceINR} (≈${priceUSD})`,
      `👤 *Buyer:* ${buyerName} (${buyerEmail})`,
      "",
      "🖼️ *Reference Stock Photo:*",
      fullImageUrl || "[No image attached]",
      "",
      "🔗 *Sold Listing Reference:*",
      listingUrl,
      "━━━━━━━━━━━━━━━━━━━━━",
      "Do you have a similar MLBB account available or coming in stock soon? Please let me know!",
    ].join("\n");

    const encoded = encodeURIComponent(message);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${phone}&text=${encoded}`;

    const isIOS =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isMobile = isIOS || /Android/i.test(navigator.userAgent);

    if (isMobile) {
      window.location.href = whatsappUrl;
    } else {
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: account.title,
        text: `Check out this ${account.title} on Zyren Store!`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
      {/* Back button & Action Bar */}
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180 transition-transform" />
          <span>{t("details.backToAccounts")}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyStockImage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#131320] border border-[#222238] text-slate-300 hover:text-white hover:border-[#7c5cfc] transition shadow-sm"
            title="Copy stock photo to clipboard"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Photo</span>
          </button>

          <button
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#131320] border border-[#222238] text-slate-300 hover:text-white hover:border-[#7c5cfc] transition shadow-sm"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{t("common.share")}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Image Gallery (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden bg-[#10101c] border border-[#1c1c2e] shadow-2xl flex items-center justify-center min-h-[260px] sm:min-h-[380px] md:min-h-[440px] max-h-[750px]">
            <img
              src={gallery[selectedImageIndex] || account.mainImage}
              alt={account.title}
              className="w-full h-full max-h-[750px] object-contain object-top"
            />

            {/* Center Sold Out Rubber Stamp Sticker */}
            {isSold && (
              <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none p-6 bg-black/25 backdrop-blur-[0.5px]">
                <img
                  src="/sold-stamp.png"
                  alt="Sold Out - Zyren Store"
                  className="w-56 sm:w-72 md:w-80 lg:w-96 max-w-[85%] object-contain drop-shadow-[0_12px_40px_rgba(220,38,38,0.85)] animate-in zoom-in-75 duration-300 transform -rotate-12 select-none"
                />
              </div>
            )}

            {/* Badges */}
            <div className="absolute top-4 left-4 rtl:left-auto rtl:right-4 z-10 flex items-center gap-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold uppercase bg-black/80 border border-white/10 text-white backdrop-blur-md shadow-lg">
                {collectorIcon && (
                  <img
                    src={collectorIcon}
                    alt="Collector Level"
                    className="w-4 h-4 object-contain shrink-0 drop-shadow-[0_0_8px_rgba(124,92,252,0.8)]"
                  />
                )}
                <span>{translateCategory(account.category)}</span>
              </span>
            </div>

            <div className="absolute top-4 right-4 rtl:right-auto rtl:left-4 z-10">
              {!isSold ? (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold bg-[#090910]/90 text-emerald-400 border border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.3)] backdrop-blur-md">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#10b981]" />
                  {t("common.available")}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-950/80 text-rose-400 border border-rose-800 shadow-md backdrop-blur-md">
                  {t("common.sold")}
                </span>
              )}
            </div>

            {/* Gallery Navigation arrows */}
            {gallery.length > 1 && (
              <>
                <button
                  onClick={() => setSelectedImageIndex((prev) => (prev - 1 + gallery.length) % gallery.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center backdrop-blur-sm transition"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSelectedImageIndex((prev) => (prev + 1) % gallery.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center backdrop-blur-sm transition"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnail Strip */}
          {gallery.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {gallery.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`w-20 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                    idx === selectedImageIndex
                      ? "border-[#7c5cfc] scale-105 shadow-[0_0_12px_rgba(124,92,252,0.5)]"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt="thumbnail" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Description Box */}
          <div className="bg-[#0e0e18] p-6 rounded-3xl border border-[#1c1c2e] shadow-card space-y-3">
            <h3 className="font-extrabold text-base text-white">
              Account Overview & Collector Vault
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              {account.description}
            </p>
          </div>
        </div>

        {/* Right Column: Pricing & Purchase Call to Action (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#0e0e18] p-4 sm:p-7 rounded-2xl sm:rounded-3xl border border-[#1c1c2e] shadow-card space-y-5 sm:space-y-6">
            
            {/* Header info */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#c4b5fd] bg-[#7c5cfc]/20 border border-[#7c5cfc]/40 px-3 py-1 rounded-full shadow-[0_0_12px_rgba(124,92,252,0.25)]">
                  {collectorIcon && (
                    <img
                      src={collectorIcon}
                      alt="Collector Level"
                      className="w-4 h-4 object-contain shrink-0 drop-shadow-[0_0_6px_rgba(124,92,252,0.7)]"
                    />
                  )}
                  <span>{account.collectorLevel || collectorName || account.category}</span>
                </span>
                <span className="text-xs text-slate-500">• ID: {account.id}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white leading-tight">
                {account.title}
              </h1>
            </div>

            {/* Spec Badges Grid */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 py-2.5 sm:py-3 border-t border-b border-[#1c1c2e]">
              <div className="flex items-center gap-2 sm:gap-2.5">
                {collectorIcon ? (
                  <img
                    src={collectorIcon}
                    alt={collectorName || "Collector Tier"}
                    className="w-5 h-5 sm:w-8 sm:h-8 object-contain shrink-0 drop-shadow-[0_0_8px_rgba(124,92,252,0.6)]"
                  />
                ) : (
                  <img
                    src="/skins-icon.png"
                    alt="Collector Tier"
                    className="w-5 h-5 sm:w-8 sm:h-8 object-contain shrink-0"
                  />
                )}
                <div>
                  <p className="text-[9px] sm:text-[10px] text-slate-500 uppercase font-bold">Collector Tier</p>
                  <p className="text-[11px] sm:text-xs font-bold text-[#c4b5fd] truncate">{collectorName || account.category}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-2.5">
                <img
                  src="/skins-icon.png"
                  alt="Skins"
                  className="w-5 h-5 sm:w-8 sm:h-8 object-contain shrink-0 drop-shadow-[0_0_8px_rgba(0,242,254,0.4)]"
                />
                <div>
                  <p className="text-[9px] sm:text-[10px] text-slate-500 uppercase font-bold">{t("common.skins")}</p>
                  <p className="text-[11px] sm:text-xs font-bold text-slate-200">{account.totalSkins} {t("common.skins")}</p>
                </div>
              </div>
            </div>

            {/* Pricing Section */}
            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-[#131320] border border-[#202034]">
              <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5 sm:mb-1">
                {t("details.priceTag")}
              </p>
              
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-4xl font-black text-white">
                  {formatINR(account.priceINR)}
                </span>
                <span className="text-xs text-[#00f2fe] font-semibold">
                  (≈{formatUSD(account.priceUSD)})
                </span>
              </div>
            </div>

            {/* Purchase Action Buttons */}
            <div className="space-y-3">
              {isSold ? (
                <div className="space-y-3">
                  {/* Sold Out Notice Bar */}
                  <div className="w-full py-3 px-4 rounded-xl bg-[#181828] text-slate-400 border border-[#222238] font-bold text-xs flex items-center justify-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                    <span className="text-rose-400 uppercase tracking-wider font-extrabold">Account Sold Out</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-slate-400">Already Transferred</span>
                  </div>

                  {/* Want Similar Account? Button */}
                  <button
                    type="button"
                    onClick={handleWantSimilarAccount}
                    className="w-full py-4 px-6 rounded-xl font-extrabold text-sm flex items-center justify-center gap-3 transition-all shadow-lg bg-gradient-to-r from-[#7c5cfc] via-[#6366f1] to-[#00f2fe] hover:brightness-110 text-white shadow-[0_0_25px_rgba(124,92,252,0.45)] transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <MessageCircle className="w-5 h-5 fill-white text-white" />
                    <span>Want Similar Account?</span>
                  </button>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#c4b5fd]">
                    <Sparkles className="w-3.5 h-3.5 text-[#00f2fe]" />
                    <span>Inquire on WhatsApp to request or pre-order a matching account</span>
                  </div>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleBuyOnWhatsApp}
                    className="w-full py-4 px-6 rounded-xl font-extrabold text-sm flex items-center justify-center gap-3 transition-all shadow-lg bg-[#7c5cfc] hover:bg-[#6b47fc] text-white shadow-[0_0_25px_rgba(124,92,252,0.45)] transform hover:-translate-y-0.5"
                  >
                    <MessageCircle className="w-5 h-5 fill-white text-[#7c5cfc]" />
                    <span>{t("details.buyViaWhatsApp")}</span>
                  </button>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#c4b5fd]">
                    <ImageIcon className="w-3.5 h-3.5 text-[#7c5cfc]" />
                    <span>Includes stock photo & account details in WhatsApp</span>
                  </div>
                </>
              )}

              <p className="text-[11px] text-slate-400 text-center leading-relaxed">
                🛡️ {t("details.sellerGuaranteeDesc")}
              </p>

              {/* Admin Quick Actions: Sold/Unsold Toggle & Receipt */}
              {isAdmin && (
                <div className="pt-2 border-t border-[#1c1c2e] space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 px-1">
                    <span>Admin Controls</span>
                    <span className={isSold ? "text-rose-400 font-extrabold" : "text-emerald-400 font-extrabold"}>
                      Status: {isSold ? "SOLD" : "AVAILABLE"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {/* Sold / Unsold Toggle Button */}
                    {!isSold ? (
                      <button
                        type="button"
                        onClick={() => markAccountAsSold(account.id)}
                        className="py-2.5 px-3 rounded-xl border border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 transition text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
                        title="Mark this account as Sold"
                      >
                        <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        <span>Mark as Sold</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => restoreAccount(account.id)}
                        className="py-2.5 px-3 rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 transition text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
                        title="Mark this account as Unsold (Restore to Available)"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>Mark as Unsold</span>
                      </button>
                    )}

                    {/* Generate Receipt Button */}
                    <button
                      type="button"
                      onClick={() => onOpenReceiptModal && onOpenReceiptModal(account)}
                      className="py-2.5 px-3 rounded-xl border border-[#7c5cfc]/40 bg-[#7c5cfc]/15 text-[#c4b5fd] hover:bg-[#7c5cfc]/25 transition text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Receipt className="w-3.5 h-3.5 text-[#00f2fe] shrink-0" />
                      <span>{t("details.requestReceipt")}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Trust Checklist */}
            <div className="pt-4 border-t border-[#1c1c2e] space-y-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{t("details.step1")}</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{t("details.step2")}</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{t("details.step3")}</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{t("details.step4")}</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
