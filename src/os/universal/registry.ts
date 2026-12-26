import { CAPABILITY_REGISTRY, TRANSVERSAL_CAPABILITIES } from '../engine/capabilities';
import type { AgentId } from '../engine/types';
import { FAMILIES } from './families';
import type { CapabilityStatus, ContextId, FamilyId, UniversalCapability } from './types';

const AGENT_FAMILY: Record<AgentId, FamilyId> = {
  planning: 'organiser',
  invites: 'connecter',
  placement: 'organiser',
  budget: 'calculer',
  cagnotte: 'calculer',
  prestataires: 'connecter',
  contrats: 'verifier',
  logistique: 'anticiper',
  musique: 'creer',
  communication: 'creer',
  souvenirs: 'memoriser',
  securite: 'verifier',
};

const TRANSVERSAL_FAMILY: Record<string, FamilyId> = {
  anticipation_risques: 'anticiper',
  exploration_scenarios: 'simuler',
  optimisation_contraintes: 'calculer',
  protection_engagements: 'verifier',
  memorisation_preferences: 'memoriser',
  coordination_consequences: 'connecter',
  convergence_collective: 'verifier',
  autopilot_supervise: 'executer',
  genesis_composition: 'creer',
  synapse_cumulative: 'memoriser',
};

function liftStatus(status: 'operationnel' | 'simule' | 'a_connecter', permission: string): CapabilityStatus {
  if (status === 'operationnel' && permission === 'bloque') return 'indisponible';
  if (status === 'operationnel') return 'disponible';
  if (status === 'simule') return 'simulable';
  return 'integration';
}

const WEDDING_CONTEXTS: ContextId[] = ['mariage'];

