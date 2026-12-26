import { createInitialFormulas } from '../data/initialFormulas';
import { createInitialSnapshot } from '../data/demoWedding';
import { executeFormula } from '../engine/formulaEngine';
import { runAutopilotCycle } from '../engine/autopilotEngine';
import { simulateChange } from '../engine/consequenceSimulator';
import { buildCollectiveMemoryReport } from '../engine/collectiveMemory';
import { computeBudgetSavingsPlan, computeGuestStats, formatEur } from '../engine/calculations';
import { roundMs, nowMs } from '../engine/core';
import { runCirclePlus } from './circlePlus';
import { classifyDocument, fillTemplate, matchSkills, quoteFromRequest, receptionBudget, shiftBlocks } from './journeys';
import { seedPerson, seedSpaces } from './seed';
import type { MeasureReport } from './types';

export interface ExampleRun {
  id: string;
  index: number;
  title: string;
  keptFrom: string;
  epistemic: string;
  lines: string[];
  measure: MeasureReport;
}

const NOTE =
  'Aucun gain de temps n’est estimé : il n’existe pas de mesure de référence sur le terrain. Seule la durée du cycle local est mesurée.';

function measure(start: number, partial: Partial<MeasureReport>): MeasureReport {
  return {
    tasksAutomated: partial.tasksAutomated ?? 0,
    reentriesAvoided: partial.reentriesAvoided ?? 0,
    errorsDetected: partial.errorsDetected ?? 0,
    decisionsPrepared: partial.decisionsPrepared ?? 0,
    durationMs: roundMs(start),
    timeSavedMinutes: null,
    timeSavedNote: NOTE,
  };
}

/** Twenty demonstrations. The first nine are the existing formula library, executed, not described. */
export function listExampleTitles(): Array<{ id: string; index: number; title: string; keptFrom: string }> {
  const formulas = createInitialFormulas();
  const head = formulas.map((f, i) => ({
    id: f.id,
    index: i + 1,
    title: f.name,
    keptFrom: 'Bibliothèque de formules existante',
  }));
  const tail = [
    ['ex-autopilot', 'Suivi automatique du mariage pilote', 'autopilotEngine'],
    ['ex-plus10', 'Et si +10 invités', 'consequenceSimulator'],
    ['ex-savings', 'Plan d’économie 2 000 €', 'calculations'],
    ['ex-memory', 'Rapport de mémoire collective', 'collectiveMemory'],
    ['ex-circle', 'Objectif : un invité se désiste', 'CIRCLE +'],
    ['ex-quote', 'Demande client → devis préparé', 'Parcours indépendant'],
    ['ex-reception', 'Invités × menu', 'Calcul réception'],
    ['ex-skills', 'Besoin → compétences', 'Identité partagée'],
    ['ex-doc', 'Import de document', 'Classement local'],
    ['ex-shift', 'Retard et dépendances', 'Planning'],
    ['ex-letter', 'Document personnalisé', 'Modèle + préférences'],
  ].map(([id, title, keptFrom], i) => ({ id, index: head.length + i + 1, title, keptFrom }));
  return [...head, ...tail];
}

