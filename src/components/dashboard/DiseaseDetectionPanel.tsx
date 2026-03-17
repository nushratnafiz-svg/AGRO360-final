"use client";

import { Shield, AlertTriangle, CheckCircle, Stethoscope } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";
import { DISEASE_DATABASE } from "@/lib/soilKnowledge";

export function DiseaseDetectionPanel() {
  const { state } = useAppStore();
  const lang = state.settings.language;
  const detection = state.diseaseDetection;
  const riskInfo = state.sensorData ? (() => {
    const h = state.sensorData!.humidity;
    const t2 = state.sensorData!.temperature;
    if (h > 85 && t2 > 28) return { level: "High", color: "text-red-400", bg: "bg-red-900/20 border-red-500/30" };
    if (h > 70) return { level: "Medium", color: "text-yellow-400", bg: "bg-yellow-900/20 border-yellow-500/30" };
    return { level: "Low", color: "text-green-400", bg: "bg-green-900/20 border-green-500/30" };
  })() : null;

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Stethoscope size={18} className="text-red-400" />
        <h3 className="font-semibold text-slate-200">{t("diseaseDetection", lang)}</h3>
      </div>

      {/* Environmental risk */}
      {riskInfo && (
        <div className={`p-3 rounded-xl border ${riskInfo.bg}`}>
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-300">
              {lang === "bn" ? "পরিবেশ থেকে রোগের ঝুঁকি" : "Environmental Disease Risk"}
            </span>
            <span className={`font-bold ${riskInfo.color}`}>{riskInfo.level}</span>
          </div>
          {riskInfo.level !== "Low" && (
            <p className="text-xs text-slate-400 mt-1">
              {lang === "bn"
                ? "উচ্চ তাপমাত্রা ও আর্দ্রতা ছত্রাক রোগের অনুকূল পরিবেশ তৈরি করে।"
                : "High temperature and humidity create favorable conditions for fungal diseases."}
            </p>
          )}
        </div>
      )}

      {/* Detection result */}
      {detection ? (
        <div className="space-y-3">
          {/* Health bar */}
          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>{lang === "bn" ? "ফসলের স্বাস্থ্য" : "Crop Health"}</span>
              <span className={detection.healthyPercentage > 75 ? "text-green-400" : detection.healthyPercentage > 50 ? "text-yellow-400" : "text-red-400"}>
                {detection.healthyPercentage.toFixed(1)}%
              </span>
            </div>
            <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  detection.healthyPercentage > 75 ? "bg-green-500" :
                  detection.healthyPercentage > 50 ? "bg-yellow-500" : "bg-red-500"
                }`}
                style={{ width: `${detection.healthyPercentage}%` }}
              />
            </div>
          </div>

          {detection.detected ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-red-400 font-semibold text-sm">
                <AlertTriangle size={16} />
                {detection.diseases.length} {lang === "bn" ? "টি রোগ শনাক্ত হয়েছে" : "disease(s) detected"}
              </div>
              {detection.diseases.map((d, i) => (
                <div key={i} className="border border-red-500/20 rounded-xl overflow-hidden">
                  <div className={`flex items-center justify-between px-3 py-2 ${
                    d.severity === "Critical" ? "bg-red-900/40" :
                    d.severity === "High" ? "bg-orange-900/30" :
                    "bg-yellow-900/20"
                  }`}>
                    <div>
                      <span className="font-semibold text-white text-sm">{d.name}</span>
                      {d.nameBn && <span className="text-slate-400 text-xs ml-1.5">({d.nameBn})</span>}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400">{d.confidence.toFixed(0)}% conf.</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        d.severity === "Critical" ? "bg-red-600 text-white" :
                        d.severity === "High" ? "bg-orange-500 text-white" :
                        "bg-yellow-500 text-black"
                      }`}>{d.severity}</span>
                    </div>
                  </div>
                  <div className="p-3 space-y-2 bg-slate-900">
                    <div>
                      <div className="text-xs font-semibold text-slate-400 mb-1">{t("treatment", lang)}:</div>
                      <ul className="space-y-0.5">
                        {(lang === "bn" ? (d.treatmentBn ?? d.treatment) : d.treatment).map((tr, j) => (
                          <li key={j} className="text-xs text-slate-300 flex gap-1.5">
                            <span className="text-green-400">→</span>{tr}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {d.medicines.map(m => (
                        <span key={m} className="px-2 py-0.5 bg-purple-900/30 border border-purple-500/30 rounded-full text-purple-300 text-xs">{m}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-green-400 bg-green-900/20 border border-green-500/30 rounded-xl p-3">
              <CheckCircle size={16} />
              <span className="text-sm">{lang === "bn" ? "কোনো রোগ শনাক্ত হয়নি — ফসল সুস্থ!" : "No disease detected — crops look healthy!"}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-6 text-slate-500">
          <Shield size={40} className="mx-auto mb-2 opacity-30" />
          <p className="text-sm">
            {lang === "bn"
              ? "ক্যামেরা চালু করুন এবং ফসলের ছবি তুলুন রোগ শনাক্ত করতে"
              : "Start camera and capture an image to detect diseases"}
          </p>
        </div>
      )}

      {/* Disease reference */}
      <details className="group">
        <summary className="cursor-pointer text-xs text-slate-500 hover:text-slate-300 py-1 transition">
          {lang === "bn" ? "▼ রোগের তথ্য ডাটাবেজ" : "▼ Disease Reference Database"}
        </summary>
        <div className="mt-2 space-y-2">
          {DISEASE_DATABASE.map((d, i) => (
            <div key={i} className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-white">{d.name}</span>
                <span className={`font-semibold ${
                  d.severity === "Critical" ? "text-red-400" :
                  d.severity === "High" ? "text-orange-400" :
                  d.severity === "Medium" ? "text-yellow-400" : "text-green-400"
                }`}>{d.severity}</span>
              </div>
              <div className="text-slate-400">{d.affectsPlants.join(", ")}</div>
              <div className="text-slate-500 mt-1">{d.symptoms[0]}</div>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}
