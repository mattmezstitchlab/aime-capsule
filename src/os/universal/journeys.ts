import type { PersonCapsule, ServiceRequest, WorkBlock } from './types';

export interface JourneyStep {
  id: string;
  family: string;
  label: string;
  detail: string;
  source: string;
  status: 'ok' | 'blocked' | 'needs_human';
}

export interface JourneyOutcome {
  id: string;
  title: string;
  epistemic: 'simulation' | 'proposition';
  steps: JourneyStep[];
  missing: string[];
  reusedFields: string[];
  numbers: Array<{ label: string; value: string; formula: string }>;
  draft: string | null;
  conflicts: string[];
}

const NEED_WORDS: Array<{ tag: string; words: string[] }> = [
  { tag: 'réception', words: ['mariage', 'reception', 'réception', 'invité', 'invite', 'traiteur'] },
  { tag: 'prestation', words: ['prestation', 'concert', 'cours', 'mission', 'atelier', 'set'] },
  { tag: 'document', words: ['devis', 'contrat', 'facture', 'échéance', 'echeance'] },
  { tag: 'planning', words: ['planning', 'horaire', 'retard', 'calendrier'] },
];

export function qualifyText(text: string): { tags: string[]; missing: string[] } {
  const norm = text.toLowerCase();
  const tags = NEED_WORDS.filter((n) => n.words.some((w) => norm.includes(w))).map((n) => n.tag);
  const missing: string[] = [];
  if (!/\d/.test(text)) missing.push('Aucune quantité chiffrée dans le texte.');
  if (tags.length === 0) missing.push('Le besoin n’entre dans aucun parcours connu.');
  return { tags, missing };
}

export function quoteFromRequest(request: Pick<ServiceRequest, 'client' | 'need' | 'hours' | 'rateEur'>): JourneyOutcome {
  const missing: string[] = [];
  const reused: string[] = [];
  if (request.client.trim()) reused.push('client');
  else missing.push('Nom du client');
  if (request.need.trim()) reused.push('besoin');
  else missing.push('Besoin');
  if (request.hours == null) missing.push('Heures');
  if (request.rateEur == null) missing.push('Tarif horaire');

  const hours = request.hours;
  const rate = request.rateEur;
  const amount = hours != null && rate != null ? Math.round(hours * rate * 100) / 100 : null;
  const numbers =
    amount != null && hours != null && rate != null
      ? [
          {
            label: 'Montant préparé',
            value: `${amount.toLocaleString('fr-FR')} €`,
            formula: `${hours} h × ${rate} €/h`,
          },
        ]
      : [];

  return {
    id: 'journey-quote',
    title: 'Demande → qualification → devis préparé',
    epistemic: 'proposition',
    steps: [
      {
        id: 'q1',
        family: 'comprendre',
        label: 'Qualification',
        detail: qualifyText(request.need).tags.join(', ') || 'Besoin non classé',
        source: 'universal.qualify_request',
        status: 'ok',
      },
      {
        id: 'q2',
        family: 'calculer',
        label: 'Chiffrage',
        detail: amount != null ? numbers[0].formula : 'Calcul non lancé : donnée manquante.',
        source: 'universal.quote_draft',
        status: amount != null ? 'ok' : 'blocked',
      },
      {
        id: 'q3',
        family: 'creer',
        label: 'Devis préparé',
        detail: 'Brouillon local. Pas une facture, pas un envoi.',
        source: 'universal.fill_template',
        status: amount != null ? 'needs_human' : 'blocked',
      },
    ],
    missing,
    reusedFields: reused,
    numbers,
    draft:
      amount != null
        ? `Préparation pour ${request.client || '—'}\n${request.need}\n${numbers[0].formula} = ${numbers[0].value}\nStatut : brouillon, non envoyé, non certifié.`
        : null,
    conflicts: [],
  };
}

