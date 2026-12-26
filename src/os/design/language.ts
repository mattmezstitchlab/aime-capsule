/**
 * AIME — Dictionnaire humain partagé
 * ===================================
 * Remplacement des termes techniques par du langage courant grand public.
 * Le code et la documentation restent en français technique ; l'interface et
 * le contenu éditorial parlent à la famille, aux enfants, aux parents, aux
 * grands-parents, aux professionnels et aux personnes éloignées du numérique.
 *
 * Utilisation :
 *   import { L } from '../design/language';
 *   → L.capsule.ai, L.capsule.me…
 */
export const L = {
  // Interface globale
  capsule: {
    ai: 'AI',
    composer: 'Composer',
    me: 'ME',
    aiMeaning: 'AI — Comprendre',
    composerMeaning: '+ — Composer',
    meMeaning: 'ME — Maîtriser',
    aiHelp: 'AI aide à comprendre les situations, reformuler des intentions et anticiper les conséquences.',
    composerHelp:
      '+ ouvre la composition : exprimer une intention, créer, importer ou ajouter une pièce à votre projet.',
    meHelp:
      'ME représente votre espace personnel : projets, mémoire, décisions, sauvegardes et droits. Vous gardez la main.',
    install: 'Capsule AIME — trois commandes au même niveau',
  },
  // Panneaux d'informations
  panels: {
    le_order: [
      'Un pictogramme reconnaissable',
      'Un titre court',
      'Une information essentielle, grande et lisible',
      'Les décisions qui nécessitent votre attention',
      'Les actions possibles',
    ],
    questions: [
      'Où en suis-je ?',
      'Que dois-je savoir ?',
      'Que puis-je faire ?',
      'Qu’est-ce qui a déjà été fait ?',
    ],
    detail: 'Détails techniques',
    about: 'À propos',
    real: 'Réel',
    proposed: 'Proposé',
    estimated: 'Estimé',
    simulated: 'Simulé',
  },
  // Moteurs et rôles
  engines: {
    genesis: 'Composer mon projet',
    jumeau: 'Et si…',
    convergence: 'Trouver une solution',
    autopilot: 'Suivi automatique',
    synapse: 'Apprendre de ce qui a été fait',
    jour_j: 'Jour J',
    memory: 'Mémoire collective',
    mission: 'Informations du projet',
    vault: 'Sauvegarde',
    notes: 'Notes de projet',
  },
  // Agents (douze)
  agents: {
    planning: 'Calendrier',
    invites: 'Invités',
    placement: 'Plan de table',
    budget: 'Budget',
    cagnotte: 'Cagnotte',
    prestataires: 'Prestataires',
    contrats: 'Contrats',
    logistique: 'Logistique',
    musique: 'Musique',
    communication: 'Messages',
    souvenirs: 'Souvenirs',
    securite: 'Sécurité',
  },
  // Vocabulaire métier
  vocab: {
    rsvp: 'Réponses des invités',
    missionSpec: 'Informations du projet',
    agentsLinked: 'Voir aussi',
    decisionRequired: 'À vous de choisir',
    history: 'Ce qui a été fait',
    modeImpact: 'Ce qui pourrait changer',
    autoInternal: 'Agir dans mon espace',
    real: 'Réel',
    estimated: 'Estimé',
    simulated: 'Simulé',
    propose: 'Propose',
    humanValidation: 'Validation humaine requise',
    undo: 'Annuler',
    simulate: 'Simuler',
    apply: 'Appliquer',
    confirm: 'Confirmer',
    reject: 'Refuser',
    save: 'Sauver',
    export: 'Exporter',
    import: 'Importer',
    restore: 'Restaurer',
    help: 'Aide',
  },
  // Panneaux & boutons menus
  menus: {
    ai: 'AI — Comprendre',
    composer: 'Composer',
    me: 'ME — Maîtriser',
    scénarios: 'Scénarios',
    simulations: 'Simulations',
    memory: 'Mémoire',
    protection: 'Protection',
    launcher: 'Capsule AIME',
  },
} as const;

export type HumanLanguage = typeof L;

/** Éléments de jargon à convertir — pour usage statique dans l'interface. */
export const JARGON_MAP: Record<string, string> = {
  Planning: 'Calendrier',
  Placement: 'Plan de table',
  Comms: 'Messages',
  RSVP: 'Réponses des invités',
  Genesis: 'Composer mon projet',
  Convergence: 'Trouver une solution',
  Autopilot: 'Suivi automatique',
  'Jumeau numérique': 'Et si…',
  Vault: 'Sauvegarde',
  MissionSpec: 'Informations du projet',
  'Agents liés': 'Voir aussi',
  'Décision requise': 'À vous de choisir',
  Historique: 'Ce qui a été fait',
  'Mode Impact': 'Ce qui pourrait changer',
  'Auto interne': 'Agir dans mon espace',
  Budget: 'Budget',
  Cagnotte: 'Cagnotte',
  Prestataires: 'Prestataires',
  Contrats: 'Contrats',
  Logistique: 'Logistique',
  Musique: 'Musique',
  Communication: 'Messages',
  Souvenirs: 'Souvenirs',
  Sécurité: 'Sécurité',
};
