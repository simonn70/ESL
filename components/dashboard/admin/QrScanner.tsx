"use client";

import React, { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader, IScannerControls } from "@zxing/browser";
import { Camera, CameraOff, RefreshCw } from "lucide-react";

/**
 * Extract the usable token from a decoded QR payload. Passes may encode either
 * the raw token string or a full URL like https://host/pass/<token>.
 */
export const extractToken = (raw: string): string => {
  const value = raw.trim();
  if (!value) return "";
  try {
    const url = new URL(value);
    const fromQuery = url.searchParams.get("token");
    if (fromQuery) return fromQuery;
    const match = url.pathname.match(/\/pass\/([^/]+)/);
    if (match) return decodeURIComponent(match[1]);
  } catch {
    // Not a URL — treat as a raw token.
  }
  return value;
};

type QrScannerProps = {
  onDecode: (token: string) => void;
  /** Pause decoding (e.g. while showing a result) to avoid rapid re-scans. */
  paused?: boolean;
};

export default function QrScanner({ onDecode, paused = false }: QrScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);
  const lastScanRef = useRef<{ value: string; at: number }>({ value: "", at: 0 });

  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState<string>("");
  const [active, setActive] = useState(false);
  const [error, setError] = useState("");

  const stop = () => {
    controlsRef.current?.stop();
    controlsRef.current = null;
    setActive(false);
  };

  const start = async (preferredDeviceId?: string) => {
    setError("");
    if (!readerRef.current) readerRef.current = new BrowserMultiFormatReader();
    const reader = readerRef.current;

    try {
      // Prompt for permission and enumerate cameras (labels need permission).
      const videoInputs = await BrowserMultiFormatReader.listVideoInputDevices();
      setDevices(videoInputs);

      const back = videoInputs.find((d) => /back|rear|environment/i.test(d.label));
      const chosen = preferredDeviceId || deviceId || back?.deviceId || videoInputs[0]?.deviceId;
      if (!chosen) {
        setError("No camera found on this device.");
        return;
      }
      setDeviceId(chosen);

      controlsRef.current = await reader.decodeFromVideoDevice(
        chosen,
        videoRef.current!,
        (result) => {
          if (!result) return;
          const text = result.getText();
          const now = Date.now();
          // Debounce identical reads within 2.5s to avoid duplicate submits.
          if (text === lastScanRef.current.value && now - lastScanRef.current.at < 2500) return;
          lastScanRef.current = { value: text, at: now };
          const token = extractToken(text);
          if (token) onDecode(token);
        }
      );
      setActive(true);
    } catch (err: any) {
      if (err?.name === "NotAllowedError") {
        setError("Camera permission denied. Allow camera access, then try again.");
      } else if (err?.name === "NotFoundError") {
        setError("No camera found on this device.");
      } else {
        setError("Could not start the camera. Use manual entry below.");
      }
      setActive(false);
    }
  };

  useEffect(() => {
    return () => stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const switchCamera = () => {
    if (devices.length < 2) return;
    const index = devices.findIndex((d) => d.deviceId === deviceId);
    const nextDevice = devices[(index + 1) % devices.length];
    stop();
    start(nextDevice.deviceId);
  };

  return (
    <div className="space-y-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
        <video ref={videoRef} className="h-full w-full object-cover" muted playsInline />

        {/* Reticle */}
        {active ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className={`h-44 w-44 rounded-2xl border-2 ${paused ? "border-amber-300" : "border-white/80"}`} />
          </div>
        ) : null}

        {!active ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
            <Camera className="text-white/80" size={32} />
            <p className="max-w-xs text-sm text-white/80">
              Start the camera to scan attendee QR passes for this event.
            </p>
            <button
              type="button"
              onClick={() => start()}
              className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-slate-950"
            >
              <Camera size={16} />
              Start camera
            </button>
          </div>
        ) : null}

        {paused && active ? (
          <div className="absolute inset-x-0 bottom-0 bg-amber-500/90 py-1.5 text-center text-xs font-semibold text-amber-950">
            Paused — reviewing result
          </div>
        ) : null}
      </div>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {active ? (
          <button
            type="button"
            onClick={stop}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700"
          >
            <CameraOff size={15} />
            Stop camera
          </button>
        ) : null}
        {active && devices.length > 1 ? (
          <button
            type="button"
            onClick={switchCamera}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700"
          >
            <RefreshCw size={15} />
            Switch camera
          </button>
        ) : null}
      </div>
    </div>
  );
}
