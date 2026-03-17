"use client";

import { useState, useEffect, useCallback } from "react";
import { RefreshCw, Download, CheckCircle, AlertCircle, Wifi, WifiOff, Database, Clock } from "lucide-react";

interface AppUpdate {
  version: string;
  releaseDate: string;
  notes: string;
  downloadUrl: string;
}

const CURRENT_VERSION = "1.0.0";
const VERSION_CHECK_URL = "https://api.github.com/repos/agriai/app/releases/latest";

export function useAppUpdate() {
  const [isOnline, setIsOnline] = useState(true);
  const [isChecking, setIsChecking] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<AppUpdate | null>(null);
  const [lastCheck, setLastCheck] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    
    // Load last check time from localStorage
    const stored = localStorage.getItem("agriai_last_update_check");
    if (stored) setLastCheck(stored);
    
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const checkForUpdate = useCallback(async () => {
    if (!isOnline) return;
    
    setIsChecking(true);
    setDownloadProgress(0);
    
    try {
      // Simulated version check - in production, this would call actual API
      // For demo, we check localStorage for update info
      const storedUpdate = localStorage.getItem("agriai_available_update");
      
      if (storedUpdate) {
        const update = JSON.parse(storedUpdate) as AppUpdate;
        const currentParts = CURRENT_VERSION.split(".").map(Number);
        const newParts = update.version.split(".").map(Number);
        
        let isNewer = false;
        for (let i = 0; i < Math.max(currentParts.length, newParts.length); i++) {
          const curr = currentParts[i] || 0;
          const newV = newParts[i] || 0;
          if (newV > curr) { isNewer = true; break; }
          if (newV < curr) { break; }
        }
        
        if (isNewer) {
          setUpdateAvailable(true);
          setUpdateInfo(update);
        }
      }
      
      const now = new Date().toISOString();
      localStorage.setItem("agriai_last_update_check", now);
      setLastCheck(now);
    } catch (e) {
      console.error("Update check failed", e);
    } finally {
      setIsChecking(false);
    }
  }, [isOnline]);

  const downloadUpdate = useCallback(async () => {
    if (!updateInfo || !isOnline) return;
    
    setIsDownloading(true);
    setDownloadProgress(0);
    
    // Simulate download progress
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 300));
      setDownloadProgress(i);
    }
    
    // In production, this would download and install the APK
    // For now, we just show success
    localStorage.setItem("agriai_update_downloaded", "true");
    setIsDownloading(false);
    
    alert("Update downloaded! In production, this would install automatically.");
  }, [updateInfo, isOnline]);

  const dismissUpdate = useCallback(() => {
    setUpdateAvailable(false);
    localStorage.setItem("agriai_update_dismissed", updateInfo?.version || "");
  }, [updateInfo]);

  // Auto-check on mount if online
  useEffect(() => {
    if (isOnline) {
      const dismissed = localStorage.getItem("agriai_update_dismissed");
      if (!dismissed) {
        checkForUpdate();
      }
    }
  }, [isOnline, checkForUpdate]);

  return {
    isOnline,
    isChecking,
    updateAvailable,
    updateInfo,
    lastCheck,
    downloadProgress,
    isDownloading,
    checkForUpdate,
    downloadUpdate,
    dismissUpdate,
    currentVersion: CURRENT_VERSION,
  };
}

export function UpdateChecker() {
  const {
    isOnline,
    isChecking,
    updateAvailable,
    updateInfo,
    lastCheck,
    downloadProgress,
    isDownloading,
    checkForUpdate,
    downloadUpdate,
    currentVersion,
  } = useAppUpdate();

  const formatLastCheck = (dateStr: string | null) => {
    if (!dateStr) return "Never";
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <RefreshCw size={16} className="text-blue-400" />
          <h3 className="font-semibold text-slate-200">
            App Update
          </h3>
        </div>
        <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs ${
          isOnline ? "bg-green-900/30 text-green-400" : "bg-orange-900/30 text-orange-400"
        }`}>
          {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
          {isOnline ? "Online" : "Offline"}
        </div>
      </div>

      {/* Current Version */}
      <div className="flex items-center justify-between bg-slate-800 rounded-lg px-3 py-2">
        <div className="flex items-center gap-2">
          <Database size={14} className="text-slate-400" />
          <span className="text-sm text-slate-300">Current Version</span>
        </div>
        <span className="text-sm font-bold text-white">{currentVersion}</span>
      </div>

      {/* Update Available */}
      {updateAvailable && updateInfo && (
        <div className="bg-green-900/20 border border-green-500/30 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Download size={16} className="text-green-400" />
            <span className="font-semibold text-green-300">Update Available!</span>
          </div>
          
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">New Version:</span>
              <span className="text-white font-medium">{updateInfo.version}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Release Date:</span>
              <span className="text-white">{updateInfo.releaseDate}</span>
            </div>
          </div>
          
          <p className="text-xs text-slate-400">{updateInfo.notes}</p>
          
          {isDownloading ? (
            <div className="space-y-2">
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-500 transition-all"
                  style={{ width: `${downloadProgress}%` }}
                />
              </div>
              <p className="text-xs text-center text-slate-400">
                Downloading... {downloadProgress}%
              </p>
            </div>
          ) : (
            <button
              onClick={downloadUpdate}
              disabled={!isOnline}
              className="w-full py-2.5 bg-green-600 hover:bg-green-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium rounded-lg transition flex items-center justify-center gap-2"
            >
              <Download size={16} />
              Download Update
            </button>
          )}
        </div>
      )}

      {/* Last Check */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-1">
          <Clock size={12} />
          Last check: {formatLastCheck(lastCheck)}
        </div>
        <button
          onClick={checkForUpdate}
          disabled={isChecking || !isOnline}
          className="text-blue-400 hover:text-blue-300 disabled:text-slate-600 transition"
        >
          {isChecking ? "Checking..." : "Check Now"}
        </button>
      </div>

      {/* Auto-Update Info */}
      <div className="text-xs text-slate-500 bg-slate-800/50 rounded-lg p-2">
        <p>📱 Updates auto-download when connected to WiFi</p>
        <p>🔄 Checks for updates on app startup</p>
      </div>
    </div>
  );
}

export default UpdateChecker;
