// ============================
// Weather API Route
// Uses Open-Meteo (free, no API key needed)
// ============================

import { NextResponse } from "next/server";
import type { WeatherData, WeatherForecast } from "@/types";

const WMO_CODES: Record<number, string> = {
  0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Foggy", 48: "Icy fog", 51: "Light drizzle", 53: "Moderate drizzle",
  55: "Heavy drizzle", 61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
  71: "Slight snow", 73: "Moderate snow", 75: "Heavy snow",
  80: "Slight showers", 81: "Moderate showers", 82: "Violent showers",
  95: "Thunderstorm", 96: "Thunderstorm with hail", 99: "Heavy thunderstorm",
};

function getWeatherIcon(code: number): string {
  if (code === 0) return "☀️";
  if (code <= 2) return "🌤️";
  if (code === 3) return "☁️";
  if (code <= 48) return "🌫️";
  if (code <= 55) return "🌦️";
  if (code <= 65) return "🌧️";
  if (code <= 75) return "🌨️";
  if (code <= 82) return "⛈️";
  return "⛈️";
}

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat") ?? "23.8103";  // Dhaka default
  const lon = searchParams.get("lon") ?? "90.4125";
  const location = searchParams.get("location") ?? "Dhaka, Bangladesh";

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`;
    
    const res = await fetch(url, { next: { revalidate: 1800 } });
    
    if (!res.ok) {
      throw new Error(`Weather API returned ${res.status}`);
    }

    const json = await res.json();
    const c = json.current;
    const d = json.daily;

    const forecast: WeatherForecast[] = (d.time ?? []).map((date: string, i: number) => ({
      date,
      high: d.temperature_2m_max?.[i] ?? 0,
      low: d.temperature_2m_min?.[i] ?? 0,
      description: WMO_CODES[d.weather_code?.[i] ?? 0] ?? "Unknown",
      icon: getWeatherIcon(d.weather_code?.[i] ?? 0),
    }));

    const weather: WeatherData = {
      temperature: c.temperature_2m ?? 0,
      humidity: c.relative_humidity_2m ?? 0,
      description: WMO_CODES[c.weather_code ?? 0] ?? "Unknown",
      icon: getWeatherIcon(c.weather_code ?? 0),
      windSpeed: c.wind_speed_10m ?? 0,
      pressure: c.surface_pressure ?? 1013,
      uvIndex: c.uv_index ?? 0,
      feelsLike: c.apparent_temperature ?? 0,
      location,
      forecast,
    };

    return NextResponse.json({ success: true, data: weather });
  } catch (err) {
    // Fallback mock data if API fails
    const mockWeather: WeatherData = {
      temperature: 30, humidity: 72, description: "Partly cloudy",
      icon: "🌤️", windSpeed: 14, pressure: 1012, uvIndex: 6,
      feelsLike: 34, location,
      forecast: Array.from({ length: 7 }, (_, i) => ({
        date: new Date(Date.now() + i * 86400000).toISOString().split("T")[0],
        high: 30 + Math.random() * 5, low: 22 + Math.random() * 3,
        description: "Partly cloudy", icon: "🌤️",
      })),
    };
    return NextResponse.json({ success: true, data: mockWeather, fallback: true });
  }
}
