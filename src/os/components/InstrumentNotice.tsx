/**
 * AIME — Notice contextuelle d'instrument
 * ========================================
 * Le mode d'emploi d'un instrument : schéma/repères numérotés, légende
 * synthétique, explication en langage courant, alternative textuelle,
 * et bouton d'export papier. Au clic sur un numéro ou sa légende,
 * met en évidence l'élément correspondant.
 */
import { useState } from 'react';
import { PrintButton } from '../design/document';

export interface NoticeMarker {
  /** 1-based number shown on the schematic */
  n: number;
  /** Short label (for the legend) */
  label: string;
  /** One-line description in plain language */
  description: string;
  /** What the element does */
  role: string;
}

export interface NoticeColor {
  hex: string;
  label: string;
  meaning: string;
}

export interface InstrumentNoticeProps {
  instrument: string;
  /** Keyword for the print section footer */
  version?: string;
  markers: NoticeMarker[];
  /** Renders the SVG with a given active marker (0 = inactive) */
  buildSchematic: (active: number | null) => React.ReactNode;
  alt: string;
  /** Plain-language paragraph */
  explanation: string;
  /** Optional semantic color legend */
  colors?: NoticeColor[];
  /** Optional extra block (capsule explanation, concrete examples) */
  children?: React.ReactNode;
}

export function InstrumentNotice({ instrument, markers, buildSchematic, alt, explanation, colors, children }: InstrumentNoticeProps) {
  const [active, setActive] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--text-muted)]">
          Notice — {instrument}
        </p>
        <PrintButton />
      </div>

      {/* Schéma réel à repères numérotés */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-4 print:border-0 print:bg-white">
        <div className="mx-auto max-w-lg print:max-w-none">{buildSchematic(active)}</div>
        <p className="mt-3 text-center text-[11px] leading-relaxed text-[var(--text-muted)]">
          Schéma indicatif — proportionnel à la géométrie officielle, non à l'échelle.
          <br />Sélectionnez un numéro ci-dessous pour mettre en évidence.
        </p>
      </div>

      <ol className="grid gap-2 sm:grid-cols-2">
        {markers.map((m) => {
          const isActive = active === m.n;
          return (
            <li key={m.n}>
              <button
                type="button"
                onClick={() => setActive(isActive ? null : m.n)}
                aria-pressed={isActive}
                aria-label={`Repère ${m.n} — ${m.label}`}
                className={`aime-focus-ring flex w-full items-start gap-3 rounded-xl border px-3 py-3 text-left transition ${
                  isActive
                    ? 'border-[#50BFFF] bg-[#50BFFF]/10'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-solid)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span
                  className={`inline-flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    isActive ? 'bg-[#50BFFF] text-[#0B1320]' : 'bg-[var(--surface-muted)] text-[var(--text-primary)]'
                  }`}
                  aria-hidden="true"
                >
                  {m.n}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-[var(--text-primary)]">{m.label}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-[var(--text-secondary)]">{m.description}</span>
                  <span className="mt-0.5 block text-[10px] uppercase tracking-widest text-[var(--text-muted)]">{m.role}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {colors && colors.length > 0 && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">Signification des couleurs</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {colors.map((c) => (
              <li key={c.hex} className="flex items-center gap-2.5">
                <span className="h-5 w-5 flex-shrink-0 rounded-md border border-[var(--border-subtle)]" style={{ backgroundColor: c.hex }} aria-hidden="true" />
                <span className="text-xs text-[var(--text-secondary)]">
                  <span className="font-semibold text-[var(--text-primary)]">{c.label}</span> — {c.meaning}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{explanation}</p>

      {children}

      {/* Altération textuelle */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">Alternative textuelle</p>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{alt}</p>
      </div>
    </div>
  );
}
