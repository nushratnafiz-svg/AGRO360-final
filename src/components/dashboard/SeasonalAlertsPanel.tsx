"use client";

import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";
import { getSeasonalPests, getPestAlertsForCrop, SEASONAL_ALERTS } from "@/lib/extendedKnowledge";
import { AlertTriangle, Bug, Droplets, Calendar, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

export function SeasonalAlertsPanel() {
  const { state } = useAppStore();
  const lang = state.settings.language;
  const activeCrop = state.activeCropName;
  const month = new Date().getMonth() + 1;
  
  const seasonal = getSeasonalPests(month);
  const cropAlerts = activeCrop ? getPestAlertsForCrop(activeCrop, month) : null;
  const [expanded, setExpanded] = useState(false);

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const monthNamesBn = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];

  return (
    <div className="bg-slate-900/80 backdrop-blur border border-slate-700/50 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="text-yellow-400" size={20} />
          <h2 className="text-lg font-semibold text-white">
            {lang === "bn" ? "মৌসুমী সতর্কতা" : "Seasonal Alerts"}
          </h2>
        </div>
        <span className="text-xs text-slate-400 flex items-center gap-1">
          <Calendar size={12} />
          {lang === "bn" ? monthNamesBn[month - 1] : monthNames[month - 1]}
        </span>
      </div>

      {/* Current season banner */}
      {seasonal && (
        <div className="bg-gradient-to-r from-blue-900/50 to-purple-900/50 rounded-xl p-3 mb-4 border border-blue-700/30">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-blue-300 font-medium">
              {lang === "bn" ? seasonal.seasonBn : seasonal.season}
            </span>
          </div>
          <p className="text-xs text-blue-200/70">
            {lang === "bn" 
              ? `মাস: ${seasonal.months.map(m => monthNamesBn[m-1]).join(", ")}`
              : `Months: ${seasonal.months.map(m => monthNames[m-1]).join(", ")}`
            }
          </p>
        </div>
      )}

      {/* Crop-specific alerts */}
      {activeCrop && cropAlerts && (
        <div className="bg-slate-800/50 rounded-xl p-3 mb-4 border border-green-700/30">
          <h3 className="text-sm font-medium text-green-300 mb-2">
            {lang === "bn" ? `${activeCrop} এর জন্য সতর্কতা` : `Alerts for ${activeCrop}`}
          </h3>
          
          {cropAlerts.diseases.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-slate-400 mb-1">{lang === "bn" ? "রোগের ঝুঁকি:" : "Disease Risks:"}</p>
              {cropAlerts.diseases.map((d, i) => (
                <div key={i} className="bg-red-900/20 border border-red-800/30 rounded-lg p-2">
                  <div className="flex items-center gap-2">
                    <Droplets size={14} className="text-red-400" />
                    <span className="text-sm text-red-300">{lang === "bn" ? d.nameBn : d.name}</span>
                  </div>
                  <p className="text-xs text-red-200/70 mt-1">{lang === "bn" ? d.warningBn : d.warning}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* All seasonal pests */}
      <div className="space-y-2">
        <button 
          onClick={() => setExpanded(!expanded)}
          className="flex items-center justify-between w-full text-sm text-slate-300 hover:text-white"
        >
          <span className="flex items-center gap-1">
            <Bug size={14} />
            {lang === "bn" ? "সাধারণ পোকা" : "Common Pests"}
          </span>
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        
        {expanded && seasonal && (
          <div className="space-y-2 mt-2">
            {seasonal.pests.map((pest, i) => (
              <div key={i} className="bg-slate-800/30 rounded-lg p-2 border border-slate-700/30">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-amber-300">
                    {lang === "bn" ? pest.nameBn : pest.name}
                  </span>
                  <span className="text-xs px-2 py-0.5 bg-amber-900/30 text-amber-300 rounded-full">
                    {lang === "bn" ? pest.riskBn : pest.risk}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {lang === "bn" ? `প্রতিরোধ: ${pest.preventionBn}` : `Prevention: ${pest.prevention}`}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* All seasons quick view */}
      <div className="mt-4 pt-4 border-t border-slate-700/30">
        <p className="text-xs text-slate-500 mb-2">{lang === "bn" ? "সব মৌসুম" : "All Seasons"}</p>
        <div className="flex flex-wrap gap-2">
          {SEASONAL_ALERTS.map((s, i) => (
            <span 
              key={i}
              className={`px-2 py-1 text-xs rounded-full ${
                seasonal?.season === s.season 
                  ? "bg-blue-600 text-white" 
                  : "bg-slate-700 text-slate-400"
              }`}
            >
              {lang === "bn" ? s.seasonBn : s.season}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
