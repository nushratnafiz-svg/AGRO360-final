"use client";

import { Microscope, Leaf, Wheat } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";
import type { SystemMode } from "@/types";

const MODES: { mode: SystemMode; iconEl: React.ReactNode; color: string; bgColor: string }[] = [
  {
    mode: "soil_detection",
    iconEl: <Microscope size={20} />,
    color: "text-yellow-400",
    bgColor: "bg-yellow-900/30 border-yellow-500/40",
  },
  {
    mode: "plant_monitoring",
    iconEl: <Leaf size={20} />,
    color: "text-green-400",
    bgColor: "bg-green-900/30 border-green-500/40",
  },
  {
    mode: "harvest",
    iconEl: <Wheat size={20} />,
    color: "text-orange-400",
    bgColor: "bg-orange-900/30 border-orange-500/40",
  },
];

const MODE_LABELS: Record<SystemMode, { en: string; bn: string; descEn: string; descBn: string }> = {
  soil_detection: {
    en: "Soil Detection Mode",
    bn: "মাটি শনাক্তকরণ মোড",
    descEn: "Analyze soil type, pH, and nutrients. Get planting recommendations.",
    descBn: "মাটির ধরন, পিএইচ এবং পুষ্টি বিশ্লেষণ করুন। রোপণের পরামর্শ পান।",
  },
  plant_monitoring: {
    en: "Plant Health Monitoring",
    bn: "উদ্ভিদ স্বাস্থ্য পর্যবেক্ষণ",
    descEn: "Real-time disease detection on growing crops. Camera monitors continuously.",
    descBn: "ক্রমবর্ধমান ফসলে রিয়েল-টাইম রোগ শনাক্তকরণ। ক্যামেরা ক্রমাগত পর্যবেক্ষণ করে।",
  },
  harvest: {
    en: "Harvest Mode",
    bn: "ফসল কাটার মোড",
    descEn: "Monitor crop maturity, yield estimates, and optimal harvest timing.",
    descBn: "ফসলের পরিপক্কতা, ফলনের অনুমান এবং সর্বোত্তম কাটার সময় পর্যবেক্ষণ করুন।",
  },
};

export function SystemModeSelector() {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-200 text-sm">{t("systemMode", lang)}</h3>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {MODES.map(({ mode, iconEl, color, bgColor }) => {
          const isActive = state.systemMode === mode;
          const label = MODE_LABELS[mode];
          return (
            <button
              key={mode}
              onClick={() => dispatch({ type: "SET_SYSTEM_MODE", payload: mode })}
              className={`relative flex flex-col items-center gap-2 p-3 rounded-xl border text-center transition-all ${
                isActive ? `${bgColor} ${color}` : "border-slate-700 text-slate-500 hover:border-slate-500"
              }`}
            >
              {isActive && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-green-400 border border-slate-900" />
              )}
              <div className={isActive ? color : "text-slate-500"}>{iconEl}</div>
              <span className="text-xs font-semibold leading-tight">
                {lang === "bn" ? label.bn : label.en}
              </span>
            </button>
          );
        })}
      </div>
      {/* Current mode description */}
      <div className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-400">
        {lang === "bn" ? MODE_LABELS[state.systemMode].descBn : MODE_LABELS[state.systemMode].descEn}
      </div>
    </div>
  );
}
