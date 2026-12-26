/**
 * AIME — Protocole universel de mission (versionné, portable)
 * ========================================================
 * Separation progressive des moteurs des règles spécifiques au mariage.
 * Ce module ne contient AUCUNE règle métier : il définit uniquement le
 * modèle de mission portable sur lequel les moteurs s'appuient.
 * Toute règle de domaine (wedding, emploi, projet, etc.) vit dans un
 * adaptateur séparé.
 */

export const MISSION_SCHEMA_VERSION = '1.0.0' as const;

export type MissionDomain = 'wedding' | 'generic';

export type MissionStatus =
  | 'pending'
  | 'active'
  | 'blocked'
  | 'converged'
  | 'closed';

export interface MissionIntention {
  /** Texte libre 0..500 — ce que la mission doit accomplir. */
  summary: string;
  /** Identifiant de domaine qui gouverne l'interprétation (ex. 'wedding'). */
  domain: MissionDomain;
  /** Exposé au supervisant humain. */
  humanSummary?: string;
}

export type MissionObjectiveKind =
  | 'standard'
  | 'quality'
  | 'constraint'
  | 'deadline'
  | 'finance';

export interface MissionObjective {
  id: string;
  label: string;
  kind: MissionObjectiveKind;
  /** Indication mesurable (ex. '< 100% budget', '0 conflit'). */
  metricHint?: string;
  /** 0..100 — progression déterministe. */
  progressPct: number;
}

export interface MissionFact {
  id: string;
  label: string;
  /** 'fact' = connu, 'forecast' = projection, 'hypothesis' = hypothèse non validée. */
  epistemic: 'fact' | 'forecast' | 'hypothesis';
  source: string;
  validatedAt?: string;
}

export interface MissionConstraint {
  id: string;
  label: string;
  /** 'hard' interdit la violation, 'soft' déclenche une alerte. */
  severity: 'hard' | 'soft';
  source: string;
  valueHint?: string;
}

export interface MissionResource {
  id: string;
  label: string;
  /** Quantité si mesurable, sinon description. */
  amountHint?: string;
  /** Contrat borné — non supposé. */
  source: string;
}

export interface MissionAuthorization {
  id: string;
  /** Action verbale (ex. 'send_external', 'sign_contract'). */
  action: string;
  /** 'auto' | 'validation' | 'bloque' — jamais 'auto' pour une action sensible. */
  mode: 'auto' | 'validation' | 'bloque';
  reason: string;
}

export interface MissionDecision {
  id: string;
  /** Portée de la décision (domaine / agent / mission). */
  scope: string;
  title: string;
  rationale: string;
  /** Exposé au journal des décisions. */
  createdAt: string;
  /** Provenance: 'user' | 'system' | 'simulation' | 'gemini' | 'autopilot' | 'convergence'. */
  origin: 'user' | 'system' | 'simulation' | 'gemini' | 'autopilot' | 'convergence';
  /** Si présent, lit la valeur "avant" → "après". */
  beforeValue?: string;
  afterValue?: string;
}

export interface MissionMemoryRef {
  id: string;
  /** Référence vers une entrée mémoire persistée (id local unique). */
  ref: string;
  label: string;
  updatedAt: string;
}

export interface MissionCost {
  /** Coût total estimé en EUR (0 pour le noyau déterministe). */
  estimatedEur: number;
  /** Coûts réellement engagés (0 à l'état initial). */
  committedEur: number;
  /** Coût IA utilisé (0 sauf si IA explicitement appelée). */
  aiEur: number;
  /** Coût simulé éventuel. */
  simulatedEur: number;
}

export interface MissionHistoryEntry {
  id: string;
  at: string;
  kind: 'created' | 'updated' | 'validated' | 'blocked' | 'converged' | 'closed';
  note: string;
  origin: 'user' | 'system' | 'autopilot' | 'convergence' | 'genesis' | 'jumeau' | 'jour_j';
}

export interface MissionConvergenceCriteria {
  /** Conditions pour déclarer la mission convergée. */
  conditions: string[];
  /** Indicateur 0..100 de convergence déterministe. */
  convergencePct: number;
  /** Critères bloquants — do not converge below. */
  blockers: string[];
}

export interface MissionSpec {
  /** Version du schéma de mission portable. */
  schemaVersion: typeof MISSION_SCHEMA_VERSION;
  /** Identifiant stable de la mission. */
  id: string;
  /** Projet auquel la mission appartient (isolé). */
  projectId: string;
  /** Domaine gouvernant l'interprétation. */
  domain: MissionDomain;
  /** Intentions — texte + human summary. */
  intention: MissionIntention;
  /** Objectifs mesurables. */
  objectives: MissionObjective[];
  /** Faits/validés. */
  facts: MissionFact[];
  /** Contraintes. */
  constraints: MissionConstraint[];
  /** Ressources. */
  resources: MissionResource[];
  /** Capacités métier (ids stables). */
  capabilities: string[];
  /** Agents / acteurs impliqués (ids). */
  agents: string[];
  /** Événements suivis (ids). */
  events: string[];
  /** Décisions journalisées. */
  decisions: MissionDecision[];
  /** Autorisations. */
  authorizations: MissionAuthorization[];
  /** Dépendances entre missions (ids). */
  dependencies: string[];
  /** Critères de convergence. */
  convergenceCriteria: MissionConvergenceCriteria;
  /** Références mémoire. */
  memory: MissionMemoryRef[];
  /** Coûts. */
  costs: MissionCost;
  /** Historique temporel. */
  history: MissionHistoryEntry[];
  /** Dates. */
  createdAt: string;
  updatedAt: string;
  /** Statut global. */
  status: MissionStatus;
}

/** Validation a posteriori — strict. */
export interface MissionValidationReport {
  valid: boolean;
  errors: string[];
  warnings: string[];
}
