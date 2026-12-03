import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { 
  Search, 
  SlidersHorizontal, 
  ArrowUpDown, 
  ShieldCheck, 
  Sparkles,
  ShoppingBag,
  CheckCircle2,
  Clock,
  Award
} from "lucide-react";
import { useData } from "../context/DataContext";
import { useLanguage } from "../context/LanguageContext";
import AccountCard from "../components/accounts/AccountCard";
import { formatINR } from "../utils/formatters";

export default function SoldOutPage() {
  const { accounts, categories } = useData();
  const { t, translateCategory } = useLanguage();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("recent");

  // Filter only SOLD accounts
  const soldAccounts = useMemo(() => {
    return (accounts || []).filter((account) => {
      // Must be marked as sold
      if (account.status !== "sold") return false;

      // Search term
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const matchesTitle = account.title?.toLowerCase().includes(term);
        const matchesCategory = account.category?.toLowerCase().includes(term);
        const matchesRank = account.highestRank?.toLowerCase().includes(term);
        const matchesDesc = account.description?.toLowerCase().includes(term);
        if (!matchesTitle && !matchesCategory && !matchesRank && !matchesDesc) {
          return false;
        }
      }

      // Category filter
      if (selectedCategory !== "All" && account.category !== selectedCategory) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === "price-desc") return (b.priceINR || 0) - (a.priceINR || 0);
      if (sortBy === "price-asc") return (a.priceINR || 0) - (b.priceINR || 0);
      if (sortBy === "skins-desc") return (b.totalSkins || 0) - (a.totalSkins || 0);
      // Default: recent
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [accounts, searchTerm, selectedCategory, sortBy]);

  // Aggregate stats
  const totalSold = (accounts || []).filter((a) => a.status === "sold").length;
  const totalVolumeINR = (accounts || [])
    .filter((a) => a.status === "sold")
    .reduce((sum, a) => sum + (a.priceINR || 0), 0);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 animate-in fade-in duration-300">
      
      {/* Hero Header Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#120b18] via-[#0e0e18] to-[#140c14] border border-[#261528] p-6 sm:p-10 shadow-2xl">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#7c5cfc]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8">
          <div className="space-y-3 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-red-500/15 border border-red-500/40 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
              <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
              <span>Verified Sold Vault</span>
            </div>

            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight">
              Sold Out <span className="text-red-500">Collections</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              Archive of premium Mobile Legends: Bang Bang accounts successfully transferred to verified buyers. Every transaction includes clean email surrender and escrow buyer protection.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3">
              <Link
                to="/accounts"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#7c5cfc] hover:bg-[#6b47fc] text-white text-xs font-bold transition shadow-[0_0_20px_rgba(124,92,252,0.4)]"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Browse Available Accounts</span>
              </Link>
            </div>
          </div>

          {/* Stamp Emblem Graphic */}
          <div className="shrink-0 flex items-center justify-center">
            <div className="relative group">
              <div className="absolute -inset-2 bg-gradient-to-r from-red-600 to-amber-600 rounded-full blur-xl opacity-30 group-hover:opacity-60 transition duration-500" />
              <img
                src="/sold-stamp.png"
                alt="Sold Out - Zyren Store"
                className="relative w-36 h-36 sm:w-44 sm:h-44 md:w-52 md:h-52 object-contain drop-shadow-[0_10px_35px_rgba(220,38,38,0.6)] transform -rotate-6 hover:rotate-0 transition-transform duration-300 select-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Trust & Stats Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0f0f18] border border-[#1c1c2e] shadow-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] sm:text-xs text-slate-400 font-bold uppercase tracking-wider">
                Accounts Sold
              </p>
              <p className="text-lg sm:text-2xl font-black text-white">
                {totalSold} Sold
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#0f0f18] border border-[#1c1c2e] shadow-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#7c5cfc]/15 border border-[#7c5cfc]/30 text-[#a78bfa] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-[#00f2fe]" />
            </div>
            <div>
              <p className="text-[10px] sm:text-xs text-slate-400 font-bold uppercase tracking-wider">
                Buyer Protection
              </p>
              <p className="text-lg sm:text-2xl font-black text-white">
                100% Verified
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#0f0f18] border border-[#1c1c2e] shadow-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] sm:text-xs text-slate-400 font-bold uppercase tracking-wider">
                Handover Volume
              </p>
              <p className="text-lg sm:text-2xl font-black text-emerald-400">
                {formatINR(totalVolumeINR)}
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#0f0f18] border border-[#1c1c2e] shadow-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] sm:text-xs text-slate-400 font-bold uppercase tracking-wider">
                Avg. Handover
              </p>
              <p className="text-lg sm:text-2xl font-black text-white">
                &lt;10 Minutes
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#0e0e18] border border-[#1c1c2e] shadow-card flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search sold accounts by title, rank, hero, skin..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#141422] border border-[#202034] rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#7c5cfc] transition"
          />
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs font-bold text-slate-400 shrink-0 hidden sm:inline">Category:</span>
          {["All", ...categories].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition ${
                selectedCategory === cat
                  ? "bg-red-500/20 text-red-300 border border-red-500/50"
                  : "bg-[#141422] text-slate-400 hover:text-white border border-[#202034]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-2 shrink-0">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-[#141422] border border-[#202034] rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 focus:outline-none focus:border-[#7c5cfc]"
          >
            <option value="recent">Recently Sold</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="skins-desc">Most Skins</option>
          </select>
        </div>
      </div>

      {/* Grid of Sold Accounts */}
      {soldAccounts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {soldAccounts.map((account) => (
            <AccountCard key={account.id} account={account} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center rounded-3xl bg-[#0e0e18] border border-[#1c1c2e] p-8 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">No Sold Accounts Found</h3>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
            {searchTerm || selectedCategory !== "All"
              ? "No sold accounts match your current search and filter criteria."
              : "No accounts have been marked as sold yet."}
          </p>
          <div className="pt-2">
            <Link
              to="/accounts"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#7c5cfc] hover:bg-[#6b47fc] text-white text-xs font-bold transition shadow-[0_0_15px_rgba(124,92,252,0.4)]"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Explore Available Accounts</span>
            </Link>
          </div>
        </div>
      )}

    </div>
  );
}
