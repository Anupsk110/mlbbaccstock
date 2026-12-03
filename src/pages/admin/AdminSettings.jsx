import React, { useState } from "react";
import { Settings, Save, Phone, Mail, Globe, Share2, Bell, Gift, Upload, ExternalLink, Image as ImageIcon } from "lucide-react";
import { useData } from "../../context/DataContext";
import { uploadImageToCloudinary } from "../../services/cloudinary";
import toast from "react-hot-toast";

export default function AdminSettings() {
  const { settings, setSettings } = useData();
  const [isUploadingPoster, setIsUploadingPoster] = useState(false);

  const [form, setForm] = useState({
    websiteName: settings.websiteName || "Zyren Store",
    tagline: settings.tagline || "Play More. Own More.",
    whatsappNumber: settings.whatsappNumber || "+91 7005322423",
    contactEmail: settings.contactEmail || "Zyrenstoremlbb@gmail.com",
    discordUrl: settings.discordUrl || "https://discord.gg/zyrenstore",
    youtubeUrl: settings.youtubeUrl || "https://youtube.com/@zyrenstore",
    instagramUrl: settings.instagramUrl || "https://www.instagram.com/zyren_official_store/",
    twitterUrl: settings.twitterUrl || "https://x.com/zyrenstore",
    inrToUsdRate: settings.inrToUsdRate || 0.012,
    emailNotificationsEnabled: settings.emailNotificationsEnabled ?? true,
    whatsappPrefillBuy: settings.whatsappPrefillBuy || "",
    whatsappPrefillSell: settings.whatsappPrefillSell || "",
    giveawayEnabled: settings.giveawayEnabled ?? true,
    giveawayTitle: settings.giveawayTitle || "GIVEAWAY ALERT",
    giveawayImage: settings.giveawayImage || "/banners/giveaway-poster.jpg",
    giveawayButtonText: settings.giveawayButtonText || "Join our giveaways",
    giveawayLinkUrl: settings.giveawayLinkUrl || "https://whatsapp.com/channel/0029Vb8sj0RBqbr9WrPOQY30",
  });

  const handlePosterUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingPoster(true);
    try {
      const res = await uploadImageToCloudinary(file, "banners");
      setForm((prev) => ({ ...prev, giveawayImage: res.url }));
      toast.success("Giveaway poster uploaded to Cloudinary!");
    } catch (err) {
      console.error("Poster upload error:", err);
      toast.error("Poster upload failed: " + (err.message || "Network error"));
    } finally {
      setIsUploadingPoster(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSettings((prev) => ({ ...prev, ...form }));
    toast.success("Settings saved successfully!");
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-black text-white">
          Website & Integration Settings
        </h1>
        <p className="text-xs text-slate-400">
          Configure WhatsApp escrow phone, contact details, social links, and email broadcast toggles
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* General Storefront Info */}
        <div className="bg-[#0e0e18] p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#1b1b2a] shadow-card space-y-4">
          <h3 className="font-black text-sm text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#7c5cfc]" />
            <span>Storefront Brand Identity</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Website Name</label>
              <input
                type="text"
                name="websiteName"
                value={form.websiteName}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Tagline</label>
              <input
                type="text"
                name="tagline"
                value={form.tagline}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
              />
            </div>
          </div>
        </div>

        {/* WhatsApp & Escrow Settings */}
        <div className="bg-[#0e0e18] p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#1b1b2a] shadow-card space-y-4">
          <h3 className="font-black text-sm text-white flex items-center gap-2">
            <Phone className="w-4 h-4 text-emerald-400" />
            <span>WhatsApp Click-to-Chat Escrow</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                Admin WhatsApp Number (With Country Code)
              </label>
              <input
                type="text"
                name="whatsappNumber"
                placeholder="+91 7005322423"
                value={form.whatsappNumber}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc] font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                Support Email
              </label>
              <input
                type="email"
                name="contactEmail"
                value={form.contactEmail}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
              WhatsApp Buyer Prefill Template
            </label>
            <textarea
              rows={4}
              name="whatsappPrefillBuy"
              value={form.whatsappPrefillBuy}
              onChange={handleChange}
              placeholder="Supported tags: {title}, {price}, {priceUSD}, {id}, {email}, {rank}, {skins}, {heroes}, {image}, {url}"
              className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc] resize-none leading-relaxed"
            />
            <p className="text-[10px] text-slate-500 mt-1">
              Placeholders: <code className="text-[#c4b5fd]">{"{title}"}</code>, <code className="text-[#c4b5fd]">{"{price}"}</code>, <code className="text-[#c4b5fd]">{"{image}"}</code> (stock photo URL), <code className="text-[#c4b5fd]">{"{id}"}</code>, <code className="text-[#c4b5fd]">{"{url}"}</code>, <code className="text-[#c4b5fd]">{"{rank}"}</code>, <code className="text-[#c4b5fd]">{"{skins}"}</code>, <code className="text-[#c4b5fd]">{"{heroes}"}</code>.
            </p>
          </div>
        </div>

        {/* Currency & Email Broadcast */}
        <div className="bg-[#0e0e18] p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#1b1b2a] shadow-card space-y-4">
          <h3 className="font-black text-sm text-white flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#7c5cfc]" />
            <span>Currency & Notifications</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                INR to USD Exchange Multiplier (e.g. 0.012 for ₹83=$1)
              </label>
              <input
                type="number"
                step="0.001"
                name="inrToUsdRate"
                value={form.inrToUsdRate}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
              />
            </div>

            <div className="flex items-center pt-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="emailNotificationsEnabled"
                  checked={form.emailNotificationsEnabled}
                  onChange={handleChange}
                  className="rounded text-[#7c5cfc] focus:ring-[#7c5cfc] accent-[#7c5cfc] w-4 h-4 cursor-pointer"
                />
                <span className="text-xs font-bold text-slate-300">
                  Enable automatic Brevo broadcast emails on new listings
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Landing Giveaway Banner & Modal Settings */}
        <div className="bg-[#0e0e18] p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#1b1b2a] shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1b1b2a] pb-4">
            <div>
              <h3 className="font-black text-sm text-white flex items-center gap-2">
                <Gift className="w-4 h-4 text-rose-400" />
                <span>Landing Giveaway Banner & Poster Modal</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Displays the giveaway poster & button immediately when any user lands on the website.
              </p>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer bg-[#131320] border border-[#222238] px-3.5 py-1.5 rounded-full hover:border-rose-500/50 transition">
              <input
                type="checkbox"
                name="giveawayEnabled"
                checked={form.giveawayEnabled}
                onChange={handleChange}
                className="rounded text-rose-500 focus:ring-rose-500 accent-rose-500 w-4 h-4 cursor-pointer"
              />
              <span className={`text-xs font-black ${form.giveawayEnabled ? "text-rose-400" : "text-slate-500"}`}>
                {form.giveawayEnabled ? "Active on First Landing" : "Disabled"}
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start pt-2">
            {/* Form Inputs (7 cols) */}
            <div className="md:col-span-7 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                  Giveaway Title / Badge
                </label>
                <input
                  type="text"
                  name="giveawayTitle"
                  placeholder="GIVEAWAY ALERT"
                  value={form.giveawayTitle}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                  Button Text (Under the Poster)
                </label>
                <input
                  type="text"
                  name="giveawayButtonText"
                  placeholder="Join our giveaways"
                  value={form.giveawayButtonText}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc] font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                  Button Target URL (WhatsApp Channel / Group Link)
                </label>
                <input
                  type="url"
                  name="giveawayLinkUrl"
                  placeholder="https://whatsapp.com/channel/..."
                  value={form.giveawayLinkUrl}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc] font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                  Giveaway Poster Image URL
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    name="giveawayImage"
                    value={form.giveawayImage}
                    onChange={handleChange}
                    className="flex-1 px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
                  />
                  <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-[#7c5cfc]/15 border border-[#7c5cfc]/30 text-[#7c5cfc] hover:bg-[#7c5cfc]/25 text-xs font-bold flex items-center gap-1.5 transition shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploadingPoster ? "Uploading..." : "Upload Poster"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isUploadingPoster}
                      onChange={handlePosterUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Live Preview (5 cols) */}
            <div className="md:col-span-5 bg-[#090912] p-4 rounded-2xl border border-[#202035] flex flex-col items-center text-center">
              <span className="text-[10px] uppercase font-bold text-slate-400 mb-2 flex items-center gap-1">
                <ImageIcon className="w-3 h-3 text-[#7c5cfc]" />
                Live Poster & Button Preview
              </span>
              <div className="relative w-full max-w-[200px] rounded-xl overflow-hidden border border-rose-500/30 shadow-md">
                <img
                  src={form.giveawayImage || "/banners/giveaway-poster.jpg"}
                  alt="Poster preview"
                  className="w-full h-auto object-cover rounded-xl"
                  onError={(e) => {
                    e.target.src = "/banners/giveaway-poster.jpg";
                  }}
                />
              </div>

              <a
                href={form.giveawayLinkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 w-full max-w-[220px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 via-[#7c5cfc] to-emerald-600 text-white font-black text-xs shadow-md shadow-rose-900/20 hover:scale-105 transition"
              >
                <Gift className="w-3.5 h-3.5 text-amber-300" />
                <span>{form.giveawayButtonText || "Join our giveaways"}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <span className="text-[10px] text-slate-500 mt-1">
                Opens {form.giveawayLinkUrl ? "configured channel link" : "link"}
              </span>
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="bg-[#0e0e18] p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#1b1b2a] shadow-card space-y-4">
          <h3 className="font-black text-sm text-white flex items-center gap-2">
            <Share2 className="w-4 h-4 text-[#7c5cfc]" />
            <span>Community Social Links</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Discord</label>
              <input
                type="text"
                name="discordUrl"
                value={form.discordUrl}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">YouTube</label>
              <input
                type="text"
                name="youtubeUrl"
                value={form.youtubeUrl}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Instagram</label>
              <input
                type="text"
                name="instagramUrl"
                value={form.instagramUrl}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">X (Twitter)</label>
              <input
                type="text"
                name="twitterUrl"
                value={form.twitterUrl}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full bg-[#7c5cfc] hover:bg-[#6b47f5] text-white font-black text-xs shadow-lg shadow-[#7c5cfc]/25 transition"
          >
            <Save className="w-4 h-4" />
            <span>Save Website Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}