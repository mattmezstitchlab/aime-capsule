import { r as __toESM } from "../_runtime.mjs";
import { i as seedSpaces, n as createInitialFormulas, r as seedPerson } from "./seed-DubAeAuW.mjs";
import { qt as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/store-f4gu3au4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var CONTEXTS = [
	{
		id: "mariage",
		name: "Mariage et événementiel",
		readiness: "operationnel",
		summary: "Le mariage pilote réutilise les douze instruments, les formules et le Jour J déjà en place.",
		instruments: [
			"Calendrier",
			"Invités",
			"Plan de table",
			"Budget",
			"Cagnotte",
			"Prestataires",
			"Contrats",
			"Logistique",
			"Musique",
			"Messages",
			"Souvenirs",
			"Sécurité"
		],
		roles: [
			"Mariés",
			"Témoins",
			"Prestataire",
			"Invité"
		],
		objectives: [
			"Tenir le plafond",
			"Placer les confirmés",
			"Préparer le Jour J"
		],
		rules: ["Les envois, signatures et paiements exigent une validation.", "Le mariage Camille & Gabriel est une démonstration fictive."],
		compliance: null
	},
	{
		id: "independant",
		name: "Indépendant et prestataire",
		readiness: "operationnel",
		summary: "Même moteur : demande, qualification, devis préparé, planning. Pas de facture certifiée.",
		instruments: [
			"Demandes",
			"Devis préparés",
			"Planning",
			"Compétences",
			"Documents"
		],
		roles: ["Prestataire", "Client"],
		objectives: [
			"Qualifier",
			"Chiffrer",
			"Planifier"
		],
		rules: ["Heures × tarif seulement si les deux sont saisis.", "Aucun envoi au client."],
		compliance: "Le devis préparé n’est pas une facture conforme."
	},
	{
		id: "entreprise",
		name: "Entreprise",
		readiness: "partiel",
		summary: "Objectifs, tâches, dépendances et membres. Pas de SIRH ni de paie.",
		instruments: [
			"Objectifs",
			"Tâches",
			"Échéances",
			"Membres"
		],
		roles: ["Responsable", "Membre"],
		objectives: ["Découper un objectif", "Tenir les dépendances"],
		rules: ["Les membres sont des références, pas des copies d’identité."],
		compliance: null
	},
	{
		id: "association",
		name: "Association",
		readiness: "partiel",
		summary: "Actions, bénévoles et calendrier partagé. Pas d’appel public à la générosité.",
		instruments: [
			"Actions",
			"Membres",
			"Calendrier"
		],
		roles: ["Bureau", "Bénévole"],
		objectives: ["Répartir une action", "Voir les disponibilités saisies"],
		rules: ["Pas de collecte de paiement."],
		compliance: null
	},
	{
		id: "personnel",
		name: "Organisation personnelle",
		readiness: "operationnel",
		summary: "Objectifs, blocs et documents de la personne. Rien n’est copié vers un autre espace.",
		instruments: [
			"Objectifs",
			"Calendrier",
			"Documents"
		],
		roles: ["Personne"],
		objectives: ["Ordonner la journée", "Éviter la ressaisie"],
		rules: ["La mémoire personnelle ne sort pas sans partage explicite."],
		compliance: null
	},
	{
		id: "comptabilite",
		name: "Comptabilité",
		readiness: "prepare",
		summary: "Configuration préparée. Préparation de pièces seulement.",
		instruments: [
			"Pièces",
			"Montants",
			"Échéances"
		],
		roles: ["Personne", "Expert (externe)"],
		objectives: ["Rassembler une pièce"],
		rules: ["Ne simule pas une conformité fiscale."],
		compliance: "Aucune écriture certifiée. Un expert-comptable reste nécessaire."
	},
	{
		id: "artisanat",
		name: "Artisanat",
		readiness: "prepare",
		summary: "Même devis et planning que l’indépendant. Chantier non connecté.",
		instruments: [
			"Demandes",
			"Devis préparés",
			"Planning"
		],
		roles: ["Artisan", "Client"],
		objectives: ["Chiffrer une intervention"],
		rules: ["Pas de conformité décennale simulée."],
		compliance: "Les obligations d’assurance et de garantie ne sont pas vérifiées."
	},
	{
		id: "immobilier",
		name: "Immobilier",
		readiness: "prepare",
		summary: "Configuration réservée. Aucun mandat ni diagnostic.",
		instruments: ["Dossiers", "Visites"],
		roles: ["Personne"],
		objectives: ["Lister des pièces manquantes"],
		rules: ["Pas d’annonce publiée."],
		compliance: "Activité réglementée non exercée ici."
	},
	{
		id: "restauration",
		name: "Restauration",
		readiness: "prepare",
		summary: "Le calcul couverts × tarif du mariage est réutilisable. Pas de caisse.",
		instruments: ["Couverts", "Horaires"],
		roles: ["Établissement"],
		objectives: ["Estimer un service"],
		rules: ["Pas d’hygiène HACCP certifiée."],
		compliance: "Aucun contrôle sanitaire n’est simulé."
	},
	{
		id: "commerce",
		name: "Commerce",
		readiness: "prepare",
		summary: "Stock et encaissement non connectés.",
		instruments: ["Catalogue", "Commandes"],
		roles: ["Commerce"],
		objectives: ["Préparer une ligne"],
		rules: ["Pas de paiement."],
		compliance: null
	},
	{
		id: "agriculture",
		name: "Agriculture",
		readiness: "prepare",
		summary: "Configuration réservée. Aucune télédéclaration.",
		instruments: ["Parcelles", "Saisons"],
		roles: ["Exploitant"],
		objectives: ["Noter une échéance"],
		rules: ["Pas de déclaration PAC."],
		compliance: "Aucune démarche administrative agricole n’est exécutée."
	},
	{
		id: "rh",
		name: "Ressources humaines",
		readiness: "prepare",
		summary: "Correspondance besoin ↔ compétences déjà enregistrées. Pas de recrutement externe.",
		instruments: ["Besoins", "Compétences"],
		roles: ["Organisation", "Personne"],
		objectives: ["Voir qui a déjà la compétence"],
		rules: ["Pas de scoring de personnes.", "Pas de diffusion d’offre."],
		compliance: "Pas un outil de décision RH. Aucun tri automatisé de candidatures."
	}
];
function contextById(id) {
	const found = CONTEXTS.find((c) => c.id === id);
	if (!found) throw new Error(`Contexte inconnu: ${id}`);
	return found;
}
CONTEXTS.filter((c) => c.readiness !== "prepare");
CONTEXTS.filter((c) => c.readiness === "prepare");
var KEY = "aime-universal-v1";
function fresh() {
	return {
		person: seedPerson(),
		spaces: seedSpaces(),
		formulas: createInitialFormulas(),
		traces: []
	};
}
function load() {
	if (typeof localStorage === "undefined") return fresh();
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return fresh();
		const parsed = JSON.parse(raw);
		if (!parsed?.person?.id || !Array.isArray(parsed.spaces)) return fresh();
		return {
			person: parsed.person,
			spaces: parsed.spaces,
			formulas: Array.isArray(parsed.formulas) && parsed.formulas.length ? parsed.formulas : createInitialFormulas(),
			traces: Array.isArray(parsed.traces) ? parsed.traces.slice(0, 24) : []
		};
	} catch {
		return fresh();
	}
}
function useAimeStore() {
	const [data, setData] = (0, import_react.useState)(fresh);
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setData(load());
		setReady(true);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!ready) return;
		try {
			localStorage.setItem(KEY, JSON.stringify(data));
		} catch {}
	}, [data, ready]);
	const updatePerson = (person) => setData((d) => ({
		...d,
		person
	}));
	const updateSpace = (space) => setData((d) => ({
		...d,
		spaces: d.spaces.map((s) => s.id === space.id ? space : s)
	}));
	const setFormulas = (formulas) => setData((d) => ({
		...d,
		formulas
	}));
	const pushTrace = (trace) => setData((d) => ({
		...d,
		traces: [trace, ...d.traces].slice(0, 24)
	}));
	const resetDemo = () => {
		const next = fresh();
		setData(next);
	};
	const removeDocument = (id) => setData((d) => ({
		...d,
		person: {
			...d.person,
			documents: d.person.documents.filter((doc) => doc.id !== id)
		}
	}));
	const revokeShare = (docId, spaceId) => setData((d) => ({
		...d,
		person: {
			...d.person,
			documents: d.person.documents.map((doc) => doc.id === docId ? {
				...doc,
				shareWithSpaceIds: doc.shareWithSpaceIds.filter((s) => s !== spaceId),
				version: doc.version + 1
			} : doc)
		}
	}));
	const addDocument = (doc) => setData((d) => ({
		...d,
		person: {
			...d.person,
			documents: [doc, ...d.person.documents]
		}
	}));
	return {
		ready,
		data,
		updatePerson,
		updateSpace,
		setFormulas,
		pushTrace,
		resetDemo,
		removeDocument,
		revokeShare,
		addDocument
	};
}
export { contextById as n, useAimeStore as r, CONTEXTS as t };
