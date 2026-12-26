// node_modules/.nitro/vite/services/ssr/assets/formulaEngine-CEsKHFnO.js
var AIME_COLORS = {
	architecture: "#61E9C8",
	intelligente: "#50BFFF",
	memoire: "#B5A2FF",
	ensemble: "#F68BC9",
	amber: "#F59E0B",
	amberLight: "#E58517",
	danger: "#EF4444",
	dangerLight: "#DC3545"
};
var PILLAR_LABELS = {
	architecture: "Architecture",
	intelligente: "Intelligente",
	memoire: "Mémoire",
	ensemble: "Ensemble"
};
var AGENT_STATE_META = {
	idle: {
		label: "En veille",
		symbol: "○",
		colorLight: "#7A8CA5",
		colorDark: "#6E819D",
		description: "Aucune tâche active"
	},
	ready: {
		label: "Disponible",
		symbol: "●",
		colorLight: "#0E7C6B",
		colorDark: "#61E9C8",
		description: "Prêt à orchestrer"
	},
	processing: {
		label: "Traitement",
		symbol: "◎",
		colorLight: "#0077C2",
		colorDark: "#50BFFF",
		description: "Analyse et calcul en cours"
	},
	in_progress: {
		label: "En cours",
		symbol: "◐",
		colorLight: "#6A4FE0",
		colorDark: "#B5A2FF",
		description: "Mission active"
	},
	needs_human: {
		label: "À vous de choisir",
		symbol: "▲",
		colorLight: "#C96D07",
		colorDark: "#F59E0B",
		description: "Validation humaine attendue"
	},
	completed: {
		label: "Terminé",
		symbol: "✓",
		colorLight: "#0E8A6E",
		colorDark: "#61E9C8",
		description: "Mission synchronisée"
	},
	conflict: {
		label: "Anomalie",
		symbol: "!",
		colorLight: "#C92A2A",
		colorDark: "#F87171",
		description: "Conflit à résoudre"
	}
};
var RADIAL_DEFAULTS = {
	viewBoxSize: 1e3,
	center: 500,
	agentCount: 12,
	crownTicks: 144,
	rosaceCircles: 30,
	radii: {
		rosaceOrbit: 46,
		rosaceCircleR: 60,
		coreInner: 112,
		orbit1Inner: 126,
		orbit1Outer: 158,
		orbit2Inner: 170,
		orbit2Outer: 222,
		orbit3Inner: 234,
		orbit3Outer: 274,
		orbit4Inner: 288,
		orbit4Node: 334,
		orbit4Outer: 378,
		orbit5Inner: 396,
		orbit5Outer: 468
	}
};
var AGENT_ORDER = [
	"planning",
	"invites",
	"placement",
	"budget",
	"cagnotte",
	"prestataires",
	"contrats",
	"logistique",
	"musique",
	"communication",
	"souvenirs",
	"securite"
];
var SCENARIOS = [
	{
		id: "guest_cancels",
		code: "A",
		title: "Un invité annule",
		subtitle: "Invités → Placement → Budget → Prestataires → Communication",
		chain: [
			"invites",
			"placement",
			"budget",
			"prestataires",
			"communication"
		]
	},
	{
		id: "vendor_delayed",
		code: "B",
		title: "Un prestataire annonce un retard",
		subtitle: "Planning → Logistique → Musique → Communication",
		chain: [
			"planning",
			"logistique",
			"musique",
			"communication"
		]
	},
	{
		id: "contribution_confirmed",
		code: "C",
		title: "Une contribution est confirmée",
		subtitle: "Cagnotte → Budget → Contrats → Prestataires",
		chain: [
			"cagnotte",
			"budget",
			"contrats",
			"prestataires"
		]
	}
];
function createTables() {
	return [
		{
			id: "t1",
			name: "Table Olivier",
			capacity: 8,
			angleDeg: -90
		},
		{
			id: "t2",
			name: "Table Lavande",
			capacity: 8,
			angleDeg: -54
		},
		{
			id: "t3",
			name: "Table Cyprès",
			capacity: 8,
			angleDeg: -18
		},
		{
			id: "t4",
			name: "Table Figuier",
			capacity: 8,
			angleDeg: 18
		},
		{
			id: "t5",
			name: "Table Romarin",
			capacity: 8,
			angleDeg: 54
		},
		{
			id: "t6",
			name: "Table Amandier",
			capacity: 8,
			angleDeg: 90
		},
		{
			id: "t7",
			name: "Table Verveine",
			capacity: 8,
			angleDeg: 126
		},
		{
			id: "t8",
			name: "Table Jasmine",
			capacity: 8,
			angleDeg: 162
		},
		{
			id: "t9",
			name: "Table Tilleul",
			capacity: 8,
			angleDeg: -162
		},
		{
			id: "t10",
			name: "Table Laurier",
			capacity: 8,
			angleDeg: -126
		}
	];
}
var GUEST_NAMES = [
	"Camille Laurent",
	"Gabriel Morel",
	"Claire Laurent",
	"Marc Laurent",
	"Hélène Morel",
	"Philippe Morel",
	"Julie Moreau",
	"Thomas Bernard",
	"Élodie Petit",
	"Julien Roux",
	"Sophie Lefèvre",
	"Nicolas Girard",
	"Manon Fournier",
	"Lucas Mercier",
	"Chloé Dupont",
	"Antoine Lambert",
	"Inès Fontaine",
	"Hugo Chevalier",
	"Léa Robin",
	"Théo Gauthier",
	"Pauline Chevalier",
	"Maxime Bonnet",
	"Sarah François",
	"Romain Legrand",
	"Mathilde Garnier",
	"Baptiste Faure",
	"Anaïs André",
	"Victor Vincent",
	"Margaux Perrin",
	"Quentin Morin",
	"Océane Mathieu",
	"Arthur Clément",
	"Céline Gauthier",
	"Damien Lopez",
	"Aurélie Muller",
	"Sébastien Henry",
	"Marion Roussel",
	"Florian Nicolas",
	"Amandine Masson",
	"Kévin Chevalier",
	"Nadia Boyer",
	"Olivier Denis",
	"Bénédicte Lemaire",
	"Franck Duval",
	"Béatrice Joly",
	"Yannick Gautier",
	"Isabelle Roger",
	"Stéphane Roche",
	"Valérie Roy",
	"Christophe Noël",
	"Sandrine Meyer",
	"Grégory Lucas",
	"Karine Meunier",
	"Pascal Jean",
	"Nathalie Perez",
	"Laurent Marchand",
	"Delphine Dufour",
	"David Blanchard",
	"Laetitia Marie",
	"Cédric Barbier",
	"Fanny Brun",
	"Rémi Arnaud",
	"Émilie Martinez",
	"Loïc Gerard",
	"Mélanie Brunet",
	"Adrien Caron",
	"Estelle Picot",
	"Guillaume Renard",
	"Aline Colin",
	"Benoît Vidal",
	"Lucie Gaillard",
	"Mickaël Schmitt",
	"Tiphaine Aubert",
	"Alexis Charles",
	"Noémie Dumas",
	"Jérémy Lacroix",
	"Agathe Fabre",
	"Bastien Leclerc",
	"Solène Lefort",
	"Raphaël Guerin"
];
function createGuests() {
	const groups = [
		"Témoins",
		"Famille Camille",
		"Famille Gabriel",
		"Amis"
	];
	const diets = [
		"Classique",
		"Classique",
		"Classique",
		"Végétarien",
		"Sans gluten",
		"Sans lactose",
		"Classique"
	];
	return GUEST_NAMES.map((name, i) => {
		const tableIndex = Math.floor(i / 8);
		let rsvp = "confirmed";
		if (i >= 72 && i < 77) rsvp = "pending";
		if (i >= 77) rsvp = "declined";
		return {
			id: `g${i + 1}`,
			name,
			group: i < 8 ? "Témoins" : groups[i % 3 + 1],
			rsvp,
			dietary: diets[i % diets.length],
			tableId: rsvp === "confirmed" ? `t${tableIndex % 10 + 1}` : null
		};
	});
}
function createInitialWeddingData() {
	return {
		profile: {
			coupleNames: "Camille & Gabriel",
			dateISO: "2027-06-26",
			dateLabel: "26 juin 2027",
			venue: "Domaine du Mont Noir",
			expectedGuests: 80,
			budgetCap: 25e3,
			cagnotteTarget: 8e3,
			cateringPerGuest: 145
		},
		timeline: [
			{
				id: "e1",
				title: "Installation & fleurs",
				startMinutes: 540,
				durationMinutes: 180,
				zone: "Orangerie",
				ownerAgent: "logistique",
				status: "confirmed"
			},
			{
				id: "e2",
				title: "Préparatifs mariés",
				startMinutes: 660,
				durationMinutes: 150,
				zone: "Suites Est/Ouest",
				ownerAgent: "planning",
				status: "confirmed"
			},
			{
				id: "e3",
				title: "Accueil des invités",
				startMinutes: 870,
				durationMinutes: 30,
				zone: "Allée des Cèdres",
				ownerAgent: "invites",
				status: "confirmed"
			},
			{
				id: "e4",
				title: "Cérémonie laïque",
				startMinutes: 900,
				durationMinutes: 45,
				zone: "Terrasse Panoramique",
				ownerAgent: "planning",
				status: "confirmed"
			},
			{
				id: "e5",
				title: "Cocktail & acoustique",
				startMinutes: 960,
				durationMinutes: 120,
				zone: "Cour d’Honneur",
				ownerAgent: "musique",
				status: "confirmed"
			},
			{
				id: "e6",
				title: "Séance couple & coucher de soleil",
				startMinutes: 1080,
				durationMinutes: 40,
				zone: "Vignes Hautes",
				ownerAgent: "souvenirs",
				status: "confirmed"
			},
			{
				id: "e7",
				title: "Dîner de gala",
				startMinutes: 1140,
				durationMinutes: 150,
				zone: "Grande Salle",
				ownerAgent: "placement",
				status: "confirmed"
			},
			{
				id: "e8",
				title: "Ouverture de bal & DJ",
				startMinutes: 1320,
				durationMinutes: 210,
				zone: "Pavillon Verrière",
				ownerAgent: "musique",
				status: "confirmed"
			},
			{
				id: "e9",
				title: "Navettes retour hôtels",
				startMinutes: 1380,
				durationMinutes: 150,
				zone: "Portail Nord",
				ownerAgent: "logistique",
				status: "pending"
			}
		],
		guests: createGuests(),
		tables: createTables(),
		budget: [
			{
				id: "b1",
				category: "Lieu de réception",
				vendor: "Domaine du Mont Noir",
				planned: 5800,
				actual: 5800,
				paid: 2900
			},
			{
				id: "b2",
				category: "Traiteur (par convive)",
				vendor: "Maison Verrier",
				planned: 11600,
				actual: 10440,
				paid: 3500,
				perGuestUnit: true
			},
			{
				id: "b3",
				category: "Photographie & film",
				vendor: "Atelier Lumière",
				planned: 2400,
				actual: 2400,
				paid: 800
			},
			{
				id: "b4",
				category: "Musique & sonorisation",
				vendor: "Trio Horizon & DJ Léa",
				planned: 1850,
				actual: 1850,
				paid: 600
			},
			{
				id: "b5",
				category: "Fleurs & scénographie",
				vendor: "Herbier Sauvage",
				planned: 1950,
				actual: 2150,
				paid: 700
			},
			{
				id: "b6",
				category: "Transport & navettes",
				vendor: "Monts Mobilité",
				planned: 750,
				actual: 750,
				paid: 0
			},
			{
				id: "b7",
				category: "Papeterie & impressions",
				vendor: "Imprimerie du Parc",
				planned: 650,
				actual: 590,
				paid: 590
			}
		],
		contributions: [
			{
				id: "c1",
				contributor: "Parents de Camille",
				amount: 2500,
				purpose: "Voyage de noces — Kyoto",
				dateLabel: "14 déc.",
				status: "confirmed",
				simulated: true
			},
			{
				id: "c2",
				contributor: "Parents de Gabriel",
				amount: 2e3,
				purpose: "Contribution dîner & champagne",
				dateLabel: "18 déc.",
				status: "confirmed",
				simulated: true
			},
			{
				id: "c3",
				contributor: "Oncle & Tante Bernard",
				amount: 600,
				purpose: "Cagnotte libre",
				dateLabel: "22 déc.",
				status: "confirmed",
				simulated: true
			},
			{
				id: "c4",
				contributor: "Cercle des témoins",
				amount: 750,
				purpose: "Concert privé cocktail",
				dateLabel: "Attendu",
				status: "promised",
				simulated: true
			}
		],
		vendors: [
			{
				id: "v1",
				name: "Domaine du Mont Noir",
				specialty: "Lieu & hébergements",
				status: "confirmed",
				delayMinutes: 0,
				contact: "M. Delacroix",
				amount: 5800
			},
			{
				id: "v2",
				name: "Maison Verrier",
				specialty: "Traiteur",
				status: "confirmed",
				delayMinutes: 0,
				contact: "Chef Verrier",
				amount: 10440
			},
			{
				id: "v3",
				name: "Atelier Lumière",
				specialty: "Photo & vidéo",
				status: "confirmed",
				delayMinutes: 0,
				contact: "Clara N.",
				amount: 2400
			},
			{
				id: "v4",
				name: "Trio Horizon & DJ Léa",
				specialty: "Musique live & soirée",
				status: "confirmed",
				delayMinutes: 0,
				contact: "Léa V.",
				amount: 1850
			},
			{
				id: "v5",
				name: "Herbier Sauvage",
				specialty: "Fleuriste",
				status: "pending",
				delayMinutes: 0,
				contact: "Amélie P.",
				amount: 2150
			},
			{
				id: "v6",
				name: "Monts Mobilité",
				specialty: "Navettes nuit",
				status: "pending",
				delayMinutes: 0,
				contact: "Jean-Luc M.",
				amount: 750
			}
		],
		contracts: [
			{
				id: "k1",
				title: "Convention Domaine du Mont Noir",
				vendorName: "Domaine du Mont Noir",
				status: "signed",
				dueDate: "15 mai 2027",
				amountDue: 2900
			},
			{
				id: "k2",
				title: "Devis menu 72-80 convives",
				vendorName: "Maison Verrier",
				status: "due_soon",
				dueDate: "26 mars 2027",
				amountDue: 3480
			},
			{
				id: "k3",
				title: "Prestation photo & film",
				vendorName: "Atelier Lumière",
				status: "signed",
				dueDate: "01 juin 2027",
				amountDue: 1600
			},
			{
				id: "k4",
				title: "Contrat sonorisation & DJ",
				vendorName: "Trio Horizon & DJ Léa",
				status: "pending_signature",
				dueDate: "10 fév. 2027",
				amountDue: 1250
			},
			{
				id: "k5",
				title: "Scénographie florale",
				vendorName: "Herbier Sauvage",
				status: "pending_signature",
				dueDate: "15 jan. 2027",
				amountDue: 1450
			}
		],
		logistics: [
			{
				id: "l1",
				label: "Livraison mobilier & tables",
				timeMinutes: 540,
				from: "Dépôt Nord",
				to: "Orangerie",
				status: "ready",
				dependency: "Accès camion < 3,5t"
			},
			{
				id: "l2",
				label: "Arrivée matériel audio",
				timeMinutes: 750,
				from: "Atelier son",
				to: "Terrasse",
				status: "ready",
				dependency: "Alimentation 32A"
			},
			{
				id: "l3",
				label: "Navette gare → domaine",
				timeMinutes: 840,
				from: "Gare TGV",
				to: "Mont Noir",
				status: "pending",
				dependency: "14 invités attendus"
			},
			{
				id: "l4",
				label: "Rotations retour 23h–01h30",
				timeMinutes: 1380,
				from: "Portail Nord",
				to: "Hôtels centre",
				status: "ready",
				dependency: "2 minibus réservés"
			}
		],
		music: [
			{
				id: "m1",
				title: "Entrée des mariés (quatuor)",
				moment: "Cérémonie",
				startMinutes: 900,
				durationMinutes: 12,
				energy: 2,
				performer: "Trio Horizon"
			},
			{
				id: "m2",
				title: "Set jazz & bossa acoustique",
				moment: "Cocktail",
				startMinutes: 960,
				durationMinutes: 120,
				energy: 3,
				performer: "Trio Horizon"
			},
			{
				id: "m3",
				title: "Ambiance dîner feutrée",
				moment: "Dîner",
				startMinutes: 1140,
				durationMinutes: 150,
				energy: 2,
				performer: "Playlist AIME"
			},
			{
				id: "m4",
				title: "Première danse & soirée club",
				moment: "Soirée",
				startMinutes: 1320,
				durationMinutes: 210,
				energy: 5,
				performer: "DJ Léa"
			}
		],
		messages: [{
			id: "msg1",
			recipient: "Invités confirmés (72)",
			channel: "email",
			subject: "Save the Date & infos accès Mont Noir",
			body: "Le domaine du Mont Noir vous accueille dès 14h30 le 26 juin 2027. Des navettes partiront de la gare à 14h00.",
			status: "sent",
			simulated: true
		}, {
			id: "msg2",
			recipient: "Herbier Sauvage",
			channel: "email",
			subject: "Validation palette florale nacrée",
			body: "Pouvez-vous confirmer le maintien des fleurs locales afin de rester sous 1 950 € ?",
			status: "awaiting_approval",
			simulated: true
		}],
		memories: [
			{
				id: "mem1",
				title: "Visite repérage Mont Noir",
				type: "photo",
				author: "Camille",
				dateLabel: "04 oct."
			},
			{
				id: "mem2",
				title: "Croquis arches florales",
				type: "photo",
				author: "Amélie P.",
				dateLabel: "18 oct."
			},
			{
				id: "mem3",
				title: "Note vocale vœux — ébauche",
				type: "audio",
				author: "Gabriel",
				dateLabel: "02 nov."
			},
			{
				id: "mem4",
				title: "Teaser d’ouverture de bal",
				type: "video",
				author: "DJ Léa",
				dateLabel: "19 nov."
			},
			{
				id: "mem5",
				title: "Menu dégustation automne",
				type: "note",
				author: "Maison Verrier",
				dateLabel: "10 déc."
			}
		],
		securityChecks: [
			{
				id: "s1",
				label: "Aucun paiement sans signature humaine",
				category: "paiement",
				status: "ok",
				detail: "Verrou actif sur Budget & Cagnotte"
			},
			{
				id: "s2",
				label: "Contrôle anti-doublon événementiel",
				category: "doublon",
				status: "ok",
				detail: "Clés d’idempotence vérifiées"
			},
			{
				id: "s3",
				label: "Validation avant envoi externe (Email/SMS)",
				category: "permission",
				status: "attention",
				detail: "1 message en attente de validation"
			},
			{
				id: "s4",
				label: "Données invités stockées en local",
				category: "rgpd",
				status: "ok",
				detail: "Synchronisation cloud désactivée"
			},
			{
				id: "s5",
				label: "Plan B pluie / orage Mont Noir",
				category: "urgence",
				status: "ok",
				detail: "Orangerie réservée en repli"
			}
		],
		preferences: [
			{
				id: "pref-venue",
				domain: "logistics",
				label: "Domaine du Mont Noir",
				strength: "indispensable",
				note: "Lieu coup de cœur — convention déjà signée.",
				updatedAt: "2026-12-10",
				lockedEntityId: "v1"
			},
			{
				id: "pref-photo",
				domain: "vendors",
				label: "Atelier Lumière",
				strength: "indispensable",
				note: "Souvenirs photo & film prioritaires — contrat signé.",
				updatedAt: "2026-12-12",
				lockedEntityId: "v3"
			},
			{
				id: "pref-music",
				domain: "music",
				label: "Soirée DJ & trio live",
				strength: "souhaitable",
				note: "Ambiance acoustique cocktail puis danse jusqu’à 01h30.",
				updatedAt: "2026-12-15"
			},
			{
				id: "pref-flowers",
				domain: "budget",
				label: "Fleurs & scénographie",
				strength: "flexible",
				note: "Palette nacrée locale ajustable pour respecter le plafond.",
				updatedAt: "2026-12-20"
			}
		]
	};
}
function createInitialAgents() {
	return {
		planning: {
			id: "planning",
			index: 0,
			name: "Planning",
			shortName: "Planning",
			role: "Chef d’orchestre horloger du jour J",
			pillar: "architecture",
			color: AIME_COLORS.architecture,
			accentTo: AIME_COLORS.intelligente,
			dependencies: [
				"logistique",
				"musique",
				"prestataires",
				"souvenirs"
			],
			state: "ready",
			progress: 82,
			summaryMetric: "9",
			summaryLabel: "séquences",
			missions: [{
				id: "mp1",
				title: "Verrouiller l’horaire de cérémonie (15h00)",
				progress: 100,
				status: "done"
			}, {
				id: "mp2",
				title: "Synchroniser les temps morts avec DJ & photo",
				progress: 70,
				status: "active"
			}],
			tools: [{
				id: "tp1",
				name: "Calculateur de décalage horaire",
				kind: "calcul",
				status: "operationnel"
			}, {
				id: "tp2",
				name: "Export Google Calendar",
				kind: "connecteur",
				status: "a_connecter"
			}],
			memory: ["Cérémonie fixée à 15h00 sur la terrasse.", "Coucher de soleil estimé vers 21h45 le 26 juin."],
			permissions: [{
				id: "pp1",
				action: "Recalculer les créneaux internes",
				mode: "auto",
				reason: "Sans impact externe"
			}, {
				id: "pp2",
				action: "Décaler une heure officielle annoncée",
				mode: "validation",
				reason: "Implique invités & prestataires"
			}],
			activity: [{
				id: "ap1",
				timestamp: "09:12",
				message: "Cadran 24h synchronisé sur 144 graduations.",
				phase: "SYNCHRONISER",
				kind: "info"
			}]
		},
		invites: {
			id: "invites",
			index: 1,
			name: "Invités",
			shortName: "Invités",
			role: "Suivi des présences, régimes et affinités",
			pillar: "ensemble",
			color: AIME_COLORS.ensemble,
			accentTo: AIME_COLORS.memoire,
			dependencies: [
				"placement",
				"budget",
				"communication"
			],
			state: "in_progress",
			progress: 90,
			summaryMetric: "72/80",
			summaryLabel: "confirmés",
			missions: [{
				id: "mi1",
				title: "Relancer les 5 réponses en attente",
				progress: 60,
				status: "active"
			}, {
				id: "mi2",
				title: "Consolider les régimes alimentaires",
				progress: 100,
				status: "done"
			}],
			tools: [{
				id: "ti1",
				name: "Compteur RSVP déterministe",
				kind: "calcul",
				status: "operationnel"
			}, {
				id: "ti2",
				name: "Import CSV / Carnet d’adresses",
				kind: "orchestration",
				status: "operationnel"
			}],
			memory: ["72 invités confirmés, 5 en attente, 3 déclinés.", "14 invités arrivent par la gare TGV."],
			permissions: [{
				id: "pi1",
				action: "Mettre à jour le statut RSVP",
				mode: "auto",
				reason: "État interne réversible"
			}, {
				id: "pi2",
				action: "Envoyer une relance individuelle",
				mode: "validation",
				reason: "Communication externe"
			}],
			activity: [{
				id: "ai1",
				timestamp: "09:18",
				message: "Base de 80 fiches invités vérifiée (démo).",
				phase: "VÉRIFIER",
				kind: "info",
				simulated: true
			}]
		},
		placement: {
			id: "placement",
			index: 2,
			name: "Placement",
			shortName: "Placement",
			role: "Harmonie des tables circulaires et capacités",
			pillar: "architecture",
			color: AIME_COLORS.architecture,
			accentTo: AIME_COLORS.memoire,
			dependencies: [
				"invites",
				"budget",
				"planning"
			],
			state: "ready",
			progress: 88,
			summaryMetric: "10",
			summaryLabel: "tables",
			missions: [{
				id: "mpl1",
				title: "Équilibrer les 10 tables de 8 convives",
				progress: 90,
				status: "active"
			}, {
				id: "mpl2",
				title: "Placer les témoins près de la table mariés",
				progress: 100,
				status: "done"
			}],
			tools: [{
				id: "tpl1",
				name: "Optimiseur de capacité circulaire",
				kind: "calcul",
				status: "operationnel"
			}],
			memory: ["Capacité maximale de la Grande Salle : 80 places.", "Table Olivier réservée aux témoins."],
			permissions: [{
				id: "ppl1",
				action: "Réorganiser une place libre",
				mode: "auto",
				reason: "Suggestion réversible"
			}],
			activity: [{
				id: "apl1",
				timestamp: "09:20",
				message: "Aucune surcharge détectée sur les 10 tables.",
				phase: "VÉRIFIER",
				kind: "info"
			}]
		},
		budget: {
			id: "budget",
			index: 3,
			name: "Budget",
			shortName: "Budget",
			role: "Équilibre financier déterministe et prévisions",
			pillar: "intelligente",
			color: AIME_COLORS.intelligente,
			accentTo: AIME_COLORS.architecture,
			dependencies: [
				"cagnotte",
				"invites",
				"prestataires",
				"contrats"
			],
			state: "ready",
			progress: 78,
			summaryMetric: "23 980 €",
			summaryLabel: "engagés",
			missions: [{
				id: "mb1",
				title: "Maintenir l’enveloppe sous 25 000 €",
				progress: 100,
				status: "done"
			}, {
				id: "mb2",
				title: "Surveiller le poste fleurs (+200 €)",
				progress: 55,
				status: "active"
			}],
			tools: [{
				id: "tb1",
				name: "Moteur de calcul budgétaire exact",
				kind: "calcul",
				status: "operationnel"
			}, {
				id: "tb2",
				name: "Agrégateur bancaire",
				kind: "connecteur",
				status: "a_connecter"
			}],
			memory: ["Coût traiteur : 145 € par convive confirmé.", "Plafond strict : 25 000 €."],
			permissions: [{
				id: "pb1",
				action: "Recalculer les totaux et marges",
				mode: "auto",
				reason: "Lecture et mathématique pure"
			}, {
				id: "pb2",
				action: "Déclencher un virement ou paiement",
				mode: "bloque",
				reason: "Sécurité financière absolue"
			}],
			activity: [{
				id: "ab1",
				timestamp: "09:25",
				message: "Marge disponible recalculée : 1 020 €.",
				phase: "VÉRIFIER",
				kind: "info"
			}]
		},
		cagnotte: {
			id: "cagnotte",
			index: 4,
			name: "Cagnotte",
			shortName: "Cagnotte",
			role: "Contributions des proches et affectations",
			pillar: "ensemble",
			color: AIME_COLORS.ensemble,
			accentTo: AIME_COLORS.intelligente,
			dependencies: [
				"budget",
				"contrats",
				"communication"
			],
			state: "in_progress",
			progress: 64,
			summaryMetric: "5 100 €",
			summaryLabel: "confirmés",
			missions: [{
				id: "mc1",
				title: "Atteindre l’objectif de 8 000 €",
				progress: 64,
				status: "active"
			}],
			tools: [{
				id: "tc1",
				name: "Suivi des promesses et virements",
				kind: "calcul",
				status: "operationnel"
			}, {
				id: "tc2",
				name: "Passerelle de paiement Stripe",
				kind: "connecteur",
				status: "a_connecter"
			}],
			memory: ["5 100 € confirmés (démo), 750 € promis.", "Cible principale : voyage à Kyoto."],
			permissions: [{
				id: "pc1",
				action: "Enregistrer une promesse simulée",
				mode: "auto",
				reason: "Mode démonstration"
			}, {
				id: "pc2",
				action: "Encaisser un paiement réel",
				mode: "bloque",
				reason: "Connecteur non activé"
			}],
			activity: [{
				id: "ac1",
				timestamp: "09:30",
				message: "3 contributions simulées enregistrées.",
				phase: "SYNCHRONISER",
				kind: "info",
				simulated: true
			}]
		},
		prestataires: {
			id: "prestataires",
			index: 5,
			name: "Prestataires",
			shortName: "Prestataires",
			role: "Coordination des artisans et confirmations",
			pillar: "intelligente",
			color: AIME_COLORS.intelligente,
			accentTo: AIME_COLORS.memoire,
			dependencies: [
				"contrats",
				"planning",
				"budget",
				"logistique",
				"communication"
			],
			state: "ready",
			progress: 72,
			summaryMetric: "4/6",
			summaryLabel: "confirmés",
			missions: [{
				id: "mpr1",
				title: "Confirmer le devis final fleuriste",
				progress: 45,
				status: "waiting_human"
			}, {
				id: "mpr2",
				title: "Valider le nombre de couverts traiteur",
				progress: 80,
				status: "active"
			}],
			tools: [{
				id: "tpr1",
				name: "Graphe de dépendances prestataires",
				kind: "orchestration",
				status: "operationnel"
			}],
			memory: ["4 prestataires majeurs validés.", "Herbier Sauvage en attente de réponse finale."],
			permissions: [{
				id: "ppr1",
				action: "Préparer une mise à jour prestataire",
				mode: "auto",
				reason: "Brouillon uniquement"
			}, {
				id: "ppr2",
				action: "Valider une commande ou modification payante",
				mode: "validation",
				reason: "Engagement contractuel"
			}],
			activity: [{
				id: "apr1",
				timestamp: "09:32",
				message: "Maison Verrier prêt pour l’ajustement effectif.",
				phase: "OBSERVER",
				kind: "info"
			}]
		},
		contrats: {
			id: "contrats",
			index: 6,
			name: "Contrats",
			shortName: "Contrats",
			role: "Échéances documentaires et signatures",
			pillar: "memoire",
			color: AIME_COLORS.memoire,
			accentTo: AIME_COLORS.intelligente,
			dependencies: [
				"prestataires",
				"budget",
				"securite"
			],
			state: "needs_human",
			progress: 56,
			summaryMetric: "2/5",
			summaryLabel: "signés",
			missions: [{
				id: "mco1",
				title: "Signer le contrat DJ Léa avant le 10 fév.",
				progress: 30,
				status: "waiting_human"
			}, {
				id: "mco2",
				title: "Vérifier l’acompte traiteur du 26 mars",
				progress: 65,
				status: "active"
			}],
			tools: [{
				id: "tco1",
				name: "Calendrier d’échéances contractuelles",
				kind: "calcul",
				status: "operationnel"
			}, {
				id: "tco2",
				name: "Signature électronique eIDAS",
				kind: "connecteur",
				status: "a_connecter"
			}],
			memory: ["2 contrats en attente de signature humaine.", "10 680 € d’échéances restantes cumulées."],
			permissions: [{
				id: "pco1",
				action: "Signer un contrat",
				mode: "bloque",
				reason: "Signature humaine obligatoire"
			}],
			activity: [{
				id: "aco1",
				timestamp: "09:40",
				message: "Échéance fleuriste proche (15 jan. 2027).",
				phase: "OBSERVER",
				kind: "validation"
			}]
		},
		logistique: {
			id: "logistique",
			index: 7,
			name: "Logistique",
			shortName: "Logistique",
			role: "Flux matériels, navettes et dépendances terrain",
			pillar: "architecture",
			color: AIME_COLORS.architecture,
			accentTo: AIME_COLORS.ensemble,
			dependencies: [
				"planning",
				"prestataires",
				"securite"
			],
			state: "ready",
			progress: 75,
			summaryMetric: "4",
			summaryLabel: "trajets",
			missions: [{
				id: "ml1",
				title: "Confirmer les horaires de navettes gare",
				progress: 60,
				status: "active"
			}],
			tools: [{
				id: "tl1",
				name: "Analyseur de dépendances horaires",
				kind: "calcul",
				status: "operationnel"
			}],
			memory: ["Accès camion limité à 3,5 tonnes.", "Orangerie prête en solution de repli météo."],
			permissions: [{
				id: "pl1",
				action: "Ajuster les créneaux logistiques internes",
				mode: "auto",
				reason: "Simulation terrain"
			}],
			activity: [{
				id: "al1",
				timestamp: "09:41",
				message: "Fenêtre d’installation validée (09h–12h).",
				phase: "VÉRIFIER",
				kind: "info"
			}]
		},
		musique: {
			id: "musique",
			index: 8,
			name: "Musique",
			shortName: "Musique",
			role: "Séquences sonores, transitions et rythme",
			pillar: "ensemble",
			color: AIME_COLORS.ensemble,
			accentTo: AIME_COLORS.architecture,
			dependencies: [
				"planning",
				"prestataires",
				"souvenirs"
			],
			state: "completed",
			progress: 100,
			summaryMetric: "4",
			summaryLabel: "séquences",
			missions: [{
				id: "mmu1",
				title: "Programmer les 4 séquences de la journée",
				progress: 100,
				status: "done"
			}],
			tools: [{
				id: "tmu1",
				name: "Séquenceur horaire énergétique",
				kind: "calcul",
				status: "operationnel"
			}],
			memory: ["Trio Horizon assure cérémonie & cocktail.", "DJ Léa prend le relais à 22h00."],
			permissions: [{
				id: "pmu1",
				action: "Proposer une extension musicale",
				mode: "auto",
				reason: "Proposition sans frais engagés"
			}],
			activity: [{
				id: "amu1",
				timestamp: "09:44",
				message: "Transitions acoustiques alignées sur le cadran.",
				phase: "SYNCHRONISER",
				kind: "info"
			}]
		},
		communication: {
			id: "communication",
			index: 9,
			name: "Communication",
			shortName: "Comms",
			role: "Flux de messages soumis à validation humaine",
			pillar: "intelligente",
			color: AIME_COLORS.intelligente,
			accentTo: AIME_COLORS.ensemble,
			dependencies: [
				"invites",
				"prestataires",
				"planning",
				"cagnotte"
			],
			state: "needs_human",
			progress: 68,
			summaryMetric: "1",
			summaryLabel: "à valider",
			missions: [{
				id: "mcm1",
				title: "Valider l’email adressé au fleuriste",
				progress: 50,
				status: "waiting_human"
			}],
			tools: [{
				id: "tcm1",
				name: "Rédacteur de brouillons contextualisés",
				kind: "orchestration",
				status: "operationnel"
			}, {
				id: "tcm2",
				name: "Passerelle Email / SMS (Resend)",
				kind: "connecteur",
				status: "a_connecter"
			}],
			memory: ["Aucun message externe n’est envoyé sans accord humain."],
			permissions: [{
				id: "pcm1",
				action: "Préparer un brouillon",
				mode: "auto",
				reason: "Aucune diffusion externe"
			}, {
				id: "pcm2",
				action: "Envoyer email ou SMS réel",
				mode: "validation",
				reason: "Validation obligatoire"
			}],
			activity: [{
				id: "acm1",
				timestamp: "09:46",
				message: "1 brouillon en attente de validation humaine.",
				phase: "PLANIFIER",
				kind: "validation"
			}]
		},
		souvenirs: {
			id: "souvenirs",
			index: 10,
			name: "Souvenirs",
			shortName: "Souvenirs",
			role: "Constellation des médias, vœux et récits",
			pillar: "memoire",
			color: AIME_COLORS.memoire,
			accentTo: AIME_COLORS.ensemble,
			dependencies: [
				"planning",
				"musique",
				"invites"
			],
			state: "ready",
			progress: 48,
			summaryMetric: "5",
			summaryLabel: "médias",
			missions: [{
				id: "ms1",
				title: "Collecter les notes vocales des témoins",
				progress: 40,
				status: "active"
			}],
			tools: [{
				id: "ts1",
				name: "Index mémoire locale",
				kind: "orchestration",
				status: "operationnel"
			}, {
				id: "ts2",
				name: "Stockage média Supabase",
				kind: "connecteur",
				status: "a_connecter"
			}],
			memory: ["Album privé prévu pour les 80 invités après le jour J."],
			permissions: [{
				id: "ps1",
				action: "Archiver un média localement",
				mode: "auto",
				reason: "Stockage interne"
			}],
			activity: [{
				id: "as1",
				timestamp: "09:50",
				message: "5 éléments classés dans la constellation mémoire.",
				phase: "SYNCHRONISER",
				kind: "info"
			}]
		},
		securite: {
			id: "securite",
			index: 11,
			name: "Sécurité",
			shortName: "Sécurité",
			role: "Garde-fous, permissions et intégrité système",
			pillar: "memoire",
			color: AIME_COLORS.memoire,
			accentTo: AIME_COLORS.architecture,
			dependencies: [
				"contrats",
				"budget",
				"communication",
				"logistique"
			],
			state: "ready",
			progress: 94,
			summaryMetric: "4/5",
			summaryLabel: "conformes",
			missions: [{
				id: "mse1",
				title: "Superviser les validations humaines en file",
				progress: 94,
				status: "active"
			}],
			tools: [{
				id: "tse1",
				name: "Contrôle d’idempotence & coûts",
				kind: "calcul",
				status: "operationnel"
			}],
			memory: ["Paiements et signatures verrouillés en validation humaine stricte."],
			permissions: [{
				id: "pse1",
				action: "Bloquer une action dupliquée",
				mode: "auto",
				reason: "Intégrité du moteur"
			}],
			activity: [{
				id: "ase1",
				timestamp: "09:52",
				message: "Tous les garde-fous financiers sont actifs.",
				phase: "VÉRIFIER",
				kind: "info"
			}]
		}
	};
}
function createInitialValidations() {
	return [{
		id: "val-init-1",
		agentId: "communication",
		title: "Valider l’email à Herbier Sauvage",
		description: "Demande de confirmation sur le maintien des fleurs locales pour maîtriser les +200 € d’écart.",
		impact: "Aucun envoi réel tant que le connecteur email n’est pas activé (simulation).",
		severity: "approval",
		status: "pending",
		createdAt: "09:46",
		simulated: true,
		actionType: "notify_vendor"
	}, {
		id: "val-init-2",
		agentId: "contrats",
		title: "Signature humaine : contrat DJ Léa",
		description: "Échéance de signature fixée au 10 février 2027 (acompte de 1 250 €).",
		impact: "Action strictement manuelle — aucune signature automatique autorisée.",
		severity: "approval",
		status: "pending",
		createdAt: "09:40",
		simulated: true,
		actionType: "allocate_funds"
	}];
}
function createInitialEvents() {
	return [{
		id: "evt-init-1",
		idempotencyKey: "boot-sync-v1",
		timestamp: "09:10",
		source: "planning",
		targets: [
			"invites",
			"placement",
			"budget"
		],
		phase: "SYNCHRONISER",
		message: "État central Camille & Gabriel initialisé en mémoire locale (données de démonstration).",
		simulated: true,
		costEstimateEur: 0,
		status: "ok"
	}];
}
function createInitialSnapshot() {
	return {
		agents: createInitialAgents(),
		wedding: createInitialWeddingData(),
		validations: createInitialValidations(),
		events: createInitialEvents(),
		pulses: [],
		activePhase: null,
		activeScenario: null,
		automationLevel: 2,
		seenKeys: ["boot-sync-v1"],
		totalSimulatedCostEur: 0,
		aiCallsCount: 0,
		localRuleRuns: 0
	};
}
/** Current wall-clock label (HH:MM local time). Used for UI logs only — never for legal dates. */
function nowHHMM() {
	const d = /* @__PURE__ */ new Date();
	return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
/** Wall-clock date in ISO YYYY-MM-DD (host local). */
function nowISODate() {
	return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
/** Milliseconds since process/page start when available, otherwise wall-clock. */
function nowMs() {
	return typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now();
}
/** Round a elapsed ms span to centisecond precision with a 0.01 floor. */
function roundMs(start) {
	return Math.max(.01, Math.round((nowMs() - start) * 100) / 100);
}
/** Short unique id (not cryptographic, UI logs only). */
function uid(prefix) {
	return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
/** Deep-clone of the single source of truth so simulators never touch live state. */
function cloneWeddingState(wedding) {
	return JSON.parse(JSON.stringify(wedding));
}
/**
* Pure deterministic, verifiable calculations.
* AI never replaces arithmetic for budgets, capacities, or timelines.
*/
function computeGuestStats(wedding) {
	const confirmed = wedding.guests.filter((g) => g.rsvp === "confirmed").length;
	const pending = wedding.guests.filter((g) => g.rsvp === "pending").length;
	const declined = wedding.guests.filter((g) => g.rsvp === "declined").length;
	const seated = wedding.guests.filter((g) => g.rsvp === "confirmed" && g.tableId !== null).length;
	const unseated = confirmed - seated;
	return {
		total: wedding.guests.length,
		confirmed,
		pending,
		declined,
		seated,
		unseated,
		responseRate: wedding.guests.length ? Math.round((confirmed + declined) / wedding.guests.length * 100) : 0
	};
}
function computeTableStats(wedding) {
	return wedding.tables.map((table) => {
		const occupants = wedding.guests.filter((g) => g.rsvp === "confirmed" && g.tableId === table.id);
		const overbooked = occupants.length > table.capacity;
		return {
			...table,
			occupants,
			occupied: occupants.length,
			free: Math.max(0, table.capacity - occupants.length),
			overbooked
		};
	});
}
function computeBudgetTotals(wedding) {
	const planned = wedding.budget.reduce((sum, l) => sum + l.planned, 0);
	const actual = wedding.budget.reduce((sum, l) => sum + l.actual, 0);
	const paid = wedding.budget.reduce((sum, l) => sum + l.paid, 0);
	const cap = wedding.profile.budgetCap;
	const remaining = cap - actual;
	const unpaid = actual - paid;
	const ratio = cap > 0 ? Math.min(100, Math.round(actual / cap * 100)) : 0;
	return {
		cap,
		planned,
		actual,
		paid,
		unpaid,
		remaining,
		overBudget: remaining < 0,
		ratio
	};
}
function computeCagnotteTotals(wedding) {
	const confirmed = wedding.contributions.filter((c) => c.status === "confirmed").reduce((sum, c) => sum + c.amount, 0);
	const promised = wedding.contributions.filter((c) => c.status === "promised").reduce((sum, c) => sum + c.amount, 0);
	const target = wedding.profile.cagnotteTarget;
	const progress = target > 0 ? Math.min(100, Math.round(confirmed / target * 100)) : 0;
	return {
		confirmed,
		promised,
		projected: confirmed + promised,
		target,
		remaining: Math.max(0, target - confirmed),
		progress,
		countConfirmed: wedding.contributions.filter((c) => c.status === "confirmed").length
	};
}
function computeContractTotals(wedding) {
	const signed = wedding.contracts.filter((c) => c.status === "signed").length;
	const pendingSignature = wedding.contracts.filter((c) => c.status === "pending_signature").length;
	const dueSoon = wedding.contracts.filter((c) => c.status === "due_soon").length;
	const amountDue = wedding.contracts.filter((c) => c.status !== "signed" || c.amountDue > 0).reduce((sum, c) => sum + c.amountDue, 0);
	return {
		total: wedding.contracts.length,
		signed,
		pendingSignature,
		dueSoon,
		amountDue
	};
}
function computeVendorSummary(wedding) {
	const confirmed = wedding.vendors.filter((v) => v.status === "confirmed").length;
	const delayed = wedding.vendors.filter((v) => v.status === "delayed").length;
	const pending = wedding.vendors.filter((v) => v.status === "pending").length;
	return {
		total: wedding.vendors.length,
		confirmed,
		delayed,
		pending
	};
}
function computeExpectedCatering(wedding) {
	const confirmedCount = wedding.guests.filter((g) => g.rsvp === "confirmed").length;
	const pendingCount = wedding.guests.filter((g) => g.rsvp === "pending").length;
	const unitCost = wedding.profile.cateringPerGuest;
	return {
		confirmedCount,
		pendingCount,
		unitCost,
		expectedActual: confirmedCount * unitCost,
		projectedWithPending: (confirmedCount + pendingCount) * unitCost
	};
}
/**
* Single canonical catering synchronization helper reused by
* proactiveEngine, orchestrator scenarios, formulaEngine, and consequenceSimulator.
*/
function recalculateCateringLine(wedding) {
	const { confirmedCount, unitCost, expectedActual } = computeExpectedCatering(wedding);
	const cateringLine = wedding.budget.find((l) => l.perGuestUnit);
	const previousActual = cateringLine ? cateringLine.actual : expectedActual;
	if (!cateringLine || cateringLine.actual === expectedActual) return {
		budget: wedding.budget,
		changed: false,
		expectedActual,
		previousActual,
		confirmedCount,
		unitCost
	};
	return {
		budget: wedding.budget.map((l) => l.perGuestUnit ? {
			...l,
			actual: expectedActual
		} : l),
		changed: true,
		expectedActual,
		previousActual,
		confirmedCount,
		unitCost
	};
}
function computeBudgetSavingsPlan(wedding, targetSavingEur) {
	const suggestions = [];
	let remainingTarget = Math.max(0, targetSavingEur);
	const overLines = wedding.budget.filter((l) => !l.perGuestUnit && l.actual > l.planned).sort((a, b) => b.actual - b.planned - (a.actual - a.planned));
	for (const line of overLines) {
		if (remainingTarget <= 0) break;
		const variance = line.actual - line.planned;
		const saving = Math.min(variance, remainingTarget);
		suggestions.push({
			item: `${line.category} (${line.vendor}) — résorber le dépassement réel`,
			saving
		});
		remainingTarget -= saving;
	}
	if (remainingTarget > 0) for (const f of [
		{
			item: "Décoration florale — fleurs de saison locales",
			share: .4
		},
		{
			item: "Option dessert / buffet plutôt que pièce montée",
			share: .3
		},
		{
			item: "Location mobilier — réduction éléments secondaires",
			share: .3
		}
	]) {
		const s = Math.round(remainingTarget * f.share);
		if (s > 0) suggestions.push({
			item: f.item,
			saving: s
		});
	}
	const total = suggestions.reduce((sum, s) => sum + s.saving, 0);
	return {
		suggestions,
		totalSaving: total,
		projectedBudget: computeBudgetTotals(wedding).actual - total
	};
}
/**
* Full economic intelligence breakdown distinguishing strictly:
* prévu (planned), engagé (committed), payé (paid), disponible (available),
* prévisionnel (forecast with pending guests), fixed, variable, deposits, and signed commitments.
*/
function computeEconomicBreakdown(wedding) {
	const planned = wedding.budget.reduce((sum, l) => sum + l.planned, 0);
	const committed = wedding.budget.reduce((sum, l) => sum + l.actual, 0);
	const paid = wedding.budget.reduce((sum, l) => sum + l.paid, 0);
	const cap = wedding.profile.budgetCap;
	const available = cap - committed;
	const unpaid = committed - paid;
	const fixedTotal = wedding.budget.filter((l) => !l.perGuestUnit).reduce((sum, l) => sum + l.actual, 0);
	const variableTotal = wedding.budget.filter((l) => Boolean(l.perGuestUnit)).reduce((sum, l) => sum + l.actual, 0);
	const expected = computeExpectedCatering(wedding);
	const forecast = committed + expected.pendingCount * expected.unitCost;
	const signedVendorNames = new Set(wedding.contracts.filter((c) => c.status === "signed").map((c) => c.vendorName));
	let nonCompressibleTotal = 0;
	for (const line of wedding.budget) if (signedVendorNames.has(line.vendor)) nonCompressibleTotal += line.actual;
	else nonCompressibleTotal += line.paid;
	return {
		cap,
		planned,
		committed,
		paid,
		available,
		forecast,
		unpaid,
		fixedTotal,
		variableTotal,
		depositsPaid: paid,
		nonCompressibleTotal,
		signedVendors: Array.from(signedVendorNames),
		overBudget: available < 0,
		forecastOverBudget: cap - forecast < 0,
		ratio: cap > 0 ? Math.min(100, Math.round(committed / cap * 100)) : 0
	};
}
/**
* Search savings WITHOUT modifying signed contracts, without inventing new vendor tariffs,
* and respecting memorized indispensable preferences.
* Strictly separates calculable savings from hypothetical/negotiable savings.
*/
function computeDetailedSavingsPlan(wedding, targetSavingEur) {
	const econ = computeEconomicBreakdown(wedding);
	const signedSet = new Set(econ.signedVendors);
	const preferences = wedding.preferences ?? [];
	const lockedNames = new Set(preferences.filter((p) => p.strength === "indispensable").map((p) => p.label.toLowerCase()));
	const suggestions = [];
	const incompressibleLines = [];
	let remainingTarget = Math.max(0, targetSavingEur);
	for (const line of wedding.budget) {
		const isSigned = signedSet.has(line.vendor);
		const isIndispensable = Array.from(lockedNames).some((n) => line.category.toLowerCase().includes(n) || line.vendor.toLowerCase().includes(n));
		if (isSigned) {
			incompressibleLines.push({
				category: line.category,
				vendor: line.vendor,
				lockedAmount: line.actual,
				reason: "Contrat signé — pénalités éventuelles selon clause"
			});
			continue;
		}
		if (line.paid >= line.actual && line.actual > 0) {
			incompressibleLines.push({
				category: line.category,
				vendor: line.vendor,
				lockedAmount: line.paid,
				reason: "Montant déjà réglé"
			});
			continue;
		}
		if (isIndispensable) {
			incompressibleLines.push({
				category: line.category,
				vendor: line.vendor,
				lockedAmount: line.actual,
				reason: "Marqué « Indispensable » dans vos préférences"
			});
			continue;
		}
		if (!line.perGuestUnit && line.actual > line.planned && remainingTarget > 0) {
			const variance = line.actual - line.planned;
			const roomAfterPaid = Math.max(0, line.actual - line.paid);
			const saving = Math.min(variance, roomAfterPaid, remainingTarget);
			if (saving > 0) {
				suggestions.push({
					id: `sav-calc-${line.id}`,
					category: line.category,
					vendor: line.vendor,
					saving,
					kind: "calculable",
					detail: `Dépassement réel constaté (${formatEur(line.actual)} vs ${formatEur(line.planned)} prévu) sur devis non signé.`
				});
				remainingTarget -= saving;
			}
		}
	}
	if (remainingTarget > 0) {
		const negotiableLines = wedding.budget.filter((line) => {
			if (signedSet.has(line.vendor)) return false;
			if (Math.max(0, line.actual - line.paid) <= 0) return false;
			return !Array.from(lockedNames).some((n) => line.category.toLowerCase().includes(n) || line.vendor.toLowerCase().includes(n));
		}).sort((a, b) => (b.perGuestUnit ? 1 : 0) - (a.perGuestUnit ? 1 : 0));
		for (const line of negotiableLines) {
			if (remainingTarget <= 0) break;
			const alreadySuggested = suggestions.filter((s) => s.category === line.category && s.vendor === line.vendor).reduce((sum, s) => sum + s.saving, 0);
			const maxUnpaid = Math.max(0, line.actual - line.paid - alreadySuggested);
			if (maxUnpaid <= 0) continue;
			if (line.perGuestUnit) {
				const unit = wedding.profile.cateringPerGuest;
				const maxGuestsReducible = unit > 0 ? Math.floor(maxUnpaid / unit) : 0;
				if (maxGuestsReducible > 0) {
					const neededGuests = Math.ceil(remainingTarget / unit);
					const guestsToAdjust = Math.min(maxGuestsReducible, neededGuests);
					const saving = guestsToAdjust * unit;
					if (saving > 0) {
						suggestions.push({
							id: `sav-hyp-cat-${line.id}`,
							category: line.category,
							vendor: line.vendor,
							saving,
							kind: "hypothese",
							detail: `Hypothèse à négocier : ajuster le périmètre menu ou l’effectif (${guestsToAdjust} couvert(s) × ${formatEur(unit)}). Aucun nouveau tarif inventé.`
						});
						remainingTarget -= saving;
					}
				}
			} else {
				const saving = Math.min(maxUnpaid, remainingTarget);
				suggestions.push({
					id: `sav-hyp-${line.id}`,
					category: line.category,
					vendor: line.vendor,
					saving,
					kind: "hypothese",
					detail: `Hypothèse à négocier avant signature : réduire le périmètre dans la limite du solde non payé (${formatEur(maxUnpaid)}).`
				});
				remainingTarget -= saving;
			}
		}
	}
	const calculableTotal = suggestions.filter((s) => s.kind === "calculable").reduce((sum, s) => sum + s.saving, 0);
	const hypotheticalTotal = suggestions.filter((s) => s.kind === "hypothese").reduce((sum, s) => sum + s.saving, 0);
	const totalIdentified = calculableTotal + hypotheticalTotal;
	return {
		targetSavingEur,
		calculableTotal,
		hypotheticalTotal,
		totalIdentified,
		unmetTarget: Math.max(0, targetSavingEur - totalIdentified),
		suggestions,
		incompressibleLines,
		projectedCommitted: Math.max(0, econ.committed - totalIdentified),
		honestyNote: "Aucun contrat signé n’est modifié et aucun tarif fictif n’est inventé. Les économies hypothétiques nécessitent une négociation humaine."
	};
}
function formatEur(amount) {
	return new Intl.NumberFormat("fr-FR", {
		style: "currency",
		currency: "EUR",
		maximumFractionDigits: 0
	}).format(amount);
}
/**
* Single authoritative registry of elementary capabilities across all 12 AIME agents.
* Designed once, composed infinitely inside Formules AIME without modifying the engine.
*/
var CAPABILITY_REGISTRY = [
	{
		id: "planning.shift_timeline",
		agentId: "planning",
		name: "Recalculer les créneaux horaires",
		description: "Décale de façon déterministe les séquences concernées sur les 144 graduations 24h.",
		inputs: ["eventId", "deltaMinutes"],
		outputs: ["timelineMiseAJour", "evenementsDecales"],
		conditions: ["Séquence existante sur le cadran"],
		permissionMode: "auto",
		dependencies: ["logistique", "musique"],
		requiresHumanValidation: false,
		status: "operationnel",
		estimatedAiCostEur: 0
	},
	{
		id: "planning.activate_plan_b",
		agentId: "planning",
		name: "Basculer vers le Plan B Orangerie",
		description: "Réoriente les séquences extérieures (cérémonie, cocktail) vers la zone couverte.",
		inputs: ["meteoAlerte"],
		outputs: ["nouvellesZones"],
		conditions: ["Risque pluie ou orage détecté"],
		permissionMode: "validation",
		dependencies: ["logistique", "prestataires"],
		requiresHumanValidation: true,
		status: "simule",
		estimatedAiCostEur: 0
	},
	{
		id: "invites.update_rsvp",
		agentId: "invites",
		name: "Actualiser les présences RSVP",
		description: "Recalcule immédiatement les confirmés, en attente, déclinés et le taux de réponse.",
		inputs: ["guestId", "nouveauStatut"],
		outputs: ["effectifConfirme", "invitesNonPlaces"],
		conditions: ["Fiche invité valide"],
		permissionMode: "auto",
		dependencies: ["placement", "budget"],
		requiresHumanValidation: false,
		status: "operationnel",
		estimatedAiCostEur: 0
	},
	{
		id: "placement.rebalance_tables",
		agentId: "placement",
		name: "Rééquilibrer les tables circulaires",
		description: "Place les invités confirmés sans siège ou libère les places suite à un désistement.",
		inputs: ["invitesConfirmes", "tables"],
		outputs: ["tablesEquilibrees", "placesLibres"],
		conditions: ["Places libres disponibles"],
		permissionMode: "auto",
		dependencies: ["invites"],
		requiresHumanValidation: false,
		status: "operationnel",
		estimatedAiCostEur: 0
	},
	{
		id: "budget.recalc_catering",
		agentId: "budget",
		name: "Recalculer le poste traiteur exact",
		description: "Multiplie le nombre d’invités confirmés par le tarif unitaire traiteur (calcul pur).",
		inputs: ["effectifConfirme", "tarifUnitaire"],
		outputs: ["totalTraiteur", "margeRestante"],
		conditions: ["Tarif unitaire renseigné"],
		permissionMode: "auto",
		dependencies: ["invites", "prestataires"],
		requiresHumanValidation: false,
		status: "operationnel",
		estimatedAiCostEur: 0
	},
	{
		id: "budget.savings_plan",
		agentId: "budget",
		name: "Élaborer un plan d’économie",
		description: "Propose des pistes déterministes de réduction budgétaire sans dépasser le plafond.",
		inputs: ["objectifEconomieEur"],
		outputs: ["pistesEconomie", "budgetProjete"],
		conditions: ["Dépassement ou écart détecté"],
		permissionMode: "auto",
		dependencies: ["prestataires", "cagnotte"],
		requiresHumanValidation: false,
		status: "operationnel",
		estimatedAiCostEur: 0
	},
	{
		id: "cagnotte.register_contribution",
		agentId: "cagnotte",
		name: "Consolider une contribution",
		description: "Enregistre une contribution confirmée (mode démo) et met à jour le taux de couverture.",
		inputs: ["montantEur", "contributeur"],
		outputs: ["fondsConfirmes", "tauxObjectif"],
		conditions: ["Montant positif"],
		permissionMode: "auto",
		dependencies: ["budget", "contrats"],
		requiresHumanValidation: false,
		status: "simule",
		estimatedAiCostEur: 0
	},
	{
		id: "cagnotte.collect_payment",
		agentId: "cagnotte",
		name: "Encaisser un paiement réel (Stripe)",
		description: "Passerelle de paiement externe non connectée et strictement bloquée.",
		inputs: ["montantEur", "moyenPaiement"],
		outputs: ["recuPaiement"],
		conditions: ["Connecteur Stripe activé", "Accord humain explicite"],
		permissionMode: "bloque",
		dependencies: ["securite"],
		requiresHumanValidation: true,
		status: "a_connecter",
		estimatedAiCostEur: 0
	},
	{
		id: "prestataires.prepare_update",
		agentId: "prestataires",
		name: "Préparer une mise à jour prestataire",
		description: "Structure un avenant (couverts, horaire ou affectation) sans l’envoyer.",
		inputs: ["prestataireId", "motif"],
		outputs: ["propositionAvenant"],
		conditions: ["Prestataire référencé"],
		permissionMode: "auto",
		dependencies: ["contrats", "communication"],
		requiresHumanValidation: false,
		status: "operationnel",
		estimatedAiCostEur: 0
	},
	{
		id: "contrats.check_deadlines",
		agentId: "contrats",
		name: "Vérifier les échéances documentaires",
		description: "Identifie les signatures attendues, acomptes à venir et la couverture disponible.",
		inputs: ["contrats", "fondsDisponibles"],
		outputs: ["echeancesPrioritaires"],
		conditions: ["Au moins un contrat non signé"],
		permissionMode: "auto",
		dependencies: ["budget", "securite"],
		requiresHumanValidation: false,
		status: "operationnel",
		estimatedAiCostEur: 0
	},
	{
		id: "contrats.esign",
		agentId: "contrats",
		name: "Signature électronique contractuelle",
		description: "Connecteur eIDAS non connecté — signature humaine obligatoire.",
		inputs: ["contratId"],
		outputs: ["preuveSignature"],
		conditions: ["Connecteur eIDAS activé", "Validation humaine"],
		permissionMode: "bloque",
		dependencies: ["securite"],
		requiresHumanValidation: true,
		status: "a_connecter",
		estimatedAiCostEur: 0
	},
	{
		id: "logistique.check_dependencies",
		agentId: "logistique",
		name: "Analyser l’impact navettes & flux",
		description: "Vérifie les contraintes matérielles, rotations retour et repli météo.",
		inputs: ["deltaMinutes", "zone"],
		outputs: ["alertesLogistiques"],
		conditions: ["Trajets actifs définis"],
		permissionMode: "auto",
		dependencies: ["planning", "securite"],
		requiresHumanValidation: false,
		status: "operationnel",
		estimatedAiCostEur: 0
	},
	{
		id: "musique.adapt_set",
		agentId: "musique",
		name: "Adapter la séquence musicale",
		description: "Propose la prolongation du cocktail ou le décalage des sets selon le planning.",
		inputs: ["deltaMinutes"],
		outputs: ["programmeMusicalAdapte"],
		conditions: ["Créneau cocktail ou soirée existant"],
		permissionMode: "auto",
		dependencies: ["planning"],
		requiresHumanValidation: false,
		status: "operationnel",
		estimatedAiCostEur: 0
	},
	{
		id: "communication.draft_notice",
		agentId: "communication",
		name: "Soumettre un message à validation",
		description: "Rédige un brouillon contextualisé soumis obligatoirement à validation humaine.",
		inputs: [
			"destinataire",
			"sujet",
			"corps"
		],
		outputs: ["brouillonEnAttente"],
		conditions: ["Destinataire identifié"],
		permissionMode: "validation",
		dependencies: ["securite"],
		requiresHumanValidation: true,
		status: "operationnel",
		estimatedAiCostEur: 0
	},
	{
		id: "communication.send_external",
		agentId: "communication",
		name: "Envoi réel Email / SMS (Resend)",
		description: "Diffusion externe non connectée — aucune expédition réelle effectuée.",
		inputs: ["brouillonValide"],
		outputs: ["accuseEnvoi"],
		conditions: ["Connecteur Email/SMS activé", "Validation humaine"],
		permissionMode: "bloque",
		dependencies: ["securite"],
		requiresHumanValidation: true,
		status: "a_connecter",
		estimatedAiCostEur: 0
	},
	{
		id: "souvenirs.log_event",
		agentId: "souvenirs",
		name: "Archiver la décision dans la mémoire",
		description: "Conserve une note structurée dans la constellation locale des souvenirs.",
		inputs: ["titre", "auteur"],
		outputs: ["noteArchivee"],
		conditions: ["Titre non vide"],
		permissionMode: "auto",
		dependencies: [],
		requiresHumanValidation: false,
		status: "operationnel",
		estimatedAiCostEur: 0
	},
	{
		id: "securite.audit_gates",
		agentId: "securite",
		name: "Vérifier les garde-fous et doublons",
		description: "Contrôle les permissions, les clés d’idempotence et les limites d’exécution.",
		inputs: ["formule"],
		outputs: ["rapportConformite"],
		conditions: ["Formule structurée"],
		permissionMode: "auto",
		dependencies: [],
		requiresHumanValidation: false,
		status: "operationnel",
		estimatedAiCostEur: 0
	}
];
function getCapabilityById(id) {
	return CAPABILITY_REGISTRY.find((c) => c.id === id);
}
function getCapabilitiesForAgent(agentId) {
	return CAPABILITY_REGISTRY.filter((c) => c.agentId === agentId);
}
function getDefaultOperationalCapability(agentId) {
	return CAPABILITY_REGISTRY.find((c) => c.agentId === agentId && c.status === "operationnel") ?? CAPABILITY_REGISTRY.find((c) => c.agentId === agentId && c.status === "simule") ?? CAPABILITY_REGISTRY.find((c) => c.agentId === agentId);
}
var TRANSVERSAL_CAPABILITIES = [
	{
		id: "anticipation_risques",
		label: "Anticipation des risques",
		description: "Détecte faits, prévisions et hypothèses avant qu’un blocage n’apparaisse.",
		reusedCapabilityIds: [
			"contrats.check_deadlines",
			"logistique.check_dependencies",
			"securite.audit_gates"
		],
		mobilizedAgents: [
			"budget",
			"contrats",
			"logistique",
			"placement",
			"securite"
		]
	},
	{
		id: "exploration_scenarios",
		label: "Exploration de scénarios",
		description: "Clone la mémoire collective pour tester des futurs isolés sans effet réel.",
		reusedCapabilityIds: [
			"planning.shift_timeline",
			"planning.activate_plan_b",
			"invites.update_rsvp"
		],
		mobilizedAgents: [
			"planning",
			"invites",
			"placement",
			"budget",
			"musique",
			"logistique"
		]
	},
	{
		id: "optimisation_contraintes",
		label: "Optimisation sous contraintes",
		description: "Compare les options Économique, Équilibré et Confort selon vos priorités.",
		reusedCapabilityIds: [
			"budget.savings_plan",
			"budget.recalc_catering",
			"placement.rebalance_tables"
		],
		mobilizedAgents: [
			"budget",
			"placement",
			"prestataires",
			"planning"
		]
	},
	{
		id: "protection_engagements",
		label: "Protection des engagements",
		description: "Verrouille les contrats signés, acomptes payés et préférences indispensables.",
		reusedCapabilityIds: ["contrats.check_deadlines", "securite.audit_gates"],
		mobilizedAgents: [
			"contrats",
			"securite",
			"budget"
		]
	},
	{
		id: "memorisation_preferences",
		label: "Mémorisation des préférences",
		description: "Conserve ce qui est indispensable, souhaitable, flexible ou exclu dans le projet.",
		reusedCapabilityIds: ["souvenirs.log_event"],
		mobilizedAgents: ["souvenirs", "securite"]
	},
	{
		id: "coordination_consequences",
		label: "Coordination des conséquences",
		description: "Propage les impacts sur les 12 agents via le graphe de dépendances.",
		reusedCapabilityIds: [
			"prestataires.prepare_update",
			"musique.adapt_set",
			"communication.draft_notice"
		],
		mobilizedAgents: [
			"prestataires",
			"musique",
			"communication",
			"logistique",
			"planning"
		]
	},
	{
		id: "convergence_collective",
		label: "AIME CONVERGENCE",
		description: "Recherche bornée déterministe de combinaisons réalisables sous contraintes entre les 12 agents.",
		reusedCapabilityIds: [
			"invites.update_rsvp",
			"placement.rebalance_tables",
			"budget.recalc_catering",
			"budget.savings_plan",
			"cagnotte.register_contribution",
			"planning.shift_timeline",
			"musique.adapt_set",
			"logistique.check_dependencies",
			"contrats.check_deadlines",
			"communication.draft_notice",
			"securite.audit_gates"
		],
		mobilizedAgents: [
			"planning",
			"invites",
			"placement",
			"budget",
			"cagnotte",
			"prestataires",
			"contrats",
			"logistique",
			"musique",
			"communication",
			"souvenirs",
			"securite"
		]
	},
	{
		id: "autopilot_supervise",
		label: "AIME AUTOPILOT",
		description: "Boucle autonome supervisée (Observer → Vérifier) poursuivant les objectifs avec garde-fous et pause immédiate.",
		reusedCapabilityIds: [
			"invites.update_rsvp",
			"placement.rebalance_tables",
			"budget.recalc_catering",
			"budget.savings_plan",
			"contrats.check_deadlines",
			"planning.shift_timeline",
			"communication.draft_notice",
			"securite.audit_gates"
		],
		mobilizedAgents: [
			"planning",
			"invites",
			"placement",
			"budget",
			"cagnotte",
			"prestataires",
			"contrats",
			"logistique",
			"musique",
			"communication",
			"souvenirs",
			"securite"
		]
	},
	{
		id: "genesis_composition",
		label: "AIME GENESIS",
		description: "Composition évolutive d’un mariage en 3 scénarios à partir d’une intention humaine, sans données fictives.",
		reusedCapabilityIds: [
			"planning.shift_timeline",
			"invites.update_rsvp",
			"placement.rebalance_tables",
			"budget.recalc_catering",
			"contrats.check_deadlines",
			"logistique.check_dependencies",
			"musique.adapt_set",
			"communication.draft_notice",
			"souvenirs.log_event",
			"securite.audit_gates"
		],
		mobilizedAgents: [
			"planning",
			"invites",
			"placement",
			"budget",
			"cagnotte",
			"prestataires",
			"contrats",
			"logistique",
			"musique",
			"communication",
			"souvenirs",
			"securite"
		]
	},
	{
		id: "synapse_cumulative",
		label: "AIME SYNAPSE",
		description: "Capitalisation déterministe locale des expériences vérifiées et export/import anonyme versionné.",
		reusedCapabilityIds: [
			"souvenirs.log_event",
			"securite.audit_gates",
			"contrats.check_deadlines"
		],
		mobilizedAgents: [
			"planning",
			"invites",
			"placement",
			"budget",
			"cagnotte",
			"prestataires",
			"contrats",
			"logistique",
			"musique",
			"communication",
			"souvenirs",
			"securite"
		]
	}
];
var MAX_FORMULA_STEPS = 8;
/**
* Deterministic safety validator checking:
* data validity, duplicate steps, circular dependencies (DFS),
* execution limits, unconnected capabilities, and human validation gates.
*/
function validateFormula(formula) {
	const errors = [];
	const warnings = [];
	let hasCycle = false;
	let hasUnconnectedCapability = false;
	let humanValidationCount = 0;
	let estimatedAiCostEur = 0;
	if (!formula.name.trim()) errors.push("La formule doit avoir un nom.");
	if (formula.steps.length === 0) errors.push("Ajoutez au moins un agent / une étape sur la rosace.");
	if (formula.steps.length > MAX_FORMULA_STEPS) errors.push(`Limite d’exécution dépassée (${MAX_FORMULA_STEPS} étapes maximum).`);
	const stepIds = /* @__PURE__ */ new Set();
	const pairSeen = /* @__PURE__ */ new Set();
	const adj = /* @__PURE__ */ new Map();
	for (const step of formula.steps) {
		if (stepIds.has(step.id)) errors.push(`Identifiant d’étape dupliqué : ${step.id}.`);
		stepIds.add(step.id);
		const pairKey = `${step.agentId}:${step.capabilityId}`;
		if (pairSeen.has(pairKey)) warnings.push(`Action répétée détectée (${step.capabilityId}).`);
		pairSeen.add(pairKey);
		const cap = getCapabilityById(step.capabilityId);
		if (!cap) {
			errors.push(`Capacité inconnue : ${step.capabilityId}.`);
			continue;
		}
		if (cap.agentId !== step.agentId) errors.push(`Incohérence de type : ${cap.id} n’appartient pas à ${step.agentId}.`);
		if (cap.status === "a_connecter") {
			hasUnconnectedCapability = true;
			warnings.push(`« ${cap.name} » est non connectée — elle ne s’exécutera pas réellement.`);
		}
		if (cap.status === "simule") warnings.push(`« ${cap.name} » fonctionne en mode simulé.`);
		if (cap.requiresHumanValidation || step.requiresHumanValidation || cap.permissionMode !== "auto") humanValidationCount++;
		estimatedAiCostEur += cap.estimatedAiCostEur;
		adj.set(step.id, step.dependsOnStepIds);
	}
	const visiting = /* @__PURE__ */ new Set();
	const visited = /* @__PURE__ */ new Set();
	const dfs = (node) => {
		if (visiting.has(node)) return true;
		if (visited.has(node)) return false;
		visiting.add(node);
		const deps = adj.get(node) ?? [];
		for (const d of deps) if (stepIds.has(d) && dfs(d)) return true;
		visiting.delete(node);
		visited.add(node);
		return false;
	};
	for (const id of stepIds) if (dfs(id)) {
		hasCycle = true;
		errors.push("Dépendance circulaire détectée entre deux étapes.");
		break;
	}
	return {
		valid: errors.length === 0,
		errors,
		warnings,
		hasCycle,
		hasUnconnectedCapability,
		humanValidationCount,
		estimatedAiCostEur
	};
}
/**
* Helper to construct a valid sequential formula from an ordered list of agents picked on the Rosace.
*/
function buildFormulaFromAgents(params) {
	const uniqueAgents = Array.from(new Set(params.agents)).slice(0, MAX_FORMULA_STEPS);
	const steps = [];
	uniqueAgents.forEach((agentId, index) => {
		const cap = getDefaultOperationalCapability(agentId);
		if (!cap) return;
		const prevId = index > 0 ? steps[index - 1]?.id : void 0;
		steps.push({
			id: `st-${index + 1}-${agentId}`,
			agentId,
			capabilityId: cap.id,
			order: index + 1,
			dependsOnStepIds: prevId ? [prevId] : [],
			requiresHumanValidation: cap.requiresHumanValidation,
			note: cap.name
		});
	});
	return {
		id: `form-${Date.now().toString(36)}`,
		name: params.name.trim() || "Nouvelle formule AIME",
		description: params.description?.trim() || "Composition radiale personnalisée.",
		enabled: true,
		origin: params.origin ?? "composee",
		trigger: {
			kind: "manual",
			label: params.triggerLabel?.trim() || "Déclenchement manuel ou événementiel"
		},
		conditions: ["Permissions vérifiées", "Aucune dépendance circulaire"],
		agents: uniqueAgents,
		steps,
		expectedOutcome: "Les agents sélectionnés synchronisent leurs résultats et soumettent les validations nécessaires.",
		verificationRule: "Contrôle déterministe post-exécution et clé d’idempotence.",
		retryPolicy: "Reprise manuelle après erreur ; aucun doublon.",
		maxSteps: MAX_FORMULA_STEPS,
		runCount: 0,
		history: []
	};
}
/**
* Deterministic executor supporting both safe dry-run simulation and live execution
* (strictly respecting permission gates and never pretending unconnected actions ran).
*/
function executeFormula(snapshot, formula, mode) {
	const report = validateFormula(formula);
	const timestamp = nowHHMM();
	if (!report.valid) {
		const summary = `Exécution bloquée : ${report.errors[0]}`;
		return {
			nextSnapshot: snapshot,
			updatedFormula: {
				...formula,
				history: [{
					id: `run-${Date.now()}`,
					timestamp,
					mode,
					status: "blocked",
					summary
				}, ...formula.history.slice(0, 9)]
			},
			logs: report.errors,
			status: "blocked"
		};
	}
	const logs = [];
	let nextWedding = { ...snapshot.wedding };
	let nextValidations = [...snapshot.validations];
	let waitingValidation = false;
	const sortedSteps = [...formula.steps].sort((a, b) => a.order - b.order);
	for (const step of sortedSteps) {
		const cap = getCapabilityById(step.capabilityId);
		if (!cap) continue;
		if (cap.status === "a_connecter") {
			logs.push(`${step.agentId} · ${cap.name} ignorée (connecteur non activé).`);
			continue;
		}
		if (mode === "simulate") {
			logs.push(`[Simulation] ${step.agentId} → ${cap.name}`);
			continue;
		}
		switch (cap.id) {
			case "budget.recalc_catering": {
				const catering = recalculateCateringLine(nextWedding);
				nextWedding = {
					...nextWedding,
					budget: catering.budget
				};
				logs.push(`Traiteur recalculé : ${catering.confirmedCount} × ${catering.unitCost} € = ${formatEur(catering.expectedActual)}.`);
				break;
			}
			case "budget.savings_plan": {
				const plan = computeBudgetSavingsPlan(nextWedding, 2e3);
				logs.push(`Plan d’économie calculé : -${formatEur(plan.totalSaving)} projeté.`);
				break;
			}
			case "placement.rebalance_tables": {
				const tStats = computeTableStats(nextWedding);
				const gStats = computeGuestStats(nextWedding);
				logs.push(`Tables vérifiées : ${gStats.seated} assis, ${tStats.reduce((s, t) => s + t.free, 0)} place(s) libre(s).`);
				break;
			}
			case "cagnotte.register_contribution": {
				const cTotals = computeCagnotteTotals(nextWedding);
				logs.push(`Cagnotte consolidée (simulé) : ${formatEur(cTotals.confirmed)} confirmés.`);
				break;
			}
			case "contrats.check_deadlines": {
				const kTotals = computeContractTotals(nextWedding);
				logs.push(`Échéances analysées : ${kTotals.signed}/${kTotals.total} signés (${formatEur(kTotals.amountDue)} restants).`);
				break;
			}
			case "planning.activate_plan_b":
			case "communication.draft_notice":
				waitingValidation = true;
				nextValidations = [{
					id: `val-f-${Date.now()}-${step.order}`,
					agentId: step.agentId,
					title: `${formula.name} — ${cap.name}`,
					description: `Action proposée par la formule « ${formula.name} ». Validation humaine requise.`,
					impact: "Aucun envoi réel ni modification irréversible sans accord.",
					severity: "approval",
					status: "pending",
					createdAt: timestamp,
					simulated: true,
					actionType: "notify_vendor"
				}, ...nextValidations];
				logs.push(`Validation humaine créée pour « ${cap.name} ».`);
				break;
			default: {
				const b = computeBudgetTotals(nextWedding);
				logs.push(`${step.agentId} · ${cap.name} vérifié (budget actuel ${formatEur(b.actual)}).`);
			}
		}
	}
	const status = waitingValidation ? "waiting_validation" : "ok";
	const summary = mode === "simulate" ? `Simulation validée sur ${sortedSteps.length} étape(s) — aucune donnée modifiée.` : waitingValidation ? `Exécutée (${sortedSteps.length} étape(s)) avec validation humaine en attente.` : `Exécutée et synchronisée (${sortedSteps.length} étape(s), 0 € IA).`;
	const updatedFormula = {
		...formula,
		runCount: mode === "live" ? formula.runCount + 1 : formula.runCount,
		lastRunAt: timestamp,
		history: [{
			id: `run-${Date.now()}`,
			timestamp,
			mode,
			status,
			summary
		}, ...formula.history.slice(0, 9)]
	};
	return {
		nextSnapshot: mode === "live" ? {
			...snapshot,
			wedding: nextWedding,
			validations: nextValidations
		} : snapshot,
		updatedFormula,
		logs,
		status
	};
}
function exportFormulaAsJSON(formula) {
	return JSON.stringify(formula, null, 2);
}
export { nowMs as A, executeFormula as C, getCapabilityById as D, getCapabilitiesForAgent as E, roundMs as M, uid as N, nowHHMM as O, validateFormula as P, createInitialSnapshot as S, formatEur as T, computeExpectedCatering as _, PILLAR_LABELS as a, computeVendorSummary as b, TRANSVERSAL_CAPABILITIES as c, computeBudgetSavingsPlan as d, computeBudgetTotals as f, computeEconomicBreakdown as g, computeDetailedSavingsPlan as h, CAPABILITY_REGISTRY as i, recalculateCateringLine as j, nowISODate as k, buildFormulaFromAgents as l, computeContractTotals as m, AGENT_STATE_META as n, RADIAL_DEFAULTS as o, computeCagnotteTotals as p, AIME_COLORS as r, SCENARIOS as s, AGENT_ORDER as t, cloneWeddingState as u, computeGuestStats as v, exportFormulaAsJSON as w, createInitialAgents as x, computeTableStats as y };
