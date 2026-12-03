"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { eventAlt, isEventLive } from "@/lib/event";
import { romeNow } from "@/lib/time";
import type { EventSettings } from "@/lib/types";
import { IconClose, IconZoom, IconZoomOut } from "../Icons";

export type EventLang = "it" | "en";

/** Window event that opens the poster popup again (sent by the bar at the top of the site). */
export const OPEN_EVENT = "prometeo:open-event";
export const openEventPoster = () => dispatchEvent(new Event(OPEN_EVENT));

export const EVENT_TEXT = {
  it: {
    label: "Evento",
    enlarge: "Ingrandisci",
    tapToEnlarge: "Tocca per ingrandire",
    open: "Ingrandisci la locandina",
    close: "Chiudi",
    book: "Prenota un tavolo",
    howTo: "Pizzica con due dita o tocca due volte per ingrandire",
    zoomIn: "Ingrandisci",
    zoomOut: "Riduci",
    posterFor: "Locandina",
    seePoster: "Guarda la locandina",
  },
  en: {
    label: "Event",
    enlarge: "Enlarge",
    tapToEnlarge: "Tap to enlarge",
    open: "Enlarge the poster",
    close: "Close",
    book: "Book a table",
    howTo: "Pinch with two fingers or double-tap to zoom",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    posterFor: "Poster",
    seePoster: "See the poster",
  },
} as const;

/**
 * Pages are cached, so whether the event is on today is decided here, in the browser,
 * with the date in Rome. Until then (and on the server) it is "not shown".
 */
const noSubscribe = () => () => {};
export function useEventLive(event: EventSettings) {
  const today = useSyncExternalStore(noSubscribe, () => romeNow().date, () => "");
  return today !== "" && isEventLive(event, today);
}

/** Locks the page behind a dialog, closes it with Escape and gives focus back at the end (unless the caller moves it itself). */
export function useDialog(open: boolean, onClose: () => void, returnFocus = true) {
  useEffect(() => {
    if (!open) return;
    const from = document.activeElement as HTMLElement | null;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      removeEventListener("keydown", onKey);
      if (returnFocus) from?.focus?.();
    };
  }, [open, onClose, returnFocus]);
}

/** Small pill on the poster: says out loud that it can be enlarged. */
export function ZoomHint({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`pointer-events-none absolute flex min-h-9 items-center gap-1.5 bg-black/75 px-3 text-xs font-semibold text-cream ${className}`}>
      <IconZoom className="h-4 w-4 text-gold" /> {text}
    </span>
  );
}

const MAX_ZOOM = 5;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/**
 * The poster full screen, to read the small print: pinch with two fingers, double tap,
 * the + and − buttons, drag to move around. 1× fits the whole poster in the screen.
 */
