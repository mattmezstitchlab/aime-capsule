import { useMemo, useState } from 'react';
import {
  FileDown,
  ShieldCheck,
  MapPin,
  Info,
  ArrowRight,
  History,
} from 'lucide-react';
import { MissionSpec, MissionStatus } from '../engine/mission/types';
import { exportMissionJSON } from '../engine/mission/serialize';

interface MissionPanelProps {
  mission: MissionSpec | null;
  onExport: (missionJson: string, name: string) => void;
  onFeedback: (message: string | null) => void;
}

const STATUS_LABEL: Record<MissionStatus, string> = {
  pending: 'En attente',
  active: 'Active',
  blocked: 'Bloquée',
  converged: 'Convergée',
  closed: 'Clôturée',
};

const STATUS_CLASS: Record<MissionStatus, string> = {
  pending: 'text-[var(--text-secondary)]',
  active: 'text-[#0E7C6B] dark:text-[#61E9C8]',
  blocked: 'text-[#D97706] dark:text-[#FBBF24]',
  converged: 'text-[#0E7C6B] dark:text-[#61E9C8]',
  closed: 'text-[var(--text-muted)]',
};

/**
 * AIME — Mission portability summary.
 * Display of the derived mission spec (portable, versioned, deterministic) and
 * its JSON export. Nothing here invents data: it is a pure projection of the
 * live snapshot via the wedding adapter.
 */
export function MissionPanel({ mission, onExport, onFeedback }: MissionPanelProps) {
  const [error, setError] = useState<string | null>(null);

  const blockersCount = useMemo(() => {
    if (!mission) return 0;
    return mission.convergenceCriteria?.blockers?.length ?? 0;
  }, [mission]);

  const pct = useMemo(() => {
    if (!mission) return 0;
    return Math.round(mission.convergenceCriteria?.convergencePct ?? 0);
  }, [mission]);

  const handleExport = () => {
    if (!mission) return;
    setError(null);
    try {
      const json = exportMissionJSON(mission);
      onExport(json, mission.projectId);
      onFeedback(`Mission exportée — ${mission.projectId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec de l’export.');
      onFeedback(null);
    }
  };

  // Les 4 questions du panneau d'information (langage humain universel)
  const questions = [
    { icon: MapPin, q: 'Où en suis-je ?', a: mission ? `${mission.status} — ${pct}% de convergence` : 'Non démarré' },
    { icon: Info, q: 'Que dois-je savoir ?', a: mission ? `${mission.objectives.length} objectif(s) · ${blockersCount} bloqueur(s)` : 'Aucune donnée' },
    { icon: ArrowRight, q: 'Que puis-je faire ?', a: mission ? 'Exporter la mission ou vérifier les autorisations' : 'Commencer un projet' },
    { icon: History, q: 'Qu’est-ce qui a été fait ?', a: mission ? `Version v${mission.schemaVersion}` : 'Rien pour le moment' },
  ];

  if (!mission) {
    return (
      <section aria-label="Informations du projet" className="border-t border-[var(--border-subtle)] pt-3">
        <p className="text-[11px] font-semibold text-[var(--text-muted)]">Informations du projet</p>
        <p className="mt-1 text-[11px] text-[var(--text-muted)]">Aucune mission dérivée du projet actif.</p>
      </section>
    );
  }

  return (
    <section aria-label="Informations du projet" className="border-t border-[var(--border-subtle)] pt-3 space-y-2">
      {/* 4 questions — langage humain (pictogramme, titre court, info essentielle) */}
      <div className="grid grid-cols-2 gap-1.5">
        {questions.map(({ icon: Icon, q, a }) => (
          <div key={q} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-2 py-1.5">
            <p className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              <Icon className="h-3 w-3" aria-hidden="true" />
              {q}
            </p>
            <p className="mt-0.5 text-[11px] font-semibold leading-snug text-[var(--text-primary)]">{a}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold text-[var(--text-muted)]">Informations du projet</p>
        <span className={`text-[10px] font-semibold ${STATUS_CLASS[mission.status]}`}>
          {STATUS_LABEL[mission.status]}
        </span>
      </div>
      <p className="text-[11px] leading-snug text-[var(--text-secondary)]">{mission.intention.humanSummary}</p>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-2 py-2">
          <p className="text-lg font-bold text-[var(--text-primary)]">{pct}%</p>
          <p className="text-[9px] uppercase tracking-wide text-[var(--text-muted)]">Accord</p>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-2 py-2">
          <p className="text-lg font-bold text-[var(--text-primary)]">{mission.objectives.length}</p>
          <p className="text-[9px] uppercase tracking-wide text-[var(--text-muted)]">Objectifs</p>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-2 py-2">
          <p className="text-lg font-bold text-[var(--text-primary)]">{blockersCount}</p>
          <p className="text-[9px] uppercase tracking-wide text-[var(--text-muted)]">Bloqueurs</p>
        </div>
      </div>

      <p className="text-[10px] leading-snug text-[var(--text-muted)]">
        Version v{mission.schemaVersion} · {mission.authorizations.length} autorisation(s)
        {(() => {
          const bloque = mission.authorizations.filter((a) => a.mode === 'bloque').length;
          return bloque > 0 ? ` · ${bloque} strictement bloqué(e)(s)` : '';
        })()}
        {' · '}0 € IA
      </p>

      <button
        type="button"
        onClick={handleExport}
        className="aime-focus-ring inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:opacity-90"
      >
        <FileDown className="h-4 w-4" />
        Exporter la mission (.json)
      </button>

      {error && (
        <p role="alert" className="rounded-lg border border-[#DC3545]/40 bg-[#DC3545]/10 px-3 py-2 text-[11px] font-medium text-[#DC3545] dark:text-[#FB7185]">
          {error}
        </p>
      )}

      <p className="text-[10px] leading-snug text-[var(--text-muted)]">
        <ShieldCheck className="mr-1 inline h-3 w-3 align-[-2px]" aria-hidden="true" />
        Portable et versionné — cohérent avec la mémoire .aime chiffrée.
      </p>
    </section>
  );
}