export function shiftBlocks(blocks: WorkBlock[], blockId: string, delta: number): JourneyOutcome {
  const source = blocks.find((b) => b.id === blockId);
  if (!source) {
    return {
      id: 'journey-shift',
      title: 'Planning + retard',
      epistemic: 'simulation',
      steps: [
        {
          id: 's0',
          family: 'observer',
          label: 'Bloc introuvable',
          detail: blockId,
          source: 'espace.blocs',
          status: 'blocked',
        },
      ],
      missing: ['Bloc'],
      reusedFields: [],
      numbers: [],
      draft: null,
      conflicts: ['Bloc absent du planning de l’espace.'],
    };
  }
  const moved = new Set<string>();
  const queue = [source.id];
  while (queue.length) {
    const id = queue.shift()!;
    if (moved.has(id)) continue;
    moved.add(id);
    for (const b of blocks) {
      if (b.dependsOn.includes(id)) queue.push(b.id);
    }
  }
  const lines = blocks
    .filter((b) => moved.has(b.id))
    .map((b) => {
      const start = b.startMinutes + delta;
      return `${b.label} : ${fmt(b.startMinutes)} → ${fmt(start)}`;
    });
  return {
    id: 'journey-shift',
    title: 'Retard propagé aux dépendances',
    epistemic: 'simulation',
    steps: [
      {
        id: 's1',
        family: 'observer',
        label: 'Retard constaté',
        detail: `${source.label} +${delta} min`,
        source: 'espace.blocs',
        status: 'ok',
      },
      {
        id: 's2',
        family: 'simuler',
        label: 'Scénario',
        detail: lines.join(' · '),
        source: 'universal.schedule_shift',
        status: 'ok',
      },
    ],
    missing: [],
    reusedFields: ['planning'],
    numbers: [{ label: 'Blocs touchés', value: String(moved.size), formula: 'fermeture transitive des dépendances' }],
    draft: lines.join('\n'),
    conflicts: [],
  };
}

export function classifyDocument(text: string): JourneyOutcome {
  const norm = text.toLowerCase();
  const kind = norm.includes('contrat')
    ? 'contrat'
    : norm.includes('devis')
      ? 'devis'
      : norm.includes('facture')
        ? 'facture'
        : norm.includes('menu')
          ? 'menu'
          : norm.includes('planning') || norm.includes('horaire')
            ? 'planning'
            : 'autre';
  const amounts = [...text.matchAll(/(\d[\d\s]{0,8})\s*(?:€|euros?)/gi)].map((m) => m[0].replace(/\s+/g, ' ').trim());
  const dates = [...text.matchAll(/\b(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})\b/g)].map((m) => m[1]);
  const missing: string[] = [];
  if (amounts.length === 0) missing.push('Montant');
  if (dates.length === 0) missing.push('Date ou échéance');
  return {
    id: 'journey-doc',
    title: 'Import → extraction → classement',
    epistemic: 'simulation',
    steps: [
      {
        id: 'd1',
        family: 'rechercher',
        label: 'Extraction',
        detail: `Montants : ${amounts.join(', ') || 'aucun'} · Dates : ${dates.join(', ') || 'aucune'}`,
        source: 'texte importé',
        status: 'ok',
      },
      {
        id: 'd2',
        family: 'verifier',
        label: 'Classe proposée',
        detail: `Hypothèse : ${kind}. À confirmer.`,
        source: 'universal.classify_document',
        status: 'needs_human',
      },
    ],
    missing,
    reusedFields: ['texte'],
    numbers: amounts.map((a) => ({ label: 'Montant lu', value: a, formula: 'motif « nombre + € »' })),
    draft: null,
    conflicts: kind === 'facture' ? ['Une facture lue ici n’est pas une écriture comptable.'] : [],
  };
}