export function EventLightbox({ event, lang, onClose }: { event: EventSettings; lang: EventLang; onClose: () => void }) {
  const t = EVENT_TEXT[lang];
  const box = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [fit, setFit] = useState<{ w: number; h: number } | null>(null);
  const [ratio, setRatio] = useState(0);
  const [hintGone, setHintGone] = useState(false);
  const pending = useRef<{ left: number; top: number } | null>(null);
  const zoomRef = useRef(1);

  useDialog(true, onClose);

  // the size of the poster at 1×: all of it inside the screen
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || !ratio) return;
    const measure = () => {
      const w = Math.min(el.clientWidth, el.clientHeight * ratio);
      setFit({ w, h: w / ratio });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ratio]);

  // after a zoom, keep the point under the fingers where it was
  useLayoutEffect(() => {
    const el = box.current;
    if (el && pending.current) {
      el.scrollLeft = pending.current.left;
      el.scrollTop = pending.current.top;
      pending.current = null;
    }
  }, [zoom]);

  useEffect(() => {
    const id = setTimeout(() => setHintGone(true), 5000);
    return () => clearTimeout(id);
  }, []);

  /** Zoom to `next` keeping the screen point (fx, fy) — relative to the box — still. */
  const zoomTo = useCallback((next: number, fx?: number, fy?: number) => {
    const el = box.current;
    const k = clamp(next, 1, MAX_ZOOM);
    const old = zoomRef.current;
    if (!el || k === old) return;
    const x = fx ?? el.clientWidth / 2;
    const y = fy ?? el.clientHeight / 2;
    const f = k / old;
    pending.current = k === 1 ? { left: 0, top: 0 } : { left: (el.scrollLeft + x) * f - x, top: (el.scrollTop + y) * f - y };
    zoomRef.current = k;
    setZoom(k);
    setHintGone(true);
  }, []);

  // pointers: one finger or the mouse moves around, two fingers pinch, two taps zoom
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d: number; z: number } | null>(null);
  const moved = useRef(0);
  const lastTap = useRef<{ t: number; x: number; y: number } | null>(null);
  const local = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const down = (e: React.PointerEvent) => {
    box.current?.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved.current = 0;
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: zoomRef.current };
    }
  };
  const move = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const cur = { x: e.clientX, y: e.clientY };
    pointers.current.set(e.pointerId, cur);
    const el = box.current!;
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      const r = el.getBoundingClientRect();
      zoomTo((pinch.current.z * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.current.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
      moved.current = 99;
    } else if (pointers.current.size === 1) {
      moved.current += Math.abs(cur.x - prev.x) + Math.abs(cur.y - prev.y);
      el.scrollLeft -= cur.x - prev.x;
      el.scrollTop -= cur.y - prev.y;
    }
  };
  const up = (e: React.PointerEvent) => {
    const had = pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (!had || moved.current > 8 || pointers.current.size > 0) return;
    // a tap
    const { x, y } = local(e);
    const now = Date.now();
    const last = lastTap.current;
    if (last && now - last.t < 320 && Math.hypot(x - last.x, y - last.y) < 30) {
      lastTap.current = null;
      zoomTo(zoomRef.current > 1.2 ? 1 : 2.5, x, y);
    } else {
      lastTap.current = { t: now, x, y };
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "+" || e.key === "=") zoomTo(zoomRef.current * 1.5);
    else if (e.key === "-") zoomTo(zoomRef.current / 1.5);
    else if (e.key === "0") zoomTo(1);
  };

  const w = fit ? fit.w * zoom : 0;
  const h = fit ? fit.h * zoom : 0;
  const btn = "grid h-12 w-12 cursor-pointer place-items-center bg-black/75 text-cream transition-colors hover:bg-black disabled:cursor-default disabled:opacity-35";

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${t.posterFor}${event.title ? `: ${event.title}` : ""}`}
      className="fixed inset-0 z-[70] bg-black/95"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div
        ref={box}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="absolute inset-0 overflow-auto overscroll-contain outline-none [touch-action:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ cursor: zoom > 1 ? "grab" : "zoom-in" }}
      >
        {/* centred while smaller than the screen, scrollable once bigger */}
        <div className="grid min-h-full min-w-full place-items-center" style={fit ? { width: w, height: h, minWidth: "100%", minHeight: "100%" } : undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the original file, at full resolution, to read the small print */}
          <img
            src={event.image_url}
            alt={eventAlt(event, lang)}
            draggable={false}
            onLoad={(e) => setRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)}
            className="select-none"
            style={fit ? { width: w, height: h, maxWidth: "none" } : { maxWidth: "100%", maxHeight: "100dvh", visibility: "hidden" }}
          />
        </div>
      </div>

      <AnimatePresence>
        {!hintGone && fit && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute left-1/2 top-[calc(env(safe-area-inset-top)+0.75rem)] w-[calc(100%-7rem)] max-w-sm -translate-x-1/2 bg-black/80 px-4 py-2.5 text-center text-sm font-semibold text-cream"
          >
            {t.howTo}
          </motion.p>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={onClose}
        aria-label={t.close}
        autoFocus
        className={`${btn} absolute right-[max(0.75rem,env(safe-area-inset-right))] top-[calc(env(safe-area-inset-top)+0.75rem)]`}
      >
        <IconClose className="h-6 w-6" />
      </button>

      <div className="absolute bottom-[calc(env(safe-area-inset-bottom)+1rem)] left-1/2 flex -translate-x-1/2 items-center gap-px">
        <button type="button" className={btn} aria-label={t.zoomOut} disabled={zoom <= 1} onClick={() => zoomTo(zoom / 1.6)}>
          <IconZoomOut className="h-6 w-6" />
        </button>
        <span className="grid h-12 min-w-16 place-items-center bg-black/75 px-2 text-sm font-semibold tabular-nums text-cream" aria-live="polite">
          {Math.round(zoom * 100)}%
        </span>
        <button type="button" className={btn} aria-label={t.zoomIn} disabled={zoom >= MAX_ZOOM} onClick={() => zoomTo(zoom * 1.6)}>
          <IconZoom className="h-6 w-6" />
        </button>
      </div>
    </motion.div>
  );
}
