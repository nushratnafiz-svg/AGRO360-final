"use client";

import { useState } from "react";
import { Settings, Globe, Bell, Cpu, MapPin, RefreshCw, Save } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";

export function SettingsPanel() {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;
  const [localSettings, setLocalSettings] = useState({ ...state.settings });
  const [saved, setSaved] = useState(false);

  const save = () => {
    dispatch({ type: "SET_SETTINGS", payload: localSettings });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const update = <K extends keyof typeof localSettings>(key: K, val: typeof localSettings[K]) => {
    setLocalSettings(s => ({ ...s, [key]: val }));
  };

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 space-y-5">
      <div className="flex items-center gap-2">
        <Settings size={18} className="text-slate-400" />
        <h3 className="font-semibold text-slate-200">{t("settings", lang)}</h3>
      </div>

      {/* Language */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-300">
          <Globe size={14} className="text-blue-400" />
          {t("language", lang)}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { val: "en", label: "🇬🇧 English" },
            { val: "bn", label: "🇧🇩 বাংলা" },
          ].map(({ val, label }) => (
            <button
              key={val}
              onClick={() => update("language", val as "en" | "bn")}
              className={`py-2.5 rounded-xl border text-sm font-medium transition-all ${
                localSettings.language === val
                  ? "bg-blue-600/30 border-blue-500 text-blue-300"
                  : "bg-slate-800 border-slate-600 text-slate-400 hover:border-blue-500/50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Weather location */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-300">
          <MapPin size={14} className="text-green-400" />
          {t("weatherLocation", lang)}
        </div>
        <input
          type="text"
          value={localSettings.weatherLocation}
          onChange={e => update("weatherLocation", e.target.value)}
          placeholder="e.g. Dhaka, Bangladesh"
          className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:border-blue-500 focus:outline-none"
        />
      </div>

      {/* Auto refresh */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-300">
          <RefreshCw size={14} className="text-yellow-400" />
          {t("autoRefresh", lang)} ({lang === "bn" ? "সেকেন্ড" : "seconds"})
        </div>
        <div className="flex gap-2">
          {[2, 5, 10, 30].map(v => (
            <button
              key={v}
              onClick={() => update("autoRefreshInterval", v)}
              className={`flex-1 py-2 rounded-lg border text-sm font-medium transition ${
                localSettings.autoRefreshInterval === v
                  ? "bg-yellow-600/30 border-yellow-500 text-yellow-300"
                  : "bg-slate-800 border-slate-600 text-slate-400 hover:border-yellow-500/50"
              }`}
            >
              {v}s
            </button>
          ))}
        </div>
      </div>

      {/* Arduino */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-300">
          <Cpu size={14} className="text-purple-400" />
          {lang === "bn" ? "আর্ডুইনো ডিফল্ট পোর্ট" : "Default Arduino Port"}
        </div>
        <input
          type="text"
          value={localSettings.arduinoPort}
          onChange={e => update("arduinoPort", e.target.value)}
          placeholder="COM3 or /dev/ttyUSB0"
          className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:border-blue-500 focus:outline-none"
        />
      </div>

      {/* Notifications toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-slate-300">
          <Bell size={14} className="text-orange-400" />
          {t("notifications", lang)}
        </div>
        <button
          onClick={() => update("notifications", !localSettings.notifications)}
          className={`relative w-12 h-6 rounded-full transition-colors ${
            localSettings.notifications ? "bg-green-600" : "bg-slate-700"
          }`}
        >
          <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
            localSettings.notifications ? "translate-x-7" : "translate-x-1"
          }`} />
        </button>
      </div>

      {/* Save button */}
      <button
        onClick={save}
        className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
          saved
            ? "bg-green-600 text-white"
            : "bg-blue-600 hover:bg-blue-500 text-white"
        }`}
      >
        <Save size={16} />
        {saved ? (lang === "bn" ? "সংরক্ষিত হয়েছে ✓" : "Saved ✓") : t("saveSettings", lang)}
      </button>
    </div>
  );
}
