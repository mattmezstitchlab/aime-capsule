import { n as createInitialFormulas } from "./seed-DubAeAuW.mjs";
import { A as nowMs, C as executeFormula, M as roundMs, P as validateFormula, S as createInitialSnapshot, T as formatEur, f as computeBudgetTotals, v as computeGuestStats } from "./formulaEngine-CEsKHFnO.mjs";
// node_modules/.nitro/vite/services/ssr/assets/circlePlus-DfHndQCA.js
/**
* Twelve families. They do not each own an engine.
* They name which existing AIME engines already do the work.
*/
var FAMILIES = [
	{
		id: "observer",
		index: 0,
		name: "Observer",
		mission: "Détecter les événements et les changements déjà présents dans les données.",
		inputs: [
			"état du projet",
			"écarts",
			"échéances"
		],
		outputs: ["signaux"],
		engines: [
			"proactiveEngine",
			"temporalEngine",
			"metrics"
		],
		permissions: "Lecture locale. Aucune écriture.",
		dependencies: [],
		success: "Chaque signal cite sa source chiffrée."
	},
	{
		id: "comprendre",
		index: 1,
		name: "Comprendre",
		mission: "Identifier l’intention, le contexte et les besoins à partir du texte et des champs connus.",
		inputs: ["objectif exprimé", "contexte"],
		outputs: ["intention classée", "champs manquants"],
		engines: ["genesisEngine", "projectFactory.parseWeddingIntent"],
		permissions: "Aucune donnée inventée pour combler un trou.",
		dependencies: ["observer"],
		success: "L’intention pointe vers une formule ou un parcours existant, ou dit qu’elle ne sait pas."
	},
	{
		id: "rechercher",
		index: 2,
		name: "Rechercher",
		mission: "Retrouver uniquement les informations autorisées pour cet espace.",
		inputs: [
			"identité",
			"mémoire collective",
			"documents partagés"
		],
		outputs: ["faits autorisés"],
		engines: ["collectiveMemory", "mission"],
		permissions: "Refus si le document n’est pas partagé avec l’espace.",
		dependencies: ["comprendre"],
		success: "Aucune donnée personnelle non autorisée dans le résultat."
	},
	{
		id: "connecter",
		index: 3,
		name: "Connecter",
		mission: "Mobiliser les compétences, personnes et capacités déjà enregistrées.",
		inputs: [
			"compétences",
			"membres",
			"agents du contexte"
		],
		outputs: ["mobilisation"],
		engines: ["synapseEngine", "experiences"],
		permissions: "Pas de mise en relation externe.",
		dependencies: ["rechercher"],
		success: "Chaque personne citée existe dans l’espace."
	},
	{
		id: "organiser",
		index: 4,
		name: "Organiser",
		mission: "Construire tâches, ordre, dépendances et calendrier.",
		inputs: ["étapes", "dépendances"],
		outputs: ["plan borné"],
		engines: [
			"autopilotEngine",
			"temporalEngine",
			"formulaEngine"
		],
		permissions: "Huit étapes maximum.",
		dependencies: ["connecter"],
		success: "Le plan est acyclique et borné."
	},
	{
		id: "calculer",
		index: 5,
		name: "Calculer",
		mission: "Produire des résultats déterministes et vérifiables.",
		inputs: [
			"quantités",
			"tarifs",
			"plafonds"
		],
		outputs: ["nombres sourcés"],
		engines: ["calculations"],
		permissions: "Calcul local, 0 € d’IA.",
		dependencies: ["organiser"],
		success: "Chaque total a une formule lisible."
	},
	{
		id: "anticiper",
		index: 6,
		name: "Anticiper",
		mission: "Détecter risques, échéances et écarts sans les présenter comme des faits.",
		inputs: ["plan", "contraintes"],
		outputs: ["alertes"],
		engines: ["consequenceSimulator.computePredictiveAlerts", "convergenceEngine"],
		permissions: "Alerte ≠ décision.",
		dependencies: ["calculer"],
		success: "Les alertes sont étiquetées prévision ou hypothèse."
	},
	{
		id: "simuler",
		index: 7,
		name: "Simuler",
		mission: "Explorer un scénario sans modifier les données sources.",
		inputs: ["plan", "hypothèse"],
		outputs: ["comparaison"],
		engines: ["consequenceSimulator", "formulaEngine.executeFormula(simulate)"],
		permissions: "Aucun effet de bord en mode simulation.",
		dependencies: ["anticiper"],
		success: "L’état source est inchangé."
	},
	{
		id: "verifier",
		index: 8,
		name: "Vérifier",
		mission: "Contrôler cohérence, types, permissions, doublons et provenance.",
		inputs: ["plan", "résultat simulé"],
		outputs: ["rapport"],
		engines: [
			"formulaEngine.validateFormula",
			"mission/validate",
			"capabilities"
		],
		permissions: "Bloque paiement, signature, envoi.",
		dependencies: ["simuler"],
		success: "Une action non connectée n’est jamais marquée exécutée."
	},
	{
		id: "executer",
		index: 9,
		name: "Exécuter",
		mission: "Réaliser uniquement les actions locales autorisées et réversibles.",
		inputs: ["plan validé"],
		outputs: ["effets locaux"],
		engines: ["formulaEngine.executeFormula(live)", "autopilotEngine"],
		permissions: "Validation humaine pour tout engagement.",
		dependencies: ["verifier"],
		success: "Les connecteurs absents restent à intégrer."
	},
	{
		id: "creer",
		index: 10,
		name: "Créer",
		mission: "Composer un document ou une formule à partir de données existantes.",
		inputs: [
			"modèle",
			"champs connus",
			"préférences"
		],
		outputs: ["brouillon"],
		engines: ["formulaEngine.buildFormulaFromAgents", "genesisEngine"],
		permissions: "Brouillon, jamais publication.",
		dependencies: ["verifier"],
		success: "Les champs manquants restent vides, jamais inventés."
	},
	{
		id: "memoriser",
		index: 11,
		name: "Mémoriser",
		mission: "Conserver les faits, décisions et expériences explicitement validés.",
		inputs: ["résultat", "statut épistémique"],
		outputs: ["trace"],
		engines: [
			"collectiveMemory",
			"synapseEngine",
			"aimeVault"
		],
		permissions: "Une simulation n’écrase pas un fait.",
		dependencies: ["executer", "creer"],
		success: "La trace porte sa provenance et son type."
	}
];
function familyById(id) {
	const found = FAMILIES.find((f) => f.id === id);
	if (!found) throw new Error(`Famille inconnue: ${id}`);
	return found;
}
var CIRCLE_LIMITS = {
	maxIterations: 1,
	maxSteps: 8,
	maxMs: 80,
	maxHistory: 24
};
var TIME_SAVED_NOTE = "Aucun gain de temps n’est estimé : il n’existe pas de mesure de référence sur le terrain. Seule la durée du cycle local est mesurée.";
var OBJECTIVE_FORMULA = [
	{
		test: /désist|desist|annul|invité absent|invite absent/i,
		formulaId: "f-guest-cancel"
	},
	{
		test: /retard|prestataire/i,
		formulaId: "f-vendor-delay"
	},
	{
		test: /cagnotte|contribution/i,
		formulaId: "f-contribution"
	},
	{
		test: /budget|économie|economie|dépass/i,
		formulaId: "f-budget-overrun"
	},
	{
		test: /contrat|échéance|echeance|acompte/i,
		formulaId: "f-contract-deadline"
	},
	{
		test: /horaire|planning|programme|décal|decal/i,
		formulaId: "f-schedule-change"
	},
	{
		test: /table|placement|siège|siege/i,
		formulaId: "f-seating-issue"
	},
	{
		test: /pluie|météo|meteo|orangerie/i,
		formulaId: "f-bad-weather"
	},
	{
		test: /coordination|prestataires/i,
		formulaId: "f-vendor-coord"
	}
];
function phase(familyId, label, detail, source, status) {
	return {
		familyId,
		label,
		detail,
		source,
		status
	};
}
/**
* CIRCLE + — one bounded pass.
* Observer → Comprendre → Mobiliser → Organiser → Simuler → Vérifier → Valider → Agir → Mémoriser.
* Parallelism: independent formula warnings are collected together; steps stay ordered by dependsOn.
*/
function runCirclePlus(input) {
	const started = nowMs();
	const objective = input.objective.trim();
	const formulas = input.formulas ?? createInitialFormulas();
	const phases = [];
	const logs = [];
	const missing = [];
	const conflicts = [];
	const decisions = [];
	let tasksAutomated = 0;
	let reentriesAvoided = 0;
	let errorsDetected = 0;
	let decisionsPrepared = 0;
	let applied = false;
	let commitNote = null;
	let formulaId = null;
	let stopped = "Cycle borné à une passe.";
	if (!objective) {
		missing.push("Objectif");
		phases.push(phase("comprendre", "Objectif vide", "Rien à décomposer.", "saisie", "blocked"));
		errorsDetected += 1;
		stopped = "Objectif manquant.";
	}
	const match = OBJECTIVE_FORMULA.find((m) => m.test.test(objective));
	const weddingContext = input.contextId === "mariage";
	let guestLine = "Pas de mémoire mariage dans ce contexte.";
	let budgetLine = "";
	if (weddingContext) {
		const snap = input.snapshot ?? createInitialSnapshot();
		const g = computeGuestStats(snap.wedding);
		const b = computeBudgetTotals(snap.wedding);
		guestLine = `${g.confirmed} confirmés, ${g.pending} en attente, ${g.declined} déclinés sur ${g.total}.`;
		budgetLine = `Engagé ${formatEur(b.actual)} / plafond ${formatEur(b.cap)}.`;
		reentriesAvoided += 4;
		phases.push(phase("observer", "État lu", `${guestLine} ${budgetLine}`, "calculations.ts · mémoire mariage", "ok"));
	} else if (input.contextId === "comptabilite" || CONTEXTS_PREPARED.has(input.contextId)) phases.push(phase("observer", "Contexte préparé", "Aucun moteur métier certifié n’est branché. Seules les préparations locales sont possibles.", "contexts.ts", "needs_human"));
	else phases.push(phase("observer", "Espace sans rosace mariage", "Observation limitée aux données passées au cycle.", "contexte", "ok"));
	if (objective && weddingContext && match) {
		formulaId = match.formulaId;
		phases.push(phase("comprendre", "Intention reconnue", `Formule existante ${match.formulaId}.`, "circlePlus · règles", "ok"));
	} else if (objective && weddingContext) {
		missing.push("Formule correspondante");
		phases.push(phase("comprendre", "Intention non rattachée", "Aucune formule de la bibliothèque ne correspond. Aucune action inventée.", "initialFormulas.ts", "needs_human"));
	} else if (objective) phases.push(phase("comprendre", "Hors mariage", "Le cycle mariage n’est pas appliqué. Utiliser le parcours du contexte.", "contexts.ts", "ok"));
	const formula = formulaId ? formulas.find((f) => f.id === formulaId) ?? null : null;
	if (formula) {
		const indep = formula.steps.filter((s) => s.dependsOnStepIds.length === 0).map((s) => s.agentId);
		const seq = formula.steps.filter((s) => s.dependsOnStepIds.length > 0).map((s) => s.agentId);
		phases.push(phase("rechercher", "Capacités retrouvées", formula.steps.map((s) => s.capabilityId).join(" → "), `formule ${formula.id}`, "ok"));
		phases.push(phase("connecter", "Agents mobilisés", formula.agents.join(", "), "formule.agents", "ok"));
		phases.push(phase("organiser", "Dépendances", `En parallèle : ${indep.join(", ") || "—"}. Ensuite : ${seq.join(" → ") || "—"}.`, "formula.steps.dependsOn", "ok"));
		if (formula.steps.length > CIRCLE_LIMITS.maxSteps) {
			conflicts.push(`Trop d’étapes (${formula.steps.length}).`);
			errorsDetected += 1;
		}
		const report = validateFormula(formula);
		errorsDetected += report.errors.length;
		if (report.errors.length) conflicts.push(...report.errors);
		const snap = input.snapshot ?? createInitialSnapshot();
		const beforeGuests = snap.wedding.guests.length;
		const beforeBudget = snap.wedding.budget.map((l) => l.actual).join(",");
		const simulated = executeFormula(snap, formula, "simulate");
		logs.push(...simulated.logs);
		phases.push(phase("simuler", "Simulation sans effet", simulated.logs.join(" · ") || simulated.updatedFormula.history[0]?.summary || "Simulation vide.", "formulaEngine.executeFormula(simulate)", "ok"));
		phases.push(phase("anticiper", "Points d’attention", report.warnings.join(" · ") || "Aucun avertissement de formule.", "validateFormula", report.warnings.length ? "needs_human" : "ok"));
		phases.push(phase("verifier", report.valid ? "Formule cohérente" : "Formule refusée", report.valid ? `${report.humanValidationCount} validation(s) humaine(s).` : report.errors.join(" "), "validateFormula", report.valid ? "ok" : "blocked"));
		const humanSteps = formula.steps.filter((s) => s.requiresHumanValidation);
		for (const step of humanSteps) {
			decisions.push({
				title: step.capabilityId,
				why: "La capacité exige une validation avant tout effet."
			});
			decisionsPrepared += 1;
		}
		if (report.warnings.some((w) => w.includes("non connectée") || w.includes("simulé"))) {
			decisions.push({
				title: "Capacité non exécutable",
				why: report.warnings.find((w) => w.includes("non connectée") || w.includes("simulé")) ?? ""
			});
			decisionsPrepared += 1;
		}
		phases.push(phase("verifier", "Décisions à valider", decisions.map((d) => d.title).join(", ") || "Aucune.", "permissions", decisions.length ? "needs_human" : "ok"));
		const canApply = input.mode === "apply_reversible" && report.valid && !report.hasUnconnectedCapability;
		if (input.mode === "apply_reversible" && !canApply) {
			phases.push(phase("executer", "Application refusée", "Simulation seulement : formule invalide ou capacité non connectée.", "circlePlus", "blocked"));
			stopped = "Application refusée.";
		} else if (canApply) {
			const key = idempotency(input.contextId, objective, formula.id);
			if (input.seenKeys?.includes(key)) {
				phases.push(phase("executer", "Déjà exécuté", "Clé d’idempotence identique. Pas de second passage.", key, "skipped"));
				stopped = "Doublon évité.";
			} else {
				const live = executeFormula(snap, formula, "live");
				logs.push(...live.logs);
				const afterGuests = live.nextSnapshot.wedding.guests.length;
				const afterBudget = live.nextSnapshot.wedding.budget.map((l) => l.actual).join(",");
				const changed = beforeGuests !== afterGuests || beforeBudget !== afterBudget;
				tasksAutomated += live.logs.filter((l) => !l.startsWith("[Simulation]")).length;
				applied = live.status !== "blocked";
				commitNote = changed ? "Des montants locaux ont été recalculés dans le cliché retourné. Ils ne sont pas enregistrés tant que la capsule mariage ne les reprend pas." : "Aucun montant n’a changé. Des vérifications ont été journalisées. Rien n’est écrit dans le mariage tant que vous ne l’enregistrez pas depuis l’espace.";
				phases.push(phase("executer", live.status === "blocked" ? "Exécution bloquée" : "Préparé, non enregistré", live.logs.join(" · "), "formulaEngine.executeFormula(live)", live.status === "waiting_validation" ? "needs_human" : live.status === "blocked" ? "blocked" : "ok"));
				if (live.status === "waiting_validation") decisionsPrepared += 1;
			}
		} else {
			phases.push(phase("executer", "Non appliqué", "Mode simulation. Aucune donnée modifiée.", "mode", "skipped"));
			tasksAutomated += simulated.logs.length;
		}
		phases.push(phase("memoriser", "Trace proposée", applied ? "À enregistrer comme action locale, avec les validations encore ouvertes." : "À enregistrer comme simulation, pas comme fait.", "epistemic", "ok"));
	} else if (objective && !weddingContext) {
		phases.push(phase("connecter", "Parcours de contexte", "La mobilisation se fait dans l’espace (devis, planning, compétences), pas par la rosace mariage.", "journeys.ts", "ok"));
		phases.push(phase("executer", "Rien exécuté ici", "Lancer le parcours depuis l’espace.", "contexte", "skipped"));
		phases.push(phase("memoriser", "Rien à figer", "Pas de résultat de formule.", "contexte", "skipped"));
	}
	if (roundMs(started) > CIRCLE_LIMITS.maxMs * 50) stopped = "Limite de durée : une seule passe.";
	const key = idempotency(input.contextId, objective || "vide", formulaId ?? "aucune");
	const mobilized = uniqueFamilies(phases);
	return {
		id: `circle-${key}`,
		objective: objective || "(vide)",
		contextId: input.contextId,
		mode: input.mode,
		epistemic: "simulation",
		phases,
		mobilized,
		missing,
		conflicts,
		decisions,
		logs,
		applied,
		commitNote,
		measure: {
			tasksAutomated,
			reentriesAvoided,
			errorsDetected,
			decisionsPrepared,
			durationMs: roundMs(started),
			timeSavedMinutes: null,
			timeSavedNote: TIME_SAVED_NOTE
		},
		idempotencyKey: key,
		stoppedReason: stopped,
		formulaId
	};
}
var CONTEXTS_PREPARED = /* @__PURE__ */ new Set([
	"comptabilite",
	"artisanat",
	"immobilier",
	"restauration",
	"commerce",
	"agriculture",
	"rh"
]);
function idempotency(contextId, objective, formulaId) {
	return `${contextId}|${formulaId}|${objective.trim().toLowerCase().replace(/\s+/g, " ").slice(0, 80)}`;
}
function uniqueFamilies(phases) {
	const ids = [];
	for (const p of phases) if (!ids.includes(p.familyId)) ids.push(p.familyId);
	return FAMILIES.map((f) => f.id).filter((id) => ids.includes(id));
}
export { familyById as n, runCirclePlus as r, FAMILIES as t };
