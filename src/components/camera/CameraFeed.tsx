"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Camera, CameraOff, Scan, AlertTriangle, CheckCircle } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";
import { DISEASE_DATABASE } from "@/lib/soilKnowledge";
import type { AffectedZone, DiseaseDetection } from "@/types";

interface DetectionOverlay {
  zones: AffectedZone[];
  healthyPct: number;
}

export function CameraFeed() {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyzeIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [overlay, setOverlay] = useState<DetectionOverlay | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    try {
      setError(null);
      const constraints: MediaStreamConstraints = {
        video: {
          deviceId: state.settings.cameraId ? { ideal: String(state.settings.cameraId) } : undefined,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      dispatch({ type: "SET_CAMERA_ACTIVE", payload: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Camera access denied");
    }
  }, [dispatch, state.settings.cameraId]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (analyzeIntervalRef.current) {
      clearInterval(analyzeIntervalRef.current);
      analyzeIntervalRef.current = null;
    }
    dispatch({ type: "SET_CAMERA_ACTIVE", payload: false });
    setOverlay(null);
  }, [dispatch]);

  const captureAndAnalyze = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    ctx.drawImage(videoRef.current, 0, 0);
    const base64 = canvas.toDataURL("image/jpeg", 0.8);
    setCapturedImage(base64);

    setIsAnalyzing(true);
    
    // Simulate analysis delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    try {
      const isRiceMode = state.systemMode === "plant_monitoring";
      
      // Local disease detection simulation
      const relevantDiseases = DISEASE_DATABASE.filter(d =>
        isRiceMode
          ? d.affectsPlants.some(p => p.toLowerCase().includes("rice"))
          : true
      );

      const hasDisease = Math.random() > 0.6; // 40% chance of disease
      const numDetected = hasDisease ? Math.floor(Math.random() * 2) + 1 : 0;
      
      const diseases = relevantDiseases.slice(0, numDetected).map(d => ({
        name: d.name,
        nameBn: d.nameBn,
        confidence: parseFloat((60 + Math.random() * 35).toFixed(1)),
        severity: d.severity,
        affectedArea: parseFloat((5 + Math.random() * 30).toFixed(1)),
        treatment: d.treatment,
        treatmentBn: d.treatmentBn,
        preventionTips: d.prevention,
        medicines: d.medicines,
      }));

      const affectedZones: AffectedZone[] = diseases.map((d, i) => ({
        x: 10 + i * 30 + Math.random() * 20,
        y: 10 + Math.random() * 40,
        width: 15 + Math.random() * 20,
        height: 10 + Math.random() * 15,
        disease: d.name,
        severity: d.severity,
      }));

      const healthyPct = diseases.length === 0 ? 95 + Math.random() * 5 : Math.max(0, 100 - diseases.reduce((a, d) => a + d.affectedArea, 0));

      const result: DiseaseDetection = {
        detected: diseases.length > 0,
        diseases,
        healthyPercentage: parseFloat(healthyPct.toFixed(1)),
        affectedZones,
        timestamp: new Date(),
      };

      dispatch({ type: "SET_DISEASE_DETECTION", payload: result });
      setOverlay({ zones: affectedZones, healthyPct: parseFloat(healthyPct.toFixed(1)) });
    } catch {
      console.error("Analysis failed");
    } finally {
      setIsAnalyzing(false);
    }
  }, [dispatch, state.systemMode]);

  // Auto-analyze every 10s when in plant monitoring mode
  useEffect(() => {
    if (state.isCameraActive && state.systemMode === "plant_monitoring") {
      analyzeIntervalRef.current = setInterval(() => { void captureAndAnalyze(); }, 10000);
    } else if (analyzeIntervalRef.current) {
      clearInterval(analyzeIntervalRef.current);
      analyzeIntervalRef.current = null;
    }
    return () => {
      if (analyzeIntervalRef.current) clearInterval(analyzeIntervalRef.current);
    };
  }, [state.isCameraActive, state.systemMode, captureAndAnalyze]);

  useEffect(() => {
    return () => { stopCamera(); };
  }, [stopCamera]);

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <Camera size={18} className="text-blue-400" />
          <span className="font-semibold text-slate-200">{t("cameraFeed", lang)}</span>
          {state.isCameraActive && (
            <span className="flex items-center gap-1 text-xs text-red-400 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 pulse-dot" /> LIVE
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {state.isCameraActive && (
            <>
              <button
                onClick={() => void captureAndAnalyze()}
                disabled={isAnalyzing}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/20 border border-blue-500/40 text-blue-400 text-xs font-medium hover:bg-blue-600/30 transition-all disabled:opacity-50"
              >
                <Scan size={14} />
                {isAnalyzing ? t("analyzing", lang) : t("captureImage", lang)}
              </button>
              <button
                onClick={stopCamera}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600/20 border border-red-500/40 text-red-400 text-xs font-medium hover:bg-red-600/30 transition-all"
              >
                <CameraOff size={14} />
                {t("stopCamera", lang)}
              </button>
            </>
          )}
          {!state.isCameraActive && (
            <button
              onClick={() => void startCamera()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600/20 border border-green-500/40 text-green-400 text-xs font-medium hover:bg-green-600/30 transition-all"
            >
              <Camera size={14} />
              {t("startCamera", lang)}
            </button>
          )}
        </div>
      </div>

      {/* Video container */}
      <div className="relative bg-black" style={{ aspectRatio: "16/9" }}>
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          muted
          playsInline
          style={{ display: state.isCameraActive ? "block" : "none" }}
        />
        <canvas ref={canvasRef} className="hidden" />

        {/* Overlay zones */}
        {overlay && state.isCameraActive && (
          <>
            {overlay.zones.map((zone, i) => (
              <div
                key={i}
                className={zone.severity === "Low" ? "healthy-zone" : "disease-zone"}
                style={{
                  left: `${zone.x}%`,
                  top: `${zone.y}%`,
                  width: `${zone.width}%`,
                  height: `${zone.height}%`,
                }}
              >
                <span className={`absolute -top-5 left-0 text-xs px-1.5 py-0.5 rounded font-semibold whitespace-nowrap ${
                  zone.severity === "Critical" ? "bg-red-500 text-white" :
                  zone.severity === "High" ? "bg-orange-500 text-white" :
                  zone.severity === "Medium" ? "bg-yellow-500 text-black" :
                  "bg-green-500 text-white"
                }`}>
                  {zone.disease} ({zone.severity})
                </span>
              </div>
            ))}
            {/* Health summary overlay */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                overlay.healthyPct > 80 ? "bg-green-500/80 text-white" :
                overlay.healthyPct > 50 ? "bg-yellow-500/80 text-black" :
                "bg-red-500/80 text-white"
              }`}>
                {overlay.healthyPct > 80 ? <CheckCircle size={12} /> : <AlertTriangle size={12} />}
                {lang === "bn" ? "সুস্থ" : "Healthy"}: {overlay.healthyPct.toFixed(1)}%
              </div>
              {isAnalyzing && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500/80 text-white text-xs font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-white pulse-dot" />
                  {t("analyzing", lang)}
                </div>
              )}
            </div>
          </>
        )}

        {/* No camera state */}
        {!state.isCameraActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-500">
            <CameraOff size={48} className="opacity-30" />
            <p className="text-sm">{error ?? t("noCamera", lang)}</p>
            {!error && (
              <button
                onClick={() => void startCamera()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
              >
                {t("startCamera", lang)}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Captured image thumbnail */}
      {capturedImage && (
        <div className="p-3 border-t border-slate-700">
          <p className="text-xs text-slate-400 mb-2">Last Captured Frame</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={capturedImage} alt="Captured" className="w-full max-h-32 object-cover rounded-lg opacity-80" />
        </div>
      )}

      {/* Disease detection results */}
      {state.diseaseDetection && (
        <div className="p-4 border-t border-slate-700 space-y-3">
          {state.diseaseDetection.detected ? (
            <div className="space-y-2">
              {state.diseaseDetection.diseases.map((d, i) => (
                <div key={i} className="bg-red-900/20 border border-red-500/30 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="font-semibold text-red-300">{d.name}</span>
                      {d.nameBn && <span className="text-red-400/70 text-xs ml-2">({d.nameBn})</span>}
                    </div>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      d.severity === "Critical" ? "bg-red-600 text-white" :
                      d.severity === "High" ? "bg-orange-500 text-white" :
                      d.severity === "Medium" ? "bg-yellow-500 text-black" :
                      "bg-green-600 text-white"
                    }`}>{d.severity}</span>
                  </div>
                  <div className="text-xs text-slate-300 space-y-1">
                    <div className="text-slate-400">{lang === "bn" ? "চিকিৎসা:" : "Treatment:"}</div>
                    {(lang === "bn" ? (d.treatmentBn ?? d.treatment) : d.treatment).slice(0, 2).map((tr, j) => (
                      <div key={j} className="flex gap-1.5"><span className="text-green-400">→</span>{tr}</div>
                    ))}
                    {d.medicines.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {d.medicines.map(m => (
                          <span key={m} className="px-2 py-0.5 bg-purple-900/40 border border-purple-500/30 rounded-full text-purple-300 text-xs">{m}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-green-400 bg-green-900/20 border border-green-500/30 rounded-lg p-3">
              <CheckCircle size={16} />
              <span className="text-sm">{lang === "bn" ? "কোনো রোগ শনাক্ত হয়নি - ফসল সুস্থ!" : "No disease detected — crops are healthy!"}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
