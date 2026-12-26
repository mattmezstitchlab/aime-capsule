/** Universal layer types. Wedding engines stay the source of truth. */

export type FamilyId =
  | 'observer'
  | 'comprendre'
  | 'rechercher'
  | 'connecter'
  | 'organiser'
  | 'calculer'
  | 'anticiper'
  | 'simuler'
  | 'verifier'
  | 'executer'
  | 'creer'
  | 'memoriser';

export type CapabilityStatus = 'disponible' | 'simulable' | 'integration' | 'indisponible';

export type EpistemicKind = 'fait' | 'hypothese' | 'proposition' | 'simulation' | 'action_confirmee';

export type MemoryScope = 'personnelle' | 'collective' | 'publique';

export type ContextId =
  | 'mariage'
  | 'independant'
  | 'entreprise'
  | 'association'
  | 'personnel'
  | 'comptabilite'
  | 'artisanat'
  | 'immobilier'
  | 'restauration'
  | 'commerce'
  | 'agriculture'
  | 'rh';

export type ContextReadiness = 'operationnel' | 'partiel' | 'prepare';

export interface FamilyDef {
  id: FamilyId;
  index: number;
  name: string;
  mission: string;
  inputs: string[];
  outputs: string[];
  /** Existing engines reused — not a second runtime. */
  engines: string[];
  permissions: string;
  dependencies: FamilyId[];
  success: string;
}

export interface UniversalCapability {
  id: string;
  name: string;
  objective: string;
  familyId: FamilyId;
  contextIds: ContextId[];
  inputs: string[];
  output: string;
  rules: string[];
  permissions: string;
  dependencies: string[];
  method: 'regle' | 'calcul' | 'evenement' | 'formule' | 'ia_generative';
  status: CapabilityStatus;
  /** Honest reason when not fully operational. */
  statusNote: string;
  source: string;
}

export interface ContextConfig {
  id: ContextId;
  name: string;
  readiness: ContextReadiness;
  summary: string;
  /** Instruments shown on the radial for this context — not the whole fleet. */
  instruments: string[];
  roles: string[];
  objectives: string[];
  rules: string[];
  /** Regulatory note. Never claim certified compliance. */
  compliance: string | null;
}

export interface PersonSkill {
  id: string;
  label: string;
  source: string;
}

export interface PersonDocument {
  id: string;
  title: string;
  kind: 'note' | 'devis' | 'contrat' | 'planning' | 'autre';
  text: string;
  scope: MemoryScope;
  /** Spaces allowed to read this document. Empty = personal only. */
  shareWithSpaceIds: string[];
  version: number;
}

export interface MemoryEntry {
  id: string;
  scope: MemoryScope;
  spaceId: string | null;
  kind: EpistemicKind;
  text: string;
  source: string;
  at: string;
  revoked: boolean;
}

export interface PersonCapsule {
  id: string;
  displayName: string;
  /** Demo records are never presented as a real person. */
  simulated: boolean;
  preferences: string[];
  skills: PersonSkill[];
  documents: PersonDocument[];
  memory: MemoryEntry[];
}

export interface SpaceMember {
  personId: string;
  role: string;
  /** What this space may read from the person. */
  canRead: Array<'identite' | 'competences' | 'documents_partages' | 'preferences'>;
}

export interface CollectiveFact {
  id: string;
  kind: EpistemicKind;
  text: string;
  source: string;
  at: string;
}

export interface WorkBlock {
  id: string;
  label: string;
  startMinutes: number;
  durationMinutes: number;
  dependsOn: string[];
}

export interface ServiceRequest {
  id: string;
  client: string;
  need: string;
  hours: number | null;
  rateEur: number | null;
  status: 'brouillon' | 'qualifie' | 'proposition' | 'devis_prepare' | 'planifie';
}

export interface CollectiveSpace {
  id: string;
  contextId: ContextId;
  name: string;
  simulated: boolean;
  members: SpaceMember[];
  objectives: string[];
  facts: CollectiveFact[];
  requests: ServiceRequest[];
  blocks: WorkBlock[];
  /** Pointer to the wedding project store. Identity is NOT copied into it. */
  weddingProjectId: string | null;
}

export interface PhaseTrace {
  familyId: FamilyId;
  label: string;
  detail: string;
  source: string;
  status: 'ok' | 'skipped' | 'blocked' | 'needs_human';
}

export interface MeasureReport {
  tasksAutomated: number;
  reentriesAvoided: number;
  errorsDetected: number;
  decisionsPrepared: number;
  /** Wall time of this local cycle, measured. */
  durationMs: number;
  /** Never invented. Always null until a measured baseline exists. */
  timeSavedMinutes: null;
  timeSavedNote: string;
}

export interface CircleResult {
  id: string;
  objective: string;
  contextId: ContextId;
  mode: 'simulate' | 'apply_reversible';
  epistemic: EpistemicKind;
  phases: PhaseTrace[];
  mobilized: FamilyId[];
  missing: string[];
  conflicts: string[];
  decisions: Array<{ title: string; why: string }>;
  logs: string[];
  applied: boolean;
  /** Present only after a reversible live pass. The caller must persist it. */
  commitNote: string | null;
  measure: MeasureReport;
  idempotencyKey: string;
  stoppedReason: string;
  formulaId: string | null;
}
