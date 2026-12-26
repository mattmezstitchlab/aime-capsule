/**
 * Portabilité stricte d'une mission — sérialisation JSON stable et
 * désérialisation validée (aucune donnée secrète n'est jamais sérialisée).
 */
import { migrateMission } from './migrate';
import { MissionSpec, MISSION_SCHEMA_VERSION } from './types';
import { validateMission } from './validate';

export function exportMissionJSON(spec: MissionSpec): string {
  const report = validateMission(spec);
  if (!report.valid) {
    throw new Error(`Mission non exportable : ${report.errors.join(' ')}`);
  }
  // Ne jamais sérialiser de secrets techniques : la mission ne les possède jamais.
  return JSON.stringify(spec, null, 2);
}

/** Import validé — migration automatique entre versions + validation stricte. */
export function importMissionJSON(raw: string): MissionSpec {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Import de mission impossible : JSON illisible.');
  }
  const migrated = migrateMission(parsed);
  const report = validateMission(migrated);
  if (!report.valid) {
    throw new Error(`Mission importée invalide : ${report.errors.join(' ')}`);
  }
  if (migrated.schemaVersion !== MISSION_SCHEMA_VERSION) {
    throw new Error('Import de mission impossible : version incompatible.');
  }
  return migrated;
}
