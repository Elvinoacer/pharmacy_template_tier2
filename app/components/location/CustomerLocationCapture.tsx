"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { CheckCircle2, Crosshair, Loader2, MapPin } from "lucide-react";
import {
  saveCustomerLocationAction,
  type GeolocationActionState,
} from "@/app/actions/geolocation";

const initial: GeolocationActionState = {};

export default function CustomerLocationCapture() {
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [capturedAt, setCapturedAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [state, saveAction, pending] = useActionState(saveCustomerLocationAction, initial);

  const useCurrentLocation = () => {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError("Location is not available in this browser. You can skip this or try another browser.");
      return;
    }

    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude: lat, longitude: lng, accuracy: accuracyMeters } = position.coords;
        const timestamp = new Date(position.timestamp || Date.now()).toISOString();
        setLatitude(lat.toFixed(7));
        setLongitude(lng.toFixed(7));
        setAccuracy(Number.isFinite(accuracyMeters) ? accuracyMeters : null);
        setCapturedAt(timestamp);
        setBusy(false);

        requestAnimationFrame(() => {
          const form = formRef.current;
          if (!form) return;
          const data = new FormData(form);
          data.set("latitude", lat.toString());
          data.set("longitude", lng.toString());
          data.set("accuracyMeters", String(accuracyMeters));
          data.set("capturedAt", timestamp);
          startTransition(() => saveAction(data));
        });
      },
      (error) => {
        setBusy(false);
        setGeoError(
          error.code === error.PERMISSION_DENIED
            ? "Location permission was denied. You can allow it in your browser settings and try again."
            : error.code === error.TIMEOUT
              ? "Location lookup timed out. Try again with GPS enabled."
              : "Could not read your location. Try again when location services are available.",
        );
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    );
  };

  const message = state.error || geoError;

  return (
    <section className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--elev-1)] sm:p-5" aria-labelledby="customer-location-title">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-soft)] text-[var(--brand-primary)]">
          <MapPin className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="customer-location-title" className="text-sm font-semibold text-[var(--text-primary)]">
            Find pharmacies near you
          </h2>
          <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">
            Share your current location to help Afyvia show nearby pharmacies and improve location-aware services. Your browser will ask for permission first.
          </p>
        </div>
      </div>

      {message && (
        <p className="mt-3 rounded-[var(--radius-md)] border border-[var(--status-danger)]/35 bg-[var(--status-danger-soft)] px-3 py-2.5 text-xs leading-5 text-[var(--status-danger)]" role="alert">
          {message}
        </p>
      )}
      {state.success && !message && (
        <p className="mt-3 flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--status-success)]/35 bg-[var(--status-success-soft)] px-3 py-2.5 text-xs leading-5 text-[var(--status-success)]" role="status">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.success}</span>
        </p>
      )}

      <form ref={formRef} action={saveAction} className="mt-4 space-y-3">
        <input type="hidden" name="latitude" value={latitude} />
        <input type="hidden" name="longitude" value={longitude} />
        <input type="hidden" name="accuracyMeters" value={accuracy ?? ""} />
        <input type="hidden" name="capturedAt" value={capturedAt} />

        <button
          type="button"
          onClick={useCurrentLocation}
          disabled={busy || pending}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-4 py-3 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {busy || pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Crosshair className="h-4 w-4" aria-hidden="true" />}
          {busy ? "Finding your location…" : pending ? "Saving location…" : "Use my current location"}
        </button>

        <p className="text-xs leading-5 text-[var(--text-tertiary)]">
          Location sharing is optional. You can continue without it and add or update your location later from your profile.
        </p>
      </form>
    </section>
  );
}
