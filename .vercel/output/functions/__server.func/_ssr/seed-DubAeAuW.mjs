import { r as __toESM } from "../_runtime.mjs";
import { f as useRouterState, qt as require_react, x as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/seed-DubAeAuW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Initial reusable library transforming the 3 existing scenarios plus
* 6 essential wedding compositions into structured, verifiable Formules AIME.
*/
function createInitialFormulas() {
	return [
		{
			id: "f-guest-cancel",
			name: "Désistement d’un invité",
			description: "Issue du scénario A : libère la place, recalcule le traiteur et prépare un brouillon prestataire.",
			enabled: true,
			origin: "bibliotheque",
			trigger: {
				kind: "event",
				label: "Un invité passe au statut Décliné"
			},
			conditions: ["Invité précédemment confirmé"],
			agents: [
				"invites",
				"placement",
				"budget",
				"prestataires",
				"communication"
			],
			steps: [
				{
					id: "s1",
					agentId: "invites",
					capabilityId: "invites.update_rsvp",
					order: 1,
					dependsOnStepIds: [],
					requiresHumanValidation: false
				},
				{
					id: "s2",
					agentId: "placement",
					capabilityId: "placement.rebalance_tables",
					order: 2,
					dependsOnStepIds: ["s1"],
					requiresHumanValidation: false
				},
				{
					id: "s3",
					agentId: "budget",
					capabilityId: "budget.recalc_catering",
					order: 3,
					dependsOnStepIds: ["s2"],
					requiresHumanValidation: false
				},
				{
					id: "s4",
					agentId: "prestataires",
					capabilityId: "prestataires.prepare_update",
					order: 4,
					dependsOnStepIds: ["s3"],
					requiresHumanValidation: false
				},
				{
					id: "s5",
					agentId: "communication",
					capabilityId: "communication.draft_notice",
					order: 5,
					dependsOnStepIds: ["s4"],
					requiresHumanValidation: true
				}
			],
			expectedOutcome: "Effectif, tables et traiteur synchronisés ; message au traiteur soumis à validation.",
			verificationRule: "Total traiteur = confirmés × tarif unitaire.",
			retryPolicy: "Reprise sûre via clé d’idempotence.",
			maxSteps: 8,
			runCount: 0,
			history: []
		},
		{
			id: "f-vendor-delay",
			name: "Retard d’un prestataire",
			description: "Issue du scénario B : adapte le programme 24h, vérifie les navettes et prolonge la musique.",
			enabled: true,
			origin: "bibliotheque",
			trigger: {
				kind: "event",
				label: "Un prestataire signale un retard (+15 à +60 min)"
			},
			conditions: ["Prestation liée au jour J"],
			agents: [
				"planning",
				"logistique",
				"musique",
				"communication"
			],
			steps: [
				{
					id: "s1",
					agentId: "planning",
					capabilityId: "planning.shift_timeline",
					order: 1,
					dependsOnStepIds: [],
					requiresHumanValidation: false
				},
				{
					id: "s2",
					agentId: "logistique",
					capabilityId: "logistique.check_dependencies",
					order: 2,
					dependsOnStepIds: ["s1"],
					requiresHumanValidation: false
				},
				{
					id: "s3",
					agentId: "musique",
					capabilityId: "musique.adapt_set",
					order: 3,
					dependsOnStepIds: ["s2"],
					requiresHumanValidation: false
				},
				{
					id: "s4",
					agentId: "communication",
					capabilityId: "communication.draft_notice",
					order: 4,
					dependsOnStepIds: ["s3"],
					requiresHumanValidation: true
				}
			],
			expectedOutcome: "Décalage absorbé sur le cadran et brouillon de notification préparé.",
			verificationRule: "Aucune collision entre créneaux navettes et fin de dîner.",
			retryPolicy: "Conservation de l’horaire initial en cas d’erreur.",
			maxSteps: 8,
			runCount: 0,
			history: []
		},
		{
			id: "f-contribution",
			name: "Contribution confirmée",
			description: "Issue du scénario C : consolide la cagnotte (simulée) et identifie l’échéance prioritaire couverte.",
			enabled: true,
			origin: "bibliotheque",
			trigger: {
				kind: "event",
				label: "Nouvelle contribution confirmée"
			},
			conditions: ["Montant > 0 €"],
			agents: [
				"cagnotte",
				"budget",
				"contrats",
				"prestataires"
			],
			steps: [
				{
					id: "s1",
					agentId: "cagnotte",
					capabilityId: "cagnotte.register_contribution",
					order: 1,
					dependsOnStepIds: [],
					requiresHumanValidation: false
				},
				{
					id: "s2",
					agentId: "budget",
					capabilityId: "budget.recalc_catering",
					order: 2,
					dependsOnStepIds: ["s1"],
					requiresHumanValidation: false
				},
				{
					id: "s3",
					agentId: "contrats",
					capabilityId: "contrats.check_deadlines",
					order: 3,
					dependsOnStepIds: ["s2"],
					requiresHumanValidation: false
				},
				{
					id: "s4",
					agentId: "prestataires",
					capabilityId: "prestataires.prepare_update",
					order: 4,
					dependsOnStepIds: ["s3"],
					requiresHumanValidation: false
				}
			],
			expectedOutcome: "Proposition d’affectation sans aucun virement automatique.",
			verificationRule: "Plafond respecté et encaissement réel bloqué sans Stripe.",
			retryPolicy: "Ignorer les doublons par identifiant de contribution.",
			maxSteps: 8,
			runCount: 0,
			history: []
		},
		{
			id: "f-budget-overrun",
			name: "Dépassement budgétaire",
			description: "Détecte tout dépassement du plafond de 25 000 € et prépare des pistes d’économie chiffrées.",
			enabled: true,
			origin: "bibliotheque",
			trigger: {
				kind: "event",
				label: "Budget engagé supérieur à l’enveloppe"
			},
			conditions: ["Dépense > plafond défini"],
			agents: [
				"budget",
				"cagnotte",
				"securite"
			],
			steps: [
				{
					id: "s1",
					agentId: "budget",
					capabilityId: "budget.savings_plan",
					order: 1,
					dependsOnStepIds: [],
					requiresHumanValidation: false
				},
				{
					id: "s2",
					agentId: "cagnotte",
					capabilityId: "cagnotte.register_contribution",
					order: 2,
					dependsOnStepIds: ["s1"],
					requiresHumanValidation: false
				},
				{
					id: "s3",
					agentId: "securite",
					capabilityId: "securite.audit_gates",
					order: 3,
					dependsOnStepIds: ["s2"],
					requiresHumanValidation: false
				}
			],
			expectedOutcome: "Plan d’économie déterministe prêt pour arbitrage des mariés.",
			verificationRule: "Budget projeté ≤ plafond.",
			retryPolicy: "Calcul purement local (0 € IA).",
			maxSteps: 8,
			runCount: 0,
			history: []
		},
		{
			id: "f-contract-deadline",
			name: "Échéance contractuelle",
			description: "Vérifie la trésorerie avant une date limite et prépare un rappel à valider.",
			enabled: true,
			origin: "bibliotheque",
			trigger: {
				kind: "schedule",
				label: "J-15 avant une échéance contractuelle"
			},
			conditions: ["Contrat non signé ou acompte dû"],
			agents: [
				"contrats",
				"budget",
				"securite",
				"communication"
			],
			steps: [
				{
					id: "s1",
					agentId: "contrats",
					capabilityId: "contrats.check_deadlines",
					order: 1,
					dependsOnStepIds: [],
					requiresHumanValidation: false
				},
				{
					id: "s2",
					agentId: "budget",
					capabilityId: "budget.recalc_catering",
					order: 2,
					dependsOnStepIds: ["s1"],
					requiresHumanValidation: false
				},
				{
					id: "s3",
					agentId: "securite",
					capabilityId: "securite.audit_gates",
					order: 3,
					dependsOnStepIds: ["s2"],
					requiresHumanValidation: false
				},
				{
					id: "s4",
					agentId: "communication",
					capabilityId: "communication.draft_notice",
					order: 4,
					dependsOnStepIds: ["s3"],
					requiresHumanValidation: true
				}
			],
			expectedOutcome: "Rappel prêt ; signature humaine et connecteur eIDAS requis pour signer.",
			verificationRule: "Aucune signature automatique autorisée.",
			retryPolicy: "Contrôle différé serveur en attente de Supabase.",
			maxSteps: 8,
			runCount: 0,
			history: []
		},
		{
			id: "f-schedule-change",
			name: "Changement de programme",
			description: "Répercute une modification horaire sur le terrain, la musique et les brouillons d’information.",
			enabled: true,
			origin: "bibliotheque",
			trigger: {
				kind: "manual",
				label: "Décalage manuel d’une séquence"
			},
			conditions: ["Séquence sélectionnée"],
			agents: [
				"planning",
				"logistique",
				"musique",
				"communication"
			],
			steps: [
				{
					id: "s1",
					agentId: "planning",
					capabilityId: "planning.shift_timeline",
					order: 1,
					dependsOnStepIds: [],
					requiresHumanValidation: false
				},
				{
					id: "s2",
					agentId: "logistique",
					capabilityId: "logistique.check_dependencies",
					order: 2,
					dependsOnStepIds: ["s1"],
					requiresHumanValidation: false
				},
				{
					id: "s3",
					agentId: "musique",
					capabilityId: "musique.adapt_set",
					order: 3,
					dependsOnStepIds: ["s2"],
					requiresHumanValidation: false
				},
				{
					id: "s4",
					agentId: "communication",
					capabilityId: "communication.draft_notice",
					order: 4,
					dependsOnStepIds: ["s3"],
					requiresHumanValidation: true
				}
			],
			expectedOutcome: "Cadran 24h cohérent sans rupture de transition.",
			verificationRule: "Durées musicales ≥ temps de cocktail.",
			retryPolicy: "Rejeu manuel sûr.",
			maxSteps: 8,
			runCount: 0,
			history: []
		},
		{
			id: "f-seating-issue",
			name: "Problème de placement",
			description: "Détecte les invités confirmés sans siège ou les surcharges et rééquilibre les tables.",
			enabled: true,
			origin: "bibliotheque",
			trigger: {
				kind: "event",
				label: "Invité confirmé sans table ou table pleine"
			},
			conditions: ["Capacité salle respectée (80 max)"],
			agents: [
				"placement",
				"invites",
				"securite"
			],
			steps: [
				{
					id: "s1",
					agentId: "invites",
					capabilityId: "invites.update_rsvp",
					order: 1,
					dependsOnStepIds: [],
					requiresHumanValidation: false
				},
				{
					id: "s2",
					agentId: "placement",
					capabilityId: "placement.rebalance_tables",
					order: 2,
					dependsOnStepIds: ["s1"],
					requiresHumanValidation: false
				},
				{
					id: "s3",
					agentId: "securite",
					capabilityId: "securite.audit_gates",
					order: 3,
					dependsOnStepIds: ["s2"],
					requiresHumanValidation: false
				}
			],
			expectedOutcome: "Chaque invité confirmé dispose d’une place validée.",
			verificationRule: "Aucun siège en double.",
			retryPolicy: "Idempotent.",
			maxSteps: 8,
			runCount: 0,
			history: []
		},
		{
			id: "f-bad-weather",
			name: "Météo défavorable (Plan B)",
			description: "Prépare le repli vers l’Orangerie et vérifie les accès, la sonorisation et les annonces.",
			enabled: true,
			origin: "bibliotheque",
			trigger: {
				kind: "manual",
				label: "Alerte pluie / orage sur Mont Noir"
			},
			conditions: ["Zone Orangerie disponible"],
			agents: [
				"planning",
				"logistique",
				"musique",
				"prestataires",
				"communication"
			],
			steps: [
				{
					id: "s1",
					agentId: "planning",
					capabilityId: "planning.activate_plan_b",
					order: 1,
					dependsOnStepIds: [],
					requiresHumanValidation: true
				},
				{
					id: "s2",
					agentId: "logistique",
					capabilityId: "logistique.check_dependencies",
					order: 2,
					dependsOnStepIds: ["s1"],
					requiresHumanValidation: false
				},
				{
					id: "s3",
					agentId: "musique",
					capabilityId: "musique.adapt_set",
					order: 3,
					dependsOnStepIds: ["s2"],
					requiresHumanValidation: false
				},
				{
					id: "s4",
					agentId: "prestataires",
					capabilityId: "prestataires.prepare_update",
					order: 4,
					dependsOnStepIds: ["s3"],
					requiresHumanValidation: false
				},
				{
					id: "s5",
					agentId: "communication",
					capabilityId: "communication.draft_notice",
					order: 5,
					dependsOnStepIds: ["s4"],
					requiresHumanValidation: true
				}
			],
			expectedOutcome: "Repli simulé prêt à être confirmé par les mariés.",
			verificationRule: "Validation humaine obligatoire avant toute communication.",
			retryPolicy: "Repli réversible.",
			maxSteps: 8,
			runCount: 0,
			history: []
		},
		{
			id: "f-vendor-coord",
			name: "Coordination des prestataires",
			description: "Croise les confirmations, contrats, logistique et horaires en une passe de contrôle.",
			enabled: true,
			origin: "bibliotheque",
			trigger: {
				kind: "schedule",
				label: "Point de contrôle hebdomadaire (simulé)"
			},
			conditions: ["6 prestataires actifs"],
			agents: [
				"prestataires",
				"contrats",
				"logistique",
				"souvenirs"
			],
			steps: [
				{
					id: "s1",
					agentId: "prestataires",
					capabilityId: "prestataires.prepare_update",
					order: 1,
					dependsOnStepIds: [],
					requiresHumanValidation: false
				},
				{
					id: "s2",
					agentId: "contrats",
					capabilityId: "contrats.check_deadlines",
					order: 2,
					dependsOnStepIds: ["s1"],
					requiresHumanValidation: false
				},
				{
					id: "s3",
					agentId: "logistique",
					capabilityId: "logistique.check_dependencies",
					order: 3,
					dependsOnStepIds: ["s2"],
					requiresHumanValidation: false
				},
				{
					id: "s4",
					agentId: "souvenirs",
					capabilityId: "souvenirs.log_event",
					order: 4,
					dependsOnStepIds: ["s3"],
					requiresHumanValidation: false
				}
			],
			expectedOutcome: "Synthèse de coordination enregistrée dans la mémoire locale.",
			verificationRule: "Tous les contrats non signés remontés.",
			retryPolicy: "0 € IA — exécution locale.",
			maxSteps: 8,
			runCount: 0,
			history: []
		}
	];
}
var THEME_KEY = "aime-theme";
var MOTION_KEY = "aime-reduced-motion";
var LINKS = [
	{
		to: "/",
		label: "Découvrir"
	},
	{
		to: "/capsule",
		label: "Ma capsule"
	},
	{
		to: "/espaces",
		label: "Mes espaces"
	}
];
function Nav() {
	const path = useRouterState({ select: (s) => s.location.pathname });
	const [theme, setTheme] = (0, import_react.useState)("light");
	const [reduced, setReduced] = (0, import_react.useState)(false);
	const [open, setOpen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		try {
			const t = localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
			const m = localStorage.getItem(MOTION_KEY) === "true";
			setTheme(t);
			setReduced(m);
		} catch {}
	}, []);
	(0, import_react.useEffect)(() => {
		document.documentElement.classList.toggle("dark", theme === "dark");
		document.documentElement.dataset.reducedMotion = String(reduced);
		try {
			localStorage.setItem(THEME_KEY, theme);
			localStorage.setItem(MOTION_KEY, String(reduced));
		} catch {}
		window.dispatchEvent(new Event("aime:preferences-change"));
	}, [theme, reduced]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "relative z-40 shrink-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "aime-topbar",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/",
				className: "brand",
				"aria-label": "AIME — accueil",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "logo",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "logo-dot" }), "AIME®"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "tagline",
					children: "Une seule capsule"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				"aria-label": "Navigation principale",
				children: [LINKS.map((l) => {
					const on = l.to === "/" ? path === "/" : path === l.to || path.startsWith(`${l.to}/`);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: l.to,
						className: "aime-nav-btn",
						"aria-current": on ? "page" : void 0,
						children: l.label
					}, l.to);
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "aime-nav-btn",
					"aria-expanded": open,
					onClick: () => setOpen((v) => !v),
					children: "Réglages"
				})]
			})]
		}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "aime-header-options",
			role: "region",
			"aria-label": "Réglages",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setTheme((t) => t === "dark" ? "light" : "dark"),
				children: theme === "dark" ? "Thème clair" : "Thème sombre"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-pressed": reduced,
				onClick: () => setReduced((r) => !r),
				children: reduced ? "Animations réduites" : "Réduire les animations"
			})]
		})]
	});
}
function Shell({ children, lock }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: lock ? "flex h-dvh flex-col overflow-hidden" : "flex min-h-dvh flex-col",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Nav, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: lock ? "min-h-0 flex-1" : "flex-1",
			children
		})]
	});
}
/** One fictional person. Spaces point at this id — they do not copy the record. */
function seedPerson() {
	return {
		id: "person-camille",
		displayName: "Camille Laurent",
		simulated: true,
		preferences: [
			"Pas d’envoi sans accord",
			"Ton direct",
			"Allergies notées à part"
		],
		skills: [
			{
				id: "sk-org",
				label: "Organisation d’événement",
				source: "saisie démo"
			},
			{
				id: "sk-sax",
				label: "Musique saxophone",
				source: "saisie démo"
			},
			{
				id: "sk-menu",
				label: "Menus et régimes",
				source: "saisie démo"
			}
		],
		documents: [{
			id: "doc-rate",
			title: "Tarif prestation",
			kind: "devis",
			text: "Saxophone cocktail : 280 € de l’heure, déplacement en sus.",
			scope: "personnelle",
			shareWithSpaceIds: ["space-independant"],
			version: 1
		}, {
			id: "doc-note",
			title: "Note personnelle",
			kind: "note",
			text: "Ne pas partager les numéros de la famille.",
			scope: "personnelle",
			shareWithSpaceIds: [],
			version: 1
		}],
		memory: [{
			id: "mem-1",
			scope: "personnelle",
			spaceId: null,
			kind: "fait",
			text: "Identité de démonstration, distincte des fiches invités du mariage.",
			source: "seed",
			at: "2026-12-26",
			revoked: false
		}]
	};
}
function seedSpaces() {
	return [
		{
			id: "space-mariage",
			contextId: "mariage",
			name: "Mariage Camille & Gabriel",
			simulated: true,
			members: [{
				personId: "person-camille",
				role: "Mariée",
				canRead: ["identite", "preferences"]
			}],
			objectives: ["Tenir 25 000 €", "Placer les confirmés"],
			facts: [{
				id: "f1",
				kind: "simulation",
				text: "Jeu de données fictif du 26 juin 2027. Ce n’est pas un mariage réel.",
				source: "demoWedding.ts",
				at: "2026-12-26"
			}],
			requests: [],
			blocks: [],
			weddingProjectId: "demo-camille-gabriel"
		},
		{
			id: "space-independant",
			contextId: "independant",
			name: "Activité saxophone",
			simulated: true,
			members: [{
				personId: "person-camille",
				role: "Prestataire",
				canRead: [
					"identite",
					"competences",
					"documents_partages",
					"preferences"
				]
			}],
			objectives: ["Répondre sans ressaisir le tarif"],
			facts: [],
			requests: [{
				id: "req-1",
				client: "Atelier Nord",
				need: "Prestation saxophone, cocktail",
				hours: 3,
				rateEur: 280,
				status: "qualifie"
			}],
			blocks: [
				{
					id: "b1",
					label: "Balance",
					startMinutes: 960,
					durationMinutes: 30,
					dependsOn: []
				},
				{
					id: "b2",
					label: "Set",
					startMinutes: 990,
					durationMinutes: 90,
					dependsOn: ["b1"]
				},
				{
					id: "b3",
					label: "Rangement",
					startMinutes: 1080,
					durationMinutes: 20,
					dependsOn: ["b2"]
				}
			],
			weddingProjectId: null
		},
		{
			id: "space-asso",
			contextId: "association",
			name: "Chœur du quartier",
			simulated: true,
			members: [{
				personId: "person-camille",
				role: "Bénévole",
				canRead: ["identite"]
			}],
			objectives: ["Tenir la répétition de mars"],
			facts: [],
			requests: [],
			blocks: [{
				id: "a1",
				label: "Répétition",
				startMinutes: 1140,
				durationMinutes: 90,
				dependsOn: []
			}],
			weddingProjectId: null
		},
		{
			id: "space-perso",
			contextId: "personnel",
			name: "Semaine personnelle",
			simulated: true,
			members: [{
				personId: "person-camille",
				role: "Personne",
				canRead: [
					"identite",
					"competences",
					"documents_partages",
					"preferences"
				]
			}],
			objectives: ["Ne rien dupliquer depuis les autres espaces"],
			facts: [],
			requests: [],
			blocks: [{
				id: "p1",
				label: "Admin",
				startMinutes: 540,
				durationMinutes: 45,
				dependsOn: []
			}],
			weddingProjectId: null
		}
	];
}
export { seedSpaces as i, createInitialFormulas as n, seedPerson as r, Shell as t };
