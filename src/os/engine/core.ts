/**
 * AIME — Common Core utilities (shared determinism & identity helpers)
 * ======================================================================
 * Single source of truth for time / id helpers used across engines.
 * Strictly local, zero Gemini, zero network. Engine code must import from
 * here rather than redeclare local copies — so a single policy change
 * (e.g. forced UTC for reproducibility) propagates everywhere.
 */
import type { WeddingDataState } from './types';

/** Current wall-clock label (HH:MM local time). Used for UI logs only — never for legal dates. */
export function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Wall-clock date in ISO YYYY-MM-DD (host local). */
export function nowISODate(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Milliseconds since process/page start when available, otherwise wall-clock. */
export function nowMs(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

/** Round a elapsed ms span to centisecond precision with a 0.01 floor. */
export function roundMs(start: number): number {
  return Math.max(0.01, Math.round((nowMs() - start) * 100) / 100);
}

/** Short unique id (not cryptographic, UI logs only). */
export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/** Deep-clone of the single source of truth so simulators never touch live state. */
export function cloneWeddingState(wedding: WeddingDataState): WeddingDataState {
  return JSON.parse(JSON.stringify(wedding)) as WeddingDataState;
}

/** Thin re-export wrapper so callers can rely on the canonical signature. */
export function cloneSnapshotWedding(wedding: WeddingDataState): WeddingDataState {
  return cloneWeddingState(wedding);
}
