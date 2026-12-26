/**
 * Migrations portables de missions versionnées.
 * Chaque migration est additive et idempotente ; le résultat est toujours
 * une MissionSpec conforme à la version courante (1.0.0).
 */
import { MissionSpec, MISSION_SCHEMA_VERSION } from './types';
import { validateMission } from './validate';

/** Ordre des migrations appliqué de manière séquentielle. */
const MIGRATIONS: Array<{
  from: string;
  to: string;
  /** Applicabilité: marque le résultat comme versionné. */
  apply: (doc: any) => any;
}> = [
  {
    from: '0.1.0',
    to: '1.0.0',
    apply: (doc) => ({
      ...doc,
      schemaVersion: MISSION_SCHEMA_VERSION,
      intention: {
        summary: doc.intention?.summary ?? doc.goal ?? 'Mission migrée (historique)',
        domain: doc.domain ?? 'generic',
        humanSummary: doc.intention?.humanSummary ?? doc.intention?.summary,
      },
      objectives: Array.isArray(doc.objectives) ? doc.objectives : [],
      facts: Array.isArray(doc.facts) ? doc.facts : [],
      constraints: Array.isArray(doc.constraints) ? doc.constraints : [],
      resources: Array.isArray(doc.resources) ? doc.resources : [],
      capabilities: Array.isArray(doc.capabilities) ? doc.capabilities : [],
      agents: Array.isArray(doc.agents) ? doc.agents : [],
      events: Array.isArray(doc.events) ? doc.events : [],
      decisions: Array.isArray(doc.decisions) ? doc.decisions : [],
      authorizations: Array.isArray(doc.authorizations) ? doc.authorizations : [],
      dependencies: Array.isArray(doc.dependencies) ? doc.dependencies : [],
      convergenceCriteria: doc.convergenceCriteria ?? { conditions: [], convergencePct: 0, blockers: [] },
      memory: Array.isArray(doc.memory) ? doc.memory : [],
      costs: doc.costs ?? { estimatedEur: 0, committedEur: 0, aiEur: 0, simulatedEur: 0 },
      history: Array.isArray(doc.history) ? doc.history : [],
      status: doc.status ?? 'pending',
      createdAt: doc.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }),
  },
];

/** Détecte la version du document et applique les migrations nécessaires. */
export function migrateMission(doc: any): MissionSpec {
  if (doc === null || typeof doc !== 'object') {
    throw new Error('Migration impossible : document illisible.');
  }
  let current = doc;
  let version = String(current.schemaVersion ?? '0.0.0');

  if (version === MISSION_SCHEMA_VERSION) {
    const report = validateMission(current);
    if (!report.valid) {
      // La structure est invalide — on jette l'erreur, on n'invente pas.
      throw new Error(`Document de mission ${MISSION_SCHEMA_VERSION} invalide : ${report.errors.join(' ')}`);
    }
    return current as MissionSpec;
  }

  // Applique les migrations successives selon la version du champ.
  let guard = 0;
  while (version !== MISSION_SCHEMA_VERSION && guard < 10) {
    const migration = MIGRATIONS.find((m) => m.from === version);
    if (!migration) {
      throw new Error(`Migration impossible depuis la version ${version} vers ${MISSION_SCHEMA_VERSION}.`);
    }
    current = migration.apply(current);
    version = migration.to;
    guard++;
  }
  if (version !== MISSION_SCHEMA_VERSION) {
    throw new Error(`Migration interrompue : version courante ${version}.`);
  }
  const report = validateMission(current);
  if (!report.valid) {
    throw new Error(`Mission migrée invalide : ${report.errors.join(' ')}`);
  }
  return current as MissionSpec;
}
