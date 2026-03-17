# Active Context: AgriAI - Smart Agriculture Intelligence System

## Current State

**Project Status**: ✅ Full AgriAI dashboard built and production-ready

Complete smart farming AI dashboard with Arduino sensor integration, camera-based disease detection, 3-model AI system, multilingual support (English + Bangla), and advanced fertilizer calculator.

## Recently Completed

- [x] Full AgriAI dashboard application built from scratch
- [x] Arduino sensor integration (DHT11 + Soil Moisture) via Web Serial API
- [x] Live camera feed with real-time disease detection overlays
- [x] AI Soil Detection Model system (load .h5/.json/.tflite)
- [x] AI Rice Disease Detection Model
- [x] AI Tree Disease Detection Model  
- [x] Fertilizer Calculator Engine (sensor-aware, soil-aware)
- [x] Field measurement system (meters/feet/bigha/katha/acres)
- [x] Plant Advice AI (top 15 crops with scoring)
- [x] Disease Detection with treatment database (5 diseases)
- [x] AI Chat Advisor (English + Bangla)
- [x] Open-Meteo weather integration (no API key needed)
- [x] 7-day weather forecast
- [x] System Mode switching (Soil Detection → Plant Monitoring → Harvest)
- [x] Bilingual UI (English + Bangla)
- [x] Notification toast system
- [x] Sensor history charts (recharts)
- [x] Gauge charts for soil moisture
- [x] Dark theme with futuristic design
- [x] All builds passing (typecheck + lint + next build)

## New Features Added (2026-03-17)

- [x] Enhanced AI Engine with comprehensive advice topics:
  - Market prices queries
  - Harvest calendar queries
  - Profit calculation advice
  - Seed/variety recommendations
  - Weather-based advisory
  - Climate change adaptation tips
  - Organic farming guidance
  - Post-harvest storage advice
  - Livestock integration tips
- [x] Improved Sensor Data Synchronization:
  - Manual sync button with status indicator
  - Last sync timestamp display
  - Connection error handling
  - Better auto-refresh (minimum 3 seconds)
- [x] Farm Diary Feature:
  - Track farming activities by date
  - Record crop stages (Seedling → Flowering → Fruiting → Harvest)
  - Attach sensor snapshots to entries
  - Delete entries capability
- [x] Harvest Prediction System:
  - Days since planting calculation
  - Days to harvest countdown
  - Growth progress bar
  - Harvest readiness indicators
  - Crop calendar integration
- [x] Seasonal Pest Alerts:
  - Month-based pest warnings
  - Crop-specific disease alerts
  - Prevention tips for each pest
  - Seasonal overview (Kharif/Rabi/Pre-Kharif)
- [x] Market Data Exports:
   - `marketData` - crop market information
   - `getCropCalendar()` - crop cultivation calendar
   - `getMarketTrend()` - demand trends
   - `SEASONAL_CROPS` - seasonal crop lists
- [x] Export Reports feature (CSV/JSON export with section selection)
- [x] Weather Alerts (based on sensor/weather data)
- [x] Multi-Farm Management (manage multiple farms)
- [x] Government Schemes tracker (Bangladesh schemes database)
- [x] Pesticide Database (pest/disease guide)
- [x] Hindi language support added to translations
- [x] All new features connected to sidebar navigation

## Current Structure

| File/Directory | Purpose | Status |
|----------------|---------|--------|
| `src/app/page.tsx` | Main entry → MainDashboard | ✅ Ready |
| `src/app/layout.tsx` | Root layout with AppProvider | ✅ Ready |
| `src/app/globals.css` | Dark theme + animations | ✅ Ready |
| `src/app/api/arduino/` | Mock/real sensor data API | ✅ Ready |
| `src/app/api/weather/` | Open-Meteo weather API | ✅ Ready |
| `src/app/api/ai-chat/` | AI chat response API | ✅ Ready |
| `src/app/api/plant-advice/` | Plant recommendation API | ✅ Ready |
| `src/app/api/fertilizer-calc/` | Fertilizer calculation API | ✅ Ready |
| `src/app/api/disease-detect/` | Disease detection API | ✅ Ready |
| `src/store/appStore.ts` | Global state (Context + useReducer) | ✅ Ready |
| `src/types/index.ts` | All TypeScript types | ✅ Ready |
| `src/lib/translations.ts` | EN/BN translations | ✅ Ready |
| `src/lib/soilKnowledge.ts` | Soil DB + Disease DB + Plant DB | ✅ Ready |
| `src/lib/fertilizerEngine.ts` | Fertilizer calculation engine | ✅ Ready |
| `src/lib/aiEngine.ts` | AI advice engine | ✅ Ready |
| `src/components/dashboard/` | Main dashboard, sidebar, settings | ✅ Ready |
| `src/components/sensors/` | Sensor panel + weather panel | ✅ Ready |
| `src/components/camera/` | Live camera feed + disease overlay | ✅ Ready |
| `src/components/ai/` | Soil analysis, plant advice, fertilizer | ✅ Ready |
| `src/components/chat/` | AI chat panel | ✅ Ready |
| `src/components/models/` | Model loader (3 AI models) | ✅ Ready |
| `src/components/ui/` | GaugeChart, StatusBadge | ✅ Ready |

