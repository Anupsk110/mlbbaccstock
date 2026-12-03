import React, { useState, useMemo } from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingBag, 
  CheckCircle2, 
  Calendar, 
  Calculator, 
  ArrowUpRight, 
  Sparkles,
  PieChart,
  Percent,
  Clock,
  Layers,
  Pencil,
  X,
  RotateCcw,
  Save,
  Check,
  Sliders,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { formatINR } from "../../utils/formatters";
import toast from "react-hot-toast";

/**
 * Check if two dates are the same calendar day (local time)
 */
function isSameDay(d1, d2) {
  if (!d1 || !d2) return false;
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

/**
 * Check if two dates are in the same calendar month (local time)
 */
function isSameMonth(d1, d2) {
  if (!d1 || !d2) return false;
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth()
  );
}

export default function StockProfitTracker({ accounts = [], receipts = [] }) {
  const [calcBuyPrice, setCalcBuyPrice] = useState("");
  const [calcSellPrice, setCalcSellPrice] = useState("");

  // Edit / Override Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [showAdvancedOverrides, setShowAdvancedOverrides] = useState(false);

  // Persistent Custom Overrides
  const [overrides, setOverrides] = useState(() => {
    try {
      const saved = localStorage.getItem("zyren_stock_tracker_overrides");
      return saved ? JSON.parse(saved) : { enabled: false };
    } catch {
      return { enabled: false };
    }
  });

  const [formOverrides, setFormOverrides] = useState(overrides);

  const now = new Date();
  const currentMonthName = now.toLocaleString("default", { month: "long" });

  // Compute live stock, sales and profit analytics
  const analytics = useMemo(() => {
    let todayStockedValue = 0;
    let todayStockedCount = 0;

    let monthStockedValue = 0;
    let monthStockedCount = 0;

    let todaySoldValue = 0;
    let todaySoldCount = 0;
    let todayProfit = 0;

    let monthSoldValue = 0;
    let monthSoldCount = 0;
    let monthProfit = 0;

    let totalAllTimeSoldValue = 0;
    let totalAllTimeSoldCount = 0;
    let totalAllTimeProfit = 0;

    let totalAvailableValue = 0;
    let totalAvailableCount = 0;

    (accounts || []).forEach((acc) => {
      const price = Number(acc.priceINR) || 0;
      const cost = Number(acc.costPriceINR) || 0;
      const profit = cost > 0 ? price - cost : price;

      const createdDate = acc.createdAt ? new Date(acc.createdAt) : null;
      const soldDate = acc.soldAt ? new Date(acc.soldAt) : (acc.updatedAt && acc.status === "sold" ? new Date(acc.updatedAt) : null);

      // Stocked Today
      if (createdDate && isSameDay(createdDate, now)) {
        todayStockedValue += price;
        todayStockedCount += 1;
      }

      // Stocked This Month
      if (createdDate && isSameMonth(createdDate, now)) {
        monthStockedValue += price;
        monthStockedCount += 1;
      }

      // Sold status
      if (acc.status === "sold") {
        totalAllTimeSoldValue += price;
        totalAllTimeSoldCount += 1;
        totalAllTimeProfit += profit;

        // Sold Today
        if (soldDate && isSameDay(soldDate, now)) {
          todaySoldValue += price;
          todaySoldCount += 1;
          todayProfit += profit;
        }

        // Sold This Month
        if (soldDate && isSameMonth(soldDate, now)) {
          monthSoldValue += price;
          monthSoldCount += 1;
          monthProfit += profit;
        }
      } else {
        // Available in stock
        totalAvailableValue += price;
        totalAvailableCount += 1;
      }
    });

    // Also factor receipts if recorded
    (receipts || []).forEach((rec) => {
      const recDate = rec.generatedAt ? new Date(rec.generatedAt) : null;
      const recAmount = Number(rec.finalAmountINR) || 0;
      if (recDate && isSameDay(recDate, now) && todaySoldValue === 0) {
        todaySoldValue += recAmount;
        todaySoldCount += 1;
      }
      if (recDate && isSameMonth(recDate, now) && monthSoldValue === 0) {
        monthSoldValue += recAmount;
        monthSoldCount += 1;
      }
    });

    // Profit margins
    const monthMarginPercent = monthSoldValue > 0 ? ((monthProfit / monthSoldValue) * 100).toFixed(1) : 0;

    return {
      todayStockedValue,
      todayStockedCount,
      monthStockedValue,
      monthStockedCount,
      todaySoldValue,
      todaySoldCount,
      todayProfit,
      monthSoldValue,
      monthSoldCount,
      monthProfit,
      monthMarginPercent,
      totalAllTimeSoldValue,
      totalAllTimeSoldCount,
      totalAllTimeProfit,
      totalAvailableValue,
      totalAvailableCount,
    };
  }, [accounts, receipts, now]);

  // Combined metrics: user overrides take precedence if enabled
  const displayedMetrics = useMemo(() => {
    if (!overrides.enabled) {
      return analytics;
    }
    return {
      todayStockedValue: overrides.todayStockedValue !== "" && overrides.todayStockedValue !== undefined
        ? Number(overrides.todayStockedValue) : analytics.todayStockedValue,
      todayStockedCount: overrides.todayStockedCount !== "" && overrides.todayStockedCount !== undefined
        ? Number(overrides.todayStockedCount) : analytics.todayStockedCount,

      monthStockedValue: overrides.monthStockedValue !== "" && overrides.monthStockedValue !== undefined
        ? Number(overrides.monthStockedValue) : analytics.monthStockedValue,
      monthStockedCount: overrides.monthStockedCount !== "" && overrides.monthStockedCount !== undefined
        ? Number(overrides.monthStockedCount) : analytics.monthStockedCount,

      todaySoldValue: overrides.todaySoldValue !== "" && overrides.todaySoldValue !== undefined
        ? Number(overrides.todaySoldValue) : analytics.todaySoldValue,
      todaySoldCount: overrides.todaySoldCount !== "" && overrides.todaySoldCount !== undefined
        ? Number(overrides.todaySoldCount) : analytics.todaySoldCount,
      todayProfit: overrides.todayProfit !== "" && overrides.todayProfit !== undefined
        ? Number(overrides.todayProfit) : analytics.todayProfit,

      monthSoldValue: overrides.monthSoldValue !== "" && overrides.monthSoldValue !== undefined
        ? Number(overrides.monthSoldValue) : analytics.monthSoldValue,
      monthSoldCount: overrides.monthSoldCount !== "" && overrides.monthSoldCount !== undefined
        ? Number(overrides.monthSoldCount) : analytics.monthSoldCount,
      monthProfit: overrides.monthProfit !== "" && overrides.monthProfit !== undefined
        ? Number(overrides.monthProfit) : analytics.monthProfit,

      totalAvailableValue: overrides.totalAvailableValue !== "" && overrides.totalAvailableValue !== undefined
        ? Number(overrides.totalAvailableValue) : analytics.totalAvailableValue,
      totalAvailableCount: overrides.totalAvailableCount !== "" && overrides.totalAvailableCount !== undefined
        ? Number(overrides.totalAvailableCount) : analytics.totalAvailableCount,

      totalAllTimeSoldValue: overrides.totalAllTimeSoldValue !== "" && overrides.totalAllTimeSoldValue !== undefined
        ? Number(overrides.totalAllTimeSoldValue) : analytics.totalAllTimeSoldValue,
      totalAllTimeSoldCount: overrides.totalAllTimeSoldCount !== "" && overrides.totalAllTimeSoldCount !== undefined
        ? Number(overrides.totalAllTimeSoldCount) : analytics.totalAllTimeSoldCount,
      totalAllTimeProfit: overrides.totalAllTimeProfit !== "" && overrides.totalAllTimeProfit !== undefined
        ? Number(overrides.totalAllTimeProfit) : analytics.totalAllTimeProfit,

      monthMarginPercent: overrides.monthSoldValue && overrides.monthProfit !== undefined && Number(overrides.monthSoldValue) > 0
        ? ((Number(overrides.monthProfit) / Number(overrides.monthSoldValue)) * 100).toFixed(1)
        : analytics.monthMarginPercent,
    };
  }, [analytics, overrides]);

  const handleOpenEdit = () => {
    setFormOverrides({
      enabled: overrides.enabled ?? true,
      todayStockedValue: overrides.todayStockedValue ?? analytics.todayStockedValue,
      todayStockedCount: overrides.todayStockedCount ?? analytics.todayStockedCount,
      monthStockedValue: overrides.monthStockedValue ?? analytics.monthStockedValue,
      monthStockedCount: overrides.monthStockedCount ?? analytics.monthStockedCount,
      todaySoldValue: overrides.todaySoldValue ?? analytics.todaySoldValue,
      todaySoldCount: overrides.todaySoldCount ?? analytics.todaySoldCount,
      todayProfit: overrides.todayProfit ?? analytics.todayProfit,
      monthSoldValue: overrides.monthSoldValue ?? analytics.monthSoldValue,
      monthSoldCount: overrides.monthSoldCount ?? analytics.monthSoldCount,
      monthProfit: overrides.monthProfit ?? analytics.monthProfit,
      totalAvailableValue: overrides.totalAvailableValue ?? analytics.totalAvailableValue,
      totalAvailableCount: overrides.totalAvailableCount ?? analytics.totalAvailableCount,
      totalAllTimeSoldValue: overrides.totalAllTimeSoldValue ?? analytics.totalAllTimeSoldValue,
      totalAllTimeSoldCount: overrides.totalAllTimeSoldCount ?? analytics.totalAllTimeSoldCount,
      totalAllTimeProfit: overrides.totalAllTimeProfit ?? analytics.totalAllTimeProfit,
    });
    setIsEditModalOpen(true);
  };

  const handleSaveOverrides = (e) => {
    e.preventDefault();
    const updated = {
      ...formOverrides,
      enabled: true,
    };
    setOverrides(updated);
    localStorage.setItem("zyren_stock_tracker_overrides", JSON.stringify(updated));
    setIsEditModalOpen(false);
    toast.success("Financial tracker custom numbers saved!");
  };

  const handleResetToAuto = () => {
    const reset = { enabled: false };
    setOverrides(reset);
    setFormOverrides(reset);
    localStorage.removeItem("zyren_stock_tracker_overrides");
    setIsEditModalOpen(false);
    toast.success("Reset to live automated inventory calculations.");
  };

  const handlePrefillCurrent = () => {
    setFormOverrides({
      enabled: true,
      todayStockedValue: analytics.todayStockedValue,
      todayStockedCount: analytics.todayStockedCount,
      monthStockedValue: analytics.monthStockedValue,
      monthStockedCount: analytics.monthStockedCount,
      todaySoldValue: analytics.todaySoldValue,
      todaySoldCount: analytics.todaySoldCount,
      todayProfit: analytics.todayProfit,
      monthSoldValue: analytics.monthSoldValue,
      monthSoldCount: analytics.monthSoldCount,
      monthProfit: analytics.monthProfit,
      totalAvailableValue: analytics.totalAvailableValue,
      totalAvailableCount: analytics.totalAvailableCount,
      totalAllTimeSoldValue: analytics.totalAllTimeSoldValue,
      totalAllTimeSoldCount: analytics.totalAllTimeSoldCount,
      totalAllTimeProfit: analytics.totalAllTimeProfit,
    });
    toast.success("Copied current live calculations into editor.");
  };

  // Interactive Calculator computations
  const quickProfit = useMemo(() => {
    const buy = parseFloat(calcBuyPrice);
    const sell = parseFloat(calcSellPrice);
    if (!isNaN(buy) && !isNaN(sell)) {
      const p = sell - buy;
      const margin = sell > 0 ? ((p / sell) * 100).toFixed(1) : 0;
      const markup = buy > 0 ? ((p / buy) * 100).toFixed(1) : 0;
      return { profit: p, margin, markup, valid: true };
    }
    return { profit: 0, margin: 0, markup: 0, valid: false };
  }, [calcBuyPrice, calcSellPrice]);

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-[#00f2fe] flex items-center justify-center text-black font-black shadow-lg shadow-emerald-500/20">
            <TrendingUp className="w-5 h-5 text-black" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2 flex-wrap">
              <span>Financials, Stock & Profit Tracker</span>
              {overrides.enabled ? (
                <span className="text-[10px] px-2.5 py-0.5 rounded-full font-extrabold uppercase bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  Custom Numbers Active
                </span>
              ) : (
                <span className="text-[10px] px-2.5 py-0.5 rounded-full font-extrabold uppercase bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                  Live Automated
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {overrides.enabled 
                ? "Displaying custom editable financial metrics. Click 'Edit Numbers' to adjust anytime."
                : "Automated real-time calculation of stocked inventory, sales volume, and realized margins."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleOpenEdit}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#7c5cfc]/20 hover:bg-[#7c5cfc]/30 text-[#c4b5fd] hover:text-white border border-[#7c5cfc]/40 text-xs font-bold transition shadow-[0_0_12px_rgba(124,92,252,0.25)]"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{overrides.enabled ? "Edit Custom Numbers" : "Make Numbers Editable"}</span>
          </button>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#121220] border border-[#232338] text-xs font-bold text-slate-300">
            <Calendar className="w-3.5 h-3.5 text-[#7c5cfc]" />
            <span>Period: {currentMonthName} {now.getFullYear()}</span>
          </div>
        </div>
      </div>

      {/* Main 4 Metric Cards (Stock vs Sold) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* 1. Today Stocked Account */}
        <div className="bg-[#0e0e18] p-5 rounded-3xl border border-[#1b1b2a] shadow-card hover:border-[#7c5cfc]/40 transition group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#7c5cfc]/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                Today Stocked Account
              </span>
              {overrides.enabled && (
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                  Custom
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleOpenEdit}
                title="Edit this number"
                className="opacity-60 group-hover:opacity-100 hover:text-white text-slate-400 p-1 rounded-lg hover:bg-white/5 transition"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <div className="w-8 h-8 rounded-xl bg-[#7c5cfc]/15 text-[#7c5cfc] border border-[#7c5cfc]/30 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {formatINR(displayedMetrics.todayStockedValue)}
            </p>
            <p className="text-xs font-semibold text-[#c4b5fd] flex items-center gap-1">
              <span>{displayedMetrics.todayStockedCount} account{displayedMetrics.todayStockedCount === 1 ? "" : "s"} listed today</span>
            </p>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#1b1b2a] flex items-center justify-between text-[11px] text-slate-500">
            <span>Daily Intake</span>
            <span className="font-bold text-slate-300">Active Inventory</span>
          </div>
        </div>

        {/* 2. Total Account Stocked This Month */}
        <div className="bg-[#0e0e18] p-5 rounded-3xl border border-[#1b1b2a] shadow-card hover:border-[#00f2fe]/40 transition group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#00f2fe]/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                Stocked This Month
              </span>
              {overrides.enabled && (
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                  Custom
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleOpenEdit}
                title="Edit this number"
                className="opacity-60 group-hover:opacity-100 hover:text-white text-slate-400 p-1 rounded-lg hover:bg-white/5 transition"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <div className="w-8 h-8 rounded-xl bg-[#00f2fe]/15 text-[#00f2fe] border border-[#00f2fe]/30 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {formatINR(displayedMetrics.monthStockedValue)}
            </p>
            <p className="text-xs font-semibold text-[#00f2fe] flex items-center gap-1">
              <span>{displayedMetrics.monthStockedCount} accounts in {currentMonthName}</span>
            </p>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#1b1b2a] flex items-center justify-between text-[11px] text-slate-500">
            <span>Monthly Total</span>
            <span className="font-bold text-slate-300">Catalog Volume</span>
          </div>
        </div>

        {/* 3. Sold Today */}
        <div className="bg-[#0e0e18] p-5 rounded-3xl border border-[#1b1b2a] shadow-card hover:border-emerald-500/40 transition group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                Sold Today
              </span>
              {overrides.enabled && (
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                  Custom
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleOpenEdit}
                title="Edit this number"
                className="opacity-60 group-hover:opacity-100 hover:text-white text-slate-400 p-1 rounded-lg hover:bg-white/5 transition"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-2xl sm:text-3xl font-black text-emerald-400 tracking-tight">
              {formatINR(displayedMetrics.todaySoldValue)}
            </p>
            <p className="text-xs font-semibold text-emerald-300 flex items-center gap-1">
              <span>{displayedMetrics.todaySoldCount} account{displayedMetrics.todaySoldCount === 1 ? "" : "s"} sold today</span>
            </p>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#1b1b2a] flex items-center justify-between text-[11px] text-slate-500">
            <span>Today's Cash Flow</span>
            <span className="font-bold text-emerald-400">
              {displayedMetrics.todayProfit > 0 ? `+${formatINR(displayedMetrics.todayProfit)} profit` : "Settled"}
            </span>
          </div>
        </div>

        {/* 4. Total Sold This Month */}
        <div className="bg-[#0e0e18] p-5 rounded-3xl border border-[#1b1b2a] shadow-card hover:border-amber-500/40 transition group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                Total Sold This Month
              </span>
              {overrides.enabled && (
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                  Custom
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleOpenEdit}
                title="Edit this number"
                className="opacity-60 group-hover:opacity-100 hover:text-white text-slate-400 p-1 rounded-lg hover:bg-white/5 transition"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center justify-center">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-2xl sm:text-3xl font-black text-amber-400 tracking-tight">
              {formatINR(displayedMetrics.monthSoldValue)}
            </p>
            <p className="text-xs font-semibold text-amber-300 flex items-center gap-1">
              <span>{displayedMetrics.monthSoldCount} accounts sold in {currentMonthName}</span>
            </p>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#1b1b2a] flex items-center justify-between text-[11px] text-slate-500">
            <span>Monthly Revenue</span>
            <span className="font-bold text-amber-400">
              {displayedMetrics.monthProfit > 0 ? `+${formatINR(displayedMetrics.monthProfit)} profit` : "Recorded"}
            </span>
          </div>
        </div>

      </div>

      {/* Secondary Row: Profit Overview & Interactive Quick Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left: Overall Inventory & Realized Profit Summary (7 cols) */}
        <div className="lg:col-span-7 bg-[#0e0e18] p-6 rounded-3xl border border-[#1b1b2a] shadow-card flex flex-col justify-between space-y-5">
          <div className="flex items-center justify-between border-b border-[#1b1b2a] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400 flex items-center justify-center">
                <PieChart className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-black text-sm text-white">
                  Inventory & Profit Health
                </h3>
                <p className="text-[11px] text-slate-400">
                  Comprehensive performance balance across all listed accounts
                </p>
              </div>
            </div>

            <span className="text-xs font-bold text-slate-300 bg-[#131320] border border-[#202034] px-3 py-1 rounded-full">
              {accounts.length} Total Accounts
            </span>
          </div>

          {/* Quick Metrics Ribbon */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#121220] border border-[#1c1c2e] space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Available Stock Value
              </span>
              <p className="text-lg font-black text-white">
                {formatINR(displayedMetrics.totalAvailableValue)}
              </p>
              <p className="text-[10px] text-slate-500">
                {displayedMetrics.totalAvailableCount} active listings ready
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#121220] border border-[#1c1c2e] space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                All-Time Sales
              </span>
              <p className="text-lg font-black text-emerald-400">
                {formatINR(displayedMetrics.totalAllTimeSoldValue)}
              </p>
              <p className="text-[10px] text-slate-500">
                {displayedMetrics.totalAllTimeSoldCount} accounts sold total
              </p>
            </div>

            <div className="col-span-2 sm:col-span-1 p-3.5 rounded-2xl bg-[#121220] border border-[#1c1c2e] space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Realized Profit
              </span>
              <p className="text-lg font-black text-amber-400">
                {formatINR(displayedMetrics.totalAllTimeProfit)}
              </p>
              <p className="text-[10px] text-emerald-400 font-bold">
                {displayedMetrics.monthMarginPercent > 0 ? `${displayedMetrics.monthMarginPercent}% Margin` : "Active"}
              </p>
            </div>
          </div>

          {/* Progress bar visual comparison */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-400">Inventory Distribution</span>
              <span className="text-slate-300">
                {displayedMetrics.totalAllTimeSoldCount} Sold / {accounts.length} Total
              </span>
            </div>
            
            <div className="w-full h-3 rounded-full bg-[#141424] overflow-hidden flex p-0.5 border border-[#1f1f33]">
              <div 
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ 
                  width: `${accounts.length > 0 ? (displayedMetrics.totalAllTimeSoldCount / accounts.length) * 100 : 0}%` 
                }}
                title={`Sold: ${displayedMetrics.totalAllTimeSoldCount}`}
              />
              <div 
                className="h-full rounded-full bg-[#7c5cfc] transition-all duration-500"
                style={{ 
                  width: `${accounts.length > 0 ? (displayedMetrics.totalAvailableCount / accounts.length) * 100 : 0}%` 
                }}
                title={`Available: ${displayedMetrics.totalAvailableCount}`}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Sold ({accounts.length > 0 ? Math.round((displayedMetrics.totalAllTimeSoldCount / accounts.length) * 100) : 0}%)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#7c5cfc]" />
                In Stock ({accounts.length > 0 ? Math.round((displayedMetrics.totalAvailableCount / accounts.length) * 100) : 0}%)
              </span>
            </div>
          </div>
        </div>

        {/* Right: Quick Margin & Profit Calculator (5 cols) */}
        <div className="lg:col-span-5 bg-[#0e0e18] p-6 rounded-3xl border border-[#1b1b2a] shadow-card flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-[#1b1b2a] pb-3">
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#00f2fe]" />
              <h3 className="font-black text-sm text-white">
                Quick Profit Calculator
              </h3>
            </div>
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
              Tool
            </span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Estimate your profit margin on any incoming account before buying and listing.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Buying Price (₹)
              </label>
              <input
                type="number"
                placeholder="e.g. 10000"
                value={calcBuyPrice}
                onChange={(e) => setCalcBuyPrice(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white placeholder-slate-600 focus:outline-none focus:border-[#7c5cfc]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Selling Price (₹)
              </label>
              <input
                type="number"
                placeholder="e.g. 15000"
                value={calcSellPrice}
                onChange={(e) => setCalcSellPrice(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#131320] border border-[#222238] text-white placeholder-slate-600 focus:outline-none focus:border-[#7c5cfc]"
              />
            </div>
          </div>

          {/* Calculator Output */}
          <div className={`p-4 rounded-2xl border transition-all ${
            quickProfit.valid
              ? quickProfit.profit >= 0
                ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-300"
                : "bg-rose-950/20 border-rose-500/40 text-rose-300"
              : "bg-[#121220] border-[#1c1c2e] text-slate-400"
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Net Estimated Profit
                </span>
                <p className="text-xl font-black">
                  {quickProfit.valid ? formatINR(quickProfit.profit) : "₹0"}
                </p>
              </div>

              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Profit Margin
                </span>
                <p className="text-sm font-black">
                  {quickProfit.valid ? `${quickProfit.margin}%` : "0%"}
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Edit Financials Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0e0e18] border border-[#222238] w-full max-w-2xl rounded-3xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#1b1b2a] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#7c5cfc]/20 border border-[#7c5cfc]/40 text-[#c4b5fd] flex items-center justify-center">
                  <Pencil className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">
                    Edit Financials & Stock Tracker
                  </h3>
                  <p className="text-xs text-slate-400">
                    Set custom amounts and counts to display on the tracker cards.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#141424] hover:bg-[#1f1f33] text-slate-400 hover:text-white flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Actions Bar */}
            <div className="p-3.5 rounded-2xl bg-[#141422] border border-[#202034] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#00f2fe]" />
                  <span>Manual Numbers Mode</span>
                </p>
                <p className="text-[11px] text-slate-400">
                  Any values you type below will override the automatic calculation.
                </p>
              </div>

              <button
                type="button"
                onClick={handlePrefillCurrent}
                className="px-3 py-1.5 rounded-xl bg-[#202034] hover:bg-[#2a2a44] text-xs font-bold text-slate-300 hover:text-white transition flex items-center justify-center gap-1.5 shrink-0"
              >
                <span>Copy Current Live Values</span>
              </button>
            </div>

            <form onSubmit={handleSaveOverrides} className="space-y-4">
              
              {/* 4 Main Cards Section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* 1. Today Stocked */}
                <div className="p-4 rounded-2xl bg-[#121220] border border-[#1f1f33] space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#c4b5fd]">
                    <ShoppingBag className="w-4 h-4" />
                    <span>Today Stocked Account</span>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                      Today Stocked Value (₹)
                    </label>
                    <input
                      type="number"
                      placeholder={`Auto: ${analytics.todayStockedValue}`}
                      value={formOverrides.todayStockedValue ?? ""}
                      onChange={(e) => setFormOverrides({ ...formOverrides, todayStockedValue: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e0e18] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                      Accounts Count Listed Today
                    </label>
                    <input
                      type="number"
                      placeholder={`Auto: ${analytics.todayStockedCount}`}
                      value={formOverrides.todayStockedCount ?? ""}
                      onChange={(e) => setFormOverrides({ ...formOverrides, todayStockedCount: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e0e18] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
                    />
                  </div>
                </div>

                {/* 2. Stocked This Month */}
                <div className="p-4 rounded-2xl bg-[#121220] border border-[#1f1f33] space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#00f2fe]">
                    <Layers className="w-4 h-4" />
                    <span>Stocked This Month ({currentMonthName})</span>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                      Month Stocked Value (₹)
                    </label>
                    <input
                      type="number"
                      placeholder={`Auto: ${analytics.monthStockedValue}`}
                      value={formOverrides.monthStockedValue ?? ""}
                      onChange={(e) => setFormOverrides({ ...formOverrides, monthStockedValue: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e0e18] border border-[#222238] text-white focus:outline-none focus:border-[#00f2fe]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                      Accounts Count This Month
                    </label>
                    <input
                      type="number"
                      placeholder={`Auto: ${analytics.monthStockedCount}`}
                      value={formOverrides.monthStockedCount ?? ""}
                      onChange={(e) => setFormOverrides({ ...formOverrides, monthStockedCount: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e0e18] border border-[#222238] text-white focus:outline-none focus:border-[#00f2fe]"
                    />
                  </div>
                </div>

                {/* 3. Sold Today */}
                <div className="p-4 rounded-2xl bg-[#121220] border border-[#1f1f33] space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Sold Today</span>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                      Sold Today Value (₹)
                    </label>
                    <input
                      type="number"
                      placeholder={`Auto: ${analytics.todaySoldValue}`}
                      value={formOverrides.todaySoldValue ?? ""}
                      onChange={(e) => setFormOverrides({ ...formOverrides, todaySoldValue: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e0e18] border border-[#222238] text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Sold Count
                      </label>
                      <input
                        type="number"
                        placeholder={`Auto: ${analytics.todaySoldCount}`}
                        value={formOverrides.todaySoldCount ?? ""}
                        onChange={(e) => setFormOverrides({ ...formOverrides, todaySoldCount: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e0e18] border border-[#222238] text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Today Profit (₹)
                      </label>
                      <input
                        type="number"
                        placeholder={`Auto: ${analytics.todayProfit}`}
                        value={formOverrides.todayProfit ?? ""}
                        onChange={(e) => setFormOverrides({ ...formOverrides, todayProfit: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e0e18] border border-[#222238] text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. Total Sold This Month */}
                <div className="p-4 rounded-2xl bg-[#121220] border border-[#1f1f33] space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                    <DollarSign className="w-4 h-4" />
                    <span>Total Sold This Month</span>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                      Month Sold Value (₹)
                    </label>
                    <input
                      type="number"
                      placeholder={`Auto: ${analytics.monthSoldValue}`}
                      value={formOverrides.monthSoldValue ?? ""}
                      onChange={(e) => setFormOverrides({ ...formOverrides, monthSoldValue: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e0e18] border border-[#222238] text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Sold Count
                      </label>
                      <input
                        type="number"
                        placeholder={`Auto: ${analytics.monthSoldCount}`}
                        value={formOverrides.monthSoldCount ?? ""}
                        onChange={(e) => setFormOverrides({ ...formOverrides, monthSoldCount: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e0e18] border border-[#222238] text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Month Profit (₹)
                      </label>
                      <input
                        type="number"
                        placeholder={`Auto: ${analytics.monthProfit}`}
                        value={formOverrides.monthProfit ?? ""}
                        onChange={(e) => setFormOverrides({ ...formOverrides, monthProfit: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e0e18] border border-[#222238] text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Advanced / Overall Inventory Overrides */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdvancedOverrides(!showAdvancedOverrides)}
                  className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white transition"
                >
                  {showAdvancedOverrides ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  <span>Advanced: Available Stock Value & Lifetime Metrics</span>
                </button>

                {showAdvancedOverrides && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#141422] border border-[#202034] mt-3 animate-in fade-in duration-150">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Available Stock Value (₹)
                      </label>
                      <input
                        type="number"
                        placeholder={`Auto: ${analytics.totalAvailableValue}`}
                        value={formOverrides.totalAvailableValue ?? ""}
                        onChange={(e) => setFormOverrides({ ...formOverrides, totalAvailableValue: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e0e18] border border-[#222238] text-white focus:outline-none focus:border-[#7c5cfc]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        All-Time Sales Value (₹)
                      </label>
                      <input
                        type="number"
                        placeholder={`Auto: ${analytics.totalAllTimeSoldValue}`}
                        value={formOverrides.totalAllTimeSoldValue ?? ""}
                        onChange={(e) => setFormOverrides({ ...formOverrides, totalAllTimeSoldValue: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e0e18] border border-[#222238] text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Realized Profit (₹)
                      </label>
                      <input
                        type="number"
                        placeholder={`Auto: ${analytics.totalAllTimeProfit}`}
                        value={formOverrides.totalAllTimeProfit ?? ""}
                        onChange={(e) => setFormOverrides({ ...formOverrides, totalAllTimeProfit: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e0e18] border border-[#222238] text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-[#1b1b2a] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleResetToAuto}
                  className="px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Live Auto</span>
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-[#141424] hover:bg-[#1f1f33] text-slate-400 hover:text-white text-xs font-bold transition"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7c5cfc] to-[#00f2fe] text-black font-black text-xs transition shadow-lg shadow-[#7c5cfc]/30 hover:opacity-95 flex items-center justify-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Custom Numbers</span>
                  </button>
                </div>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