export function matchSkills(need: string, person: PersonCapsule, allowed: boolean): JourneyOutcome {
  if (!allowed) {
    return {
      id: 'journey-skills',
      title: 'Besoin → compétences',
      epistemic: 'proposition',
      steps: [
        {
          id: 'k0',
          family: 'rechercher',
          label: 'Accès refusé',
          detail: 'Les compétences ne sont pas partagées avec cet espace.',
          source: 'identité',
          status: 'blocked',
        },
      ],
      missing: [],
      reusedFields: [],
      numbers: [],
      draft: null,
      conflicts: ['Permission compétences absente.'],
    };
  }
  const words = need
    .toLowerCase()
    .split(/[^a-zà-ÿ0-9]+/i)
    .filter((w) => w.length > 3);
  const hits = person.skills.filter((s) => words.some((w) => s.label.toLowerCase().includes(w)));
  return {
    id: 'journey-skills',
    title: 'Besoin → compétences enregistrées',
    epistemic: 'proposition',
    steps: [
      {
        id: 'k1',
        family: 'connecter',
        label: hits.length ? 'Compétences mobilisables' : 'Aucune compétence correspondante',
        detail: hits.map((h) => h.label).join(', ') || 'Rien dans la mémoire personnelle ne correspond.',
        source: 'personne.compétences',
        status: 'ok',
      },
    ],
    missing: hits.length ? [] : ['Compétence correspondante'],
    reusedFields: ['compétences'],
    numbers: [{ label: 'Correspondances', value: String(hits.length), formula: 'mots du besoin ∩ libellés enregistrés' }],
    draft: null,
    conflicts: [],
  };
}

export function fillTemplate(template: string, fields: Record<string, string>): JourneyOutcome {
  const missing: string[] = [];
  const reused: string[] = [];
  const draft = template.replace(/\{\{\s*([a-z0-9_]+)\s*\}\}/gi, (_, key: string) => {
    const value = fields[key];
    if (value && value.trim()) {
      reused.push(key);
      return value.trim();
    }
    missing.push(key);
    return `{{${key}}}`;
  });
  return {
    id: 'journey-template',
    title: 'Modèle + données connues',
    epistemic: 'proposition',
    steps: [
      {
        id: 't1',
        family: 'creer',
        label: 'Brouillon',
        detail: missing.length ? `Trous : ${missing.join(', ')}` : 'Tous les champs connus sont placés.',
        source: 'universal.fill_template',
        status: missing.length ? 'needs_human' : 'ok',
      },
    ],
    missing,
    reusedFields: reused,
    numbers: [],
    draft,
    conflicts: [],
  };
}

export function receptionBudget(guests: number, menuEur: number): JourneyOutcome {
  if (!(guests > 0) || !(menuEur > 0)) {
    return {
      id: 'journey-reception',
      title: 'Invités + menu',
      epistemic: 'simulation',
      steps: [
        {
          id: 'r0',
          family: 'verifier',
          label: 'Données insuffisantes',
          detail: 'Invités confirmés et tarif menu requis.',
          source: 'calcul',
          status: 'blocked',
        },
      ],
      missing: [!(guests > 0) ? 'Invités' : '', !(menuEur > 0) ? 'Tarif menu' : ''].filter(Boolean),
      reusedFields: [],
      numbers: [],
      draft: null,
      conflicts: [],
    };
  }
  const total = guests * menuEur;
  return {
    id: 'journey-reception',
    title: 'Invités × tarif menu',
    epistemic: 'simulation',
    steps: [
      {
        id: 'r1',
        family: 'calculer',
        label: 'Budget réception',
        detail: `${guests} × ${menuEur} €`,
        source: 'calculations',
        status: 'ok',
      },
    ],
    missing: [],
    reusedFields: ['invités', 'tarif'],
    numbers: [{ label: 'Total repas', value: `${total.toLocaleString('fr-FR')} €`, formula: `${guests} × ${menuEur} €` }],
    draft: null,
    conflicts: [],
  };
}

function fmt(mins: number): string {
  const m = ((mins % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