## Architecture

- **Framework**: Next.js 16 App Router + React 19 + TypeScript
- **Styling**: Tailwind CSS 4 with custom dark theme
- **State**: React Context + useReducer (no external lib)
- **Charts**: Recharts (line charts, history)
- **Icons**: Lucide React
- **AI**: Rule-based engine in `src/lib/aiEngine.ts` + TF.js ready for real models
- **Weather**: Open-Meteo free API (no key required)
- **Camera**: Web MediaDevices API + WebRTC
- **Arduino**: Web Serial API (browser-native) + demo mode fallback

## Key Features

### 3 AI Model System
1. **Soil Detection Model** - Load .h5/.json/.tflite → classifies Clay/Sandy/Loamy/Silty/Peaty/Chalky
2. **Rice Disease Model** - Detects Blast, Brown Plant Hopper, Bacterial Leaf Blight, Sheath Blight
3. **Tree Disease Model** - Detects Powdery Mildew, Early Blight, Leaf Spot, Rust

### Fertilizer Calculator
- Takes field dimensions (any unit: m/ft/bigha/katha/acres)
- Combines soil type + sensor NPK + temperature + moisture + pH
- Outputs exact kg amounts for Urea, DAP, TSP, MOP, Compost, Zinc
- 4-dose application schedule with timing
- Cost estimate in BDT (Bangladesh Taka)

### Disease Detection Overlay
- Camera zones marked with colored bounding boxes
- Green = healthy, Red/Orange = disease with severity
- Disease label shown inside zone with disease name
- Treatment and medicines shown below feed

## Dependencies Added
- recharts: ^3.8.0
- lucide-react: ^0.577.0
- @tensorflow/tfjs: ^4.22.0 (for real model inference)
- @tensorflow-models/mobilenet: ^2.1.1
- date-fns: ^4.1.0

## Session History

| Date | Changes |
|------|---------|
| Initial | Template created with base setup |
| 2026-03-17 | Complete AgriAI dashboard built - full smart farming system |
| 2026-03-17 | Enhanced AI engine, Farm Diary, Harvest Prediction, Seasonal Alerts - all integrated into dashboard |
| 2026-03-17 | Added Export Reports, Weather Alerts, Multi-Farm Manager, Government Schemes, Pesticide Database, Hindi translations |
| 2026-03-17 | Built APK with all new features - routing connected, APK generated |

## New Components Added

| Component | File | Purpose |
|-----------|------|---------|
| FarmDiary | `src/components/dashboard/FarmDiary.tsx` | Track farming activities |
| HarvestPrediction | `src/components/dashboard/HarvestPrediction.tsx` | Days to harvest countdown |
| SeasonalAlertsPanel | `src/components/dashboard/SeasonalAlertsPanel.tsx` | Month-based pest alerts |
| ExportReports | `src/components/ui/ExportReports.tsx` | CSV/JSON data export |
| WeatherAlerts | `src/components/ui/WeatherAlerts.tsx` | Weather-based alerts |
| MultiFarmManager | `src/components/ui/MultiFarmManager.tsx` | Manage multiple farms |
| GovernmentSchemes | `src/components/ai/GovernmentSchemes.tsx` | Bangladesh schemes tracker |
| PesticideDatabase | `src/components/ai/PesticideDatabase.tsx` | Pest/disease guide |

## Changes Made

- Removed image upload option from Soil Analysis - uses live camera only
- Added all new components to main dashboard view
- Improved sensor sync with manual refresh button
- All lint/typecheck passing
