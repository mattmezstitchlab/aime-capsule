import { MissionSpec, MissionValidationReport, MISSION_SCHEMA_VERSION } from './types';

/**
 * Validation structurelle d'un objet MissionSpec.
 * C'est la garde-fou principale de l'import : si le document ne passe pas,
 * il ne peut jamais être rechargé.
 */
export function validateMission(spec: unknown): MissionValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (typeof spec !== 'object' || spec === null) {
    return { valid: false, errors: ['Document de mission illisible (non-objet).'], warnings };
  }
  const s = spec as Record<string, unknown>;

  // --- Champs obligatoires de structure ---
  if (s.schemaVersion !== MISSION_SCHEMA_VERSION) {
    errors.push(`schemaVersion inattendu (${String(s.schemaVersion)}) — attendu ${MISSION_SCHEMA_VERSION}.`);
  }
  if (typeof s.id !== 'string' || s.id.trim().length === 0) errors.push('id manquant.');
  if (typeof s.projectId !== 'string' || s.projectId.trim().length === 0) errors.push('projectId manquant.');
  if (s.domain !== 'wedding' && s.domain !== 'generic') errors.push('domain manquant ou invalide.');

  const intention = s.intention as Record<string, unknown> | undefined;
  if (!intention || typeof intention.summary !== 'string' || intention.summary.trim().length === 0) {
    errors.push('intention.summary manquant.');
  }

  // --- Tableau de listes, non-vides si non vide mais cohérentes ---
  const listCheck = (key: string, allowed?: string[]) => {
    const v = s[key];
    if (!Array.isArray(v)) {
      errors.push(`${key} doit être un tableau.`);
      return;
    }
    if (v.length === 0) {
      warnings.push(`${key} est vide — mission sans éléments.`);
      return;
    }
    for (const item of v) {
      if (typeof item !== 'object' || item === null) {
        errors.push(`entrée${allowed ? ` (${allowed.join('|')})` : ''} illisible dans ${key}`);
      }
    }
  };

  listCheck('objectives');
  listCheck('facts');
  listCheck('constraints');
  listCheck('resources');
  listCheck('authorizations');
  listCheck('decisions');
  listCheck('memory');
  listCheck('dependencies');
  listCheck('history');

  if (!Array.isArray(s.capabilities)) errors.push('capabilities doit être un tableau.');
  if (!Array.isArray(s.agents)) errors.push('agents doit être un tableau.');
  if (!Array.isArray(s.events)) errors.push('events doit être un tableau.');

  // --- Coûts et convergence ---
  const costs = s.costs as Record<string, unknown> | undefined;
  if (!costs || typeof costs !== 'object') {
    errors.push('costs manquant.');
  } else {
    for (const key of ['estimatedEur', 'committedEur', 'aiEur', 'simulatedEur'] as const) {
      const v = costs[key];
      if (typeof v !== 'number' || Number.isNaN(v) || v < 0) errors.push(`costs.${key} invalide.`);
    }
  }

  const conv = s.convergenceCriteria as Record<string, unknown> | undefined;
  if (!conv || typeof conv !== 'object') {
    errors.push('convergenceCriteria manquant.');
  } else {
    if (!Array.isArray(conv.conditions)) errors.push('convergenceCriteria.conditions doit être un tableau.');
    const pct = conv.convergencePct;
    if (typeof pct !== 'number' || pct < 0 || pct > 100) errors.push('convergenceCriteria.convergencePct invalide (0..100).');
    if (!Array.isArray(conv.blockers)) errors.push('convergenceCriteria.blockers doit être un tableau.');
  }

  const status = s.status;
  if (!['pending', 'active', 'blocked', 'converged', 'closed'].includes(String(status))) {
    errors.push(`status invalide (${String(status)}).`);
  }

  // Statutts non valides
  if (status === 'converged' && Array.isArray((conv?.conditions) ?? []) && (conv?.conditions as string[]).length === 0) {
    warnings.push('Mission marquée convergée sans conditions.');
  }

  return { valid: errors.length === 0, errors, warnings };
}

export function assertValidMission(spec: MissionSpec): MissionSpec {
  const report = validateMission(spec);
  if (!report.valid) {
    throw new Error(`Mission invalide : ${report.errors.join(' ')}`);
  }
  return spec;
}
