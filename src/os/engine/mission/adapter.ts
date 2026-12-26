/**
 * Adapter domaine "wedding" — séparation progressive entre moteurs génériques
 * et règles spécifiques au mariage. Ce fichier est le SEUL endroit où l'on
 * traduit un snapshot de mariage en MissionSpec portable.
 */
import { computeBudgetTotals, computeCagnotteTotals, computeContractTotals, computeGuestStats } from '../calculations';
import { EngineSnapshot, WeddingDataState } from '../types';
import { MissionAuthorization, MissionDecision, MissionFact, MissionSpec, MissionObjective } from './types';
import { MISSION_SCHEMA_VERSION } from './types';

function nowISO(): string {
  return new Date().toISOString();
}

function newFacts(w: WeddingDataState): MissionFact[] {
  const g = computeGuestStats(w);
  const b = computeBudgetTotals(w);
  const k = computeContractTotals(w);
  const c = computeCagnotteTotals(w);
  return [
    {
      id: 'fact-guests',
      label: `${g.confirmed} confirmé(s) / ${g.pending} en attente / ${g.declined} décliné(s)`,
      epistemic: 'fact',
      source: 'wedding.guests',
      validatedAt: nowISO(),
    },
    {
      id: 'fact-budget',
      label: `${b.actual.toLocaleString('fr-FR')} € engagé(s) / ${b.cap.toLocaleString('fr-FR')} € plafond`,
      epistemic: 'fact',
      source: 'wedding.budget',
      validatedAt: nowISO(),
    },
    {
      id: 'fact-contracts',
      label: `${k.signed}/${k.total} contrat(s) signé(s)`,
      epistemic: 'fact',
      source: 'wedding.contracts',
      validatedAt: nowISO(),
    },
    {
      id: 'fact-cagnotte',
      label: `${c.confirmed.toLocaleString('fr-FR')} € confirmé(s) / objectif ${c.target.toLocaleString('fr-FR')} €`,
      epistemic: 'forecast',
      source: 'wedding.contributions',
    },
  ];
}

function newObjectives(w: WeddingDataState): MissionObjective[] {
  const econ = computeBudgetTotals(w);
  const cap = econ.cap > 0 ? Math.min(100, Math.round((econ.actual / econ.cap) * 100)) : 0;
  const g = computeGuestStats(w);
  const seatPct = g.confirmed > 0 ? Math.round((g.seated / g.confirmed) * 100) : 100;
  return [
    {
      id: 'obj-budget',
      label: 'Respecter le plafond budgétaire',
      kind: 'finance',
      metricHint: `${econ.actual.toLocaleString('fr-FR')} € engagé(s)`,
      progressPct: cap >= 100 ? 100 : Math.max(0, 100 - cap),
    },
    {
      id: 'obj-guests',
      label: 'Placer tous les invités confirmés',
      kind: 'constraint',
      metricHint: `${g.seated}/${g.confirmed} placés`,
      progressPct: seatPct,
    },
    {
      id: 'obj-contracts',
      label: 'Sécuriser les contrats (signature humaine)',
      kind: 'deadline',
      metricHint: `${computeContractTotals(w).signed}/${computeContractTotals(w).total}`,
      progressPct: Math.round((computeContractTotals(w).signed / Math.max(1, computeContractTotals(w).total)) * 100),
    },
  ];
}

function newAuthorizations(): MissionAuthorization[] {
  return [
    {
      id: 'auth-payment',
      action: 'allocate_funds',
      mode: 'validation',
      reason: 'Toute allocation financière exige une validation humaine.',
    },
    {
      id: 'auth-external-message',
      action: 'notify_vendor',
      mode: 'validation',
      reason: 'Aucun envoi externe sans brouillon validé.',
    },
    {
      id: 'auth-contract',
      action: 'sign_contract',
      mode: 'bloque',
      reason: 'Signature contractuelle strictement bloquée sans accord humain.',
    },
  ];
}