export function runExample(id: string): ExampleRun {
  const start = nowMs();
  const titles = listExampleTitles();
  const meta = titles.find((t) => t.id === id) ?? titles[0];
  const snap = createInitialSnapshot();
  const formulas = createInitialFormulas();
  const formula = formulas.find((f) => f.id === id);

  if (formula) {
    const out = executeFormula(snap, formula, 'simulate');
    const human = formula.steps.filter((s) => s.requiresHumanValidation).length;
    return {
      ...meta,
      epistemic: 'simulation',
      lines: [
        out.logs.join(' · ') || 'Simulation sans journal.',
        `Source : ${formula.id}. Aucune donnée du mariage n’est modifiée.`,
        formula.verificationRule,
      ],
      measure: measure(start, {
        tasksAutomated: out.logs.length,
        reentriesAvoided: formula.steps.length,
        decisionsPrepared: human,
      }),
    };
  }

  if (id === 'ex-autopilot') {
    const out = runAutopilotCycle(snap, { triggerLabel: 'exemple-flotte', formulas });
    return {
      ...meta,
      epistemic: 'simulation',
      lines: [
        `${out.actionsExecuted} action(s) interne(s) proposée(s).`,
        `Agents : ${out.mobilizedAgents.join(', ') || 'aucun'}.`,
        out.entry.summary ?? 'Cycle autopilot terminé.',
        'Source : autopilotEngine. Les actions externes restent bloquées.',
      ],
      measure: measure(start, {
        tasksAutomated: out.actionsExecuted,
        decisionsPrepared: out.entry.phases?.filter((p) => p.phase === 'Agir').length ?? 0,
        reentriesAvoided: 3,
      }),
    };
  }

  if (id === 'ex-plus10') {
    const cmp = simulateChange(snap.wedding, 'add_10_guests');
    return {
      ...meta,
      epistemic: 'simulation',
      lines: [
        cmp.subtitle,
        ...cmp.dimensions.map((d) => `${d.dimension} : ${d.currentValue} → ${d.proposedValue}`),
        'Source : simulateChange. Le mariage vivant n’est pas modifié.',
      ],
      measure: measure(start, { tasksAutomated: cmp.dimensions.length, reentriesAvoided: 2 }),
    };
  }

  if (id === 'ex-savings') {
    const plan = computeBudgetSavingsPlan(snap.wedding, 2000);
    return {
      ...meta,
      epistemic: 'proposition',
      lines: [
        `Économie projetée ${formatEur(plan.totalSaving)} pour une cible de 2 000 €.`,
        ...plan.suggestions.map((s) => `${s.item} : ${formatEur(s.saving)}`),
        'Source : computeBudgetSavingsPlan. Pistes, pas des décisions.',
      ],
      measure: measure(start, {
        tasksAutomated: plan.suggestions.length,
        decisionsPrepared: plan.suggestions.length,
      }),
    };
  }

  if (id === 'ex-memory') {
    const report = buildCollectiveMemoryReport(snap);
    return {
      ...meta,
      epistemic: 'fait',
      lines: [
        `${report.records.length} enregistrement(s), ${report.issues.length} tension(s).`,
        ...report.issues.slice(0, 4).map((i) => `${i.kind} : ${i.title}`),
        'Source : buildCollectiveMemoryReport. Lecture seule.',
      ],
      measure: measure(start, { errorsDetected: report.issues.length, reentriesAvoided: 1 }),
    };
  }

  if (id === 'ex-circle') {
    const circle = runCirclePlus({
      objective: 'Un invité se désiste',
      contextId: 'mariage',
      mode: 'simulate',
      snapshot: snap,
      formulas,
    });
    return {
      ...meta,
      epistemic: circle.epistemic,
      lines: [
        ...circle.phases.map((p) => `${p.label} — ${p.detail}`),
        circle.stoppedReason,
      ],
      measure: circle.measure,
    };
  }

  if (id === 'ex-quote') {
    const out = quoteFromRequest({
      client: 'Atelier Nord',
      need: 'Prestation saxophone, cocktail',
      hours: 3,
      rateEur: 280,
    });
    return {
      ...meta,
      epistemic: out.epistemic,
      lines: [out.draft ?? 'Pas de brouillon.', ...out.numbers.map((n) => `${n.label} = ${n.value} (${n.formula})`)],
      measure: measure(start, {
        tasksAutomated: out.steps.filter((s) => s.status === 'ok').length,
        reentriesAvoided: out.reusedFields.length,
        decisionsPrepared: out.steps.filter((s) => s.status === 'needs_human').length,
        errorsDetected: out.missing.length,
      }),
    };
  }

  if (id === 'ex-reception') {
    const g = computeGuestStats(snap.wedding);
    const out = receptionBudget(g.confirmed, snap.wedding.profile.cateringPerGuest);
    return {
      ...meta,
      epistemic: out.epistemic,
      lines: out.numbers.map((n) => `${n.label} : ${n.value} · ${n.formula}`),
      measure: measure(start, { tasksAutomated: 1, reentriesAvoided: 2 }),
    };
  }

  if (id === 'ex-skills') {
    const person = seedPerson();
    const space = seedSpaces()[1];
    const allowed = space.members.some((m) => m.personId === person.id && m.canRead.includes('competences'));
    const out = matchSkills('saxophone cocktail musique', person, allowed);
    return {
      ...meta,
      epistemic: out.epistemic,
      lines: out.steps.map((s) => s.detail),
      measure: measure(start, { tasksAutomated: 1, reentriesAvoided: out.reusedFields.length }),
    };
  }

  if (id === 'ex-doc') {
    const out = classifyDocument('Devis traiteur 4 800 € échéance 12/03/2027. Menu assis.');
    return {
      ...meta,
      epistemic: 'hypothese',
      lines: [...out.steps.map((s) => s.detail), ...out.conflicts],
      measure: measure(start, {
        tasksAutomated: 1,
        errorsDetected: out.missing.length,
        decisionsPrepared: 1,
        reentriesAvoided: 1,
      }),
    };
  }

  if (id === 'ex-shift') {
    const blocks = seedSpaces()[1].blocks;
    const out = shiftBlocks(blocks, blocks[0]?.id ?? '', 20);
    return {
      ...meta,
      epistemic: out.epistemic,
      lines: [out.draft ?? 'Aucun scénario.', ...out.numbers.map((n) => `${n.label} : ${n.value}`)],
      measure: measure(start, { tasksAutomated: 1, reentriesAvoided: 1 }),
    };
  }

  const person = seedPerson();
  const out = fillTemplate('Bonjour {{client}}, {{prenom}} propose {{offre}} selon la préférence « {{preference}} ».', {
    client: 'Atelier Nord',
    prenom: person.displayName.split(' ')[0] ?? person.displayName,
    offre: 'une prestation',
    preference: person.preferences[0] ?? '',
  });
  return {
    ...meta,
    epistemic: out.epistemic,
    lines: [out.draft ?? '', out.missing.length ? `Manque : ${out.missing.join(', ')}` : 'Champs complets.'],
    measure: measure(start, {
      tasksAutomated: 1,
      reentriesAvoided: out.reusedFields.length,
      decisionsPrepared: out.missing.length ? 1 : 0,
    }),
  };
}
