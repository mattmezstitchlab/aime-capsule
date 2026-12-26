import type { CollectiveSpace, PersonCapsule } from './types';

/** One fictional person. Spaces point at this id — they do not copy the record. */
export function seedPerson(): PersonCapsule {
  return {
    id: 'person-camille',
    displayName: 'Camille Laurent',
    simulated: true,
    preferences: ['Pas d’envoi sans accord', 'Ton direct', 'Allergies notées à part'],
    skills: [
      { id: 'sk-org', label: 'Organisation d’événement', source: 'saisie démo' },
      { id: 'sk-sax', label: 'Musique saxophone', source: 'saisie démo' },
      { id: 'sk-menu', label: 'Menus et régimes', source: 'saisie démo' },
    ],
    documents: [
      {
        id: 'doc-rate',
        title: 'Tarif prestation',
        kind: 'devis',
        text: 'Saxophone cocktail : 280 € de l’heure, déplacement en sus.',
        scope: 'personnelle',
        shareWithSpaceIds: ['space-independant'],
        version: 1,
      },
      {
        id: 'doc-note',
        title: 'Note personnelle',
        kind: 'note',
        text: 'Ne pas partager les numéros de la famille.',
        scope: 'personnelle',
        shareWithSpaceIds: [],
        version: 1,
      },
    ],
    memory: [
      {
        id: 'mem-1',
        scope: 'personnelle',
        spaceId: null,
        kind: 'fait',
        text: 'Identité de démonstration, distincte des fiches invités du mariage.',
        source: 'seed',
        at: '2026-12-26',
        revoked: false,
      },
    ],
  };
}

export function seedSpaces(): CollectiveSpace[] {
  return [
    {
      id: 'space-mariage',
      contextId: 'mariage',
      name: 'Mariage Camille & Gabriel',
      simulated: true,
      members: [{ personId: 'person-camille', role: 'Mariée', canRead: ['identite', 'preferences'] }],
      objectives: ['Tenir 25 000 €', 'Placer les confirmés'],
      facts: [
        {
          id: 'f1',
          kind: 'simulation',
          text: 'Jeu de données fictif du 26 juin 2027. Ce n’est pas un mariage réel.',
          source: 'demoWedding.ts',
          at: '2026-12-26',
        },
      ],
      requests: [],
      blocks: [],
      weddingProjectId: 'demo-camille-gabriel',
    },
    {
      id: 'space-independant',
      contextId: 'independant',
      name: 'Activité saxophone',
      simulated: true,
      members: [
        {
          personId: 'person-camille',
          role: 'Prestataire',
          canRead: ['identite', 'competences', 'documents_partages', 'preferences'],
        },
      ],
      objectives: ['Répondre sans ressaisir le tarif'],
      facts: [],
      requests: [
        {
          id: 'req-1',
          client: 'Atelier Nord',
          need: 'Prestation saxophone, cocktail',
          hours: 3,
          rateEur: 280,
          status: 'qualifie',
        },
      ],
      blocks: [
        { id: 'b1', label: 'Balance', startMinutes: 16 * 60, durationMinutes: 30, dependsOn: [] },
        { id: 'b2', label: 'Set', startMinutes: 16 * 60 + 30, durationMinutes: 90, dependsOn: ['b1'] },
        { id: 'b3', label: 'Rangement', startMinutes: 18 * 60, durationMinutes: 20, dependsOn: ['b2'] },
      ],
      weddingProjectId: null,
    },
    {
      id: 'space-asso',
      contextId: 'association',
      name: 'Chœur du quartier',
      simulated: true,
      members: [{ personId: 'person-camille', role: 'Bénévole', canRead: ['identite'] }],
      objectives: ['Tenir la répétition de mars'],
      facts: [],
      requests: [],
      blocks: [
        { id: 'a1', label: 'Répétition', startMinutes: 19 * 60, durationMinutes: 90, dependsOn: [] },
      ],
      weddingProjectId: null,
    },
    {
      id: 'space-perso',
      contextId: 'personnel',
      name: 'Semaine personnelle',
      simulated: true,
      members: [
        { personId: 'person-camille', role: 'Personne', canRead: ['identite', 'competences', 'documents_partages', 'preferences'] },
      ],
      objectives: ['Ne rien dupliquer depuis les autres espaces'],
      facts: [],
      requests: [],
      blocks: [{ id: 'p1', label: 'Admin', startMinutes: 9 * 60, durationMinutes: 45, dependsOn: [] }],
      weddingProjectId: null,
    },
  ];
}
