export interface ConnectorDescriptor {
  id: string;
  name: string;
  category: string;
  status: 'operationnel' | 'connecte' | 'simule' | 'a_connecter';
  statusLabel: string;
  description: string;
}

export const CONNECTOR_REGISTRY: ConnectorDescriptor[] = [
  {
    id: 'local-engine',
    name: 'Moteur proactif & règles déterministes',
    category: 'Noyau',
    status: 'operationnel',
    statusLabel: 'Opérationnel',
    description: 'Détection locale, convergence des priorités, calculs exacts et déduplication (0 € IA).',
  },
  {
    id: 'server-eval',
    name: 'Évaluation proactive serveur (/api/engine/evaluate)',
    category: 'Serveur',
    status: 'connecte',
    statusLabel: 'Prêt serveur',
    description: 'Point d’entrée prêt pour exécuter les vérifications même application fermée.',
  },
  {
    id: 'local-storage',
    name: 'Mémoire locale du navigateur',
    category: 'Persistance',
    status: 'operationnel',
    statusLabel: 'Opérationnel',
    description: 'Sauvegarde automatique des modifications, priorités et niveau d’autonomie.',
  },
  {
    id: 'gemini-server',
    name: 'Orchestrateur IA à la demande (Gemini)',
    category: 'Intelligence',
    status: 'connecte',
    statusLabel: 'Connecté',
    description: 'Sollicité uniquement pour les intentions complexes ou la recherche de solutions.',
  },
  {
    id: 'demo-wedding',
    name: 'Données pilotes & scénarios A / B / C',
    category: 'Données',
    status: 'simule',
    statusLabel: 'Simulé',
    description: 'Mariage Camille & Gabriel (26 juin 2027, 80 invités, 25 000 €) entièrement fictif.',
  },
  {
    id: 'supabase',
    name: 'Supabase (Base & synchronisation)',
    category: 'Backend',
    status: 'a_connecter',
    statusLabel: 'À connecter',
    description: 'Synchronisation multi-appareils, comptes couple/témoins et stockage photos privé.',
  },
  {
    id: 'email-sms',
    name: 'Messagerie Email / SMS',
    category: 'Communication',
    status: 'a_connecter',
    statusLabel: 'À connecter',
    description: 'Aucun message externe réel n’est envoyé ; tous les envois restent simulés.',
  },
  {
    id: 'payments',
    name: 'Passerelle de paiement & cagnotte',
    category: 'Finance',
    status: 'a_connecter',
    statusLabel: 'À connecter',
    description: 'Paiements et encaissements strictement bloqués sans connecteur et accord humain.',
  },
  {
    id: 'esign',
    name: 'Signature électronique & agenda',
    category: 'Contrats',
    status: 'a_connecter',
    statusLabel: 'À connecter',
    description: 'Signatures contractuelles et synchronisation Google Calendar à activer ultérieurement.',
  },
];
