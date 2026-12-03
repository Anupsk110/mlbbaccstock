import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { 
  ShoppingBag, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Receipt, 
  Star, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  Upload, 
  X,
  Image as ImageIcon 
} from "lucide-react";
import { useData } from "../../context/DataContext";
import { uploadImageToCloudinary } from "../../services/cloudinary";
import { formatINR, formatUSD } from "../../utils/formatters";
import { getCollectorIconPath, getCollectorLevelName } from "../../utils/collectorIcons";
import ReceiptModal from "../../components/receipt/ReceiptModal";
import toast from "react-hot-toast";

export default function AdminAccounts() {
  const [searchParams] = useSearchParams();
  const { accounts, categories, addAccount, updateAccount, deleteAccount, markAccountAsSold, restoreAccount, toggleFeatured } = useData();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(searchParams.get("action") === "new");
  const [editingAccount, setEditingAccount] = useState(null);

  // Active account for Receipt Generation Modal
  const [receiptTargetAccount, setReceiptTargetAccount] = useState(null);

  // Form states
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Mega Collector");
  const [collectorLevel, setCollectorLevel] = useState("Mega Collector");
  const [priceINR, setPriceINR] = useState(15000);
  const [costPriceINR, setCostPriceINR] = useState("");
  const [priceUSD, setPriceUSD] = useState(180);
  const [totalSkins, setTotalSkins] = useState(300);
  const [description, setDescription] = useState("");
  const [mainImageUrl, setMainImageUrl] = useState("");
  const [featured, setFeatured] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const openNewModal = () => {
    setEditingAccount(null);
    setTitle("");
    setCategory("Mega Collector");
    setCollectorLevel("Mega Collector");
    setPriceINR("");
    setCostPriceINR("");
    setPriceUSD("");
    setTotalSkins("");
    setDescription("");
    setMainImageUrl("");
    setFeatured(false);
    setIsModalOpen(true);
  };

  const openEditModal = (acc) => {
    setEditingAccount(acc);
    setTitle(acc.title);
    setCategory(acc.category);
    setCollectorLevel(acc.collectorLevel || getCollectorLevelName(acc) || "Mega Collector");
    setPriceINR(acc.priceINR);
    setCostPriceINR(acc.costPriceINR !== undefined && acc.costPriceINR !== null ? String(acc.costPriceINR) : "");
    setPriceUSD(acc.priceUSD);
    setTotalSkins(acc.totalSkins);
    setDescription(acc.description);
    setMainImageUrl(acc.mainImage);
    setFeatured(acc.featured || false);
    setIsModalOpen(true);
  };

  const handleImageFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const res = await uploadImageToCloudinary(file, "accounts");
      setMainImageUrl(res.url);
      toast.success("Image uploaded to Cloudinary!");
    } catch (err) {
      console.error("Cloudinary upload failed:", err);
      toast.error("Image upload failed: " + (err.message || "Network error"));
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!mainImageUrl) {
      toast.error("Please upload an image or provide an image URL for the account");
      return;
    }

    let finalImageUrl = mainImageUrl;
    if (finalImageUrl.startsWith("data:image/")) {
      setIsUploading(true);
      try {
        const res = await uploadImageToCloudinary(finalImageUrl, "accounts");
        finalImageUrl = res.url;
        setMainImageUrl(res.url);
      } catch (err) {
        toast.error("Could not upload image to Cloudinary: " + err.message);
        setIsUploading(false);
        return;
      }
      setIsUploading(false);
    }

    const accountData = {
      title,
      category,
      collectorLevel: collectorLevel === "None" ? "" : collectorLevel,
      priceINR: Number(priceINR) || 0,
      costPriceINR: costPriceINR !== "" ? Number(costPriceINR) : 0,
      priceUSD: Number(priceUSD) || 0,
      totalSkins: Number(totalSkins) || 0,
      description,
      mainImage: finalImageUrl,
      galleryImages: [finalImageUrl],
      featured,
    };

    if (editingAccount) {
      updateAccount(editingAccount.id, accountData);
    } else {
      await addAccount(accountData);
    }
    setIsModalOpen(false);
  };

  const filtered = (accounts || []).filter((acc) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      if (!acc.title.toLowerCase().includes(q) && !acc.category.toLowerCase().includes(q)) {
        return false;
      }
    }
    if (categoryFilter !== "All" && acc.category !== categoryFilter) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">
            MLBB Account Management
          </h1>
          <p className="text-xs text-slate-400">
            Publish, edit, mark accounts sold, and issue official payment receipts
          </p>
        </div>

        <button
          onClick={openNewModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#7c5cfc] hover:bg-[#6b47f5] text-white text-xs font-black shadow-lg shadow-[#7c5cfc]/25 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Account</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="bg-[#0e0e18] p-4 rounded-3xl border border-[#1b1b2a] shadow-card flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search accounts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-[#131320] border border-[#1b1b2a] text-white placeholder-slate-500 focus:outline-none focus:border-[#7c5cfc]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-bold text-slate-400">Category:</span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#1b1b2a] text-slate-200 focus:outline-none focus:border-[#7c5cfc]"
          >
            <option value="All">All Categories</option>
            {categories.filter((c) => c !== "All Accounts").map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Mobile Accounts Card View (Visible on < md) */}
      <div className="md:hidden space-y-3">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-slate-400 bg-[#0e0e18] rounded-2xl border border-[#1b1b2a]">
            No accounts match your criteria.
          </div>
        ) : (
          filtered.map((acc) => (
            <div
              key={acc.id}
              className="p-3.5 rounded-2xl bg-[#0e0e18] border border-[#1b1b2a] shadow-card space-y-3"
            >
              <div className="flex items-start gap-3">
                <img
                  src={acc.mainImage}
                  alt=""
                  className="w-16 h-14 object-cover rounded-xl border border-[#222238] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-xs text-white truncate block">
                      {acc.title}
                    </span>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        acc.status === "available"
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                          : "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                      }`}
                    >
                      {acc.status === "available" ? "Available" : "Sold"}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">ID: {acc.id}</p>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-xs font-black text-white">{formatINR(acc.priceINR)}</span>
                    <span className="text-[10px] text-slate-400">≈ {formatUSD(acc.priceUSD)}</span>
                  </div>
                </div>
              </div>

              {/* Badges / Stats Row */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#1b1b2a] text-[11px] text-slate-300">
                <div className="flex items-center gap-1.5 truncate">
                  {getCollectorIconPath(acc) && (
                    <img
                      src={getCollectorIconPath(acc)}
                      alt=""
                      className="w-3.5 h-3.5 object-contain shrink-0"
                    />
                  )}
                  <span className="truncate text-[#a78bfa] font-semibold">{acc.category}</span>
                </div>
                <div className="text-slate-400 text-right">
                  <span className="font-bold text-slate-200">{acc.totalSkins}</span> Skins
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="flex items-center justify-between pt-2.5 border-t border-[#1b1b2a] gap-1.5">
                <button
                  onClick={() => setReceiptTargetAccount(acc)}
                  className="flex-1 py-1.5 px-2 rounded-xl bg-[#7c5cfc]/15 text-[#7c5cfc] border border-[#7c5cfc]/30 hover:bg-[#7c5cfc]/25 text-[11px] font-bold flex items-center justify-center gap-1"
                  title="Generate Receipt"
                >
                  <Receipt className="w-3.5 h-3.5" />
                  <span>Receipt</span>
                </button>

                <button
                  onClick={() => toggleFeatured(acc.id)}
                  className={`p-2 rounded-xl transition ${
                    acc.featured
                      ? "bg-amber-500/20 text-amber-400 border border-amber-500/40"
                      : "text-slate-400 bg-[#131320] border border-[#222238]"
                  }`}
                  title={acc.featured ? "Featured" : "Not Featured"}
                >
                  <Star className="w-3.5 h-3.5" />
                </button>

                {acc.status === "available" ? (
                  <button
                    onClick={() => markAccountAsSold(acc.id)}
                    className="py-1.5 px-2.5 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/30 text-[11px] font-bold flex items-center gap-1"
                    title="Mark as Sold"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Sold</span>
                  </button>
                ) : (
                  <button
                    onClick={() => restoreAccount(acc.id)}
                    className="py-1.5 px-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold flex items-center gap-1"
                    title="Restore to Available"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Available</span>
                  </button>
                )}

                <button
                  onClick={() => openEditModal(acc)}
                  className="p-2 rounded-xl text-slate-400 bg-[#131320] border border-[#222238] hover:text-[#7c5cfc]"
                  title="Edit Account"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => {
                    if (window.confirm(`Delete ${acc.title}?`)) {
                      deleteAccount(acc.id);
                    }
                  }}
                  className="p-2 rounded-xl text-slate-400 bg-[#131320] border border-[#222238] hover:text-rose-500"
                  title="Delete Account"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Accounts Table (Hidden on < md) */}
      <div className="hidden md:block bg-[#0e0e18] rounded-3xl border border-[#1b1b2a] shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#111120] text-slate-400 uppercase font-black border-b border-[#1b1b2a] text-[10px] tracking-wider">
              <tr>
                <th className="p-4">Account</th>
                <th className="p-4">Category & Rank</th>
                <th className="p-4">Stats</th>
                <th className="p-4">Price</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1b1b2a]">
              {filtered.map((acc) => (
                <tr key={acc.id} className="hover:bg-[#131320]/60 transition">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={acc.mainImage}
                        alt=""
                        className="w-12 h-10 object-cover rounded-xl border border-[#222238]"
                      />
                      <div>
                        <span className="font-extrabold text-white block line-clamp-1">
                          {acc.title}
                        </span>
                        <span className="text-[10px] text-slate-500">ID: {acc.id}</span>
                      </div>
                    </div>
                  </td>

                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      {getCollectorIconPath(acc) && (
                        <img
                          src={getCollectorIconPath(acc)}
                          alt=""
                          className="w-7 h-7 object-contain shrink-0 drop-shadow-[0_0_8px_rgba(124,92,252,0.5)]"
                          title={acc.collectorLevel || getCollectorLevelName(acc) || acc.category}
                        />
                      )}
                      <div>
                        <span className="font-bold text-[#7c5cfc] block">{acc.category}</span>
                        {acc.collectorLevel && acc.collectorLevel !== acc.category && (
                          <span className="text-[10px] text-slate-400 block">{acc.collectorLevel}</span>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="p-4 text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <img src="/skins-icon.png" alt="" className="w-4 h-4 object-contain inline-block" />
                      <span className="font-semibold text-white">{acc.totalSkins} Skins</span>
                    </div>
                  </td>

                  <td className="p-4">
                    <span className="font-black text-white block">
                      {formatINR(acc.priceINR)}
                    </span>
                    <span className="text-[10px] text-slate-400">≈ {formatUSD(acc.priceUSD)}</span>
                    {Number(acc.costPriceINR) > 0 && (
                      <span className="text-[10px] text-emerald-400 font-semibold block mt-0.5">
                        Cost: {formatINR(acc.costPriceINR)} | Profit: +{formatINR(Number(acc.priceINR) - Number(acc.costPriceINR))}
                      </span>
                    )}
                  </td>

                  <td className="p-4">
                    {acc.status === "available" ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-black text-[10px]">
                        Available
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 font-black text-[10px]">
                        Sold
                      </span>
                    )}
                  </td>

                  <td className="p-4 text-right space-x-1">
                    {/* Generate Receipt Quick Action */}
                    <button
                      onClick={() => setReceiptTargetAccount(acc)}
                      className="p-1.5 rounded-xl bg-[#7c5cfc]/15 text-[#7c5cfc] border border-[#7c5cfc]/30 hover:bg-[#7c5cfc]/25 transition"
                      title="Generate Official Payment Receipt"
                    >
                      <Receipt className="w-4 h-4" />
                    </button>

                    {/* Featured toggle */}
                    <button
                      onClick={() => toggleFeatured(acc.id)}
                      className={`p-1.5 rounded-xl transition ${
                        acc.featured
                          ? "bg-amber-500/20 text-amber-400 border border-amber-500/40"
                          : "text-slate-400 hover:text-amber-400 hover:bg-[#131320]"
                      }`}
                      title={acc.featured ? "Remove from Featured" : "Feature on Homepage"}
                    >
                      <Star className="w-4 h-4" />
                    </button>

                    {/* Sold toggle */}
                    {acc.status === "available" ? (
                      <button
                        onClick={() => markAccountAsSold(acc.id)}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-[#131320] transition"
                        title="Mark as Sold"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => restoreAccount(acc.id)}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-emerald-400 hover:bg-[#131320] transition"
                        title="Restore to Available"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    )}

                    {/* Edit */}
                    <button
                      onClick={() => openEditModal(acc)}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-[#7c5cfc] hover:bg-[#131320] transition"
                      title="Edit Account"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete ${acc.title}?`)) {
                          deleteAccount(acc.id);
                        }
                      }}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-[#131320] transition"
                      title="Delete Listing"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Account Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-[#0e0e18] w-full max-w-2xl rounded-2xl sm:rounded-3xl border border-[#1b1b2a] shadow-2xl p-4 sm:p-8 space-y-4 my-4 sm:my-8 animate-in zoom-in-95 duration-150 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b1b2a]">
              <h3 className="font-black text-lg text-white">
                {editingAccount ? "Edit MLBB Account" : "Add New MLBB Listing"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mega Collector Account"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                      if (["Universal Collector", "World Collector", "Mega Collector", "Exalted Collector", "Renowned Collector", "Expert Collector"].includes(e.target.value)) {
                        setCollectorLevel(e.target.value);
                      }
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
                  >
                    {categories.filter((c) => c !== "All Accounts").map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold uppercase text-slate-400">Collector Level</label>
                    {getCollectorIconPath(collectorLevel) && (
                      <span className="flex items-center gap-1.5 text-[11px] font-bold text-[#c4b5fd]">
                        <img
                          src={getCollectorIconPath(collectorLevel)}
                          alt=""
                          className="w-4 h-4 object-contain inline-block drop-shadow-[0_0_6px_rgba(124,92,252,0.6)]"
                        />
                        <span className="hidden sm:inline">{collectorLevel}</span>
                      </span>
                    )}
                  </div>
                  <select
                    value={collectorLevel}
                    onChange={(e) => setCollectorLevel(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc] cursor-pointer"
                  >
                    <option value="Universal Collector">Universal Collector</option>
                    <option value="World Collector">World Collector</option>
                    <option value="Mega Collector">Mega Collector</option>
                    <option value="Exalted Collector">Exalted Collector</option>
                    <option value="Renowned Collector">Renowned Collector</option>
                    <option value="Expert Collector">Expert Collector</option>
                    <option value="None">None / Standard Account</option>
                  </select>
                </div>
              </div>

              {/* Pricing, Cost & Automated Profit Calculation */}
              <div className="p-3.5 rounded-2xl bg-[#0d0d1a] border border-[#222238] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-xs font-bold uppercase text-slate-300 flex items-center gap-1.5">
                    💰 Pricing & Profit Calculation
                  </span>
                  {Number(priceINR) > 0 && Number(costPriceINR) > 0 && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      Est. Profit: +{formatINR(Number(priceINR) - Number(costPriceINR))} ({(((Number(priceINR) - Number(costPriceINR)) / Number(priceINR)) * 100).toFixed(1)}% margin)
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                      Selling Price (INR) <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      placeholder="e.g. 15000"
                      required
                      value={priceINR}
                      onChange={(e) => setPriceINR(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                      Buying / Cost Price (INR)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      placeholder="e.g. 11000 (Purchase Cost)"
                      value={costPriceINR}
                      onChange={(e) => setCostPriceINR(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                      Selling Price (USD) <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      placeholder="e.g. 180"
                      required
                      value={priceUSD}
                      onChange={(e) => setPriceUSD(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
                    />
                  </div>
                </div>
              </div>

              {/* Skins */}
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <label className="block text-xs font-bold uppercase text-slate-400">Total Skins</label>
                  <img src="/skins-icon.png" alt="" className="w-3.5 h-3.5 object-contain" />
                </div>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 300"
                  required
                  value={totalSkins}
                  onChange={(e) => setTotalSkins(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
                />
              </div>

              {/* Main Image Upload (Cloudinary) */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                  Main Account Image (Upload to Cloudinary or URL)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFile}
                    className="text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-black file:bg-[#7c5cfc]/20 file:text-[#7c5cfc] hover:file:bg-[#7c5cfc]/30 cursor-pointer"
                  />
                  {isUploading && <span className="text-xs text-[#7c5cfc] animate-pulse font-bold">☁️ Uploading to Cloudinary...</span>}
                </div>
                <input
                  type="text"
                  placeholder="Or enter direct image URL"
                  value={mainImageUrl}
                  onChange={(e) => setMainImageUrl(e.target.value)}
                  className="w-full mt-2 px-3 py-1.5 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
                />
                {mainImageUrl && (
                  <div className="mt-2 flex items-center gap-3 p-2 bg-[#131320] border border-[#222238] rounded-xl">
                    <img
                      src={mainImageUrl}
                      alt="Account Preview"
                      className="w-12 h-12 object-cover rounded-lg border border-[#2d2d48]"
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                    <div className="flex-1 min-w-0">
                      <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        mainImageUrl.includes("cloudinary.com") 
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" 
                          : "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                      }`}>
                        {mainImageUrl.includes("cloudinary.com") ? "☁️ Cloudinary Hosted (Permanent)" : "🔗 Image URL"}
                      </span>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">{mainImageUrl}</p>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Collector skins, prime skins, bindings, and delivery info..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc] resize-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="featCheck"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="rounded text-[#7c5cfc] focus:ring-[#7c5cfc] accent-[#7c5cfc] w-4 h-4 cursor-pointer"
                />
                <label htmlFor="featCheck" className="text-xs font-semibold text-slate-300 cursor-pointer">
                  Feature on Homepage Hero & Top Showcase
                </label>
              </div>

              <div className="pt-3 border-t border-[#1b1b2a] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-full"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-full bg-[#7c5cfc] hover:bg-[#6b47f5] text-white text-xs font-black shadow-lg shadow-[#7c5cfc]/25 transition"
                >
                  {editingAccount ? "Save Changes" : "Publish Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Receipt Modal */}
      {receiptTargetAccount && (
        <ReceiptModal
          account={receiptTargetAccount}
          onClose={() => setReceiptTargetAccount(null)}
        />
      )}
    </div>
  );
}