/** One registry. Wedding capabilities are mapped, not duplicated. */
export function buildUniversalRegistry(): UniversalCapability[] {
  const fromWedding: UniversalCapability[] = CAPABILITY_REGISTRY.map((cap) => {
    const status = liftStatus(cap.status, cap.permissionMode);
    return {
      id: cap.id,
      name: cap.name,
      objective: cap.description,
      familyId: AGENT_FAMILY[cap.agentId],
      contextIds: WEDDING_CONTEXTS,
      inputs: cap.inputs,
      output: cap.outputs.join(', '),
      rules: cap.conditions,
      permissions: cap.requiresHumanValidation ? 'Validation humaine' : cap.permissionMode,
      dependencies: cap.dependencies,
      method: 'calcul',
      status,
      statusNote:
        status === 'disponible'
          ? 'Exécution locale déterministe sur les données du mariage.'
          : status === 'simulable'
            ? 'Résultat de démonstration. Aucun effet réel hors de la mémoire locale.'
            : status === 'integration'
              ? 'Connecteur absent. L’action n’est pas exécutée.'
              : 'Bloquée tant que le connecteur et la validation ne sont pas réels.',
      source: `capabilities.ts · ${cap.id}`,
    };
  });

  const fromTransversal: UniversalCapability[] = TRANSVERSAL_CAPABILITIES.map((cap) => ({
    id: `transversal.${cap.id}`,
    name: cap.label,
    objective: cap.description,
    familyId: TRANSVERSAL_FAMILY[cap.id] ?? 'verifier',
    contextIds: WEDDING_CONTEXTS,
    inputs: cap.reusedCapabilityIds,
    output: cap.label,
    rules: ['Réutilise les capacités élémentaires, sans second moteur.'],
    permissions: 'Selon les capacités réutilisées',
    dependencies: cap.mobilizedAgents,
    method: 'formule' as const,
    status: 'disponible' as const,
    statusNote: 'Composition des moteurs déjà testés (0 € IA).',
    source: `capabilities.ts · TRANSVERSAL · ${cap.id}`,
  }));

  const generic: UniversalCapability[] = [
    {
      id: 'universal.qualify_request',
      name: 'Qualifier une demande',
      objective: 'Classer une demande à partir des mots présents et lister ce qui manque.',
      familyId: 'comprendre',
      contextIds: ['independant', 'entreprise', 'association', 'personnel', 'mariage'],
      inputs: ['texte'],
      output: 'qualification + manques',
      rules: ['Ne complète pas les montants absents.'],
      permissions: 'Local',
      dependencies: [],
      method: 'regle',
      status: 'disponible',
      statusNote: 'Règles locales sur le texte fourni.',
      source: 'universal/journeys.ts',
    },
    {
      id: 'universal.quote_draft',
      name: 'Préparer un devis',
      objective: 'Heures × tarif, si les deux sont fournis.',
      familyId: 'calculer',
      contextIds: ['independant', 'artisanat', 'commerce'],
      inputs: ['heures', 'tarif'],
      output: 'montant HT préparé',
      rules: ['Pas de TVA certifiée.', 'Pas un document comptable opposable.'],
      permissions: 'Brouillon local',
      dependencies: ['universal.qualify_request'],
      method: 'calcul',
      status: 'disponible',
      statusNote: 'Calcul arithmétique. Pas une pièce comptable certifiée.',
      source: 'universal/journeys.ts',
    },
    {
      id: 'universal.schedule_shift',
      name: 'Décaler un planning et ses dépendances',
      objective: 'Propager un retard aux blocs qui dépendent du bloc déplacé.',
      familyId: 'organiser',
      contextIds: ['independant', 'entreprise', 'association', 'personnel', 'mariage', 'restauration'],
      inputs: ['bloc', 'deltaMinutes'],
      output: 'nouveau scénario horaire',
      rules: ['Ne modifie pas le planning source en simulation.'],
      permissions: 'Local',
      dependencies: [],
      method: 'calcul',
      status: 'disponible',
      statusNote: 'Propagation déterministe des dépendances.',
      source: 'universal/journeys.ts',
    },
    {
      id: 'universal.classify_document',
      name: 'Classer un document importé',
      objective: 'Proposer un type et extraire les montants et dates écrits dans le texte.',
      familyId: 'rechercher',
      contextIds: ['independant', 'entreprise', 'comptabilite', 'mariage', 'personnel'],
      inputs: ['texte'],
      output: 'classe hypothèse + extraits',
      rules: ['La classe reste une hypothèse tant qu’elle n’est pas confirmée.'],
      permissions: 'Local',
      dependencies: [],
      method: 'regle',
      status: 'disponible',
      statusNote: 'Motifs textuels. Pas d’OCR distant.',
      source: 'universal/journeys.ts',
    },
    {
      id: 'universal.match_skills',
      name: 'Relier un besoin à des compétences',
      objective: 'Comparer les mots du besoin aux compétences enregistrées de la personne.',
      familyId: 'connecter',
      contextIds: ['independant', 'entreprise', 'association', 'personnel', 'rh'],
      inputs: ['besoin', 'compétences'],
      output: 'compétences pertinentes',
      rules: ['Ne propose que des compétences déjà enregistrées.'],
      permissions: 'Lecture des compétences autorisée dans l’espace',
      dependencies: [],
      method: 'regle',
      status: 'disponible',
      statusNote: 'Intersection de mots. Pas de recommandation externe.',
      source: 'universal/journeys.ts',
    },
    {
      id: 'universal.fill_template',
      name: 'Préparer un document personnalisé',
      objective: 'Remplir un modèle avec les champs connus et marquer les trous.',
      familyId: 'creer',
      contextIds: ['independant', 'mariage', 'association', 'personnel', 'entreprise'],
      inputs: ['modèle', 'champs'],
      output: 'brouillon',
      rules: ['Les jetons inconnus restent visibles.'],
      permissions: 'Brouillon. Pas d’envoi.',
      dependencies: [],
      method: 'regle',
      status: 'disponible',
      statusNote: 'Substitution de champs. L’IA générative n’est pas appelée.',
      source: 'universal/journeys.ts',
    },
    {
      id: 'universal.account_prep',
      name: 'Préparation comptable',
      objective: 'Ranger un montant, une échéance et une pièce. Ne produit pas d’écriture certifiée.',
      familyId: 'calculer',
      contextIds: ['comptabilite', 'independant', 'entreprise'],
      inputs: ['montant', 'échéance', 'pièce'],
      output: 'fiche de préparation',
      rules: ['Pas de conformité fiscale certifiée.', 'Expertise requise avant toute déclaration.'],
      permissions: 'Préparation uniquement',
      dependencies: ['universal.classify_document'],
      method: 'calcul',
      status: 'integration',
      statusNote: 'Préparation locale seulement. Aucun logiciel comptable n’est connecté.',
      source: 'universal/journeys.ts',
    },
    {
      id: 'universal.payment',
      name: 'Paiement',
      objective: 'Encaisser.',
      familyId: 'executer',
      contextIds: ['mariage', 'independant', 'commerce'],
      inputs: ['montant'],
      output: 'reçu',
      rules: ['Interdit sans connecteur et validation.'],
      permissions: 'Bloqué',
      dependencies: [],
      method: 'evenement',
      status: 'indisponible',
      statusNote: 'Aucun prestataire de paiement n’est configuré.',
      source: 'services/connectors.ts',
    },
    {
      id: 'universal.signature',
      name: 'Signature',
      objective: 'Signer un document.',
      familyId: 'executer',
      contextIds: ['mariage', 'entreprise', 'independant'],
      inputs: ['document'],
      output: 'preuve',
      rules: ['Interdit sans connecteur eIDAS et validation.'],
      permissions: 'Bloqué',
      dependencies: [],
      method: 'evenement',
      status: 'indisponible',
      statusNote: 'Aucun connecteur de signature n’est configuré.',
      source: 'services/connectors.ts',
    },
    {
      id: 'universal.generative',
      name: 'Rédaction générative',
      objective: 'Produire un texte qui n’est pas une substitution de champs.',
      familyId: 'creer',
      contextIds: ['mariage', 'independant', 'entreprise', 'personnel'],
      inputs: ['intention'],
      output: 'texte',
      rules: ['Réservé aux tâches qui ne peuvent pas être une règle.'],
      permissions: 'Non appelé',
      dependencies: [],
      method: 'ia_generative',
      status: 'integration',
      statusNote: 'Aucun service d’IA générative n’est configuré dans cette capsule.',
      source: 'services/aiClient.ts',
    },
  ];

  return [...fromWedding, ...fromTransversal, ...generic];
}

export function capabilitiesForContext(contextId: ContextId): UniversalCapability[] {
  return buildUniversalRegistry().filter((c) => c.contextIds.includes(contextId));
}

export function statusLabel(status: CapabilityStatus): string {
  switch (status) {
    case 'disponible':
      return 'Disponible';
    case 'simulable':
      return 'Simulable';
    case 'integration':
      return 'À intégrer';
    case 'indisponible':
      return 'Non disponible';
  }
}

export const FAMILY_IDS = FAMILIES.map((f) => f.id);