function newDecisions(snapshot: EngineSnapshot): MissionDecision[] {
  const out: MissionDecision[] = [];
  for (const ev of snapshot.events.slice(0, 10)) {
    out.push({
      id: `decision-${ev.id}`,
      scope: ev.phase,
      title: ev.message.slice(0, 90),
      rationale: ev.message,
      createdAt: ev.timestamp,
      origin: ev.source === 'user' ? 'user' : ev.source === 'ai' ? 'gemini' : 'system',
    });
  }
  for (const v of snapshot.validations.slice(0, 5)) {
    out.push({
      id: `decision-${v.id}`,
      scope: 'validation',
      title: v.title,
      rationale: v.description,
      createdAt: v.createdAt,
      origin: 'user',
    });
  }
  return out;
}

/**
 * Construit une MissionSpec équivalente au snapshot de mariage.
 * 100% déterministe (0 € IA) — ne fabrique aucune donnée.
 */
export function missionFromWeddingSnapshot(
  snapshot: EngineSnapshot,
  projectId: string,
  options?: { intentionSummary?: string }
): MissionSpec {
  const w = snapshot.wedding;
  const agentIds = Object.values(snapshot.agents)
    .filter((a) => a.state !== 'idle' && a.state !== 'ready')
    .map((a) => a.id);
  const events = snapshot.events.map((e) => e.id).slice(0, 12);
  const costs = {
    estimatedEur: computeBudgetTotals(w).planned,
    committedEur: computeBudgetTotals(w).actual,
    aiEur: 0,
    simulatedEur: snapshot.totalSimulatedCostEur,
  };
  return {
    schemaVersion: MISSION_SCHEMA_VERSION,
    id: `mission-${projectId}`,
    projectId,
    domain: 'wedding',
    intention: {
      summary: options?.intentionSummary ?? `Réussir le mariage de ${w.profile.coupleNames}`,
      domain: 'wedding',
      humanSummary: `${w.profile.coupleNames} · ${w.profile.dateLabel} · ${w.profile.venue} · ${w.profile.expectedGuests} invités`,
    },
    objectives: newObjectives(w),
    facts: newFacts(w),
    constraints: [
      {
        id: 'con-budget-cap',
        label: `Plafond budgétaire : ${w.profile.budgetCap.toLocaleString('fr-FR')} €`,
        severity: 'hard',
        source: 'wedding.profile',
        valueHint: String(w.profile.budgetCap),
      },
      {
        id: 'con-contracts-signed',
        label: 'Aucune modification de contrat signé',
        severity: 'hard',
        source: 'security',
      },
      {
        id: 'con-external-blocked',
        label: 'Aucun envoi externe sans validation',
        severity: 'hard',
        source: 'security',
      },
    ],
    resources: [
      { id: 'res-budget', label: `Budget plafonné ${w.profile.budgetCap.toLocaleString('fr-FR')} €`, source: 'wedding.profile' },
      { id: 'res-tables', label: `${w.tables.length} tables`, source: 'wedding.tables' },
      { id: 'res-vendors', label: `${w.vendors.length} prestataire(s)`, source: 'wedding.vendors' },
    ],
    capabilities: [
      'genesis.composition',
      'jour_j.verification',
      'convergence.search',
      'autopilot.cycle',
      'synapse.capitalize',
    ],
    agents: agentIds.length > 0 ? agentIds : Object.keys(snapshot.agents),
    events,
    decisions: newDecisions(snapshot),
    authorizations: newAuthorizations(),
    dependencies: [],
    convergenceCriteria: {
      conditions: ['Conventions confirmées', 'Aucune erreur contractuelle', 'Aucune tâche en attente de validation'],
      convergencePct: 100 - snapshot.validations.filter((v) => v.status === 'pending').length * 25,
      blockers: [],
    },
    memory: [
      { id: 'mem-profile', ref: 'wedding.profile', label: `${w.profile.coupleNames}`, updatedAt: nowISO() },
      { id: 'mem-budget', ref: 'wedding.budget', label: 'Budget', updatedAt: nowISO() },
    ],
    costs,
    history: [
      { id: 'hist-create', at: nowISO(), kind: 'created', note: 'Mission déduite du snapshot.', origin: 'system' },
    ],
    createdAt: nowISO(),
    updatedAt: nowISO(),
    status: 'active',
  };
}
