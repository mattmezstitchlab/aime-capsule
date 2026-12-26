import { r as __toESM } from "../_runtime.mjs";
import { t as Shell } from "./seed-DubAeAuW.mjs";
import { qt as require_react, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { C as executeFormula, P as validateFormula, S as createInitialSnapshot, c as TRANSVERSAL_CAPABILITIES, i as CAPABILITY_REGISTRY, l as buildFormulaFromAgents, t as AGENT_ORDER } from "./formulaEngine-CEsKHFnO.mjs";
import { n as familyById, r as runCirclePlus, t as FAMILIES } from "./circlePlus-DfHndQCA.mjs";
import { r as useAimeStore, t as CONTEXTS } from "./store-f4gu3au4.mjs";
// node_modules/.nitro/vite/services/ssr/assets/capsule-DZXnODoF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AGENT_FAMILY = {
	planning: "organiser",
	invites: "connecter",
	placement: "organiser",
	budget: "calculer",
	cagnotte: "calculer",
	prestataires: "connecter",
	contrats: "verifier",
	logistique: "anticiper",
	musique: "creer",
	communication: "creer",
	souvenirs: "memoriser",
	securite: "verifier"
};
var TRANSVERSAL_FAMILY = {
	anticipation_risques: "anticiper",
	exploration_scenarios: "simuler",
	optimisation_contraintes: "calculer",
	protection_engagements: "verifier",
	memorisation_preferences: "memoriser",
	coordination_consequences: "connecter",
	convergence_collective: "verifier",
	autopilot_supervise: "executer",
	genesis_composition: "creer",
	synapse_cumulative: "memoriser"
};
function liftStatus(status, permission) {
	if (status === "operationnel" && permission === "bloque") return "indisponible";
	if (status === "operationnel") return "disponible";
	if (status === "simule") return "simulable";
	return "integration";
}
var WEDDING_CONTEXTS = ["mariage"];
/** One registry. Wedding capabilities are mapped, not duplicated. */
function buildUniversalRegistry() {
	const fromWedding = CAPABILITY_REGISTRY.map((cap) => {
		const status = liftStatus(cap.status, cap.permissionMode);
		return {
			id: cap.id,
			name: cap.name,
			objective: cap.description,
			familyId: AGENT_FAMILY[cap.agentId],
			contextIds: WEDDING_CONTEXTS,
			inputs: cap.inputs,
			output: cap.outputs.join(", "),
			rules: cap.conditions,
			permissions: cap.requiresHumanValidation ? "Validation humaine" : cap.permissionMode,
			dependencies: cap.dependencies,
			method: "calcul",
			status,
			statusNote: status === "disponible" ? "Exécution locale déterministe sur les données du mariage." : status === "simulable" ? "Résultat de démonstration. Aucun effet réel hors de la mémoire locale." : status === "integration" ? "Connecteur absent. L’action n’est pas exécutée." : "Bloquée tant que le connecteur et la validation ne sont pas réels.",
			source: `capabilities.ts · ${cap.id}`
		};
	});
	const fromTransversal = TRANSVERSAL_CAPABILITIES.map((cap) => ({
		id: `transversal.${cap.id}`,
		name: cap.label,
		objective: cap.description,
		familyId: TRANSVERSAL_FAMILY[cap.id] ?? "verifier",
		contextIds: WEDDING_CONTEXTS,
		inputs: cap.reusedCapabilityIds,
		output: cap.label,
		rules: ["Réutilise les capacités élémentaires, sans second moteur."],
		permissions: "Selon les capacités réutilisées",
		dependencies: cap.mobilizedAgents,
		method: "formule",
		status: "disponible",
		statusNote: "Composition des moteurs déjà testés (0 € IA).",
		source: `capabilities.ts · TRANSVERSAL · ${cap.id}`
	}));
	const generic = [
		{
			id: "universal.qualify_request",
			name: "Qualifier une demande",
			objective: "Classer une demande à partir des mots présents et lister ce qui manque.",
			familyId: "comprendre",
			contextIds: [
				"independant",
				"entreprise",
				"association",
				"personnel",
				"mariage"
			],
			inputs: ["texte"],
			output: "qualification + manques",
			rules: ["Ne complète pas les montants absents."],
			permissions: "Local",
			dependencies: [],
			method: "regle",
			status: "disponible",
			statusNote: "Règles locales sur le texte fourni.",
			source: "universal/journeys.ts"
		},
		{
			id: "universal.quote_draft",
			name: "Préparer un devis",
			objective: "Heures × tarif, si les deux sont fournis.",
			familyId: "calculer",
			contextIds: [
				"independant",
				"artisanat",
				"commerce"
			],
			inputs: ["heures", "tarif"],
			output: "montant HT préparé",
			rules: ["Pas de TVA certifiée.", "Pas un document comptable opposable."],
			permissions: "Brouillon local",
			dependencies: ["universal.qualify_request"],
			method: "calcul",
			status: "disponible",
			statusNote: "Calcul arithmétique. Pas une pièce comptable certifiée.",
			source: "universal/journeys.ts"
		},
		{
			id: "universal.schedule_shift",
			name: "Décaler un planning et ses dépendances",
			objective: "Propager un retard aux blocs qui dépendent du bloc déplacé.",
			familyId: "organiser",
			contextIds: [
				"independant",
				"entreprise",
				"association",
				"personnel",
				"mariage",
				"restauration"
			],
			inputs: ["bloc", "deltaMinutes"],
			output: "nouveau scénario horaire",
			rules: ["Ne modifie pas le planning source en simulation."],
			permissions: "Local",
			dependencies: [],
			method: "calcul",
			status: "disponible",
			statusNote: "Propagation déterministe des dépendances.",
			source: "universal/journeys.ts"
		},
		{
			id: "universal.classify_document",
			name: "Classer un document importé",
			objective: "Proposer un type et extraire les montants et dates écrits dans le texte.",
			familyId: "rechercher",
			contextIds: [
				"independant",
				"entreprise",
				"comptabilite",
				"mariage",
				"personnel"
			],
			inputs: ["texte"],
			output: "classe hypothèse + extraits",
			rules: ["La classe reste une hypothèse tant qu’elle n’est pas confirmée."],
			permissions: "Local",
			dependencies: [],
			method: "regle",
			status: "disponible",
			statusNote: "Motifs textuels. Pas d’OCR distant.",
			source: "universal/journeys.ts"
		},
		{
			id: "universal.match_skills",
			name: "Relier un besoin à des compétences",
			objective: "Comparer les mots du besoin aux compétences enregistrées de la personne.",
			familyId: "connecter",
			contextIds: [
				"independant",
				"entreprise",
				"association",
				"personnel",
				"rh"
			],
			inputs: ["besoin", "compétences"],
			output: "compétences pertinentes",
			rules: ["Ne propose que des compétences déjà enregistrées."],
			permissions: "Lecture des compétences autorisée dans l’espace",
			dependencies: [],
			method: "regle",
			status: "disponible",
			statusNote: "Intersection de mots. Pas de recommandation externe.",
			source: "universal/journeys.ts"
		},
		{
			id: "universal.fill_template",
			name: "Préparer un document personnalisé",
			objective: "Remplir un modèle avec les champs connus et marquer les trous.",
			familyId: "creer",
			contextIds: [
				"independant",
				"mariage",
				"association",
				"personnel",
				"entreprise"
			],
			inputs: ["modèle", "champs"],
			output: "brouillon",
			rules: ["Les jetons inconnus restent visibles."],
			permissions: "Brouillon. Pas d’envoi.",
			dependencies: [],
			method: "regle",
			status: "disponible",
			statusNote: "Substitution de champs. L’IA générative n’est pas appelée.",
			source: "universal/journeys.ts"
		},
		{
			id: "universal.account_prep",
			name: "Préparation comptable",
			objective: "Ranger un montant, une échéance et une pièce. Ne produit pas d’écriture certifiée.",
			familyId: "calculer",
			contextIds: [
				"comptabilite",
				"independant",
				"entreprise"
			],
			inputs: [
				"montant",
				"échéance",
				"pièce"
			],
			output: "fiche de préparation",
			rules: ["Pas de conformité fiscale certifiée.", "Expertise requise avant toute déclaration."],
			permissions: "Préparation uniquement",
			dependencies: ["universal.classify_document"],
			method: "calcul",
			status: "integration",
			statusNote: "Préparation locale seulement. Aucun logiciel comptable n’est connecté.",
			source: "universal/journeys.ts"
		},
		{
			id: "universal.payment",
			name: "Paiement",
			objective: "Encaisser.",
			familyId: "executer",
			contextIds: [
				"mariage",
				"independant",
				"commerce"
			],
			inputs: ["montant"],
			output: "reçu",
			rules: ["Interdit sans connecteur et validation."],
			permissions: "Bloqué",
			dependencies: [],
			method: "evenement",
			status: "indisponible",
			statusNote: "Aucun prestataire de paiement n’est configuré.",
			source: "services/connectors.ts"
		},
		{
			id: "universal.signature",
			name: "Signature",
			objective: "Signer un document.",
			familyId: "executer",
			contextIds: [
				"mariage",
				"entreprise",
				"independant"
			],
			inputs: ["document"],
			output: "preuve",
			rules: ["Interdit sans connecteur eIDAS et validation."],
			permissions: "Bloqué",
			dependencies: [],
			method: "evenement",
			status: "indisponible",
			statusNote: "Aucun connecteur de signature n’est configuré.",
			source: "services/connectors.ts"
		},
		{
			id: "universal.generative",
			name: "Rédaction générative",
			objective: "Produire un texte qui n’est pas une substitution de champs.",
			familyId: "creer",
			contextIds: [
				"mariage",
				"independant",
				"entreprise",
				"personnel"
			],
			inputs: ["intention"],
			output: "texte",
			rules: ["Réservé aux tâches qui ne peuvent pas être une règle."],
			permissions: "Non appelé",
			dependencies: [],
			method: "ia_generative",
			status: "integration",
			statusNote: "Aucun service d’IA générative n’est configuré dans cette capsule.",
			source: "services/aiClient.ts"
		}
	];
	return [
		...fromWedding,
		...fromTransversal,
		...generic
	];
}
function capabilitiesForContext(contextId) {
	return buildUniversalRegistry().filter((c) => c.contextIds.includes(contextId));
}
function statusLabel(status) {
	switch (status) {
		case "disponible": return "Disponible";
		case "simulable": return "Simulable";
		case "integration": return "À intégrer";
		case "indisponible": return "Non disponible";
	}
}
FAMILIES.map((f) => f.id);
var MARK = {
	observer: "M12 5 v3 M12 16 v3 M5 12 H8 M16 12 h3 M12 9 a3 3 0 1 0 0.01 0",
	comprendre: "M8 14 c0-4 8-4 8 0 c0 2-1.5 3-4 3 s-4-1-4-3z M12 8 V6",
	rechercher: "M10 10 a3 3 0 1 0 .1 0 M13 13 l3 3",
	connecter: "M8 10 h3 M13 10 h3 M12 8 v8",
	organiser: "M7 8 h10 M7 12 h10 M7 16 h6",
	calculer: "M8 16 l3-8 h2 l3 8 M9.2 13 h5.6",
	anticiper: "M6 16 c2-6 10-6 12 0 M12 8 V6",
	simuler: "M7 12 h4 l2-4 2 8 2-4 h2",
	verifier: "M8 12 l3 3 5-6",
	executer: "M8 12 h8 M13 8 l4 4-4 4",
	creer: "M8 16 l8-8 M12 8 h4 v4",
	memoriser: "M8 7 h8 v10 H8 z M8 10 h8"
};
function FleetRing({ mobilized, active, onPick }) {
	const cx = 200;
	const cy = 200;
	const r = 148;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 400 400",
		className: "mx-auto w-full max-w-[440px]",
		role: "img",
		"aria-label": "Flotte reliée au plus",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx,
				cy,
				r: "168",
				fill: "none",
				stroke: "var(--border-strong)",
				strokeWidth: "1"
			}),
			FAMILIES.map((f) => {
				const a = (-90 + f.index * 30) * Math.PI / 180;
				const x = cx + r * Math.cos(a);
				const y = cy + r * Math.sin(a);
				if (!mobilized.includes(f.id)) return null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: cx,
					y1: cy,
					x2: x,
					y2: y,
					stroke: "var(--aime-intel)",
					strokeWidth: "1.4",
					strokeDasharray: "3 4"
				}, `l-${f.id}`);
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx,
				cy,
				r: "28",
				fill: "var(--icon-bg)",
				stroke: "var(--icon-stroke)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: cx,
				y: 205,
				textAnchor: "middle",
				fontSize: "16",
				fill: "var(--text-primary)",
				fontFamily: "Outfit, sans-serif",
				children: "+"
			}),
			FAMILIES.map((f) => {
				const a = (-90 + f.index * 30) * Math.PI / 180;
				const x = cx + r * Math.cos(a);
				const y = cy + r * Math.sin(a);
				const on = mobilized.includes(f.id);
				const picked = active === f.id;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					transform: `translate(${x} ${y})`,
					className: "cursor-pointer",
					onClick: () => onPick(f.id),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							r: "22",
							fill: "var(--icon-bg)",
							stroke: picked ? "var(--aime-intel)" : on ? "var(--aime-arch)" : "var(--border-strong)",
							strokeWidth: picked ? 2.4 : 1.2
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: MARK[f.id],
							fill: "none",
							stroke: "var(--icon-stroke)",
							strokeWidth: "1.4",
							strokeLinecap: "round",
							transform: "translate(-12 -12)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							y: "36",
							textAnchor: "middle",
							fontSize: "9",
							fill: "var(--text-secondary)",
							fontFamily: "Outfit, sans-serif",
							children: f.name
						})
					]
				}, f.id);
			})
		]
	});
}
function CapsuleView() {
	const store = useAimeStore();
	const [dial, setDial] = (0, import_react.useState)("plus");
	const [contextId, setContextId] = (0, import_react.useState)("mariage");
	const [objective, setObjective] = (0, import_react.useState)("Un invité se désiste");
	const [result, setResult] = (0, import_react.useState)(null);
	const [inspect, setInspect] = (0, import_react.useState)(false);
	const [activeFamily, setActiveFamily] = (0, import_react.useState)(null);
	const [pickedAgents, setPickedAgents] = (0, import_react.useState)([
		"invites",
		"placement",
		"budget"
	]);
	const [formulaName, setFormulaName] = (0, import_react.useState)("Nouvelle composition");
	const [formulaNote, setFormulaNote] = (0, import_react.useState)(null);
	const caps = (0, import_react.useMemo)(() => capabilitiesForContext(contextId), [contextId]);
	const person = store.data.person;
	const run = (mode) => {
		const seen = store.data.traces.map((t) => `${t.contextId}|${t.formulaId ?? "aucune"}|${t.objective.trim().toLowerCase()}`);
		const next = runCirclePlus({
			objective,
			contextId,
			mode,
			seenKeys: seen,
			formulas: store.data.formulas
		});
		setResult(next);
		setInspect(true);
		setActiveFamily(next.mobilized[0] ?? null);
		store.pushTrace({
			id: next.id,
			objective: next.objective,
			contextId: next.contextId,
			epistemic: next.epistemic,
			measure: next.measure,
			stoppedReason: next.stoppedReason,
			formulaId: next.formulaId,
			at: (/* @__PURE__ */ new Date()).toISOString()
		});
	};
	const saveFormula = () => {
		const built = buildFormulaFromAgents({
			name: formulaName,
			description: "Composition enregistrée dans la capsule, sans copie des données sources.",
			agents: pickedAgents,
			origin: "composee"
		});
		const report = validateFormula(built);
		if (!report.valid) {
			setFormulaNote(report.errors.join(" "));
			return;
		}
		store.setFormulas([built, ...store.data.formulas]);
		setFormulaNote(`Enregistrée. ${report.warnings.join(" ") || "Validation locale sans erreur."}`);
	};
	const tryFormula = (id) => {
		const formula = store.data.formulas.find((f) => f.id === id);
		if (!formula) return;
		const report = validateFormula(formula);
		const snap = createInitialSnapshot();
		const exec = executeFormula(snap, formula, "simulate");
		setFormulaNote([
			report.valid ? "Valide." : report.errors.join(" "),
			...report.warnings,
			...exec.logs
		].filter(Boolean).join(" · "));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "aime-canvas-bg px-4 py-6 lg:px-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs tracking-[0.18em] text-[var(--text-muted)] uppercase",
					children: [person.simulated ? "Personne de démonstration" : "Personne", " · une identité"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 text-3xl font-medium",
					children: person.displayName
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-5 grid grid-cols-3 gap-2",
					role: "tablist",
					"aria-label": "Trois cercles",
					children: [
						[
							"ai",
							"AI",
							"Capacités"
						],
						[
							"plus",
							"+",
							"Coordination"
						],
						[
							"me",
							"ME",
							"Mémoire"
						]
					].map(([id, mark, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "tab",
						"aria-selected": dial === id,
						className: "min-h-16 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-2 text-center",
						style: dial === id ? { boxShadow: "inset 0 0 0 2px var(--aime-intel)" } : void 0,
						onClick: () => setDial(id),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-lg",
							children: mark
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs text-[var(--text-muted)]",
							children: label
						})]
					}, id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 grid gap-4 lg:grid-cols-[1fr_280px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "aime-surface rounded-2xl p-4 sm:p-5",
						children: [
							dial === "me" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MePanel, { store }),
							dial === "ai" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs text-[var(--text-muted)]",
								children: ["Contexte affiché", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									className: "aime-focus-field mt-1 block min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3",
									value: contextId,
									onChange: (e) => setContextId(e.target.value),
									children: CONTEXTS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: c.id,
										children: [
											c.name,
											" · ",
											c.readiness === "prepare" ? "préparé" : c.readiness === "partiel" ? "partiel" : "opérationnel"
										]
									}, c.id))
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-4 space-y-2",
								children: caps.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "border-b border-[var(--border-subtle)] pb-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-baseline justify-between gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-medium",
												children: c.name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "shrink-0 text-xs text-[var(--text-muted)]",
												children: statusLabel(c.status)
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs leading-relaxed text-[var(--text-secondary)]",
											children: c.statusNote
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-mono text-[11px] text-[var(--text-muted)]",
											children: c.source
										})
									]
								}, c.id))
							})] }),
							dial === "plus" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-lg font-medium",
									children: "CIRCLE +"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-[var(--text-secondary)]",
									children: "Un objectif est décomposé avec les moteurs déjà là. La passe est unique. Les paiements et signatures ne partent pas."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "mt-4 block text-xs text-[var(--text-muted)]",
									children: ["Contexte", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										className: "aime-focus-field mt-1 block min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3",
										value: contextId,
										onChange: (e) => setContextId(e.target.value),
										children: CONTEXTS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: c.id,
											children: c.name
										}, c.id))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "mt-3 block text-xs text-[var(--text-muted)]",
									children: ["Objectif", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										className: "aime-focus-field mt-1 min-h-24 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-3 text-sm text-[var(--text-primary)]",
										value: objective,
										onChange: (e) => setObjective(e.target.value)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 flex flex-wrap gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "min-h-11 rounded-full bg-[var(--text-primary)] px-4 text-sm text-[var(--canvas)]",
											onClick: () => run("simulate"),
											children: "Simuler"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "min-h-11 rounded-full border border-[var(--border-strong)] px-4 text-sm",
											onClick: () => run("apply_reversible"),
											children: "Préparer les effets locaux"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "min-h-11 rounded-full border border-[var(--border-strong)] px-4 text-sm",
											onClick: () => setInspect((v) => !v),
											children: inspect ? "Fermer la flotte" : "Inspecter la flotte"
										})
									]
								}),
								result && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResultBlock, { result }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormulaLab, {
									agents: pickedAgents,
									name: formulaName,
									note: formulaNote,
									formulas: store.data.formulas.map((f) => ({
										id: f.id,
										name: f.name
									})),
									onName: setFormulaName,
									onToggle: (id) => setPickedAgents((cur) => cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id].slice(0, 8)),
									onSave: saveFormula,
									onTry: tryFormula
								})
							] })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "aime-surface rounded-2xl p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-medium",
								children: "Mesure de la session"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SessionMeasure, { traces: store.data.traces })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "aime-surface rounded-2xl p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-medium",
								children: "Historique"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "mt-2 space-y-2",
								children: [store.data.traces.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
									className: "text-xs text-[var(--text-muted)]",
									children: "Aucune passe encore."
								}), store.data.traces.slice(0, 6).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "text-xs leading-relaxed text-[var(--text-secondary)]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[var(--text-muted)]",
											children: t.epistemic
										}),
										" · ",
										t.objective
									]
								}, t.id + t.at))]
							})]
						})]
					})]
				}),
				inspect && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-4 aime-surface rounded-2xl p-4",
					"aria-label": "Inspection de la flotte",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FleetRing, {
							mobilized: result?.mobilized ?? [],
							active: activeFamily,
							onPick: setActiveFamily
						}),
						activeFamily && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mx-auto max-w-lg text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-medium",
									children: familyById(activeFamily).name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-[var(--text-secondary)]",
									children: familyById(activeFamily).mission
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-xs text-[var(--text-muted)]",
									children: ["Moteurs : ", familyById(activeFamily).engines.join(", ")]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-[var(--text-muted)]",
									children: familyById(activeFamily).permissions
								})
							]
						}),
						!activeFamily && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-center text-xs text-[var(--text-muted)]",
							children: [
								"Les filaments n’apparaissent que pour les familles réellement mobilisées par la dernière passe. Les douze familles : ",
								FAMILIES.map((f) => f.name).join(", "),
								"."
							]
						})
					]
				})
			]
		})
	});
}
function MePanel({ store }) {
	const person = store.data.person;
	const [name, setName] = (0, import_react.useState)(person.displayName);
	(0, import_react.useEffect)(() => setName(person.displayName), [person.displayName]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-lg font-medium",
			children: "ME — identité unique"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-[var(--text-secondary)]",
			children: "Cette fiche n’est pas recopiée dans les espaces. Ils ne voient que ce que vous partagez."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "mt-4 block text-xs text-[var(--text-muted)]",
			children: ["Nom affiché", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: "aime-focus-field mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm",
				value: name,
				onChange: (e) => setName(e.target.value)
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "mt-2 min-h-11 rounded-full border border-[var(--border-strong)] px-4 text-sm",
			onClick: () => store.updatePerson({
				...person,
				displayName: name.trim() || person.displayName
			}),
			children: "Enregistrer le nom"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "mt-5 text-sm font-medium",
			children: "Compétences"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-1 text-sm text-[var(--text-secondary)]",
			children: person.skills.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				s.label,
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-xs text-[var(--text-muted)]",
					children: ["· ", s.source]
				})
			] }, s.id))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "mt-4 text-sm font-medium",
			children: "Documents"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-2 space-y-2",
			children: person.documents.map((doc) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "rounded-xl bg-[var(--surface-muted)] p-3 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-medium",
						children: doc.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-[var(--text-muted)]",
						children: [
							doc.scope,
							" · v",
							doc.version,
							" · partagé : ",
							doc.shareWithSpaceIds.join(", ") || "personne"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-[var(--text-secondary)]",
						children: doc.text
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-wrap gap-2",
						children: [doc.shareWithSpaceIds.map((sid) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "min-h-11 rounded-full border border-[var(--border-strong)] px-3 text-xs",
							onClick: () => store.revokeShare(doc.id, sid),
							children: ["Révoquer ", sid]
						}, sid)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 rounded-full border border-[var(--border-strong)] px-3 text-xs",
							onClick: () => store.removeDocument(doc.id),
							children: "Supprimer"
						})]
					})
				]
			}, doc.id))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-4 flex flex-wrap gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 rounded-full border border-[var(--border-strong)] px-4 text-sm",
				onClick: () => {
					const blob = new Blob([JSON.stringify({
						person,
						note: "Export local. Aucun nuage."
					}, null, 2)], { type: "application/json" });
					const url = URL.createObjectURL(blob);
					const a = document.createElement("a");
					a.href = url;
					a.download = "aime-identite.json";
					a.click();
					URL.revokeObjectURL(url);
				},
				children: "Exporter"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 rounded-full border border-[var(--border-strong)] px-4 text-sm",
				onClick: store.resetDemo,
				children: "Restaurer la démonstration"
			})]
		})
	] });
}
function ResultBlock({ result }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 border-t border-[var(--border-subtle)] pt-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs tracking-[0.14em] text-[var(--text-muted)] uppercase",
				children: [
					result.epistemic,
					" · ",
					result.stoppedReason
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "mt-3 space-y-2",
				children: result.phases.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: p.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[var(--text-muted)]",
							children: [" · ", p.status]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[var(--text-secondary)]",
							children: p.detail
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-mono text-[11px] text-[var(--text-muted)]",
							children: p.source
						})
					]
				}, `${p.familyId}-${i}`))
			}),
			result.missing.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 text-sm",
				children: ["Manque : ", result.missing.join(", ")]
			}),
			result.decisions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 text-sm",
				children: result.decisions.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					d.title,
					" — ",
					d.why
				] }, d.title))
			}),
			result.commitNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-[var(--text-secondary)]",
				children: result.commitNote
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 text-xs text-[var(--text-muted)]",
				children: [
					"Durée ",
					result.measure.durationMs,
					" ms · tâches ",
					result.measure.tasksAutomated,
					" · ressaisies évitées ",
					result.measure.reentriesAvoided,
					" · écarts ",
					result.measure.errorsDetected,
					" · décisions ",
					result.measure.decisionsPrepared,
					". ",
					result.measure.timeSavedNote
				]
			})
		]
	});
}
function FormulaLab(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-6 border-t border-[var(--border-subtle)] pt-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-medium",
				children: "Formules"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-[var(--text-muted)]",
				children: "Créer, valider, simuler, enregistrer. Les données du mariage ne sont pas dupliquées dans la formule."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: AGENT_ORDER.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-pressed": props.agents.includes(id),
					className: "min-h-11 rounded-full border border-[var(--border-subtle)] px-3 text-xs",
					style: props.agents.includes(id) ? { boxShadow: "inset 0 0 0 1.5px var(--aime-arch)" } : void 0,
					onClick: () => props.onToggle(id),
					children: id
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: "aime-focus-field mt-3 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm",
				value: props.name,
				onChange: (e) => props.onName(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "mt-2 min-h-11 rounded-full border border-[var(--border-strong)] px-4 text-sm",
				onClick: props.onSave,
				children: "Enregistrer la formule"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-1",
				children: props.formulas.slice(0, 8).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center justify-between gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: f.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 px-2 text-xs underline",
						onClick: () => props.onTry(f.id),
						children: "Tester"
					})]
				}, f.id))
			}),
			props.note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs leading-relaxed text-[var(--text-secondary)]",
				children: props.note
			})
		]
	});
}
function SessionMeasure({ traces }) {
	const totals = traces.reduce((a, t) => ({
		tasks: a.tasks + t.measure.tasksAutomated,
		re: a.re + t.measure.reentriesAvoided,
		err: a.err + t.measure.errorsDetected,
		dec: a.dec + t.measure.decisionsPrepared,
		ms: a.ms + t.measure.durationMs
	}), {
		tasks: 0,
		re: 0,
		err: 0,
		dec: 0,
		ms: 0
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
		className: "mt-2 space-y-1 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Tâches des passes" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: totals.tasks })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Ressaisies évitées" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: totals.re })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Écarts signalés" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: totals.err })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Décisions préparées" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: totals.dec })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Durée cumulée" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [Math.round(totals.ms), " ms"] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "pt-2 text-xs text-[var(--text-muted)]",
				children: "Temps économisé : non affirmé."
			})
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CapsuleView, {}) });
export { SplitComponent as component };
