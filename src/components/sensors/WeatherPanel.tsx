"use client";

import { useEffect, useCallback } from "react";
import { Wind, Gauge, Eye, Thermometer } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";
import type { WeatherData } from "@/types";

export function WeatherPanel() {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;
  const weather = state.weather;

  const fetchWeather = useCallback(async () => {
    dispatch({ type: "SET_LOADING", payload: { key: "weather", value: true } });
    try {
      const loc = encodeURIComponent(state.settings.weatherLocation ?? "Dhaka, Bangladesh");
      const res = await fetch(`/api/weather?location=${loc}`);
      const json = await res.json() as { success: boolean; data: WeatherData };
      if (json.success) dispatch({ type: "SET_WEATHER", payload: json.data });
    } catch {
      console.error("Weather fetch failed");
    } finally {
      dispatch({ type: "SET_LOADING", payload: { key: "weather", value: false } });
    }
  }, [dispatch, state.settings.weatherLocation]);

  useEffect(() => {
    void fetchWeather();
    const id = setInterval(() => void fetchWeather(), 1800000); // 30 min
    return () => clearInterval(id);
  }, [fetchWeather]);

  if (!weather) {
    return (
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 space-y-3">
        <div className="skeleton h-5 w-32 rounded" />
        <div className="skeleton h-16 w-full rounded" />
        <div className="grid grid-cols-4 gap-2">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-12 rounded" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-200 flex items-center gap-2">
          🌍 {t("weather", lang)}
        </h3>
        <span className="text-xs text-slate-400">{weather.location}</span>
      </div>

      {/* Main weather */}
      <div className="flex items-center gap-4">
        <span className="text-5xl">{weather.icon}</span>
        <div>
          <div className="text-3xl font-bold text-white">{weather.temperature.toFixed(1)}{t("celsius", lang)}</div>
          <div className="text-slate-400 text-sm">{weather.description}</div>
          <div className="text-slate-500 text-xs mt-0.5">
            {lang === "bn" ? "অনুভূতি" : "Feels like"}: {weather.feelsLike.toFixed(1)}{t("celsius", lang)}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { icon: <Wind size={14} />, label: t("windSpeed", lang), value: `${weather.windSpeed} km/h`, color: "text-cyan-400" },
          { icon: <Gauge size={14} />, label: t("pressure", lang), value: `${weather.pressure.toFixed(0)} hPa`, color: "text-purple-400" },
          { icon: <Eye size={14} />, label: t("uvIndex", lang), value: `${weather.uvIndex}`, color: "text-yellow-400" },
          { icon: <Thermometer size={14} />, label: lang === "bn" ? "আর্দ্রতা" : "Humidity", value: `${weather.humidity}%`, color: "text-blue-400" },
        ].map(({ icon, label, value, color }) => (
          <div key={label} className="bg-slate-800 rounded-lg p-3 flex flex-col gap-1">
            <div className={`flex items-center gap-1 ${color} text-xs`}>{icon}{label}</div>
            <div className="text-white font-semibold text-sm">{value}</div>
          </div>
        ))}
      </div>

      {/* 7-day forecast */}
      {weather.forecast && weather.forecast.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-slate-400 mb-2">{t("forecast", lang)}</h4>
          <div className="grid grid-cols-7 gap-1">
            {weather.forecast.slice(0, 7).map((day) => (
              <div key={day.date} className="bg-slate-800 rounded-lg p-2 text-center flex flex-col gap-1">
                <div className="text-xs text-slate-400">
                  {new Date(day.date).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-US", { weekday: "short" })}
                </div>
                <div className="text-base">{day.icon}</div>
                <div className="text-xs text-white font-semibold">{Math.round(day.high)}°</div>
                <div className="text-xs text-slate-500">{Math.round(day.low)}°</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
