"use client";

import { useCallback, useEffect, useState } from "react";
import { TrendingUp, TrendingDown, Minus, Calendar, DollarSign, BarChart2, RefreshCw } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import {
  CROP_MARKET_DATA, analyzeMarket, getCurrentBDSeason, getCurrentBDMonth, BD_MONTH_NAMES,
  type MarketAnalysis,
} from "@/lib/marketData";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

export function MarketAnalysisPanel() {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;
  const fieldBigha = state.settings.fieldBigha ?? 1;
  const [tab, setTab] = useState<"top" | "all" | "detail">("top");
  const [selectedCrop, setSelectedCrop] = useState<string>(state.settings.selectedCrop ?? "Rice");
  const [customPrice, setCustomPrice] = useState<string>("");
  const [detailAnalysis, setDetailAnalysis] = useState<MarketAnalysis | null>(null);

  const currentMonth = getCurrentBDMonth();
  const currentSeason = getCurrentBDSeason();
  const monthName = BD_MONTH_NAMES[currentMonth];

  const refreshMarket = useCallback(() => {
    const analyses = CROP_MARKET_DATA.map(c => analyzeMarket(c, fieldBigha));
    dispatch({ type: "SET_MARKET_ANALYSIS", payload: analyses });
  }, [fieldBigha, dispatch]);

  useEffect(() => { refreshMarket(); }, [refreshMarket]);

  const market = state.marketAnalysis ?? [];
  const topNow = market
    .filter(m => m.isInSeason)
    .sort((a, b) => b.netProfitBDT - a.netProfitBDT)
    .slice(0, 8);

  const showDetail = useCallback((cropName: string) => {
    const crop = CROP_MARKET_DATA.find(c => c.name === cropName);
    if (!crop) return;
    const price = customPrice ? parseFloat(customPrice) : undefined;
    setDetailAnalysis(analyzeMarket(crop, fieldBigha, price));
    setTab("detail");
    dispatch({ type: "SET_SETTINGS", payload: { selectedCrop: cropName } });
    dispatch({ type: "SET_ACTIVE_CROP", payload: cropName });
  }, [fieldBigha, customPrice, dispatch]);

  const trendIcon = (trend: string) =>
    trend === "Rising" ? <TrendingUp size={12} className="text-green-400" /> :
    trend === "Falling" ? <TrendingDown size={12} className="text-red-400" /> :
    <Minus size={12} className="text-slate-400" />;

  const chartData = topNow.slice(0, 6).map(m => ({
    name: lang === "bn" ? m.crop.nameBn : m.crop.name.split(" ")[0],
    profit: Math.round(m.netProfitBDT / 1000),
    roi: m.roiPct,
  }));

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-700 flex items-center justify-between">
        <div>
          <h3 className="font-bold text-slate-100 flex items-center gap-2">
            <BarChart2 size={18} className="text-green-400" />
            {lang === "bn" ? "বাজার বিশ্লেষণ ও ফসল পরামর্শ" : "Market Analysis & Crop Advisory"}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {lang === "bn"
              ? `${monthName.bn} মাস • ${currentSeason} মৌসুম • ${fieldBigha} বিঘা জমি`
              : `${monthName.en} • ${currentSeason} Season • ${fieldBigha} Bigha field`}
          </p>
        </div>
        <button onClick={refreshMarket} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition">
          <RefreshCw size={15} />
        </button>
      </div>

      {/* Season badge */}
      <div className="px-5 pt-3 flex gap-2 flex-wrap">
        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
          currentSeason === "Rabi" ? "bg-blue-900/30 border-blue-500/40 text-blue-300" :
          currentSeason === "Kharif-1" ? "bg-yellow-900/30 border-yellow-500/40 text-yellow-300" :
          "bg-green-900/30 border-green-500/40 text-green-300"
        }`}>
          🌱 {lang === "bn" ? "চলতি মৌসুম:" : "Current Season:"} {currentSeason}
        </span>
        <span className="px-3 py-1 rounded-full text-xs border bg-slate-800 border-slate-600 text-slate-300">
          📅 {lang === "bn" ? monthName.bn : monthName.en}
        </span>
        <span className="px-3 py-1 rounded-full text-xs border bg-slate-800 border-slate-600 text-slate-300">
          🌾 {topNow.length} {lang === "bn" ? "ফসল এখন লাগানো যাবে" : "crops plantable now"}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-5 pt-3">
        {[
          { id: "top", label: lang === "bn" ? "সেরা ফসল" : "Best Now" },
          { id: "all", label: lang === "bn" ? "সব ফসল" : "All Crops" },
          { id: "detail", label: lang === "bn" ? "বিস্তারিত" : "Detail" },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              tab === t.id ? "bg-green-600 text-white" : "bg-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-5 space-y-4">

        {/* TOP NOW tab */}
        {tab === "top" && (
          <>
            {/* Profit chart */}
            {chartData.length > 0 && (
              <div className="bg-slate-800 rounded-xl p-4">
                <p className="text-xs text-slate-400 mb-2">
                  {lang === "bn" ? "প্রত্যাশিত নিট মুনাফা (হাজার টাকা/বিঘা)" : "Expected Net Profit (৳000/bigha)"}
                </p>
                <ResponsiveContainer width="100%" height={140}>
                  <BarChart data={chartData} barSize={24}>
                    <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, fontSize: 12 }}
                      formatter={(v: unknown) => [`৳${String(v)}k`, "Profit"]}
                    />
                    <Bar dataKey="profit" radius={[4, 4, 0, 0]}>
                      {chartData.map((_, i) => (
                        <Cell key={i} fill={i === 0 ? "#22c55e" : i === 1 ? "#3b82f6" : "#6366f1"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Crop cards */}
            <div className="space-y-2">
              {topNow.map((m, i) => (
                <button
                  key={m.crop.name}
                  onClick={() => showDetail(m.crop.name)}
                  className="w-full text-left p-3 rounded-xl border border-slate-700 hover:border-green-500/40 bg-slate-800 hover:bg-slate-750 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{m.crop.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {i === 0 && <span className="text-xs px-1.5 py-0.5 bg-yellow-500 text-black rounded-full font-bold">#{i+1} Best</span>}
                        <span className="font-semibold text-white text-sm">
                          {lang === "bn" ? m.crop.nameBn : m.crop.name}
                        </span>
                        {trendIcon(m.crop.demandTrend)}
                        <span className={`text-xs ${m.crop.demandTrend === "Rising" ? "text-green-400" : "text-slate-400"}`}>
                          {m.crop.demandTrend}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-1 text-xs text-slate-400">
                        <span>🌱 {m.crop.growthDays}d</span>
                        <span>💰 ৳{m.crop.pricePerKg}/kg</span>
                        <span className={m.netProfitBDT > 0 ? "text-green-400" : "text-red-400"}>
                          Net: ৳{(m.netProfitBDT/1000).toFixed(1)}k
                        </span>
                        <span>ROI: {m.roiPct}%</span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        m.priceRating === "Excellent" ? "bg-green-900/40 text-green-400" :
                        m.priceRating === "Good" ? "bg-blue-900/40 text-blue-400" :
                        "bg-slate-700 text-slate-400"
                      }`}>{m.priceRating}</div>
                      <div className="text-xs text-slate-500 mt-1">
                        {lang === "bn" ? "এখন লাগান" : "Plant now"} ✓
                      </div>
                    </div>
                  </div>
                </button>
              ))}
              {topNow.length === 0 && (
                <p className="text-center text-slate-500 py-6 text-sm">
                  {lang === "bn" ? "এই মাসে সরাসরি রোপণের জন্য কোনো ফসল নেই।" : "No crops for direct planting this month."}
                </p>
              )}
            </div>
          </>
        )}

        {/* ALL CROPS tab */}
        {tab === "all" && (
          <div className="space-y-2">
            {/* Custom price override */}
            <div className="flex gap-2 items-center bg-slate-800 rounded-xl p-3">
              <DollarSign size={14} className="text-yellow-400" />
              <span className="text-xs text-slate-300">
                {lang === "bn" ? "বাজার মূল্য (ঐচ্ছিক):" : "Custom market price (optional):"}
              </span>
              <input
                type="number"
                value={customPrice}
                onChange={e => setCustomPrice(e.target.value)}
                placeholder="৳/kg"
                className="flex-1 bg-slate-700 border border-slate-600 rounded-lg px-2 py-1 text-white text-xs focus:border-blue-500 focus:outline-none w-24"
              />
            </div>

            <div className="grid grid-cols-1 gap-2 max-h-[500px] overflow-y-auto pr-1">
              {market.map(m => (
                <button
                  key={m.crop.name}
                  onClick={() => showDetail(m.crop.name)}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${
                    m.isInSeason
                      ? "border-green-500/30 bg-green-900/10 hover:border-green-500/60"
                      : "border-slate-700 bg-slate-800 hover:border-slate-500"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{m.crop.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-white">
                          {lang === "bn" ? m.crop.nameBn : m.crop.name}
                        </span>
                        {m.isInSeason
                          ? <span className="text-xs text-green-400 bg-green-900/30 px-1.5 py-0.5 rounded-full">In Season</span>
                          : <span className="text-xs text-slate-500">~{m.weeksToPlant}w away</span>
                        }
                      </div>
                      <div className="flex gap-3 text-xs text-slate-400 mt-0.5">
                        <span>৳{m.crop.pricePerKg}/kg</span>
                        <span className={m.netProfitBDT > 0 ? "text-green-400" : "text-red-400"}>
                          ৳{(m.netProfitBDT/1000).toFixed(1)}k profit
                        </span>
                        <span>{m.crop.season}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <div className="flex">
                        {Array.from({ length: 10 }).map((_, i) => (
                          <div key={i} className={`w-1.5 h-4 mx-px rounded-sm ${
                            i < m.crop.profitRatingOutOf10
                              ? i < 4 ? "bg-red-400" : i < 7 ? "bg-yellow-400" : "bg-green-400"
                              : "bg-slate-700"
                          }`} />
                        ))}
                      </div>
                      <span className="text-xs text-slate-500">{m.crop.profitRatingOutOf10}/10</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* DETAIL tab */}
        {tab === "detail" && detailAnalysis && (
          <div className="space-y-4">
            {/* Crop header */}
            <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-800 border border-slate-600">
              <span className="text-5xl">{detailAnalysis.crop.icon}</span>
              <div>
                <h4 className="text-xl font-bold text-white">
                  {lang === "bn" ? detailAnalysis.crop.nameBn : detailAnalysis.crop.name}
                </h4>
                <div className="flex gap-2 flex-wrap mt-1">
                  {detailAnalysis.isInSeason
                    ? <span className="text-xs bg-green-900/40 text-green-400 border border-green-500/30 px-2 py-0.5 rounded-full font-semibold">✅ In Season Now</span>
                    : <span className="text-xs bg-orange-900/40 text-orange-400 border border-orange-500/30 px-2 py-0.5 rounded-full">⏳ {detailAnalysis.weeksToPlant}w to season</span>
                  }
                  <span className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">{detailAnalysis.crop.season}</span>
                  <span className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">
                    {detailAnalysis.crop.growthDays}d grow cycle
                  </span>
                </div>
              </div>
            </div>

            {/* Profit breakdown */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: lang === "bn" ? "মোট আয়" : "Gross Revenue", value: `৳${(detailAnalysis.grossRevenueBDT/1000).toFixed(1)}k`, color: "text-blue-400" },
                { label: lang === "bn" ? "মোট খরচ" : "Total Cost", value: `৳${(detailAnalysis.totalCostBDT/1000).toFixed(1)}k`, color: "text-red-400" },
                { label: lang === "bn" ? "নিট মুনাফা" : "Net Profit", value: `৳${(detailAnalysis.netProfitBDT/1000).toFixed(1)}k`, color: detailAnalysis.netProfitBDT > 0 ? "text-green-400" : "text-red-400" },
                { label: lang === "bn" ? "বিনিয়োগ ফেরত" : "ROI", value: `${detailAnalysis.roiPct}%`, color: "text-yellow-400" },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-slate-800 rounded-xl p-3 text-center">
                  <div className={`text-xl font-bold ${color}`}>{value}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{label}</div>
                </div>
              ))}
            </div>

            {/* Recommendation */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-green-900/20 to-blue-900/10 border border-green-500/20">
              <p className="text-sm text-slate-200 leading-relaxed">
                {lang === "bn" ? detailAnalysis.recommendationBn : detailAnalysis.recommendation}
              </p>
            </div>

            {/* Planting & harvest calendar */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-800 rounded-xl p-3">
                <div className="text-xs text-green-400 font-semibold mb-2 flex items-center gap-1">
                  <Calendar size={12} /> {lang === "bn" ? "রোপণের সময়" : "Plant Months"}
                </div>
                <div className="flex flex-wrap gap-1">
                  {detailAnalysis.crop.plantMonths.map(m => (
                    <span key={m} className={`text-xs px-2 py-0.5 rounded-full ${
                      m === currentMonth ? "bg-green-600 text-white" : "bg-slate-700 text-slate-300"
                    }`}>
                      {lang === "bn" ? BD_MONTH_NAMES[m].bn.slice(0, 4) : BD_MONTH_NAMES[m].en.slice(0, 3)}
                    </span>
                  ))}
                </div>
              </div>
              <div className="bg-slate-800 rounded-xl p-3">
                <div className="text-xs text-yellow-400 font-semibold mb-2 flex items-center gap-1">
                  <Calendar size={12} /> {lang === "bn" ? "ফসল কাটার সময়" : "Harvest Months"}
                </div>
                <div className="flex flex-wrap gap-1">
                  {detailAnalysis.crop.harvestMonths.map(m => (
                    <span key={m} className="text-xs px-2 py-0.5 rounded-full bg-slate-700 text-slate-300">
                      {lang === "bn" ? BD_MONTH_NAMES[m].bn.slice(0, 4) : BD_MONTH_NAMES[m].en.slice(0, 3)}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Harvest indicators */}
            <div className="bg-slate-800 rounded-xl p-4">
              <h5 className="text-sm font-semibold text-orange-300 mb-2">
                🌾 {lang === "bn" ? "ফসল পাকার লক্ষণ" : "Harvest Readiness Signs"}
              </h5>
              <ul className="space-y-1">
                {(lang === "bn" ? detailAnalysis.crop.harvestIndicatorsBn : detailAnalysis.crop.harvestIndicators).map((ind, i) => (
                  <li key={i} className="text-sm text-slate-300 flex gap-2">
                    <span className="text-orange-400">→</span>{ind}
                  </li>
                ))}
              </ul>
            </div>

            {/* Cost breakdown bar */}
            <div className="space-y-2">
              <h5 className="text-xs font-semibold text-slate-400">{lang === "bn" ? "খরচের বিভাজন (প্রতি বিঘা)" : "Cost Breakdown (per bigha)"}</h5>
              {[
                { label: lang === "bn" ? "বীজ" : "Seed", val: detailAnalysis.crop.seedCostPerBigha, color: "bg-blue-500" },
                { label: lang === "bn" ? "শ্রম" : "Labor", val: detailAnalysis.crop.laborCostPerBigha, color: "bg-purple-500" },
                { label: lang === "bn" ? "সার" : "Fertilizer", val: detailAnalysis.crop.fertilizerCostPerBigha, color: "bg-yellow-500" },
              ].map(({ label, val, color }) => {
                const pct = (val / (detailAnalysis.crop.seedCostPerBigha + detailAnalysis.crop.laborCostPerBigha + detailAnalysis.crop.fertilizerCostPerBigha)) * 100;
                return (
                  <div key={label} className="flex items-center gap-2 text-xs">
                    <span className="w-16 text-slate-400">{label}</span>
                    <div className="flex-1 h-4 bg-slate-700 rounded-full overflow-hidden">
                      <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-20 text-right text-slate-300">৳{val.toLocaleString()}</span>
                  </div>
                );
              })}
            </div>

            {/* Tips */}
            <div className="p-3 rounded-xl bg-blue-900/20 border border-blue-500/20 text-sm text-blue-200">
              💡 {lang === "bn" ? detailAnalysis.crop.tipsBn : detailAnalysis.crop.tips}
            </div>

            {/* Quick actions */}
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => { dispatch({ type: "SET_SETTINGS", payload: { selectedCrop: detailAnalysis.crop.name } }); dispatch({ type: "SET_ACTIVE_TAB", payload: "fertilizer" }); }}
                className="flex-1 py-2.5 bg-green-600/20 border border-green-500/40 text-green-400 rounded-xl text-sm font-medium hover:bg-green-600/30 transition"
              >
                🧪 {lang === "bn" ? "সার হিসাব করুন" : "Calculate Fertilizer"}
              </button>
              <button
                onClick={() => dispatch({ type: "SET_ACTIVE_TAB", payload: "chat" })}
                className="flex-1 py-2.5 bg-blue-600/20 border border-blue-500/40 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-600/30 transition"
              >
                💬 {lang === "bn" ? "AI কে জিজ্ঞেস করুন" : "Ask AI"}
              </button>
            </div>
          </div>
        )}

        {tab === "detail" && !detailAnalysis && (
          <div className="text-center py-8 text-slate-500 text-sm">
            {lang === "bn" ? "বিস্তারিত দেখতে একটি ফসল নির্বাচন করুন।" : "Select a crop from Best Now or All Crops to see details."}
          </div>
        )}
      </div>
    </div>
  );
}
