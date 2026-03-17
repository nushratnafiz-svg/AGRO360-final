"use client";

import { useEffect, useCallback, useState } from "react";
import { Wind, Gauge, Eye, Thermometer, RefreshCw } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";
import type { WeatherData, WeatherForecast } from "@/types";

const WMO_CODES: Record<number, string> = {
  0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Foggy", 51: "Light drizzle", 61: "Slight rain", 63: "Moderate rain",
  80: "Slight showers", 95: "Thunderstorm",
};

function getWeatherIcon(code: number): string {
  if (code === 0) return "☀️";
  if (code <= 2) return "🌤️";
  if (code === 3) return "☁️";
  if (code <= 55) return "🌦️";
  if (code <= 65) return "🌧️";
  if (code <= 82) return "⛈️";
  return "⛈️";
}

function generateMockWeather(location: string): WeatherData {
  const hour = new Date().getHours();
  const baseTemp = 22 + Math.sin((hour - 6) * Math.PI / 12) * 8;
  const weatherCode = Math.random() > 0.3 ? Math.floor(Math.random() * 5) : 61;
  
  const forecast: WeatherForecast[] = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const code = Math.floor(Math.random() * 6);
    return {
      date: date.toISOString().split("T")[0],
      high: parseFloat((baseTemp + 5 + Math.random() * 3).toFixed(1)),
      low: parseFloat((baseTemp - 3 + Math.random() * 3).toFixed(1)),
      description: WMO_CODES[code] || "Partly cloudy",
      icon: getWeatherIcon(code),
    };
  });

  return {
    temperature: parseFloat(baseTemp.toFixed(1)),
    humidity: parseFloat((65 + Math.random() * 20).toFixed(1)),
    description: WMO_CODES[weatherCode] || "Partly cloudy",
    icon: getWeatherIcon(weatherCode),
    windSpeed: parseFloat((5 + Math.random() * 15).toFixed(1)),
    pressure: 1013 + Math.floor(Math.random() * 20 - 10),
    uvIndex: Math.floor(1 + Math.random() * 8),
    feelsLike: parseFloat((baseTemp + 2).toFixed(1)),
    location,
    forecast,
  };
}

export function WeatherPanel() {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;
  const weather = state.weather;
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchWeather = useCallback(async () => {
    setIsRefreshing(true);
    dispatch({ type: "SET_LOADING", payload: { key: "weather", value: true } });
    
    const location = state.settings.weatherLocation || "Dhaka, Bangladesh";
    
    try {
      // Try to fetch from Open-Meteo API
      const lat = "23.8103"; // Dhaka default
      const lon = "90.4125";
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`;
      
      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        const c = json.current;
        const d = json.daily;
        
        const forecast: WeatherForecast[] = (d.time || []).map((date: string, i: number) => ({
          date,
          high: d.temperature_2m_max?.[i] ?? 0,
          low: d.temperature_2m_min?.[i] ?? 0,
          description: WMO_CODES[d.weather_code?.[i] ?? 0] || "Unknown",
          icon: getWeatherIcon(d.weather_code?.[i] ?? 0),
        }));

        const weatherData: WeatherData = {
          temperature: c.temperature_2m ?? 0,
          humidity: c.relative_humidity_2m ?? 0,
          description: WMO_CODES[c.weather_code ?? 0] || "Unknown",
          icon: getWeatherIcon(c.weather_code ?? 0),
          windSpeed: c.wind_speed_10m ?? 0,
          pressure: c.surface_pressure ?? 1013,
          uvIndex: c.uv_index ?? 0,
          feelsLike: c.apparent_temperature ?? 0,
          location,
          forecast,
        };
        
        dispatch({ type: "SET_WEATHER", payload: weatherData });
      } else {
        throw new Error("API failed");
      }
    } catch {
      // Use mock data on failure
      dispatch({ type: "SET_WEATHER", payload: generateMockWeather(location) });
    } finally {
      dispatch({ type: "SET_LOADING", payload: { key: "weather", value: false } });
      setIsRefreshing(false);
    }
  }, [dispatch, state.settings.weatherLocation]);

  useEffect(() => {
    void fetchWeather();
    const id = setInterval(() => void fetchWeather(), 1800000);
    return () => clearInterval(id);
  }, [fetchWeather]);

  const refresh = () => { void fetchWeather(); };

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
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-200 flex items-center gap-2">
          🌍 {t("weather", lang)}
        </h3>
        <button onClick={refresh} disabled={isRefreshing} className="p-1.5 hover:bg-slate-800 rounded-lg transition">
          <RefreshCw size={14} className={`text-slate-400 ${isRefreshing ? "animate-spin" : ""}`} />
        </button>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-400">{weather.location}</span>
      </div>

      <div className="flex items-center gap-4">
        <span className="text-5xl">{weather.icon}</span>
        <div>
          <div className="text-3xl font-bold text-white">{weather.temperature.toFixed(1)}°{t("celsius", lang)}</div>
          <div className="text-slate-400 text-sm">{weather.description}</div>
          <div className="text-slate-500 text-xs mt-0.5">
            {lang === "bn" ? "অনুভূতি" : "Feels like"}: {weather.feelsLike.toFixed(1)}°{t("celsius", lang)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { icon: <Wind size={14} />, label: t("windSpeed", lang), value: `${weather.windSpeed.toFixed(1)} km/h`, color: "text-cyan-400" },
          { icon: <Gauge size={14} />, label: t("pressure", lang), value: `${weather.pressure.toFixed(0)} hPa`, color: "text-purple-400" },
          { icon: <Eye size={14} />, label: t("uvIndex", lang), value: `${weather.uvIndex}`, color: "text-yellow-400" },
          { icon: <Thermometer size={14} />, label: lang === "bn" ? "আর্দ্রতা" : "Humidity", value: `${weather.humidity.toFixed(0)}%`, color: "text-blue-400" },
        ].map(({ icon, label, value, color }) => (
          <div key={label} className="bg-slate-800 rounded-lg p-3 flex flex-col gap-1">
            <div className={`flex items-center gap-1 ${color} text-xs`}>{icon}{label}</div>
            <div className="text-white font-semibold text-sm">{value}</div>
          </div>
        ))}
      </div>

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
