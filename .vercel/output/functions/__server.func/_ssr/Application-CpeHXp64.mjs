import { r as __toESM } from "../_runtime.mjs";
import { qt as require_react, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { C as executeFormula, D as getCapabilityById, E as getCapabilitiesForAgent, N as uid, O as nowHHMM, P as validateFormula, S as createInitialSnapshot, T as formatEur, a as PILLAR_LABELS, b as computeVendorSummary, d as computeBudgetSavingsPlan, f as computeBudgetTotals, g as computeEconomicBreakdown, h as computeDetailedSavingsPlan, j as recalculateCateringLine, k as nowISODate, l as buildFormulaFromAgents, m as computeContractTotals, n as AGENT_STATE_META, o as RADIAL_DEFAULTS, p as computeCagnotteTotals, r as AIME_COLORS, s as SCENARIOS, t as AGENT_ORDER, u as cloneWeddingState, v as computeGuestStats, w as exportFormulaAsJSON, x as createInitialAgents, y as computeTableStats } from "./formulaEngine-CEsKHFnO.mjs";
import { C as runAutopilotCycle, D as traceImpacts, S as runAimeConvergence, T as shortestAngleDelta, _ as generateWovenRosace, a as applyMemoryOverride, b as pointerAngleDeg, c as computeAutopilotGoals, d as createInitialAutopilotState, f as describeAnnularSector, g as generateCrownTicks, h as formatMinutes, i as agentIndexToAngle, l as computePredictiveAlerts, m as describeNeuralCurve, n as DEFAULT_OPTIMIZATION_WEIGHTS, o as applySimulationPreset, p as describeArc, r as DIGITAL_TWIN_SCENARIOS, s as buildCollectiveMemoryReport, t as AUTOPILOT_AUTH_LABEL, u as createBrowserForegroundScheduler, v as minutesToAngle, w as runDigitalTwinSimulation, x as polarToCartesian, y as optimizeMultiCriteria } from "./autopilotEngine-BRMvKO0E.mjs";
import { n as createInitialFormulas } from "./seed-DubAeAuW.mjs";
import { A as ChevronUp, C as FolderOpen, D as FileDown, E as FileLock2, M as Check, N as Briefcase, O as Download, P as ArrowRight, S as Heart, T as FileUp, _ as MapPin, a as Trash2, b as Info, c as Send, d as Plus, f as Play, g as Maximize2, h as Minimize2, i as TriangleAlert, j as ChevronDown, k as CircleCheck, l as RotateCcw, m as Pause, n as Users, o as Shield, p as Pencil, r as Upload, s as ShieldCheck, t as X, u as Power, v as Lock, w as FlaskConical, x as History, y as List } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/Application-CpeHXp64.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Recompute deterministic agent metrics from the single shared wedding state
* so no agent ever drifts out of sync.
*/
function recomputeAgentMetrics(snapshot) {
	const gStats = computeGuestStats(snapshot.wedding);
	const tStats = computeTableStats(snapshot.wedding);
	const bStats = computeBudgetTotals(snapshot.wedding);
	const cStats = computeCagnotteTotals(snapshot.wedding);
	const kStats = computeContractTotals(snapshot.wedding);
	const vStats = computeVendorSummary(snapshot.wedding);
	const pendingValidationsByAgent = /* @__PURE__ */ new Map();
	const conflictsByAgent = /* @__PURE__ */ new Map();
	for (const val of snapshot.validations) if (val.status === "pending") {
		pendingValidationsByAgent.set(val.agentId, (pendingValidationsByAgent.get(val.agentId) ?? 0) + 1);
		if (val.severity === "conflict") conflictsByAgent.set(val.agentId, (conflictsByAgent.get(val.agentId) ?? 0) + 1);
	}
	const nextAgents = { ...snapshot.agents };
	const applySummary = (id, summaryMetric, summaryLabel, progress) => {
		const base = nextAgents[id];
		const hasConflict = (conflictsByAgent.get(id) ?? 0) > 0 || id === "budget" && bStats.overBudget || id === "placement" && tStats.some((t) => t.overbooked);
		const needsHuman = (pendingValidationsByAgent.get(id) ?? 0) > 0;
		let state = base.state;
		if (base.state !== "processing") {
			if (hasConflict) state = "conflict";
			else if (needsHuman) state = "needs_human";
			else if ((progress ?? base.progress) >= 100) state = "completed";
			else if (id === "invites" || id === "cagnotte") state = "in_progress";
			else state = "ready";
		}
		nextAgents[id] = {
			...base,
			summaryMetric,
			summaryLabel,
			progress: progress ?? base.progress,
			state
		};
	};
	const confirmedTimeline = snapshot.wedding.timeline.filter((e) => e.status === "confirmed").length;
	const planningProgress = Math.round(confirmedTimeline / Math.max(1, snapshot.wedding.timeline.length) * 100);
	applySummary("planning", String(snapshot.wedding.timeline.length), "séquences", planningProgress);
	applySummary("invites", `${gStats.confirmed}/${gStats.total}`, "confirmés", gStats.responseRate);
	const totalSeats = tStats.reduce((s, t) => s + t.capacity, 0);
	const placementProgress = gStats.confirmed > 0 ? Math.min(100, Math.round(gStats.seated / gStats.confirmed * 100)) : 100;
	applySummary("placement", `${gStats.seated}/${totalSeats}`, "places", placementProgress);
	applySummary("budget", formatEur(bStats.actual), bStats.overBudget ? "dépassement" : "engagés", Math.min(100, bStats.ratio));
	applySummary("cagnotte", formatEur(cStats.confirmed), "confirmés", cStats.progress);
	applySummary("prestataires", `${vStats.confirmed}/${vStats.total}`, "confirmés", Math.round(vStats.confirmed / Math.max(1, vStats.total) * 100));
	applySummary("contrats", `${kStats.signed}/${kStats.total}`, "signés", Math.round(kStats.signed / Math.max(1, kStats.total) * 100));
	const readyLogistics = snapshot.wedding.logistics.filter((l) => l.status === "ready").length;
	const logProgress = Math.round(readyLogistics / Math.max(1, snapshot.wedding.logistics.length) * 100);
	applySummary("logistique", `${readyLogistics}/${snapshot.wedding.logistics.length}`, "prêts", logProgress);
	const musicMinutes = snapshot.wedding.music.reduce((s, m) => s + m.durationMinutes, 0);
	const musicProgress = Math.min(100, Math.round(musicMinutes / 480 * 100));
	applySummary("musique", String(snapshot.wedding.music.length), "séquences", musicProgress);
	const awaitingMsgs = snapshot.wedding.messages.filter((m) => m.status === "awaiting_approval").length;
	const sentMsgs = snapshot.wedding.messages.filter((m) => m.status === "sent").length;
	const commsProgress = Math.round(sentMsgs / Math.max(1, snapshot.wedding.messages.length) * 100);
	applySummary("communication", awaitingMsgs > 0 ? String(awaitingMsgs) : String(sentMsgs), awaitingMsgs > 0 ? "à valider" : "envoyés", commsProgress);
	const memoriesProgress = Math.min(100, Math.round(snapshot.wedding.memories.length / 12 * 100));
	applySummary("souvenirs", String(snapshot.wedding.memories.length), "médias", memoriesProgress);
	const okChecks = snapshot.wedding.securityChecks.filter((c) => c.status === "ok").length;
	applySummary("securite", `${okChecks}/${snapshot.wedding.securityChecks.length}`, "conformes", Math.round(okChecks / Math.max(1, snapshot.wedding.securityChecks.length) * 100));
	return {
		...snapshot,
		agents: nextAgents
	};
}
function appendEvent(snapshot, params) {
	if (snapshot.seenKeys.includes(params.idempotencyKey)) return {
		...snapshot,
		events: [{
			id: uid("evt"),
			idempotencyKey: params.idempotencyKey,
			timestamp: nowHHMM(),
			source: params.source,
			targets: params.targets,
			phase: "VÉRIFIER",
			message: `Action dupliquée ignorée (${params.idempotencyKey}).`,
			simulated: params.simulated ?? true,
			costEstimateEur: 0,
			status: "blocked"
		}, ...snapshot.events.slice(0, 49)]
	};
	const event = {
		id: uid("evt"),
		idempotencyKey: params.idempotencyKey,
		timestamp: nowHHMM(),
		source: params.source,
		targets: params.targets,
		phase: params.phase,
		message: params.message,
		simulated: params.simulated ?? true,
		costEstimateEur: params.costEstimateEur ?? 0,
		status: "ok"
	};
	const nextAgents = { ...snapshot.agents };
	if (params.source !== "user" && params.source !== "ai") {
		const a = nextAgents[params.source];
		nextAgents[params.source] = {
			...a,
			activity: [{
				id: uid("act"),
				timestamp: event.timestamp,
				message: params.message,
				phase: params.phase,
				kind: "exchange",
				simulated: event.simulated
			}, ...a.activity.slice(0, 14)]
		};
	}
	return {
		...snapshot,
		agents: nextAgents,
		events: [event, ...snapshot.events.slice(0, 49)],
		seenKeys: [...snapshot.seenKeys.slice(-80), params.idempotencyKey],
		totalSimulatedCostEur: Number((snapshot.totalSimulatedCostEur + event.costEstimateEur).toFixed(4))
	};
}
function createPulse(from, to, color, label) {
	return {
		id: uid("pulse"),
		from,
		to,
		color,
		label,
		createdAt: Date.now()
	};
}
/**
* Build deterministic, real state-mutating chain-reaction scenarios.
* Every step updates live data, emits neural pulses, and respects human validation gates.
*/
function buildScenarioSteps(scenarioId) {
	if (scenarioId === "guest_cancels") {
		const runTag = Date.now().toString(36);
		return [
			{
				delayMs: 100,
				phase: "OBSERVER",
				focusAgent: "invites",
				apply: (s) => {
					const idx = s.wedding.guests.findIndex((g) => g.rsvp === "confirmed" && g.id !== "g1" && g.id !== "g2");
					if (idx === -1) return s;
					const guest = s.wedding.guests[idx];
					const guests = [...s.wedding.guests];
					guests[idx] = {
						...guest,
						rsvp: "declined",
						tableId: null
					};
					return appendEvent({
						...s,
						activeScenario: "guest_cancels",
						activePhase: "OBSERVER",
						wedding: {
							...s.wedding,
							guests
						},
						agents: {
							...s.agents,
							invites: {
								...s.agents.invites,
								state: "processing"
							}
						}
					}, {
						idempotencyKey: `sc-a-inv-${runTag}`,
						source: "invites",
						targets: ["placement"],
						phase: "OBSERVER",
						message: `${guest.name} a annulé sa venue (donnée simulée). Effectif recalculé.`,
						simulated: true
					});
				}
			},
			{
				delayMs: 950,
				phase: "COMPRENDRE",
				focusAgent: "placement",
				pulse: {
					from: "invites",
					to: "placement",
					label: "Libération de siège"
				},
				apply: (s) => {
					return recomputeAgentMetrics(appendEvent({
						...s,
						activePhase: "COMPRENDRE",
						agents: {
							...s.agents,
							invites: {
								...s.agents.invites,
								state: "ready"
							},
							placement: {
								...s.agents.placement,
								state: "processing"
							}
						}
					}, {
						idempotencyKey: `sc-a-pla-${runTag}`,
						source: "placement",
						targets: ["budget"],
						phase: "COMPRENDRE",
						message: "Une place a été libérée sur le plan circulaire et rééquilibrée.",
						simulated: true
					}));
				}
			},
			{
				delayMs: 1850,
				phase: "EXÉCUTER",
				focusAgent: "budget",
				pulse: {
					from: "placement",
					to: "budget",
					label: "-145 € traiteur"
				},
				apply: (s) => {
					const catering = recalculateCateringLine(s.wedding);
					return recomputeAgentMetrics(appendEvent({
						...s,
						activePhase: "EXÉCUTER",
						wedding: {
							...s.wedding,
							budget: catering.budget
						},
						agents: {
							...s.agents,
							placement: {
								...s.agents.placement,
								state: "ready"
							},
							budget: {
								...s.agents.budget,
								state: "processing"
							}
						}
					}, {
						idempotencyKey: `sc-a-bud-${runTag}`,
						source: "budget",
						targets: ["prestataires"],
						phase: "EXÉCUTER",
						message: `Traiteur recalculé de façon déterministe : ${catering.confirmedCount} × ${catering.unitCost} € = ${formatEur(catering.expectedActual)}.`,
						simulated: true
					}));
				}
			},
			{
				delayMs: 2750,
				phase: "PLANIFIER",
				focusAgent: "prestataires",
				pulse: {
					from: "budget",
					to: "prestataires",
					label: "Avenant couverts"
				},
				apply: (s) => {
					return appendEvent({
						...s,
						activePhase: "PLANIFIER",
						agents: {
							...s.agents,
							budget: {
								...s.agents.budget,
								state: "ready"
							},
							prestataires: {
								...s.agents.prestataires,
								state: "processing"
							}
						}
					}, {
						idempotencyKey: `sc-a-pre-${runTag}`,
						source: "prestataires",
						targets: ["communication"],
						phase: "PLANIFIER",
						message: "Mise à jour du nombre de couverts préparée pour Maison Verrier.",
						simulated: true
					});
				}
			},
			{
				delayMs: 3650,
				phase: "SYNCHRONISER",
				focusAgent: "communication",
				pulse: {
					from: "prestataires",
					to: "communication",
					label: "Validation humaine"
				},
				apply: (s) => {
					const confirmedCount = s.wedding.guests.filter((g) => g.rsvp === "confirmed").length;
					const draft = {
						id: uid("msg"),
						recipient: "Maison Verrier (Traiteur)",
						channel: "email",
						subject: `Actualisation couverts — ${confirmedCount} convives`,
						body: `Bonjour, suite à une annulation, notre effectif confirmé passe à ${confirmedCount} convives. Merci d'ajuster le devis.`,
						status: "awaiting_approval",
						simulated: true
					};
					const validation = {
						id: uid("val"),
						agentId: "communication",
						title: "Envoyer la mise à jour traiteur",
						description: `Effectif ramené à ${confirmedCount} convives (-${s.wedding.profile.cateringPerGuest} €).`,
						impact: "En attente de validation humaine avant toute notification externe.",
						severity: "approval",
						status: "pending",
						createdAt: nowHHMM(),
						simulated: true,
						actionType: "notify_vendor"
					};
					return recomputeAgentMetrics(appendEvent({
						...s,
						activePhase: "SYNCHRONISER",
						wedding: {
							...s.wedding,
							messages: [draft, ...s.wedding.messages]
						},
						validations: [validation, ...s.validations],
						agents: {
							...s.agents,
							prestataires: {
								...s.agents.prestataires,
								state: "ready"
							},
							communication: {
								...s.agents.communication,
								state: "needs_human"
							}
						}
					}, {
						idempotencyKey: `sc-a-com-${runTag}`,
						source: "communication",
						targets: ["securite"],
						phase: "SYNCHRONISER",
						message: "Message au traiteur soumis à validation humaine (aucun envoi automatique).",
						simulated: true
					}));
				}
			}
		];
	}
	if (scenarioId === "vendor_delayed") {
		const runTag = Date.now().toString(36);
		return [
			{
				delayMs: 100,
				phase: "OBSERVER",
				focusAgent: "planning",
				apply: (s) => {
					const vendors = s.wedding.vendors.map((v) => v.id === "v2" ? {
						...v,
						status: "delayed",
						delayMinutes: v.delayMinutes + 30
					} : v);
					const timeline = s.wedding.timeline.map((ev) => ev.startMinutes >= 1080 ? {
						...ev,
						startMinutes: Math.min(1430, ev.startMinutes + 30),
						status: "shifted"
					} : ev);
					return recomputeAgentMetrics(appendEvent({
						...s,
						activeScenario: "vendor_delayed",
						activePhase: "OBSERVER",
						wedding: {
							...s.wedding,
							vendors,
							timeline
						},
						agents: {
							...s.agents,
							planning: {
								...s.agents.planning,
								state: "processing"
							}
						}
					}, {
						idempotencyKey: `sc-b-pla-${runTag}`,
						source: "planning",
						targets: ["logistique"],
						phase: "OBSERVER",
						message: "Retard +30 min signalé sur Maison Verrier. Séquences soirée décalées sur les 144 graduations.",
						simulated: true
					}));
				}
			},
			{
				delayMs: 1e3,
				phase: "VÉRIFIER",
				focusAgent: "logistique",
				pulse: {
					from: "planning",
					to: "logistique",
					label: "Décalage +30 min"
				},
				apply: (s) => {
					const logistics = s.wedding.logistics.map((leg) => leg.id === "l4" ? {
						...leg,
						timeMinutes: leg.timeMinutes + 30,
						status: "alert"
					} : leg);
					return recomputeAgentMetrics(appendEvent({
						...s,
						activePhase: "VÉRIFIER",
						wedding: {
							...s.wedding,
							logistics
						},
						agents: {
							...s.agents,
							planning: {
								...s.agents.planning,
								state: "ready"
							},
							logistique: {
								...s.agents.logistique,
								state: "processing"
							}
						}
					}, {
						idempotencyKey: `sc-b-log-${runTag}`,
						source: "logistique",
						targets: ["musique"],
						phase: "VÉRIFIER",
						message: "Impact détecté sur les rotations navettes retour (décalées à 23h30).",
						simulated: true
					}));
				}
			},
			{
				delayMs: 1950,
				phase: "PLANIFIER",
				focusAgent: "musique",
				pulse: {
					from: "logistique",
					to: "musique",
					label: "Extension cocktail"
				},
				apply: (s) => {
					const music = s.wedding.music.map((m) => m.id === "m2" ? {
						...m,
						durationMinutes: m.durationMinutes + 30
					} : m.id === "m3" || m.id === "m4" ? {
						...m,
						startMinutes: Math.min(1430, m.startMinutes + 30)
					} : m);
					return recomputeAgentMetrics(appendEvent({
						...s,
						activePhase: "PLANIFIER",
						wedding: {
							...s.wedding,
							music
						},
						agents: {
							...s.agents,
							logistique: {
								...s.agents.logistique,
								state: "ready"
							},
							musique: {
								...s.agents.musique,
								state: "processing"
							}
						}
					}, {
						idempotencyKey: `sc-b-mus-${runTag}`,
						source: "musique",
						targets: ["communication"],
						phase: "PLANIFIER",
						message: "Trio Horizon propose de prolonger le set cocktail acoustique de 30 minutes.",
						simulated: true
					}));
				}
			},
			{
				delayMs: 2900,
				phase: "SYNCHRONISER",
				focusAgent: "communication",
				pulse: {
					from: "musique",
					to: "communication",
					label: "Notifications prêtes"
				},
				apply: (s) => {
					const validation = {
						id: uid("val"),
						agentId: "communication",
						title: "Valider le nouvel horaire dîner & navettes",
						description: "Diffusion simulée du décalage +30 min aux prestataires concernés et aux témoins.",
						impact: "Conflit horaire navettes signalé — validation humaine obligatoire.",
						severity: "conflict",
						status: "pending",
						createdAt: nowHHMM(),
						simulated: true,
						actionType: "update_schedule"
					};
					const draft = {
						id: uid("msg"),
						recipient: "Équipe navettes & témoins",
						channel: "sms",
						subject: "Ajustement horaire +30 min",
						body: "Le dîner débutera 30 minutes plus tard. Le cocktail acoustique est prolongé et les navettes suivent le nouveau rythme.",
						status: "awaiting_approval",
						simulated: true
					};
					return recomputeAgentMetrics(appendEvent({
						...s,
						activePhase: "SYNCHRONISER",
						wedding: {
							...s.wedding,
							messages: [draft, ...s.wedding.messages]
						},
						validations: [validation, ...s.validations],
						agents: {
							...s.agents,
							musique: {
								...s.agents.musique,
								state: "ready"
							},
							communication: {
								...s.agents.communication,
								state: "conflict"
							}
						}
					}, {
						idempotencyKey: `sc-b-com-${runTag}`,
						source: "communication",
						targets: ["securite"],
						phase: "SYNCHRONISER",
						message: "Alerte horaire enregistrée : notifications soumises à arbitrage humain.",
						simulated: true
					}));
				}
			}
		];
	}
	const runTag = Date.now().toString(36);
	return [
		{
			delayMs: 100,
			phase: "OBSERVER",
			focusAgent: "cagnotte",
			apply: (s) => {
				const contribution = {
					id: uid("ctr"),
					contributor: "Parrain & Marraine de Camille",
					amount: 1500,
					purpose: "Fonds réception & fleurs",
					dateLabel: "Aujourd’hui",
					status: "confirmed",
					simulated: true
				};
				return recomputeAgentMetrics(appendEvent({
					...s,
					activeScenario: "contribution_confirmed",
					activePhase: "OBSERVER",
					wedding: {
						...s.wedding,
						contributions: [contribution, ...s.wedding.contributions]
					},
					agents: {
						...s.agents,
						cagnotte: {
							...s.agents.cagnotte,
							state: "processing"
						}
					}
				}, {
					idempotencyKey: `sc-c-cag-${runTag}`,
					source: "cagnotte",
					targets: ["budget"],
					phase: "OBSERVER",
					message: "Contribution simulée de +1 500 € confirmée dans la cagnotte.",
					simulated: true
				}));
			}
		},
		{
			delayMs: 980,
			phase: "EXÉCUTER",
			focusAgent: "budget",
			pulse: {
				from: "cagnotte",
				to: "budget",
				label: "+1 500 € disponibles"
			},
			apply: (s) => {
				const cTotals = computeCagnotteTotals(s.wedding);
				return recomputeAgentMetrics(appendEvent({
					...s,
					activePhase: "EXÉCUTER",
					agents: {
						...s.agents,
						cagnotte: {
							...s.agents.cagnotte,
							state: "ready"
						},
						budget: {
							...s.agents.budget,
							state: "processing"
						}
					}
				}, {
					idempotencyKey: `sc-c-bud-${runTag}`,
					source: "budget",
					targets: ["contrats"],
					phase: "EXÉCUTER",
					message: `Cagnotte consolidée à ${formatEur(cTotals.confirmed)} (${cTotals.progress}% de l’objectif). Capacité de couverture mise à jour.`,
					simulated: true
				}));
			}
		},
		{
			delayMs: 1920,
			phase: "VÉRIFIER",
			focusAgent: "contrats",
			pulse: {
				from: "budget",
				to: "contrats",
				label: "Échéance prioritaire"
			},
			apply: (s) => {
				return recomputeAgentMetrics(appendEvent({
					...s,
					activePhase: "VÉRIFIER",
					agents: {
						...s.agents,
						budget: {
							...s.agents.budget,
							state: "ready"
						},
						contrats: {
							...s.agents.contrats,
							state: "processing"
						}
					}
				}, {
					idempotencyKey: `sc-c-con-${runTag}`,
					source: "contrats",
					targets: ["prestataires"],
					phase: "VÉRIFIER",
					message: "Acompte Herbier Sauvage (1 450 €) entièrement couvert par le nouvel apport.",
					simulated: true
				}));
			}
		},
		{
			delayMs: 2860,
			phase: "SYNCHRONISER",
			focusAgent: "prestataires",
			pulse: {
				from: "contrats",
				to: "prestataires",
				label: "Affectation proposée"
			},
			apply: (s) => {
				const validation = {
					id: uid("val"),
					agentId: "prestataires",
					title: "Affecter 1 450 € au contrat Herbier Sauvage",
					description: "La contribution confirmée couvre intégralement l’acompte floral du 15 janvier.",
					impact: "Proposition uniquement — aucun virement réel effectué par AIME.",
					severity: "approval",
					status: "pending",
					createdAt: nowHHMM(),
					simulated: true,
					actionType: "allocate_funds"
				};
				return recomputeAgentMetrics(appendEvent({
					...s,
					activePhase: "SYNCHRONISER",
					validations: [validation, ...s.validations],
					agents: {
						...s.agents,
						contrats: {
							...s.agents.contrats,
							state: "ready"
						},
						prestataires: {
							...s.agents.prestataires,
							state: "needs_human"
						}
					}
				}, {
					idempotencyKey: `sc-c-pre-${runTag}`,
					source: "prestataires",
					targets: ["budget"],
					phase: "SYNCHRONISER",
					message: "Proposition d’affectation transmise à validation humaine.",
					simulated: true
				}));
			}
		}
	];
}
var AUTOMATION_LEVEL_META = {
	1: {
		label: "Observer et conseiller",
		short: "Conseiller",
		description: "Détecte les priorités et émet des recommandations sans rien modifier."
	},
	2: {
		label: "Préparer et demander validation",
		short: "Préparer",
		description: "Prépare les brouillons et ajustements internes puis demande votre accord."
	},
	3: {
		label: "Exécuter automatiquement (interne)",
		short: "Auto interne",
		description: "Exécute les équilibrages internes autorisés. Paiements, signatures et envois externes restent bloqués."
	}
};
function computePriorityScore(params) {
	const kindBonus = params.kind === "conflict" ? 40 : params.kind === "decision" ? 28 : params.kind === "deadline" ? 16 : 6;
	const financeBonus = Math.min(25, Math.round(params.financialImpactEur / 250));
	const depBonus = Math.min(15, params.dependenciesCount * 4);
	const deadlineBonus = params.hasDeadline ? 10 : 0;
	return Math.round(params.urgency + kindBonus + financeBonus + depBonus + deadlineBonus);
}
/**
* Pure deterministic proactive evaluator (zero Gemini cost).
* Observes live wedding state, detects anomalies/deadlines/opportunities,
* ranks priorities by urgency + financial impact + dependencies + deadline,
* and safely auto-applies pre-authorized internal actions at AutomationLevel 3.
*/
function runProactiveCycle(snapshot) {
	const wedding = snapshot.wedding;
	const level = snapshot.automationLevel ?? 2;
	const MAX_AUTO_ACTIONS = 3;
	let nextGuests = wedding.guests;
	let nextBudget = wedding.budget;
	let nextValidations = [...snapshot.validations];
	let nextSeenKeys = [...snapshot.seenKeys];
	let nextEvents = [...snapshot.events];
	const autoAppliedLabels = [];
	const pulses = [];
	const gStats = computeGuestStats(wedding);
	const tStats = computeTableStats(wedding);
	computeBudgetTotals(wedding);
	const cStats = computeCagnotteTotals(wedding);
	const kStats = computeContractTotals(wedding);
	let autoCount = 0;
	if (level === 3 && gStats.unseated > 0 && autoCount < MAX_AUTO_ACTIONS) {
		const freeTables = tStats.filter((t) => t.free > 0);
		if (freeTables.length > 0) {
			let tableCursor = 0;
			const seatedMap = new Map(freeTables.map((t) => [t.id, t.free]));
			let newlySeated = 0;
			nextGuests = nextGuests.map((g) => {
				if (g.rsvp === "confirmed" && g.tableId === null) while (tableCursor < freeTables.length) {
					const candidate = freeTables[tableCursor];
					const rem = seatedMap.get(candidate.id) ?? 0;
					if (rem > 0) {
						seatedMap.set(candidate.id, rem - 1);
						newlySeated++;
						return {
							...g,
							tableId: candidate.id
						};
					}
					tableCursor++;
				}
				return g;
			});
			if (newlySeated > 0) {
				autoCount++;
				const key = `auto-seat-${newlySeated}-${gStats.confirmed}`;
				if (!nextSeenKeys.includes(key)) {
					nextSeenKeys.push(key);
					autoAppliedLabels.push(`${newlySeated} invité(s) replacé(s) automatiquement`);
					pulses.push({
						from: "invites",
						to: "placement",
						label: "Placement auto"
					});
					nextEvents = [{
						id: `evt-auto-${Date.now()}`,
						idempotencyKey: key,
						timestamp: nowHHMM(),
						source: "placement",
						targets: ["invites"],
						phase: "EXÉCUTER",
						message: `Action interne auto (Niveau 3) : ${newlySeated} invité(s) confirmé(s) placé(s) sur des sièges libres.`,
						simulated: false,
						costEstimateEur: 0,
						status: "ok"
					}, ...nextEvents.slice(0, 49)];
				}
			}
		}
	}
	const cateringSync = recalculateCateringLine({
		...wedding,
		guests: nextGuests,
		budget: nextBudget
	});
	if (level >= 2 && cateringSync.changed && autoCount < MAX_AUTO_ACTIONS) {
		autoCount++;
		nextBudget = cateringSync.budget;
		const key = `auto-cat-${cateringSync.expectedActual}`;
		if (!nextSeenKeys.includes(key)) {
			nextSeenKeys.push(key);
			pulses.push({
				from: "invites",
				to: "budget",
				label: "Sync traiteur"
			});
			nextEvents = [{
				id: `evt-cat-${Date.now()}`,
				idempotencyKey: key,
				timestamp: nowHHMM(),
				source: "budget",
				targets: ["prestataires"],
				phase: "SYNCHRONISER",
				message: `Recalcul déterministe traiteur : ${formatEur(cateringSync.expectedActual)} (sans appel IA).`,
				simulated: false,
				costEstimateEur: 0,
				status: "ok"
			}, ...nextEvents.slice(0, 49)];
		}
	}
	const updatedBudgetStats = computeBudgetTotals({
		...wedding,
		budget: nextBudget
	});
	if (updatedBudgetStats.overBudget && level >= 2) {
		const key = `proactive-overbudget-${updatedBudgetStats.actual}`;
		if (!nextValidations.some((v) => v.status === "pending" && v.agentId === "budget") && !nextSeenKeys.includes(key)) {
			nextSeenKeys.push(key);
			nextValidations = [{
				id: `val-proactive-budget-${Date.now()}`,
				agentId: "budget",
				title: `Dépassement détecté : ${formatEur(Math.abs(updatedBudgetStats.remaining))}`,
				description: "Le total engagé dépasse votre enveloppe de 25 000 €. Souhaitez-vous explorer un plan d’économie ?",
				impact: "Mobilise Budget, Prestataires et Cagnotte.",
				severity: "conflict",
				status: "pending",
				createdAt: nowHHMM(),
				simulated: false,
				actionType: "allocate_funds"
			}, ...nextValidations];
			pulses.push({
				from: "budget",
				to: "securite",
				label: "Alerte plafond"
			});
		}
	}
	const delayedVendors = wedding.vendors.filter((v) => v.status === "delayed");
	if (delayedVendors.length > 0 && level >= 2) {
		const v = delayedVendors[0];
		const key = `proactive-delay-${v.id}-${v.delayMinutes}`;
		if (!nextValidations.some((val) => val.status === "pending" && val.title.includes(v.name)) && !nextSeenKeys.includes(key)) {
			nextSeenKeys.push(key);
			nextValidations = [{
				id: `val-delay-${Date.now()}`,
				agentId: "planning",
				title: `Retard détecté : ${v.name} (+${v.delayMinutes} min)`,
				description: "Vérifiez l’impact sur les séquences du jour J, la musique et les navettes.",
				impact: "Mobilise Planning, Logistique, Musique et Communication.",
				severity: "conflict",
				status: "pending",
				createdAt: nowHHMM(),
				simulated: true,
				actionType: "update_schedule"
			}, ...nextValidations];
			pulses.push({
				from: "prestataires",
				to: "planning",
				label: "Retard détecté"
			});
		}
	}
	const priorities = [];
	for (const val of nextValidations) {
		if (val.status !== "pending") continue;
		const isConflict = val.severity === "conflict";
		const related = snapshot.agents[val.agentId]?.dependencies ?? [];
		const financialImpactEur = val.agentId === "budget" ? Math.max(200, Math.abs(updatedBudgetStats.remaining)) : val.agentId === "contrats" ? kStats.amountDue : val.agentId === "prestataires" ? 1450 : 0;
		const kind = isConflict ? "conflict" : "decision";
		priorities.push({
			id: `prio-val-${val.id}`,
			key: `val-${val.id}`,
			kind,
			agentId: val.agentId,
			relatedAgents: related.slice(0, 3),
			title: val.title,
			description: val.description,
			urgency: isConflict ? 92 : 76,
			financialImpactEur,
			deadlineLabel: val.createdAt,
			score: computePriorityScore({
				kind,
				urgency: isConflict ? 92 : 76,
				financialImpactEur,
				dependenciesCount: related.length,
				hasDeadline: true
			}),
			requiresHumanValidation: true,
			simulated: Boolean(val.simulated),
			validationId: val.id
		});
	}
	const overbookedTables = computeTableStats({
		...wedding,
		guests: nextGuests
	}).filter((t) => t.overbooked);
	if (overbookedTables.length > 0) priorities.push({
		id: "prio-overbook",
		key: "overbooked-tables",
		kind: "conflict",
		agentId: "placement",
		relatedAgents: ["invites", "planning"],
		title: `${overbookedTables.length} table(s) en surcharge`,
		description: `${overbookedTables.map((t) => t.name).join(", ")} dépasse la capacité prévue.`,
		urgency: 88,
		financialImpactEur: 0,
		score: computePriorityScore({
			kind: "conflict",
			urgency: 88,
			financialImpactEur: 0,
			dependenciesCount: 2,
			hasDeadline: false
		}),
		requiresHumanValidation: false,
		simulated: false
	});
	const flowerLine = nextBudget.find((l) => l.id === "b5" && l.actual > l.planned);
	if (flowerLine && !updatedBudgetStats.overBudget) {
		const diff = flowerLine.actual - flowerLine.planned;
		priorities.push({
			id: "prio-flower-var",
			key: "flower-variance",
			kind: "mission",
			agentId: "budget",
			relatedAgents: ["prestataires", "contrats"],
			title: `Écart floral de +${formatEur(diff)}`,
			description: `${flowerLine.vendor} dépasse le prévisionnel (${formatEur(flowerLine.planned)}).`,
			urgency: 48,
			financialImpactEur: diff,
			score: computePriorityScore({
				kind: "mission",
				urgency: 48,
				financialImpactEur: diff,
				dependenciesCount: 2,
				hasDeadline: false
			}),
			requiresHumanValidation: false,
			simulated: false
		});
	}
	const updatedGuestStats = computeGuestStats({
		...wedding,
		guests: nextGuests
	});
	if (updatedGuestStats.unseated > 0) priorities.push({
		id: "prio-unseated",
		key: "unseated-guests",
		kind: "mission",
		agentId: "placement",
		relatedAgents: ["invites"],
		title: `${updatedGuestStats.unseated} invité(s) confirmé(s) à placer`,
		description: "Des places libres existent sur les tables circulaires.",
		urgency: 62,
		financialImpactEur: 0,
		score: computePriorityScore({
			kind: "mission",
			urgency: 62,
			financialImpactEur: 0,
			dependenciesCount: 1,
			hasDeadline: false
		}),
		requiresHumanValidation: false,
		simulated: false,
		autoExecutable: true
	});
	const nextContracts = wedding.contracts.filter((c) => c.status !== "signed");
	if (nextContracts.length > 0) {
		const first = nextContracts[0];
		priorities.push({
			id: `prio-contract-${first.id}`,
			key: `contract-${first.id}`,
			kind: "deadline",
			agentId: "contrats",
			relatedAgents: [
				"prestataires",
				"budget",
				"securite"
			],
			title: `Échéance : ${first.title}`,
			description: `À signer / régler avant le ${first.dueDate} (${formatEur(first.amountDue)}).`,
			urgency: 56,
			financialImpactEur: first.amountDue,
			deadlineLabel: first.dueDate,
			score: computePriorityScore({
				kind: "deadline",
				urgency: 56,
				financialImpactEur: first.amountDue,
				dependenciesCount: 3,
				hasDeadline: true
			}),
			requiresHumanValidation: true,
			simulated: true
		});
	}
	if (cStats.confirmed >= 1450 && nextContracts.length > 0) priorities.push({
		id: "prio-cagnotte-opp",
		key: "cagnotte-opportunity",
		kind: "mission",
		agentId: "cagnotte",
		relatedAgents: ["budget", "contrats"],
		title: "Fonds disponibles pour couvrir un acompte",
		description: `${formatEur(cStats.confirmed)} confirmés dans la cagnotte (données simulées).`,
		urgency: 38,
		financialImpactEur: cStats.confirmed,
		score: computePriorityScore({
			kind: "mission",
			urgency: 38,
			financialImpactEur: cStats.confirmed,
			dependenciesCount: 2,
			hasDeadline: false
		}),
		requiresHumanValidation: false,
		simulated: true
	});
	priorities.sort((a, b) => b.score - a.score);
	const decisionsCount = priorities.filter((p) => p.kind === "decision").length;
	const conflictsCount = priorities.filter((p) => p.kind === "conflict").length;
	const missionsCount = priorities.filter((p) => p.kind === "mission").length;
	const deadlinesCount = priorities.filter((p) => p.kind === "deadline").length;
	const urgentItems = priorities.filter((p) => p.kind === "conflict" || p.kind === "decision");
	const convergingAgents = Array.from(new Set(urgentItems.map((p) => p.agentId)));
	const overallHealth = conflictsCount > 0 ? "critical" : decisionsCount > 0 ? "attention" : "calm";
	const headline = overallHealth === "calm" ? "Tout est sous contrôle" : conflictsCount > 0 ? `${conflictsCount} alerte${conflictsCount > 1 ? "s" : ""} · ${decisionsCount} décision${decisionsCount > 1 ? "s" : ""}` : `${decisionsCount} décision${decisionsCount > 1 ? "s" : ""} à valider`;
	const nextDeadlineItem = priorities.find((p) => p.deadlineLabel);
	const nextSnapshot = {
		...snapshot,
		wedding: {
			...wedding,
			guests: nextGuests,
			budget: nextBudget
		},
		validations: nextValidations,
		seenKeys: nextSeenKeys.slice(-100),
		events: nextEvents,
		localRuleRuns: (snapshot.localRuleRuns ?? 0) + 1
	};
	const memoryReport = buildCollectiveMemoryReport(nextSnapshot);
	const predictiveAlerts = computePredictiveAlerts(nextSnapshot.wedding, memoryReport);
	return {
		snapshot: nextSnapshot,
		summary: {
			overallHealth,
			headline,
			decisionsCount,
			conflictsCount,
			missionsCount,
			deadlinesCount,
			nextDeadline: nextDeadlineItem?.deadlineLabel,
			convergingAgents,
			priorities,
			predictiveAlerts,
			memoryIssuesCount: memoryReport.issues.length,
			lastEvaluatedAt: nowHHMM(),
			localRuleRuns: nextSnapshot.localRuleRuns
		},
		newConvergingPulses: pulses
	};
}
/**
* Pure read-only evaluation used inside React useMemo.
* Never mutates state or increments run counters.
*/
function evaluateConvergence(snapshot) {
	return {
		...runProactiveCycle({
			...snapshot,
			automationLevel: 1
		}).summary,
		localRuleRuns: snapshot.localRuleRuns ?? 0
	};
}
var SYNAPSE_SCHEMA_VERSION = "1.0.0";
var MAX_EXPERIENCES = 80;
var MAX_GENERIC_METHODS = 60;
function createInitialSynapseState() {
	return {
		experiences: [],
		genericMethods: [],
		totalReuses: 0,
		totalRejectedReuses: 0,
		lastUpdatedAt: null
	};
}
function nowISO$1() {
	return (/* @__PURE__ */ new Date()).toISOString();
}
function getGuestBucket(count) {
	if (count <= 40) return "petit";
	if (count <= 90) return "moyen";
	if (count <= 150) return "grand";
	return "tres_grand";
}
function buildFeatureVector(wedding, problemType, delayMinutes = 0, missingDataCount = 0) {
	const econ = computeEconomicBreakdown(wedding);
	const g = computeGuestStats(wedding);
	const v = computeVendorSummary(wedding);
	return {
		problemType,
		guestBucket: getGuestBucket(Math.max(g.confirmed, wedding.profile.expectedGuests)),
		overBudget: econ.overBudget,
		hasSignedContracts: wedding.contracts.some((c) => c.status === "signed"),
		delayMinutes,
		delayedVendorsCount: v.delayed,
		missingDataCount
	};
}
function computeSynapseSignature(f) {
	return `${f.problemType}|${f.guestBucket}|ov:${f.overBudget ? 1 : 0}|sig:${f.hasSignedContracts ? 1 : 0}|del:${f.delayMinutes > 0 ? 1 : 0}|vd:${f.delayedVendorsCount > 0 ? 1 : 0}|miss:${f.missingDataCount > 0 ? 1 : 0}`;
}
function computeInitialReliability(qualification, status, humanValidation) {
	if (status === "failed" || status === "incompatible" || humanValidation === "rejected") return 10;
	if (qualification === "reel_verifie") return 90;
	if (qualification === "proposition_validee" && humanValidation === "approved") return 72;
	return 35;
}
/**
* Strips ALL PII / project-specific entities before creating a generic reusable method.
* Only anonymous structural patterns are kept.
*/
function toGenericMethod(exp) {
	if (exp.qualification === "simulee") return null;
	if (exp.status !== "active" || exp.humanValidation === "rejected") return null;
	if (exp.reliability < 60) return null;
	return {
		id: `gm-${exp.signature.replace(/[^a-z0-9]+/gi, "-")}-${exp.solutionRetained.profileLabel.toLowerCase().replace(/[^a-z0-9]+/gi, "-").slice(0, 24)}`,
		schemaVersion: SYNAPSE_SCHEMA_VERSION,
		signature: exp.signature,
		problemType: exp.features.problemType,
		guestBucket: exp.features.guestBucket,
		preferredProfileLabel: exp.solutionRetained.profileLabel,
		priorityAgents: Array.from(new Set(exp.mobilizedAgents)).slice(0, 12),
		capabilitiesUsed: Array.from(new Set(exp.capabilitiesUsed)).slice(0, 12),
		reuseConditions: exp.reuseConditions.slice(0, 6),
		reliability: exp.reliability,
		qualification: exp.qualification,
		sampleCount: 1,
		updatedAt: exp.recordedAt
	};
}
/**
* Capitalizes a resolution into the project's local Synapse state.
* Never mutates security rules, signed contracts, or other projects.
*/
function capitalizeExperience(prevState, input) {
	const base = prevState ?? createInitialSynapseState();
	const features = buildFeatureVector(input.wedding, input.problemType, input.delayMinutes ?? 0, input.missingDataCount ?? 0);
	const signature = computeSynapseSignature(features);
	const status = input.status ?? "active";
	const reliability = computeInitialReliability(input.qualification, status, input.humanValidation);
	const ts = nowISO$1();
	const exp = {
		id: `syn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
		projectId: input.projectId,
		signature,
		features,
		initialSituation: input.initialSituation,
		constraintsApplicable: input.constraintsApplicable,
		mobilizedAgents: input.mobilizedAgents,
		capabilitiesUsed: input.capabilitiesUsed,
		formulasUsed: input.formulasUsed,
		solutionsExploredCount: input.solutionsExploredCount,
		solutionRetained: input.solutionRetained,
		humanValidation: input.humanValidation,
		expectedOutcome: input.expectedOutcome,
		observedOutcome: input.observedOutcome ?? null,
		outcomeVariance: input.outcomeVariance ?? null,
		reuseConditions: input.reuseConditions,
		reliability,
		qualification: input.qualification,
		status,
		provenance: input.provenance,
		recordedAt: ts,
		reuseCount: 0
	};
	let nextGeneric = [...base.genericMethods];
	const candidateMethod = toGenericMethod(exp);
	if (candidateMethod) {
		const idx = nextGeneric.findIndex((m) => m.id === candidateMethod.id);
		if (idx >= 0) {
			const existing = nextGeneric[idx];
			const mergedReliability = Math.round((existing.reliability * existing.sampleCount + candidateMethod.reliability) / (existing.sampleCount + 1));
			nextGeneric[idx] = {
				...existing,
				reliability: mergedReliability,
				sampleCount: existing.sampleCount + 1,
				qualification: existing.qualification === "reel_verifie" || candidateMethod.qualification === "reel_verifie" ? "reel_verifie" : "proposition_validee",
				updatedAt: ts
			};
		} else nextGeneric = [candidateMethod, ...nextGeneric].slice(0, MAX_GENERIC_METHODS);
	}
	return {
		...base,
		experiences: [exp, ...base.experiences].slice(0, MAX_EXPERIENCES),
		genericMethods: nextGeneric,
		lastUpdatedAt: ts
	};
}
/**
* Exports ONLY anonymized generic methods as versioned JSON.
* Guarantees zero couple names, guest identities, emails, phone numbers, vendors or contracts.
*/
function exportGenericSynapseJSON(state) {
	const safeMethods = (state?.genericMethods ?? []).map((m) => ({
		id: String(m.id),
		schemaVersion: SYNAPSE_SCHEMA_VERSION,
		signature: String(m.signature),
		problemType: String(m.problemType),
		guestBucket: m.guestBucket,
		preferredProfileLabel: String(m.preferredProfileLabel),
		priorityAgents: Array.isArray(m.priorityAgents) ? m.priorityAgents.slice(0, 12) : [],
		capabilitiesUsed: Array.isArray(m.capabilitiesUsed) ? m.capabilitiesUsed.slice(0, 12) : [],
		reuseConditions: Array.isArray(m.reuseConditions) ? m.reuseConditions.slice(0, 6) : [],
		reliability: Math.max(0, Math.min(100, Number(m.reliability) || 0)),
		qualification: m.qualification === "reel_verifie" ? "reel_verifie" : "proposition_validee",
		sampleCount: Math.max(1, Number(m.sampleCount) || 1),
		updatedAt: String(m.updatedAt)
	}));
	return JSON.stringify({
		format: "aime-synapse-generic-methods",
		schemaVersion: SYNAPSE_SCHEMA_VERSION,
		exportedAt: nowISO$1(),
		anonymized: true,
		containsPersonalData: false,
		methods: safeMethods
	}, null, 2);
}
/**
* Strictly validates and imports anonymized generic methods JSON.
* Rejects malformed schemas, strips any extra/personal fields, and deduplicates by id.
*/
function importGenericSynapseJSON(rawJson, existingState) {
	const base = existingState ?? createInitialSynapseState();
	let parsed;
	try {
		parsed = JSON.parse(rawJson);
	} catch {
		return {
			ok: false,
			acceptedCount: 0,
			rejectedCount: 0,
			state: base,
			error: "JSON invalide."
		};
	}
	if (!parsed || typeof parsed !== "object" || parsed.format !== "aime-synapse-generic-methods" || parsed.schemaVersion !== "1.0.0" || !Array.isArray(parsed.methods)) return {
		ok: false,
		acceptedCount: 0,
		rejectedCount: 0,
		state: base,
		error: "Schéma ou version Synapse incompatible."
	};
	const rawMethods = parsed.methods;
	const knownIds = new Set(base.genericMethods.map((m) => m.id));
	const accepted = [];
	let rejectedCount = 0;
	for (const item of rawMethods) {
		if (!item || typeof item !== "object") {
			rejectedCount++;
			continue;
		}
		const r = item;
		if (typeof r.id !== "string" || typeof r.signature !== "string" || typeof r.problemType !== "string" || typeof r.preferredProfileLabel !== "string" || r.qualification !== "reel_verifie" && r.qualification !== "proposition_validee") {
			rejectedCount++;
			continue;
		}
		if (knownIds.has(r.id)) {
			rejectedCount++;
			continue;
		}
		knownIds.add(r.id);
		accepted.push({
			id: r.id,
			schemaVersion: SYNAPSE_SCHEMA_VERSION,
			signature: r.signature,
			problemType: r.problemType,
			guestBucket: r.guestBucket === "petit" || r.guestBucket === "moyen" || r.guestBucket === "grand" || r.guestBucket === "tres_grand" ? r.guestBucket : "moyen",
			preferredProfileLabel: r.preferredProfileLabel,
			priorityAgents: Array.isArray(r.priorityAgents) ? r.priorityAgents.slice(0, 12) : [],
			capabilitiesUsed: Array.isArray(r.capabilitiesUsed) ? r.capabilitiesUsed.slice(0, 12) : [],
			reuseConditions: Array.isArray(r.reuseConditions) ? r.reuseConditions.slice(0, 6) : [],
			reliability: Math.max(0, Math.min(100, Number(r.reliability) || 60)),
			qualification: r.qualification,
			sampleCount: Math.max(1, Number(r.sampleCount) || 1),
			updatedAt: typeof r.updatedAt === "string" ? r.updatedAt : nowISO$1()
		});
	}
	return {
		ok: true,
		acceptedCount: accepted.length,
		rejectedCount,
		state: {
			...base,
			genericMethods: [...accepted, ...base.genericMethods].slice(0, MAX_GENERIC_METHODS),
			lastUpdatedAt: nowISO$1()
		}
	};
}
/**
* AIME — Protocole universel de mission (versionné, portable)
* ========================================================
* Separation progressive des moteurs des règles spécifiques au mariage.
* Ce module ne contient AUCUNE règle métier : il définit uniquement le
* modèle de mission portable sur lequel les moteurs s'appuient.
* Toute règle de domaine (wedding, emploi, projet, etc.) vit dans un
* adaptateur séparé.
*/
var MISSION_SCHEMA_VERSION = "1.0.0";
/**
* Adapter domaine "wedding" — séparation progressive entre moteurs génériques
* et règles spécifiques au mariage. Ce fichier est le SEUL endroit où l'on
* traduit un snapshot de mariage en MissionSpec portable.
*/
function nowISO() {
	return (/* @__PURE__ */ new Date()).toISOString();
}
function newFacts(w) {
	const g = computeGuestStats(w);
	const b = computeBudgetTotals(w);
	const k = computeContractTotals(w);
	const c = computeCagnotteTotals(w);
	return [
		{
			id: "fact-guests",
			label: `${g.confirmed} confirmé(s) / ${g.pending} en attente / ${g.declined} décliné(s)`,
			epistemic: "fact",
			source: "wedding.guests",
			validatedAt: nowISO()
		},
		{
			id: "fact-budget",
			label: `${b.actual.toLocaleString("fr-FR")} € engagé(s) / ${b.cap.toLocaleString("fr-FR")} € plafond`,
			epistemic: "fact",
			source: "wedding.budget",
			validatedAt: nowISO()
		},
		{
			id: "fact-contracts",
			label: `${k.signed}/${k.total} contrat(s) signé(s)`,
			epistemic: "fact",
			source: "wedding.contracts",
			validatedAt: nowISO()
		},
		{
			id: "fact-cagnotte",
			label: `${c.confirmed.toLocaleString("fr-FR")} € confirmé(s) / objectif ${c.target.toLocaleString("fr-FR")} €`,
			epistemic: "forecast",
			source: "wedding.contributions"
		}
	];
}
function newObjectives(w) {
	const econ = computeBudgetTotals(w);
	const cap = econ.cap > 0 ? Math.min(100, Math.round(econ.actual / econ.cap * 100)) : 0;
	const g = computeGuestStats(w);
	const seatPct = g.confirmed > 0 ? Math.round(g.seated / g.confirmed * 100) : 100;
	return [
		{
			id: "obj-budget",
			label: "Respecter le plafond budgétaire",
			kind: "finance",
			metricHint: `${econ.actual.toLocaleString("fr-FR")} € engagé(s)`,
			progressPct: cap >= 100 ? 100 : Math.max(0, 100 - cap)
		},
		{
			id: "obj-guests",
			label: "Placer tous les invités confirmés",
			kind: "constraint",
			metricHint: `${g.seated}/${g.confirmed} placés`,
			progressPct: seatPct
		},
		{
			id: "obj-contracts",
			label: "Sécuriser les contrats (signature humaine)",
			kind: "deadline",
			metricHint: `${computeContractTotals(w).signed}/${computeContractTotals(w).total}`,
			progressPct: Math.round(computeContractTotals(w).signed / Math.max(1, computeContractTotals(w).total) * 100)
		}
	];
}
function newAuthorizations() {
	return [
		{
			id: "auth-payment",
			action: "allocate_funds",
			mode: "validation",
			reason: "Toute allocation financière exige une validation humaine."
		},
		{
			id: "auth-external-message",
			action: "notify_vendor",
			mode: "validation",
			reason: "Aucun envoi externe sans brouillon validé."
		},
		{
			id: "auth-contract",
			action: "sign_contract",
			mode: "bloque",
			reason: "Signature contractuelle strictement bloquée sans accord humain."
		}
	];
}
function newDecisions(snapshot) {
	const out = [];
	for (const ev of snapshot.events.slice(0, 10)) out.push({
		id: `decision-${ev.id}`,
		scope: ev.phase,
		title: ev.message.slice(0, 90),
		rationale: ev.message,
		createdAt: ev.timestamp,
		origin: ev.source === "user" ? "user" : ev.source === "ai" ? "gemini" : "system"
	});
	for (const v of snapshot.validations.slice(0, 5)) out.push({
		id: `decision-${v.id}`,
		scope: "validation",
		title: v.title,
		rationale: v.description,
		createdAt: v.createdAt,
		origin: "user"
	});
	return out;
}
/**
* Construit une MissionSpec équivalente au snapshot de mariage.
* 100% déterministe (0 € IA) — ne fabrique aucune donnée.
*/
function missionFromWeddingSnapshot(snapshot, projectId, options) {
	const w = snapshot.wedding;
	const agentIds = Object.values(snapshot.agents).filter((a) => a.state !== "idle" && a.state !== "ready").map((a) => a.id);
	const events = snapshot.events.map((e) => e.id).slice(0, 12);
	const costs = {
		estimatedEur: computeBudgetTotals(w).planned,
		committedEur: computeBudgetTotals(w).actual,
		aiEur: 0,
		simulatedEur: snapshot.totalSimulatedCostEur
	};
	return {
		schemaVersion: MISSION_SCHEMA_VERSION,
		id: `mission-${projectId}`,
		projectId,
		domain: "wedding",
		intention: {
			summary: options?.intentionSummary ?? `Réussir le mariage de ${w.profile.coupleNames}`,
			domain: "wedding",
			humanSummary: `${w.profile.coupleNames} · ${w.profile.dateLabel} · ${w.profile.venue} · ${w.profile.expectedGuests} invités`
		},
		objectives: newObjectives(w),
		facts: newFacts(w),
		constraints: [
			{
				id: "con-budget-cap",
				label: `Plafond budgétaire : ${w.profile.budgetCap.toLocaleString("fr-FR")} €`,
				severity: "hard",
				source: "wedding.profile",
				valueHint: String(w.profile.budgetCap)
			},
			{
				id: "con-contracts-signed",
				label: "Aucune modification de contrat signé",
				severity: "hard",
				source: "security"
			},
			{
				id: "con-external-blocked",
				label: "Aucun envoi externe sans validation",
				severity: "hard",
				source: "security"
			}
		],
		resources: [
			{
				id: "res-budget",
				label: `Budget plafonné ${w.profile.budgetCap.toLocaleString("fr-FR")} €`,
				source: "wedding.profile"
			},
			{
				id: "res-tables",
				label: `${w.tables.length} tables`,
				source: "wedding.tables"
			},
			{
				id: "res-vendors",
				label: `${w.vendors.length} prestataire(s)`,
				source: "wedding.vendors"
			}
		],
		capabilities: [
			"genesis.composition",
			"jour_j.verification",
			"convergence.search",
			"autopilot.cycle",
			"synapse.capitalize"
		],
		agents: agentIds.length > 0 ? agentIds : Object.keys(snapshot.agents),
		events,
		decisions: newDecisions(snapshot),
		authorizations: newAuthorizations(),
		dependencies: [],
		convergenceCriteria: {
			conditions: [
				"Conventions confirmées",
				"Aucune erreur contractuelle",
				"Aucune tâche en attente de validation"
			],
			convergencePct: 100 - snapshot.validations.filter((v) => v.status === "pending").length * 25,
			blockers: []
		},
		memory: [{
			id: "mem-profile",
			ref: "wedding.profile",
			label: `${w.profile.coupleNames}`,
			updatedAt: nowISO()
		}, {
			id: "mem-budget",
			ref: "wedding.budget",
			label: "Budget",
			updatedAt: nowISO()
		}],
		costs,
		history: [{
			id: "hist-create",
			at: nowISO(),
			kind: "created",
			note: "Mission déduite du snapshot.",
			origin: "system"
		}],
		createdAt: nowISO(),
		updatedAt: nowISO(),
		status: "active"
	};
}
var DEMO_PROJECT_ID = "demo-camille-gabriel";
/**
* Deterministic natural-language parser for wedding creation from a single sentence,
* partial details, or complete details. Never fabricates fake vendors/payments.
*/
function parseWeddingIntent(input) {
	const text = (input.rawIntent ?? "").trim();
	let coupleNames = (input.coupleNames ?? "").trim();
	let coupleProvided = Boolean(coupleNames);
	if (!coupleProvided && text) {
		const coupleMatch = text.match(/([A-ZÀ-Ÿ][a-zà-ÿ]+)\s*(?:&|et)\s*([A-ZÀ-Ÿ][a-zà-ÿ]+)/);
		if (coupleMatch) {
			coupleNames = `${coupleMatch[1]} & ${coupleMatch[2]}`;
			coupleProvided = true;
		}
	}
	if (!coupleNames) coupleNames = "Nouveau couple";
	let guestCount = typeof input.guestCount === "number" && input.guestCount > 0 ? Math.round(input.guestCount) : null;
	let guestsProvided = guestCount !== null;
	if (!guestsProvided && text) {
		const guestMatch = text.match(/(\d{1,4})\s*(?:invit[ée]s?|personnes?|convives?)/i);
		if (guestMatch) {
			const n = Number(guestMatch[1]);
			if (n >= 2 && n <= 1e3) {
				guestCount = n;
				guestsProvided = true;
			}
		}
	}
	const effectiveGuests = guestCount ?? 60;
	let budgetCap = typeof input.budgetCap === "number" && input.budgetCap > 0 ? Math.round(input.budgetCap) : null;
	let budgetProvided = budgetCap !== null;
	if (!budgetProvided && text) {
		const kMatch = text.match(/(\d{1,3})\s*k\s*(?:€|euros?)/i);
		const numMatch = text.match(/(\d[\d\s]{2,7})\s*(?:€|euros?)/i);
		if (kMatch) {
			budgetCap = Number(kMatch[1]) * 1e3;
			budgetProvided = true;
		} else if (numMatch) {
			const clean = Number(numMatch[1].replace(/\s+/g, ""));
			if (clean >= 1e3) {
				budgetCap = clean;
				budgetProvided = true;
			}
		}
	}
	const effectiveBudget = budgetCap ?? Math.max(6e3, Math.round(effectiveGuests * 280 / 500) * 500);
	let dateLabel = (input.dateLabel ?? "").trim();
	let dateProvided = Boolean(dateLabel);
	if (!dateProvided && text) {
		const monthMatch = text.match(/(?:en\s+)?((?:\d{1,2}\s+)?(?:janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre|été|ete|automne|printemps|hiver)(?:\s+20\d{2})?)/i);
		if (monthMatch) {
			dateLabel = monthMatch[1].trim();
			dateProvided = true;
		} else {
			const yearMatch = text.match(/\b(202[5-9]|203\d)\b/);
			if (yearMatch) {
				dateLabel = `Période ${yearMatch[1]}`;
				dateProvided = true;
			}
		}
	}
	if (!dateLabel) dateLabel = "Date à définir";
	let venue = (input.venue ?? "").trim();
	let venueProvided = Boolean(venue);
	if (!venueProvided && text) {
		const venueMatch = text.match(/(?:à|au|en)\s+([A-ZÀ-Ÿ][a-zà-ÿA-ZÀ-Ÿ'’-]+(?:\s+[A-ZÀ-Ÿa-zà-ÿ'’-]+){0,3})/);
		if (venueMatch && !/^(invités|personnes|euros|mariage|juin|juillet|septembre|octobre)/i.test(venueMatch[1])) {
			venue = venueMatch[1].trim();
			venueProvided = true;
		}
	}
	if (!venue) venue = "Lieu à rechercher";
	const preferences = (input.preferences ?? "").trim() || (text ? text : "À préciser");
	const missingFields = [];
	if (!coupleProvided) missingFields.push("Prénoms des mariés");
	if (!dateProvided) missingFields.push("Date ou période souhaitée");
	if (!venueProvided) missingFields.push("Lieu de réception");
	if (!guestsProvided) missingFields.push("Nombre d’invités");
	if (!budgetProvided) missingFields.push("Enveloppe budgétaire");
	const real = [];
	const proposed = [];
	if (coupleProvided) real.push(`Couple : ${coupleNames}`);
	if (dateProvided) real.push(`Date : ${dateLabel}`);
	if (venueProvided) real.push(`Lieu : ${venue}`);
	if (guestsProvided) real.push(`Invités cibles : ${effectiveGuests}`);
	if (budgetProvided) real.push(`Budget : ${effectiveBudget.toLocaleString("fr-FR")} €`);
	if (!guestsProvided) proposed.push(`Hypothèse temporaire de ${effectiveGuests} invités`);
	if (!budgetProvided) proposed.push(`Budget indicatif proposé : ${effectiveBudget.toLocaleString("fr-FR")} €`);
	proposed.push("Répartition budgétaire indicative (0 € engagé)");
	proposed.push("Proposition de programme Jour J modifiable");
	return {
		coupleNames,
		coupleProvided,
		dateLabel,
		dateProvided,
		venue,
		venueProvided,
		guestCount: effectiveGuests,
		guestsProvided,
		budgetCap: effectiveBudget,
		budgetProvided,
		preferences,
		missingFields,
		epistemicSummary: {
			real,
			proposed,
			missing: missingFields
		}
	};
}
/**
* Generates an indicative, coherent budget allocation strictly marked as PROPOSED
* (actual: 0, paid: 0, NO fake vendors or payments).
*/
function buildIndicativeBudget(budgetCap, guestCount) {
	const cateringPerGuest = Math.max(80, Math.min(180, Math.round(budgetCap * .42 / Math.max(10, guestCount))));
	const cateringPlanned = Math.min(Math.round(budgetCap * .48), cateringPerGuest * guestCount);
	const remaining = Math.max(0, budgetCap - cateringPlanned);
	const lines = [
		{
			id: "b-cat",
			category: "Traiteur & boissons (indicatif)",
			vendor: "À rechercher (proposition)",
			planned: cateringPlanned,
			actual: 0,
			paid: 0,
			perGuestUnit: true
		},
		{
			id: "b-venue",
			category: "Lieu de réception (indicatif)",
			vendor: "À rechercher (proposition)",
			planned: Math.round(remaining * .36),
			actual: 0,
			paid: 0
		},
		{
			id: "b-photo",
			category: "Photographie & film (indicatif)",
			vendor: "À rechercher (proposition)",
			planned: Math.round(remaining * .2),
			actual: 0,
			paid: 0
		},
		{
			id: "b-music",
			category: "Musique & ambiance (indicatif)",
			vendor: "À rechercher (proposition)",
			planned: Math.round(remaining * .14),
			actual: 0,
			paid: 0
		},
		{
			id: "b-decor",
			category: "Fleurs & scénographie (indicatif)",
			vendor: "À rechercher (proposition)",
			planned: Math.round(remaining * .14),
			actual: 0,
			paid: 0
		},
		{
			id: "b-buffer",
			category: "Marge imprévus & logistique",
			vendor: "Réserve de sécurité",
			planned: 0,
			actual: 0,
			paid: 0
		}
	];
	const assigned = lines.reduce((sum, l) => sum + l.planned, 0);
	lines[lines.length - 1].planned = Math.max(0, budgetCap - assigned);
	return {
		lines,
		cateringPerGuest
	};
}
function buildIndicativeTables(guestCount) {
	const tableCount = Math.max(2, Math.ceil(guestCount / 8));
	return Array.from({ length: tableCount }, (_, i) => ({
		id: `t-prop-${i + 1}`,
		name: `Table ${i + 1} (proposition)`,
		capacity: 8,
		angleDeg: -90 + 360 / tableCount * i
	}));
}
function buildIndicativeTimeline(venueLabel) {
	const zone = venueLabel === "Lieu à rechercher" ? "Lieu à définir" : venueLabel;
	return [
		{
			id: "e1",
			title: "Installation (proposition)",
			startMinutes: 600,
			durationMinutes: 150,
			zone,
			ownerAgent: "logistique",
			status: "pending"
		},
		{
			id: "e2",
			title: "Accueil des invités (proposition)",
			startMinutes: 870,
			durationMinutes: 30,
			zone,
			ownerAgent: "invites",
			status: "pending"
		},
		{
			id: "e3",
			title: "Cérémonie (proposition)",
			startMinutes: 900,
			durationMinutes: 45,
			zone,
			ownerAgent: "planning",
			status: "pending",
			fixed: true
		},
		{
			id: "e4",
			title: "Cocktail & photos (proposition)",
			startMinutes: 960,
			durationMinutes: 120,
			zone,
			ownerAgent: "musique",
			status: "pending"
		},
		{
			id: "e5",
			title: "Dîner (proposition)",
			startMinutes: 1110,
			durationMinutes: 150,
			zone,
			ownerAgent: "placement",
			status: "pending"
		},
		{
			id: "e6",
			title: "Soirée & musique (proposition)",
			startMinutes: 1290,
			durationMinutes: 180,
			zone,
			ownerAgent: "musique",
			status: "pending"
		}
	];
}
/**
* Builds a complete, strictly isolated wedding project from user input.
* ZERO fake vendors, ZERO fake confirmations, ZERO fake contracts, ZERO fake payments.
*/
function createProjectFromBrief(input) {
	const parsed = parseWeddingIntent(input);
	const ts = nowHHMM();
	const id = `proj-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
	const { lines: budgetLines, cateringPerGuest } = buildIndicativeBudget(parsed.budgetCap, parsed.guestCount);
	const validations = [];
	if (!parsed.dateProvided) validations.push({
		id: `val-date-${id}`,
		agentId: "planning",
		title: "Préciser la date ou période du mariage",
		description: "Aucune date exacte fournie. Indispensable pour verrouiller les disponibilités.",
		impact: "Mobilise Planning, Prestataires et Contrats.",
		severity: "approval",
		status: "pending",
		createdAt: ts,
		simulated: false,
		actionType: "update_schedule"
	});
	if (!parsed.venueProvided) validations.push({
		id: `val-venue-${id}`,
		agentId: "logistique",
		title: "Rechercher et valider le lieu de réception",
		description: `Capacité cible : ~${parsed.guestCount} invités. Aucun lieu confirmé pour le moment.`,
		impact: "Conditionne la capacité des tables, les navettes et le plan B météo.",
		severity: "approval",
		status: "pending",
		createdAt: ts,
		simulated: false,
		actionType: "notify_vendor"
	});
	if (!parsed.guestsProvided) validations.push({
		id: `val-guests-${id}`,
		agentId: "invites",
		title: "Confirmer le nombre approximatif d’invités",
		description: `Base temporaire de ${parsed.guestCount} invités utilisée pour la répartition indicative.`,
		impact: "Impacte directement le traiteur et le nombre de tables.",
		severity: "approval",
		status: "pending",
		createdAt: ts,
		simulated: false,
		actionType: "rebalance_table"
	});
	if (!parsed.budgetProvided) validations.push({
		id: `val-budget-${id}`,
		agentId: "budget",
		title: "Valider l’enveloppe budgétaire globale",
		description: `Estimation indicative actuelle : ${parsed.budgetCap.toLocaleString("fr-FR")} € (0 € engagé).`,
		impact: "Détermine la répartition des postes avant de contacter des prestataires.",
		severity: "approval",
		status: "pending",
		createdAt: ts,
		simulated: false,
		actionType: "allocate_funds"
	});
	const memoryMeta = {
		"mem:profile.couple": {
			origin: parsed.coupleProvided ? "user" : "system",
			updatedAt: ts,
			validationStatus: parsed.coupleProvided ? "validated" : "pending",
			history: []
		},
		"mem:profile.venue": {
			origin: parsed.venueProvided ? "user" : "system",
			updatedAt: ts,
			validationStatus: parsed.venueProvided ? "validated" : "pending",
			history: []
		},
		"mem:profile.budgetCap": {
			origin: parsed.budgetProvided ? "user" : "system",
			updatedAt: ts,
			validationStatus: parsed.budgetProvided ? "validated" : "assumed",
			history: []
		}
	};
	const initializedAgents = { ...createInitialAgents() };
	for (const agentId of Object.keys(initializedAgents)) initializedAgents[agentId] = {
		...initializedAgents[agentId],
		progress: 0,
		state: "ready",
		memory: [`Projet : ${parsed.coupleNames} (${parsed.dateLabel}).`, parsed.preferences !== "À préciser" ? `Préférences : ${parsed.preferences}.` : "En attente de précisions du couple."],
		missions: agentId === "planning" ? [{
			id: `m-${id}-p`,
			title: parsed.dateProvided ? "Valider les horaires proposés" : "Définir la date ou période",
			progress: parsed.dateProvided ? 30 : 0,
			status: parsed.dateProvided ? "active" : "waiting_human"
		}] : agentId === "invites" ? [{
			id: `m-${id}-i`,
			title: `Préparer la liste (~${parsed.guestCount} invités cibles)`,
			progress: parsed.guestsProvided ? 25 : 0,
			status: parsed.guestsProvided ? "active" : "waiting_human"
		}] : agentId === "budget" ? [{
			id: `m-${id}-b`,
			title: parsed.budgetProvided ? "Valider la répartition indicative" : "Confirmer le plafond budgétaire",
			progress: parsed.budgetProvided ? 25 : 0,
			status: parsed.budgetProvided ? "active" : "waiting_human"
		}] : agentId === "logistique" ? [{
			id: `m-${id}-l`,
			title: parsed.venueProvided ? `Organiser l’accès (${parsed.venue})` : "Rechercher un lieu adapté",
			progress: parsed.venueProvided ? 25 : 0,
			status: parsed.venueProvided ? "active" : "waiting_human"
		}] : [{
			id: `m-${id}-${agentId}`,
			title: "En attente des premières données validées",
			progress: 0,
			status: "todo"
		}],
		activity: [{
			id: `act-${id}-${agentId}`,
			timestamp: ts,
			message: `Agent initialisé pour « ${parsed.coupleNames} » (aucune donnée fictive générée).`,
			phase: "OBSERVER",
			kind: "info",
			simulated: false
		}]
	};
	const snapshot = recomputeAgentMetrics({
		agents: initializedAgents,
		wedding: {
			profile: {
				coupleNames: parsed.coupleNames,
				dateISO: "",
				dateLabel: parsed.dateLabel,
				venue: parsed.venue,
				expectedGuests: parsed.guestCount,
				budgetCap: parsed.budgetCap,
				cagnotteTarget: Math.round(parsed.budgetCap * .25 / 100) * 100,
				cateringPerGuest
			},
			timeline: buildIndicativeTimeline(parsed.venue),
			guests: [],
			tables: buildIndicativeTables(parsed.guestCount),
			budget: budgetLines,
			contributions: [],
			vendors: [],
			contracts: [],
			logistics: [],
			music: [],
			messages: [],
			memories: [],
			securityChecks: [
				{
					id: "s1",
					label: "Aucun paiement sans signature humaine",
					category: "paiement",
					status: "ok",
					detail: "Verrou actif"
				},
				{
					id: "s2",
					label: "Aucune donnée fictive injectée",
					category: "rgpd",
					status: "ok",
					detail: "Projet réel initialisé proprement"
				},
				{
					id: "s3",
					label: "Validation avant envoi externe",
					category: "permission",
					status: "ok",
					detail: "Aucun message externe autorisé"
				}
			]
		},
		validations,
		events: [{
			id: `evt-create-${id}`,
			idempotencyKey: `create-${id}`,
			timestamp: ts,
			source: "user",
			targets: [
				"planning",
				"invites",
				"budget",
				"logistique"
			],
			phase: "PLANIFIER",
			message: `Projet « ${parsed.coupleNames} » créé (${parsed.missingFields.length} info(s) à préciser, 0 faux prestataire).`,
			simulated: false,
			costEstimateEur: 0,
			status: "ok"
		}],
		pulses: [],
		activePhase: null,
		activeScenario: null,
		automationLevel: 2,
		seenKeys: [`create-${id}`],
		totalSimulatedCostEur: 0,
		aiCallsCount: 0,
		localRuleRuns: 0,
		memoryMeta
	});
	const dateStr = nowISODate();
	return {
		id,
		name: parsed.coupleNames,
		isDemo: false,
		createdAt: dateStr,
		updatedAt: dateStr,
		missingFields: parsed.missingFields,
		preferences: parsed.preferences,
		snapshot,
		formulas: createInitialFormulas()
	};
}
/**
* Wraps the Camille & Gabriel demo wedding as a strictly isolated demo project.
*/
function createDemoProject() {
	const snapshot = recomputeAgentMetrics(createInitialSnapshot());
	return {
		id: DEMO_PROJECT_ID,
		name: "Camille & Gabriel (Démo)",
		isDemo: true,
		createdAt: "2026-12-01",
		updatedAt: nowISODate(),
		missingFields: [],
		preferences: "Démonstration pilote — Mont Noir, 80 invités, 25 000 €",
		snapshot,
		formulas: createInitialFormulas()
	};
}
function exportProjectAsJSON(project) {
	return JSON.stringify(project, null, 2);
}
function detectKeywordList(text, patterns) {
	const found = [];
	for (const [re, label] of patterns) if (re.test(text)) found.push(label);
	return Array.from(new Set(found));
}
/**
* Deterministic natural-language analyzer extracting all 12 AIME Genesis dimensions.
* Never fabricates missing information and strictly labels status:
* confirme | deduit | propose | manquant
*/
function composeGenesisPlan(input) {
	const parsed = parseWeddingIntent(input);
	const fullText = [
		input.rawIntent ?? "",
		input.preferences ?? "",
		input.ambiance ?? "",
		input.musicPrefs ?? "",
		input.dietaryPrefs ?? "",
		input.accessibility ?? "",
		input.familyConstraints ?? "",
		input.logisticsNeeds ?? "",
		input.emotionalPriorities ?? "",
		input.nonNegotiables ?? ""
	].join(" ").trim();
	const rejectedSet = new Set((input.rejectedPreferenceLabels ?? []).map((s) => s.toLowerCase().trim()));
	const ambiances = detectKeywordList(fullText, [
		[/champ[êe]tre/i, "Champêtre"],
		[/intime|intimiste|petit comit/i, "Intimiste"],
		[/boh[èe]me/i, "Bohème"],
		[/chic|[ée]l[ée]gant|gala/i, "Chic / Élégant"],
		[/plein air|jardin|ext[ée]rieur/i, "Plein air"],
		[/moderne|minimaliste/i, "Minimaliste"],
		[/mer|plage|c[ôo]ti[èe]re/i, "Bord de mer"],
		[/montagne|chalet/i, "Montagne"]
	]);
	const musics = detectKeywordList(fullText, [
		[/\bdj\b|club|dansant/i, "DJ & soirée dansante"],
		[/acoustique|guitare|trio|quatuor/i, "Musique acoustique"],
		[/jazz|bossa|swing/i, "Jazz / Cocktail"],
		[/groupe\s*live|orchestre|concert/i, "Groupe live"],
		[/vinyle/i, "Set vinyles"]
	]);
	const diets = detectKeywordList(fullText, [
		[/v[ée]g[ée]tarien/i, "Végétarien"],
		[/vegan|v[ée]gane/i, "Vegan"],
		[/sans gluten/i, "Sans gluten"],
		[/sans lactose/i, "Sans lactose"],
		[/halal/i, "Halal"],
		[/casher/i, "Casher"]
	]);
	const family = detectKeywordList(fullText, [
		[/enfant|kids|baby[- ]?sitter/i, "Enfants / garde"],
		[/famille nombreuse/i, "Famille nombreuse"],
		[/c[ée]r[ée]monie la[ïi]que/i, "Cérémonie laïque"],
		[/c[ée]r[ée]monie religieuse|[ée]glise/i, "Cérémonie religieuse"]
	]);
	const access = detectKeywordList(fullText, [[/\bpmr\b|fauteuil|mobilit[ée] r[ée]duite|plain[- ]?pied|accessible/i, "Accès PMR / plain-pied"]]);
	const logistics = detectKeywordList(fullText, [
		[/navette|bus|transport/i, "Navettes invités"],
		[/h[ée]bergement|dormir|g[îi]te|chambre/i, "Hébergements sur place"],
		[/parking/i, "Parking dédié"],
		[/pluie|plan b|abri|chapiteau/i, "Plan B météo"]
	]);
	const emotional = detectKeywordList(fullText, [
		[/convivial|chaleureux|partage/i, "Convivialité"],
		[/gastronom|repas|menu|vin/i, "Gastronomie"],
		[/f[êe]te|danser|soir[ée]e/i, "Fête & danse"],
		[/simplicit[ée]|sobre/i, "Simplicité"],
		[/photo|film|souvenir/i, "Souvenirs photo/film"]
	]);
	const nonNegList = [];
	if (input.nonNegotiables?.trim()) nonNegList.push(...input.nonNegotiables.split(/[,;]+/).map((s) => s.trim()).filter(Boolean));
	const nonNegMatch = fullText.match(/(?:indispensable|non[- ]n[ée]gociable|obligatoire|imp[ée]ratif)\s*:?\s*([^.,;\n]+)/i);
	if (nonNegMatch && nonNegMatch[1]) nonNegList.push(nonNegMatch[1].trim());
	const fields = [
		{
			key: "date",
			label: "Date / période",
			value: parsed.dateProvided ? parsed.dateLabel : "Non renseignée",
			status: parsed.dateProvided ? "confirme" : "manquant",
			impactDomains: [
				"echeances",
				"faisabilite",
				"budget"
			]
		},
		{
			key: "guests",
			label: "Nombre d’invités",
			value: parsed.guestsProvided ? `${parsed.guestCount} invités` : `~${parsed.guestCount} (hypothèse temporaire)`,
			status: parsed.guestsProvided ? "confirme" : "manquant",
			impactDomains: [
				"budget",
				"faisabilite",
				"preferences"
			]
		},
		{
			key: "budget",
			label: "Budget maximal",
			value: parsed.budgetProvided ? formatEur(parsed.budgetCap) : `${formatEur(parsed.budgetCap)} (estimation non confirmée)`,
			status: parsed.budgetProvided ? "confirme" : "manquant",
			impactDomains: ["budget", "faisabilite"]
		},
		{
			key: "venue",
			label: "Localisation / lieu",
			value: parsed.venueProvided ? parsed.venue : "Non précisée",
			status: parsed.venueProvided ? "confirme" : "manquant",
			impactDomains: [
				"faisabilite",
				"budget",
				"preferences"
			]
		},
		{
			key: "ambiance",
			label: "Ambiance",
			value: ambiances.length > 0 ? ambiances.join(", ") : "À préciser",
			status: ambiances.length > 0 ? "confirme" : "manquant",
			impactDomains: ["preferences"]
		},
		{
			key: "music",
			label: "Préférences musicales",
			value: musics.length > 0 ? musics.join(", ") : "À préciser",
			status: musics.length > 0 ? "confirme" : "manquant",
			impactDomains: ["preferences", "budget"]
		},
		{
			key: "emotional",
			label: "Priorités émotionnelles",
			value: emotional.length > 0 ? emotional.join(", ") : "À préciser",
			status: emotional.length > 0 ? "confirme" : "manquant",
			impactDomains: ["preferences"]
		},
		{
			key: "family",
			label: "Contraintes familiales",
			value: family.length > 0 ? family.join(", ") : "Aucune précisée",
			status: family.length > 0 ? "confirme" : "manquant",
			impactDomains: ["faisabilite", "preferences"]
		},
		{
			key: "accessibility",
			label: "Accessibilité",
			value: access.length > 0 ? access.join(", ") : "À vérifier",
			status: access.length > 0 ? "confirme" : "manquant",
			impactDomains: ["faisabilite"]
		},
		{
			key: "dietary",
			label: "Préférences alimentaires",
			value: diets.length > 0 ? diets.join(", ") : "À recenser",
			status: diets.length > 0 ? "confirme" : "manquant",
			impactDomains: ["preferences", "budget"]
		},
		{
			key: "logistics",
			label: "Exigences logistiques",
			value: logistics.length > 0 ? logistics.join(", ") : "À définir selon lieu",
			status: logistics.length > 0 ? "confirme" : "deduit",
			impactDomains: ["faisabilite", "budget"]
		},
		{
			key: "non_negotiables",
			label: "Non négociables",
			value: nonNegList.length > 0 ? nonNegList.join(", ") : "Aucun précisé",
			status: nonNegList.length > 0 ? "confirme" : "manquant",
			impactDomains: ["preferences", "faisabilite"]
		}
	];
	const guestCount = parsed.guestCount;
	const budgetCap = parsed.budgetCap;
	const minimalFloorEur = guestCount * 95;
	const comfortableFloorEur = guestCount * 160;
	const incompatible = parsed.budgetProvided && budgetCap < minimalFloorEur;
	const incompatibilityReasons = [];
	if (incompatible) incompatibilityReasons.push(`Budget maximal (${formatEur(budgetCap)}) inférieur au plancher indicatif très serré pour ${guestCount} invités (~${formatEur(minimalFloorEur)}, soit 95 €/convive tout compris hors devis réels).`);
	if (parsed.guestsProvided && guestCount >= 120 && !parsed.venueProvided) incompatibilityReasons.push(`Format ${guestCount} invités : nécessite un lieu grande capacité à vérifier avant tout engagement.`);
	const makeScenario = (id, label, tagline, targetEur, cateringShare, reserveShare, extraAssumptions, tradeoffs) => {
		const roundedTarget = Math.max(3e3, Math.round(targetEur / 100) * 100);
		const cateringTotal = Math.round(roundedTarget * cateringShare);
		const reserveTotal = Math.round(roundedTarget * reserveShare);
		const rest = Math.max(0, roundedTarget - cateringTotal - reserveTotal);
		const venueAmt = Math.round(rest * (id === "experience" ? .36 : .32));
		const photoAmt = Math.round(rest * (id === "economique" ? .16 : .22));
		const musicAmt = Math.round(rest * (id === "economique" ? .14 : .18));
		const decorAmt = Math.round(rest * (id === "economique" ? .12 : .16));
		const logisticsAmt = Math.max(0, rest - venueAmt - photoAmt - musicAmt - decorAmt);
		const lines = [
			{
				id: `bg-${id}-cat`,
				category: "Traiteur & boissons (estimation)",
				vendor: "À rechercher (devis réel requis)",
				planned: cateringTotal,
				actual: 0,
				paid: 0,
				perGuestUnit: true
			},
			{
				id: `bg-${id}-venue`,
				category: "Lieu de réception (estimation)",
				vendor: "À rechercher (devis réel requis)",
				planned: venueAmt,
				actual: 0,
				paid: 0
			},
			{
				id: `bg-${id}-photo`,
				category: "Photographie & film (estimation)",
				vendor: "À rechercher (devis réel requis)",
				planned: photoAmt,
				actual: 0,
				paid: 0
			},
			{
				id: `bg-${id}-music`,
				category: "Musique & ambiance (estimation)",
				vendor: "À rechercher (devis réel requis)",
				planned: musicAmt,
				actual: 0,
				paid: 0
			},
			{
				id: `bg-${id}-decor`,
				category: "Fleurs & scénographie (estimation)",
				vendor: "À rechercher (devis réel requis)",
				planned: decorAmt,
				actual: 0,
				paid: 0
			},
			{
				id: `bg-${id}-log`,
				category: "Logistique & imprévus",
				vendor: "Réserve indicative",
				planned: logisticsAmt + reserveTotal,
				actual: 0,
				paid: 0
			}
		];
		const tableCount = Math.max(2, Math.ceil(guestCount / 8));
		const tables = Array.from({ length: tableCount }, (_, i) => ({
			id: `t-gen-${id}-${i + 1}`,
			name: `Table ${i + 1} (indicative)`,
			capacity: 8,
			angleDeg: -90 + 360 / tableCount * i
		}));
		const zone = parsed.venueProvided ? parsed.venue : "Lieu à définir";
		const timeline = [
			{
				id: "e1",
				title: "Installation (proposition)",
				startMinutes: 600,
				durationMinutes: 150,
				zone,
				ownerAgent: "logistique",
				status: "pending"
			},
			{
				id: "e2",
				title: "Accueil invités (proposition)",
				startMinutes: 870,
				durationMinutes: 30,
				zone,
				ownerAgent: "invites",
				status: "pending"
			},
			{
				id: "e3",
				title: "Cérémonie (proposition)",
				startMinutes: 900,
				durationMinutes: 45,
				zone,
				ownerAgent: "planning",
				status: "pending",
				fixed: true
			},
			{
				id: "e4",
				title: "Cocktail & photos (proposition)",
				startMinutes: 960,
				durationMinutes: id === "economique" ? 90 : 120,
				zone,
				ownerAgent: "musique",
				status: "pending"
			},
			{
				id: "e5",
				title: "Dîner (proposition)",
				startMinutes: id === "economique" ? 1080 : 1110,
				durationMinutes: 150,
				zone,
				ownerAgent: "placement",
				status: "pending"
			},
			{
				id: "e6",
				title: "Soirée musicale (proposition)",
				startMinutes: id === "economique" ? 1260 : 1290,
				durationMinutes: id === "experience" ? 210 : 180,
				zone,
				ownerAgent: "musique",
				status: "pending"
			}
		];
		const budgetStatus = roundedTarget < minimalFloorEur ? "incompatible" : parsed.budgetProvided && roundedTarget > budgetCap ? "incompatible" : roundedTarget < comfortableFloorEur * .85 ? "tendu" : "conforme";
		const constraints = [];
		if (budgetStatus === "incompatible") constraints.push(roundedTarget < minimalFloorEur ? `Estimation (${formatEur(roundedTarget)}) inférieure au plancher indicatif (~${formatEur(minimalFloorEur)}).` : `Dépasse le plafond indiqué de ${formatEur(roundedTarget - budgetCap)}.`);
		if (!parsed.dateProvided) constraints.push("Date non confirmée : disponibilité des lieux et prestataires non vérifiable.");
		if (!parsed.venueProvided) constraints.push(`Capacité salle requise : ~${guestCount} personnes (${tableCount} tables de 8).`);
		return {
			id,
			label,
			tagline,
			estimatedTotalEur: roundedTarget,
			perGuestEstimatedEur: Math.round(roundedTarget / Math.max(1, guestCount)),
			reserveEur: reserveTotal,
			budgetCapTargetEur: budgetCap,
			budgetStatus,
			feasible: budgetStatus !== "incompatible",
			budgetLines: lines,
			tables,
			timeline,
			assumptions: [
				`Base indicative pour ${guestCount} invités (${tableCount} tables de 8).`,
				"0 € engagé, 0 prestataire signé, 0 devis réel collecté à ce stade.",
				...extraAssumptions
			],
			tradeoffs,
			constraints,
			missingInfo: parsed.missingFields,
			estimationDisclaimer: "Estimation indicative locale — ne constitue jamais un devis réel."
		};
	};
	const scenarios = [
		makeScenario("economique", "Économique", "Maîtrise stricte des coûts et marge de sécurité élevée", Math.max(budgetCap * .85, minimalFloorEur > budgetCap ? budgetCap : budgetCap * .85), .44, .12, ["Format resserré sur l’essentiel (cocktail 90 min, scénographie sobre)."], ["Marge de sécurité plus haute", "Moins de prestations annexes / décor plus simple"]),
		makeScenario("equilibre", "Équilibré", "Compromis harmonieux entre enveloppe et expérience invités", budgetCap, .46, .08, ["Respecte l’enveloppe cible avec réserve de sécurité de 8%."], ["Bon équilibre traiteur / lieu / ambiance", "Marge modérée en cas de hausse d’invités"]),
		makeScenario("experience", "Expérience prioritaire", "Confort invités, gastronomie, musique live et souvenirs maximisés", Math.round(budgetCap * 1.15), .48, .05, ["Prolonge la soirée (+30 min) et renforce la part traiteur / musique / photo."], ["Expérience invitée maximale", `Exige +${formatEur(Math.round(budgetCap * 1.15) - budgetCap)} par rapport au plafond cible`])
	];
	const questions = [];
	if (!parsed.budgetProvided) questions.push({
		id: "q-budget",
		fieldKey: "budget",
		question: "Quel est votre budget maximal réaliste tout compris ?",
		impactDomains: ["budget", "faisabilite"],
		priorityScore: 98,
		unlocksAgents: [
			"budget",
			"prestataires",
			"cagnotte",
			"contrats"
		],
		unlocksMissionsCount: 4,
		reason: "Conditionne la faisabilité des 3 scénarios et la recherche de prestataires."
	});
	if (!parsed.guestsProvided) questions.push({
		id: "q-guests",
		fieldKey: "guests",
		question: "Combien d’invités estimez-vous accueillir (fourchette) ?",
		impactDomains: ["budget", "faisabilite"],
		priorityScore: 95,
		unlocksAgents: [
			"invites",
			"placement",
			"budget",
			"logistique"
		],
		unlocksMissionsCount: 4,
		reason: "Impacte directement le traiteur, le nombre de tables et la taille du lieu."
	});
	if (!parsed.dateProvided) questions.push({
		id: "q-date",
		fieldKey: "date",
		question: "Avez-vous une date exacte ou une saison / année cible ?",
		impactDomains: ["echeances", "faisabilite"],
		priorityScore: 92,
		unlocksAgents: [
			"planning",
			"contrats",
			"prestataires"
		],
		unlocksMissionsCount: 3,
		reason: "Permet de caler le rétroplanning, la saisonnalité et les disponibilités."
	});
	if (!parsed.venueProvided) questions.push({
		id: "q-venue",
		fieldKey: "venue",
		question: "Dans quelle région ou type de lieu souhaitez-vous vous marier ?",
		impactDomains: [
			"faisabilite",
			"budget",
			"preferences"
		],
		priorityScore: 86,
		unlocksAgents: [
			"logistique",
			"placement",
			"planning"
		],
		unlocksMissionsCount: 3,
		reason: "Définit l’accès, le plan B météo et les besoins en navettes."
	});
	if (diets.length === 0) questions.push({
		id: "q-dietary",
		fieldKey: "dietary",
		question: "Y a-t-il des contraintes alimentaires ou allergies majeures à anticiper ?",
		impactDomains: ["preferences", "budget"],
		priorityScore: 64,
		unlocksAgents: ["invites", "prestataires"],
		unlocksMissionsCount: 2,
		reason: "Oriente le cahier des charges traiteur avant les demandes de devis."
	});
	if (access.length === 0 && guestCount >= 50) questions.push({
		id: "q-access",
		fieldKey: "accessibility",
		question: "Des invités ont-ils besoin d’un accès PMR ou plain-pied ?",
		impactDomains: ["faisabilite"],
		priorityScore: 60,
		unlocksAgents: ["logistique", "placement"],
		unlocksMissionsCount: 2,
		reason: "Critère éliminatoire dans le choix du lieu de réception."
	});
	questions.sort((a, b) => b.priorityScore - a.priorityScore);
	const proposedPreferences = [];
	for (const label of nonNegList) if (!rejectedSet.has(label.toLowerCase())) proposedPreferences.push({
		id: `gp-nn-${label.toLowerCase().replace(/\W+/g, "-")}`,
		domain: "budget",
		label,
		strength: "indispensable",
		origin: "confirme",
		note: "Exprimé comme non négociable par les mariés."
	});
	for (const label of ambiances) if (!rejectedSet.has(label.toLowerCase())) proposedPreferences.push({
		id: `gp-amb-${label.toLowerCase().replace(/\W+/g, "-")}`,
		domain: "logistics",
		label: `Ambiance : ${label}`,
		strength: "souhaitable",
		origin: "confirme",
		note: "Extraite de l’intention exprimée (modifiable)."
	});
	for (const label of musics) if (!rejectedSet.has(label.toLowerCase().replace(/\W+/g, "-"))) proposedPreferences.push({
		id: `gp-mus-${label.toLowerCase().replace(/\W+/g, "-")}`,
		domain: "music",
		label,
		strength: "souhaitable",
		origin: "confirme",
		note: "Préférence musicale détectée."
	});
	if (!rejectedSet.has("plan b météo")) proposedPreferences.push({
		id: "gp-ded-planb",
		domain: "logistics",
		label: "Prévoir un Plan B météo couvert",
		strength: "souhaitable",
		origin: "deduit",
		note: "Suggestion déduite (jamais imposée comme obligation)."
	});
	const tableCount = Math.max(2, Math.ceil(guestCount / 8));
	const agentBlueprints = [
		{
			agentId: "planning",
			deliverable: "Rétroplanning & programme Jour J",
			detail: parsed.dateProvided ? `Cible : ${parsed.dateLabel}` : "Période à préciser",
			status: parsed.dateProvided ? "mobilise" : "en_attente_info",
			epistemic: parsed.dateProvided ? "propose" : "manquant"
		},
		{
			agentId: "invites",
			deliverable: "Organisation des invitations",
			detail: `Cible ~${guestCount} invités (0 invité fictif créé)`,
			status: parsed.guestsProvided ? "mobilise" : "en_attente_info",
			epistemic: parsed.guestsProvided ? "confirme" : "manquant"
		},
		{
			agentId: "placement",
			deliverable: "Capacité & placement indicatifs",
			detail: `${tableCount} tables de 8 proposées (${tableCount * 8} places)`,
			status: "mobilise",
			epistemic: "deduit"
		},
		{
			agentId: "budget",
			deliverable: "Architecture budgétaire (3 scénarios)",
			detail: `Enveloppe cible : ${formatEur(budgetCap)} (0 € engagé)`,
			status: parsed.budgetProvided ? "mobilise" : "en_attente_info",
			epistemic: parsed.budgetProvided ? "propose" : "manquant"
		},
		{
			agentId: "cagnotte",
			deliverable: "Stratégie de financement participatif",
			detail: `Objectif indicatif ~${formatEur(Math.round(budgetCap * .25 / 100) * 100)} (0 € encaissé)`,
			status: "mobilise",
			epistemic: "propose"
		},
		{
			agentId: "prestataires",
			deliverable: "Cahier des besoins prestataires",
			detail: "6 postes types à sourcer (0 faux prestataire)",
			status: "mobilise",
			epistemic: "propose"
		},
		{
			agentId: "contrats",
			deliverable: "Besoins contractuels & garde-fous",
			detail: "Liste des clauses à vérifier (0 contrat fictif)",
			status: "mobilise",
			epistemic: "deduit"
		},
		{
			agentId: "logistique",
			deliverable: "Logistique, accès & repli",
			detail: parsed.venueProvided ? `Lieu : ${parsed.venue}` : "Lieu, PMR et navettes à préciser",
			status: parsed.venueProvided ? "mobilise" : "en_attente_info",
			epistemic: parsed.venueProvided ? "propose" : "manquant"
		},
		{
			agentId: "musique",
			deliverable: "Parcours musical",
			detail: musics.length > 0 ? musics.join(", ") : "Séquences cérémonie/cocktail/soirée à définir",
			status: "mobilise",
			epistemic: musics.length > 0 ? "confirme" : "propose"
		},
		{
			agentId: "communication",
			deliverable: "Plan de communication invités",
			detail: "Brouillons Save-the-Date soumis à validation",
			status: "mobilise",
			epistemic: "propose"
		},
		{
			agentId: "souvenirs",
			deliverable: "Conservation des souvenirs",
			detail: "Collecte locale photos/audios/vidéos prête",
			status: "mobilise",
			epistemic: "propose"
		},
		{
			agentId: "securite",
			deliverable: "Contrôles & confidentialité",
			detail: "Verrous paiements/signatures/données fictives actifs",
			status: "mobilise",
			epistemic: "confirme"
		}
	];
	return {
		parsedBase: parsed,
		fields,
		questions,
		agentBlueprints,
		scenarios,
		proposedPreferences,
		incompatible,
		incompatibilityReasons,
		rosaceSummary: {
			badgeLabel: "AIME GENESIS",
			headline: `Composition · ${parsed.coupleNames}`,
			primaryValue: incompatible ? "Conflit" : formatEur(budgetCap),
			subtitle: `${guestCount} inv. · 3 scénarios`,
			positiveAgents: [
				"planning",
				"invites",
				"placement",
				"souvenirs",
				"securite"
			],
			negativeAgents: incompatible ? ["budget", "contrats"] : [],
			decisionAgents: questions.slice(0, 4).flatMap((q) => q.unlocksAgents.slice(0, 1)),
			affectedAgents: agentBlueprints.map((b) => b.agentId),
			conflictCount: incompatibilityReasons.length
		},
		aiCallsCount: 0
	};
}
/**
* Instantiates an isolated WeddingProjectRecord from a validated Genesis composition
* and activates AIME AUTOPILOT cleanly (0 fake guests/vendors/contracts/payments, 0 Gemini calls).
*/
function buildProjectFromGenesis(input, scenarioId = "equilibre", acceptedPreferences) {
	const composition = composeGenesisPlan(input);
	const chosen = composition.scenarios.find((s) => s.id === scenarioId) ?? composition.scenarios[1];
	const baseProject = createProjectFromBrief(input);
	const prefs = acceptedPreferences ?? composition.proposedPreferences.map((p) => ({
		id: p.id,
		domain: p.domain,
		label: p.label,
		strength: p.origin === "confirme" ? p.strength : "souhaitable",
		note: p.note,
		updatedAt: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
	}));
	const validations = [...baseProject.snapshot.validations];
	if (chosen.budgetStatus === "incompatible") validations.unshift({
		id: `val-gen-inc-${baseProject.id}`,
		agentId: "budget",
		title: "Incompatibilité budget / nombre d’invités",
		description: chosen.constraints[0] ?? "Enveloppe insuffisante pour l’effectif envisagé.",
		impact: "Mobilise Budget, Invités et Prestataires avant toute recherche.",
		severity: "conflict",
		status: "pending",
		createdAt: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 5),
		simulated: false,
		actionType: "allocate_funds"
	});
	const withScenario = {
		...baseProject.snapshot,
		validations,
		autopilot: createInitialAutopilotState(),
		wedding: {
			...baseProject.snapshot.wedding,
			budget: chosen.budgetLines,
			tables: chosen.tables,
			timeline: chosen.timeline,
			preferences: prefs
		}
	};
	const apOut = runAutopilotCycle(withScenario, {
		triggerLabel: `Activation Genesis (${chosen.label})`,
		eventKey: `genesis-init-${baseProject.id}-${scenarioId}`,
		formulas: baseProject.formulas
	});
	return {
		...baseProject,
		snapshot: apOut.snapshot,
		missingFields: composition.parsedBase.missingFields
	};
}
/**
* Scheduling constraints mapped to the Camille & Gabriel pilot wedding events.
* Respects fixed times, incompressible durations, and contractual limits.
*/
var EVENT_CONSTRAINTS = {
	e1: {
		fixed: false,
		minDurationMinutes: 120,
		dependsOnEventIds: [],
		linkedVendorIds: ["v1", "v5"],
		linkedGuestGroup: "Prestataires & Témoins"
	},
	e2: {
		fixed: false,
		minDurationMinutes: 90,
		dependsOnEventIds: [],
		linkedVendorIds: ["v3"],
		linkedGuestGroup: "Mariés & Témoins"
	},
	e3: {
		fixed: true,
		minDurationMinutes: 20,
		dependsOnEventIds: ["e1"],
		linkedVendorIds: ["v1", "v6"],
		linkedGuestGroup: "Tous les invités",
		planBZone: "Hall de l’Orangerie"
	},
	e4: {
		fixed: true,
		minDurationMinutes: 40,
		dependsOnEventIds: ["e2", "e3"],
		linkedVendorIds: ["v3", "v4"],
		linkedGuestGroup: "Tous les invités",
		planBZone: "Orangerie (Plan B pluie)"
	},
	e5: {
		fixed: false,
		minDurationMinutes: 75,
		dependsOnEventIds: ["e4"],
		linkedVendorIds: ["v2", "v4"],
		linkedGuestGroup: "Tous les invités",
		planBZone: "Galerie couverte"
	},
	e6: {
		fixed: false,
		minDurationMinutes: 25,
		contractLimitMinutes: 1140,
		dependsOnEventIds: ["e5"],
		linkedVendorIds: ["v3"],
		linkedGuestGroup: "Mariés & Témoins",
		planBZone: "Verrière intérieure"
	},
	e7: {
		fixed: false,
		minDurationMinutes: 115,
		contractLimitMinutes: 1320,
		dependsOnEventIds: ["e5", "e6"],
		linkedVendorIds: ["v1", "v2"],
		linkedGuestGroup: "Tous les invités"
	},
	e8: {
		fixed: false,
		minDurationMinutes: 120,
		contractLimitMinutes: 1530,
		dependsOnEventIds: ["e7"],
		linkedVendorIds: ["v1", "v4"],
		linkedGuestGroup: "Tous les invités"
	},
	e9: {
		fixed: true,
		minDurationMinutes: 90,
		contractLimitMinutes: 1530,
		dependsOnEventIds: ["e8"],
		linkedVendorIds: ["v6"],
		linkedGuestGroup: "Invités hôtels centre"
	}
};
var LIVE_INCIDENTS = [
	{
		id: "ceremony_delay",
		shortLabel: "Retard cérémonie",
		title: "Retard de cérémonie (+25 min)",
		description: "La cérémonie démarre à 15h25. Le moteur compresse d’abord le cocktail au lieu de tout décaler aveuglément.",
		sourceAgent: "planning",
		targetEventId: "e4",
		delayMinutes: 25
	},
	{
		id: "vendor_absent",
		shortLabel: "Prestataire absent",
		title: "Absence du trio acoustique (Trio Horizon)",
		description: "Remplacement en mode playlist de secours et validation humaine requise avant communication.",
		sourceAgent: "prestataires",
		targetEventId: "e5",
		delayMinutes: 15
	},
	{
		id: "music_change",
		shortLabel: "Modif. musicale",
		title: "Extension acoustique cocktail (+35 min)",
		description: "La prolongation impacte la séance photo et rapproche le dîner de sa limite contractuelle.",
		sourceAgent: "musique",
		targetEventId: "e5",
		delayMinutes: 35
	},
	{
		id: "weather_change",
		shortLabel: "Météo pluie",
		title: "Alerte pluie — Bascule Plan B Orangerie",
		description: "Déplace accueil, cérémonie et cocktail vers les zones abritées avec temps de transfert (+20 min).",
		sourceAgent: "logistique",
		targetEventId: "e3",
		delayMinutes: 20
	},
	{
		id: "duration_overrun",
		shortLabel: "Dépassement dîner",
		title: "Dépassement de durée du dîner (+45 min)",
		description: "Met en tension la limite contractuelle du bal (01h30) et le créneau fixe des navettes (23h00).",
		sourceAgent: "placement",
		targetEventId: "e7",
		delayMinutes: 45
	}
];
function createInitialLiveState() {
	return {
		running: false,
		speed: 15,
		currentMinutes: 895,
		weatherMode: "sunny",
		activeIncidents: [],
		eventDelaysMinutes: {},
		eventActualStarts: {},
		eventDurationOverrides: {},
		pendingProposal: null
	};
}
/**
* Formats relative remaining duration in French (e.g. "1 h 25 min" or "18 min").
*/
function formatDurationFr(minutes) {
	const m = Math.max(0, Math.round(minutes));
	const h = Math.floor(m / 60);
	const rem = m % 60;
	if (h === 0) return `${rem} min`;
	if (rem === 0) return `${h} h`;
	return `${h} h ${String(rem).padStart(2, "0")}`;
}
/**
* Constraint-aware smart schedule recomputation.
* Distinguishes:
*   - plannedStartMinutes (heure prévue)
*   - actualStartMinutes (heure réelle enregistrée ou simulée)
*   - recalculatedStartMinutes (heure recalculée en respectant les contraintes)
*
* Strategy:
*   1. Fixed events resist automatic shift (conflict flagged if upstream overflows).
*   2. Flexible events absorb upstream delay by compressing down to minDurationMinutes.
*   3. Contractual end limits (e.g. 01h30 curfew) trigger explicit conflict flags.
*/
function recomputeScheduleWithConstraints(wedding, liveState, hypotheticalDelays, hypotheticalDurationOverrides, hypotheticalRain) {
	const delays = hypotheticalDelays ?? liveState.eventDelaysMinutes;
	const durOverrides = hypotheticalDurationOverrides ?? liveState.eventDurationOverrides;
	const isRain = hypotheticalRain ?? liveState.weatherMode === "rain_plan_b";
	const sorted = [...wedding.timeline].sort((a, b) => a.startMinutes - b.startMinutes);
	const vendorById = new Map(wedding.vendors.map((v) => [v.id, v.name]));
	const computedEndById = /* @__PURE__ */ new Map();
	return sorted.map((ev) => {
		const meta = EVENT_CONSTRAINTS[ev.id] ?? {
			fixed: Boolean(ev.fixed),
			minDurationMinutes: ev.minDurationMinutes ?? Math.max(15, ev.durationMinutes - 20),
			contractLimitMinutes: ev.contractLimitMinutes,
			dependsOnEventIds: ev.dependsOnEventIds ?? [],
			linkedVendorIds: ev.linkedVendorIds ?? [],
			linkedGuestGroup: ev.linkedGuestGroup ?? "Invités concernés"
		};
		const plannedStart = ev.startMinutes;
		const plannedDur = ev.durationMinutes;
		const explicitDelay = delays[ev.id] ?? 0;
		const requestedDur = durOverrides[ev.id] ?? plannedDur;
		let depMinStart = 0;
		for (const depId of meta.dependsOnEventIds) {
			const end = computedEndById.get(depId);
			if (end !== void 0 && end > depMinStart) depMinStart = end;
		}
		let recalcStart = plannedStart + explicitDelay;
		let recalcDur = requestedDur;
		let constraintNote;
		let hasConflict = false;
		let isCompressed = false;
		if (depMinStart > recalcStart) {
			const overlap = depMinStart - recalcStart;
			if (meta.fixed) {
				hasConflict = true;
				constraintNote = `Horaire fixe (${formatMinutes(plannedStart)}) menacé de +${overlap} min par l’étape précédente.`;
			} else {
				recalcStart = depMinStart;
				const maxCompress = Math.max(0, recalcDur - meta.minDurationMinutes);
				if (maxCompress > 0) {
					const compressBy = Math.min(maxCompress, overlap);
					recalcDur = recalcDur - compressBy;
					isCompressed = true;
					constraintNote = `Durée compressée de ${compressBy} min (min. ${meta.minDurationMinutes} min) pour absorber le retard.`;
				} else constraintNote = `Décalé de +${recalcStart - plannedStart} min (durée incompressible atteinte).`;
			}
		} else if (explicitDelay > 0 && meta.fixed) constraintNote = `Démarrage réel retardé de +${explicitDelay} min (horaire officiel dépassé).`;
		else if (requestedDur > plannedDur) constraintNote = `Prolongé de +${requestedDur - plannedDur} min.`;
		const recalcEnd = recalcStart + recalcDur;
		if (meta.contractLimitMinutes !== void 0 && recalcEnd > meta.contractLimitMinutes) {
			hasConflict = true;
			const excess = recalcEnd - meta.contractLimitMinutes;
			constraintNote = `Dépasse la limite contractuelle de ${formatMinutes(meta.contractLimitMinutes)} (+${excess} min).`;
		}
		computedEndById.set(ev.id, recalcEnd);
		const actualStart = liveState.eventActualStarts[ev.id] ?? (liveState.currentMinutes >= recalcStart ? recalcStart : null);
		let status = "upcoming";
		if (hasConflict) status = "conflict";
		else if (explicitDelay > 0 || recalcStart > plannedStart) status = "delayed";
		else if (isCompressed) status = "compressed";
		else if (liveState.currentMinutes >= recalcEnd) status = "done";
		else if (liveState.currentMinutes >= recalcStart) status = "active";
		const linkedVendorNames = meta.linkedVendorIds.map((id) => vendorById.get(id)).filter((n) => Boolean(n));
		return {
			id: ev.id,
			title: ev.title,
			ownerAgent: ev.ownerAgent,
			zone: isRain && meta.planBZone ? meta.planBZone : ev.zone,
			plannedStartMinutes: plannedStart,
			plannedDurationMinutes: plannedDur,
			actualStartMinutes: actualStart,
			recalculatedStartMinutes: recalcStart,
			recalculatedDurationMinutes: recalcDur,
			fixed: meta.fixed,
			minDurationMinutes: meta.minDurationMinutes,
			contractLimitMinutes: meta.contractLimitMinutes,
			dependsOnEventIds: meta.dependsOnEventIds,
			linkedVendorNames,
			linkedGuestGroup: meta.linkedGuestGroup,
			status,
			deltaMinutes: recalcStart - plannedStart,
			constraintNote,
			simulated: true
		};
	});
}
/**
* Returns live center readout values for the Jour J radial mode:
* current clock, active event, remaining time, next event.
*/
function getLiveClockSummary(events, currentMinutes) {
	const active = events.find((e) => currentMinutes >= e.recalculatedStartMinutes && currentMinutes < e.recalculatedStartMinutes + e.recalculatedDurationMinutes) ?? null;
	const next = events.find((e) => e.recalculatedStartMinutes > currentMinutes) ?? null;
	const dayEnd = events.length ? Math.max(...events.map((e) => e.recalculatedStartMinutes + e.recalculatedDurationMinutes)) : 1530;
	const remainingToNext = next ? Math.max(0, next.recalculatedStartMinutes - currentMinutes) : 0;
	const remainingDay = Math.max(0, dayEnd - currentMinutes);
	const conflictCount = events.filter((e) => e.status === "conflict").length;
	const delayedCount = events.filter((e) => e.status === "delayed").length;
	return {
		clockLabel: formatMinutes(currentMinutes % 1440),
		active,
		next,
		remainingToNext,
		remainingToNextLabel: next ? formatDurationFr(remainingToNext) : "Fin",
		remainingDayLabel: formatDurationFr(remainingDay),
		conflictCount,
		delayedCount
	};
}
/**
* Builds a coherent reorganization proposal BEFORE modifying the live schedule.
* Automatically links existing Formules AIME and drafts a human-gated communication.
*/
function proposeIncidentReorganization(wedding, liveState, incidentId, formulas) {
	const def = LIVE_INCIDENTS.find((i) => i.id === incidentId);
	const nextDelays = { ...liveState.eventDelaysMinutes };
	const nextDurations = { ...liveState.eventDurationOverrides };
	let nextRain = liveState.weatherMode === "rain_plan_b";
	if (incidentId === "ceremony_delay") nextDelays[def.targetEventId] = (nextDelays[def.targetEventId] ?? 0) + def.delayMinutes;
	else if (incidentId === "music_change") nextDurations["e5"] = (nextDurations["e5"] ?? 120) + 35;
	else if (incidentId === "weather_change") {
		nextRain = true;
		nextDelays["e3"] = (nextDelays["e3"] ?? 0) + 20;
	} else if (incidentId === "duration_overrun") nextDurations["e7"] = (nextDurations["e7"] ?? 150) + 45;
	else if (incidentId === "vendor_absent") nextDelays["e5"] = (nextDelays["e5"] ?? 0) + 15;
	const events = recomputeScheduleWithConstraints(wedding, liveState, nextDelays, nextDurations, nextRain);
	const conflicts = events.filter((e) => e.status === "conflict" && e.constraintNote).map((e) => `${e.title} : ${e.constraintNote}`);
	const preservedFixedConstraints = events.filter((e) => e.fixed && e.status !== "conflict" && e.deltaMinutes === 0).map((e) => `${e.title} maintenu à ${formatMinutes(e.plannedStartMinutes)}`);
	const trace = traceImpacts(incidentId === "vendor_absent" ? "vendors" : incidentId === "music_change" ? "music" : incidentId === "weather_change" ? "logistics" : "timeline", formulas, 2);
	const affectedAgents = Array.from(/* @__PURE__ */ new Set([
		def.sourceAgent,
		"planning",
		"communication",
		...trace.direct.map((d) => d.agentId)
	])).slice(0, 6);
	const formulaKeywords = incidentId === "weather_change" ? "météo" : incidentId === "vendor_absent" ? "prestataire" : "horaire";
	const linkedFormula = formulas.find((f) => f.enabled && f.name.toLowerCase().includes(formulaKeywords)) ?? formulas.find((f) => f.id === trace.linkedFormulaIds[0]) ?? null;
	const draftSubject = incidentId === "weather_change" ? "Plan B pluie activé — Orangerie" : incidentId === "vendor_absent" ? "Relais musical cocktail (brouillon urgent)" : `Ajustement programme — ${def.shortLabel}`;
	const draftBody = incidentId === "weather_change" ? "Bonjour à tous, suite à la météo, l’accueil, la cérémonie et le cocktail sont transférés à l’Orangerie. Aucun envoi réel effectué." : incidentId === "vendor_absent" ? "Bonjour, Trio Horizon étant indisponible, nous activons le set acoustique de secours. Merci aux témoins de confirmer le branchement." : `Bonjour, suite à « ${def.title} », les séquences flexibles ont été réajustées pour préserver vos horaires clés et limites contractuelles.`;
	return {
		incidentId,
		title: def.title,
		summary: conflicts.length > 0 ? `${conflicts.length} conflit(s) contractuel(s) détecté(s) — arbitrage humain requis avant validation.` : `Réorganisation absorbée sans violer les limites contractuelles (${preservedFixedConstraints.length} horaire(s) fixe(s) préservé(s)).`,
		affectedAgents,
		events,
		conflicts,
		preservedFixedConstraints,
		draftMessage: {
			recipient: incidentId === "vendor_absent" ? "Témoins & DJ Léa" : "Prestataires & Témoins",
			subject: draftSubject,
			body: draftBody
		},
		linkedFormulaId: linkedFormula?.id ?? null,
		requiresHumanValidation: true,
		simulated: true
	};
}
/**
* Three-period wedding synthesis projected straight from Collective Memory:
* Avant (préparatifs), Pendant (Jour J Live), Après (clôture & souvenirs).
*/
function buildWeddingPhasesSummary(snapshot) {
	const { wedding, validations } = snapshot;
	const gStats = computeGuestStats(wedding);
	const bStats = computeBudgetTotals(wedding);
	const cStats = computeCagnotteTotals(wedding);
	const kStats = computeContractTotals(wedding);
	const pendingValidations = validations.filter((v) => v.status === "pending").length;
	return {
		avant: {
			label: "Avant",
			subtitle: "Préparatifs, échéances & anticipation",
			metrics: [
				{
					label: "Contrats signés",
					value: `${kStats.signed}/${kStats.total}`
				},
				{
					label: "RSVP confirmés",
					value: `${gStats.confirmed}/${gStats.total}`
				},
				{
					label: "Validations",
					value: `${pendingValidations} en attente`
				},
				{
					label: "Marge budget",
					value: formatEur(bStats.remaining)
				}
			]
		},
		pendant: {
			label: "Pendant",
			subtitle: "Jour J Live · 144 graduations (24 h)",
			metrics: [
				{
					label: "Séquences",
					value: `${wedding.timeline.length}`
				},
				{
					label: "Prestataires prêts",
					value: `${wedding.vendors.filter((v) => v.status === "confirmed").length}/${wedding.vendors.length}`
				},
				{
					label: "Logistique prête",
					value: `${wedding.logistics.filter((l) => l.status === "ready").length}/${wedding.logistics.length}`
				},
				{
					label: "Set musical",
					value: `${wedding.music.length} séq.`
				}
			]
		},
		apres: {
			label: "Après",
			subtitle: "Clôture financière, souvenirs & remerciements",
			metrics: [
				{
					label: "Solde restant dû",
					value: formatEur(bStats.unpaid)
				},
				{
					label: "Cagnotte confirmée",
					value: formatEur(cStats.confirmed)
				},
				{
					label: "Souvenirs archivés",
					value: `${wedding.memories.length} médias`
				},
				{
					label: "Remerciements",
					value: `${gStats.confirmed} à préparer`
				}
			]
		}
	};
}
/**
* Deterministic accelerated test verifying the pilot wedding day across ALL 5 incidents:
* ceremony delay, vendor absence, music change, weather Plan B, and dinner overrun.
*/
function runPilotDayVerification(wedding, formulas) {
	const baseLive = createInitialLiveState();
	const items = LIVE_INCIDENTS.map((inc) => {
		const prop = proposeIncidentReorganization(wedding, baseLive, inc.id, formulas);
		const passed = prop.affectedAgents.length >= 2 && prop.requiresHumanValidation === true && prop.events.length === wedding.timeline.length && (inc.id !== "duration_overrun" || prop.conflicts.length > 0);
		return {
			incidentId: inc.id,
			title: inc.shortLabel,
			passed,
			conflictsDetected: prop.conflicts.length,
			fixedPreserved: prop.preservedFixedConstraints.length,
			agentsMobilized: prop.affectedAgents.length,
			humanDecisionRequired: prop.requiresHumanValidation,
			summary: prop.conflicts.length > 0 ? `${prop.conflicts.length} conflit(s) signalé(s), ${prop.affectedAgents.length} agents mobilisés.` : `Absorbé sans conflit contractuel, ${prop.preservedFixedConstraints.length} horaire(s) fixe(s) gardé(s).`
		};
	});
	const d = /* @__PURE__ */ new Date();
	return {
		testedAt: `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
		totalEventsChecked: wedding.timeline.length,
		items,
		allPassed: items.every((i) => i.passed),
		simulated: true
	};
}
/**
* 12 bespoke geometric SVG pictograms integrated directly inside Orbit 4.
* Strictly zero star/sparkle icons.
*/
function AgentIcon({ id, size = 24, className = "", strokeWidth = 2 }) {
	const common = {
		width: size,
		height: size,
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth,
		strokeLinecap: "round",
		strokeLinejoin: "round",
		className,
		"aria-hidden": true
	};
	switch (id) {
		case "planning": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			...common,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "12",
					r: "8.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 7v5l3.5 2" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 3.5v1.4M12 19.1v1.4M3.5 12h1.4M19.1 12h1.4" })
			]
		});
		case "invites": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			...common,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "9.2",
					cy: "8.5",
					r: "2.6"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "15.8",
					cy: "9.5",
					r: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4.5 18.2c.6-2.9 2.5-4.4 4.7-4.4s4.1 1.5 4.7 4.4" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M14.3 14.3c2-.1 3.7 1.1 4.4 3.4" })
			]
		});
		case "placement": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			...common,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "12",
					r: "4.8"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "4.2",
					r: "1.35"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "19.8",
					cy: "12",
					r: "1.35"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "19.8",
					r: "1.35"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "4.2",
					cy: "12",
					r: "1.35"
				})
			]
		});
		case "budget": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			...common,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "12",
					r: "8.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 6.5v11" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M14.8 9.1c-.6-.9-1.6-1.4-2.8-1.4-1.7 0-2.9.9-2.9 2.1 0 1.4 1.3 1.9 2.9 2.2 1.7.3 3 .9 3 2.3 0 1.3-1.3 2.1-3 2.1-1.3 0-2.4-.5-3-1.5" })
			]
		});
		case "cagnotte": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			...common,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "12",
					r: "8.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "13.2",
					r: "4.8"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 6v4" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10.2 8.2 12 10l1.8-1.8" })
			]
		});
		case "prestataires": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			...common,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "5.5",
					r: "2.1"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "6.2",
					cy: "16.5",
					r: "2.1"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "17.8",
					cy: "16.5",
					r: "2.1"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10.9 7.3 7.3 14.6M13.1 7.3l3.6 7.3M8.3 16.5h7.4" })
			]
		});
		case "contrats": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			...common,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "6",
					y: "4",
					width: "12",
					height: "16",
					rx: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M9.5 8.5h5M9.5 12h5M9.5 15.5h3" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "15",
					cy: "16",
					r: "1.2"
				})
			]
		});
		case "logistique": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			...common,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "6.5",
					cy: "16.5",
					r: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "17.5",
					cy: "7.5",
					r: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8.3 15.2C10 10.2 12 10.2 15.6 8.3" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M4.5 11a8 8 0 0 1 8-6.5",
					strokeDasharray: "2 2.2"
				})
			]
		});
		case "musique": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			...common,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5 12v1M8.5 8.5v7M12 5.5v13M15.5 9v6M19 11v2" })
		});
		case "communication": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			...common,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4.8 11.2a7.5 7.5 0 0 1 14.4 0c-.8 4.4-4 7-7.2 7-1.4 0-2.6-.3-3.7-.9L5 18.6l.9-3.1a7.4 7.4 0 0 1-1.1-4.3Z" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M9.2 11.5h5.6M9.2 14.2h3.4" })]
		});
		case "souvenirs": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			...common,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "12",
					r: "8.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "12",
					r: "3.4"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M12 3.5l3 5.2M19.4 7.8l-5.8 1.5M19.4 16.2l-3-5.2M12 20.5l-3-5.2M4.6 16.2l5.8-1.5M4.6 7.8l3 5.2",
					strokeOpacity: "0.6"
				})
			]
		});
		case "securite": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			...common,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 3.5 18.8 6.3v5.4c0 4.3-2.9 7.6-6.8 8.9-3.9-1.3-6.8-4.6-6.8-8.9V6.3L12 3.5Z" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "12",
				cy: "11.8",
				r: "2.2"
			})]
		});
	}
}
/**
* Single authoritative registry distinguishing strictly:
*  - avancement (schedule, seating, vendors, contracts, logistics, communication)
*  - réponse (RSVP responses / total guests — NEVER mixed with confirmation rate!)
*  - consommation budgétaire (actual committed / cap)
*  - couverture (confirmed cagnotte / target)
*  - conformité (security checks OK / total checks)
*/
function computeExplicitAgentMetric(agentId, wedding) {
	const g = computeGuestStats(wedding);
	const t = computeTableStats(wedding);
	const b = computeBudgetTotals(wedding);
	const c = computeCagnotteTotals(wedding);
	const k = computeContractTotals(wedding);
	const v = computeVendorSummary(wedding);
	switch (agentId) {
		case "planning": {
			const total = wedding.timeline.length;
			const confirmed = wedding.timeline.filter((e) => e.status === "confirmed").length;
			const ratio = total > 0 ? Math.round(confirmed / total * 100) : 0;
			return {
				id: "metric-planning",
				agentId,
				category: "avancement",
				label: "Séquences confirmées",
				valueLabel: `${confirmed}/${total}`,
				ratio,
				formula: "séquences confirmées ÷ total séquences",
				source: "Mémoire collective · Planning"
			};
		}
		case "invites": {
			const responded = g.confirmed + g.declined;
			const ratio = g.total > 0 ? Math.round(responded / g.total * 100) : 0;
			return {
				id: "metric-invites",
				agentId,
				category: "reponse",
				label: "Taux de réponse RSVP",
				valueLabel: g.total > 0 ? `${ratio}% (${responded}/${g.total})` : "0 invité saisi",
				ratio,
				formula: "(confirmés + déclinés) ÷ total invités",
				source: "Mémoire collective · Invités"
			};
		}
		case "placement": {
			const totalSeats = t.reduce((s, tb) => s + tb.capacity, 0);
			const ratio = g.confirmed > 0 ? Math.min(100, Math.round(g.seated / g.confirmed * 100)) : 0;
			return {
				id: "metric-placement",
				agentId,
				category: "avancement",
				label: "Invités confirmés placés",
				valueLabel: `${g.seated}/${g.confirmed} (${totalSeats} places)`,
				ratio,
				formula: "invités placés ÷ invités confirmés",
				source: "Mémoire collective · Tables & Invités"
			};
		}
		case "budget": {
			const ratio = b.cap > 0 ? Math.round(b.actual / b.cap * 100) : 0;
			return {
				id: "metric-budget",
				agentId,
				category: "consommation",
				label: "Consommation budgétaire",
				valueLabel: `${ratio}% (${formatEur(b.actual)})`,
				ratio: Math.min(100, ratio),
				formula: "montants engagés ÷ plafond validé",
				source: "Mémoire collective · Lignes budgétaires"
			};
		}
		case "cagnotte": {
			const ratio = c.target > 0 ? Math.round(c.confirmed / c.target * 100) : 0;
			return {
				id: "metric-cagnotte",
				agentId,
				category: "couverture",
				label: "Couverture de l’objectif",
				valueLabel: `${ratio}% (${formatEur(c.confirmed)})`,
				ratio: Math.min(100, ratio),
				formula: "contributions confirmées ÷ objectif cagnotte",
				source: "Mémoire collective · Contributions (simulées)"
			};
		}
		case "prestataires": {
			const ratio = v.total > 0 ? Math.round(v.confirmed / v.total * 100) : 0;
			return {
				id: "metric-prestataires",
				agentId,
				category: "avancement",
				label: "Prestataires confirmés",
				valueLabel: `${v.confirmed}/${v.total}`,
				ratio,
				formula: "prestataires confirmés ÷ total prestataires",
				source: "Mémoire collective · Prestataires"
			};
		}
		case "contrats": {
			const ratio = k.total > 0 ? Math.round(k.signed / k.total * 100) : 0;
			return {
				id: "metric-contrats",
				agentId,
				category: "avancement",
				label: "Contrats signés",
				valueLabel: `${k.signed}/${k.total}`,
				ratio,
				formula: "contrats signés ÷ total contrats",
				source: "Mémoire collective · Contrats"
			};
		}
		case "logistique": {
			const total = wedding.logistics.length;
			const ready = wedding.logistics.filter((l) => l.status === "ready").length;
			const ratio = total > 0 ? Math.round(ready / total * 100) : 0;
			return {
				id: "metric-logistique",
				agentId,
				category: "avancement",
				label: "Flux logistiques prêts",
				valueLabel: `${ready}/${total}`,
				ratio,
				formula: "trajets prêts ÷ total trajets",
				source: "Mémoire collective · Logistique"
			};
		}
		case "musique": {
			const totalMin = wedding.music.reduce((s, m) => s + m.durationMinutes, 0);
			const ratio = Math.min(100, Math.round(totalMin / 480 * 100));
			return {
				id: "metric-musique",
				agentId,
				category: "couverture",
				label: "Couverture musicale",
				valueLabel: `${wedding.music.length} séq. (${Math.round(totalMin / 60)} h)`,
				ratio,
				formula: "durée programmée ÷ 8 h de réception",
				source: "Mémoire collective · Musique"
			};
		}
		case "communication": {
			const total = wedding.messages.length;
			const sent = wedding.messages.filter((m) => m.status === "sent").length;
			const ratio = total > 0 ? Math.round(sent / total * 100) : 0;
			return {
				id: "metric-communication",
				agentId,
				category: "avancement",
				label: "Messages envoyés",
				valueLabel: `${sent}/${total}`,
				ratio,
				formula: "messages envoyés ÷ total brouillons",
				source: "Mémoire collective · Communication"
			};
		}
		case "souvenirs": {
			const count = wedding.memories.length;
			const ratio = Math.min(100, Math.round(count / 12 * 100));
			return {
				id: "metric-souvenirs",
				agentId,
				category: "couverture",
				label: "Souvenirs archivés",
				valueLabel: `${count} média(s)`,
				ratio,
				formula: "médias collectés ÷ cible initiale (12)",
				source: "Mémoire collective · Souvenirs"
			};
		}
		case "securite": {
			const total = wedding.securityChecks.length;
			const ok = wedding.securityChecks.filter((c) => c.status === "ok").length;
			const ratio = total > 0 ? Math.round(ok / total * 100) : 0;
			return {
				id: "metric-securite",
				agentId,
				category: "conformite",
				label: "Conformité des contrôles",
				valueLabel: `${ok}/${total}`,
				ratio,
				formula: "contrôles conformes ÷ total contrôles",
				source: "Mémoire collective · Sécurité"
			};
		}
	}
}
/**
* Enlarged, unmistakable, directly interactive radial instruments for the 12 AIME agents.
* Every ring, arc, wedge, medallion, bar, dot, and node reads directly from the single
* Collective Memory (WeddingDataState) and calls onSelectElement without closing the view.
*/
function SpecializedInstrument({ agent, wedding, cx, cy, radius, isDark, selectedElementId = null, onSelectElement }) {
	const explicitMetric = computeExplicitAgentMetric(agent.id, wedding);
	const lensBg = isDark ? "#0B1220" : "#FFFFFF";
	const hubBg = isDark ? "#0E1728" : "#F8FAFD";
	const textMain = isDark ? "#F6F9FE" : "#0B1320";
	const textMuted = isDark ? "#9EB1CC" : "#4A5B75";
	const trackStroke = isDark ? "rgba(148,163,184,0.16)" : "rgba(15,23,42,0.11)";
	const subtleRing = isDark ? "rgba(148,163,184,0.22)" : "rgba(15,23,42,0.16)";
	const selectStroke = isDark ? "#FFFFFF" : "#0B1320";
	const cyan = AIME_COLORS.architecture;
	const sky = AIME_COLORS.intelligente;
	const lavender = AIME_COLORS.memoire;
	const rose = AIME_COLORS.ensemble;
	const amber = isDark ? "#FBBF24" : "#D97706";
	const danger = isDark ? "#FB7185" : "#DC2626";
	const handleElementClick = (e, elementId) => {
		e.stopPropagation();
		onSelectElement?.(elementId);
	};
	const interactiveProps = (id, ariaLabel) => ({
		"data-interactive-node": "true",
		"data-instrument-element": id,
		role: "button",
		tabIndex: 0,
		"aria-label": ariaLabel,
		className: "aime-svg-interactive cursor-pointer",
		onClick: (e) => handleElementClick(e, id),
		onKeyDown: (e) => {
			if (e.key === "Enter" || e.key === " ") {
				e.preventDefault();
				handleElementClick(e, id);
			}
		}
	});
	const s = radius / 208;
	const renderCenterHub = (primaryValue, subLabel, valueFontSize = 40 * s, hubR = 70 * s, strokeCol = subtleRing) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx,
			cy,
			r: hubR,
			fill: hubBg,
			stroke: strokeCol,
			strokeWidth: 1.6 * s
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: cx,
			y: cy + 4 * s,
			textAnchor: "middle",
			fill: textMain,
			fontSize: valueFontSize,
			fontWeight: "700",
			className: "aime-tabular",
			children: primaryValue
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: cx,
			y: cy + 27 * s,
			textAnchor: "middle",
			fill: textMuted,
			fontSize: 12.5 * s,
			fontWeight: "600",
			children: subLabel
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: cx,
			y: cy - hubR + 24 * s,
			textAnchor: "middle",
			fill: textMuted,
			fontSize: 10 * s,
			fontWeight: "600",
			letterSpacing: "0.06em",
			opacity: .9,
			children: agent.shortName.toUpperCase()
		})
	] });
	const renderByAgent = (id) => {
		switch (id) {
			case "planning": {
				const tickCount = 60;
				const ticks = Array.from({ length: tickCount }).map((_, i) => {
					const ang = -90 + i * 360 / tickCount;
					const isMajor = i % 5 === 0;
					const p1 = polarToCartesian(cx, cy, radius - (isMajor ? 34 : 28) * s, ang);
					const p2 = polarToCartesian(cx, cy, radius - 14 * s, ang);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: p1.x,
						y1: p1.y,
						x2: p2.x,
						y2: p2.y,
						stroke: cyan,
						strokeWidth: (isMajor ? 5 : 3.2) * s,
						strokeLinecap: "butt",
						opacity: isMajor ? .98 : .78
					}, i);
				});
				const shiftedCount = wedding.timeline.filter((e) => e.status === "shifted").length;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx,
						cy,
						r: radius - 46 * s,
						fill: "none",
						stroke: subtleRing,
						strokeWidth: 1.6 * s
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx,
						cy,
						r: radius - 78 * s,
						fill: "none",
						stroke: trackStroke,
						strokeWidth: 16 * s
					}),
					ticks,
					wedding.timeline.map((ev) => {
						const startA = minutesToAngle(ev.startMinutes);
						const endA = minutesToAngle(ev.startMinutes + Math.max(28, ev.durationMinutes));
						const isSel = selectedElementId === ev.id;
						const col = ev.status === "shifted" ? amber : cyan;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							...interactiveProps(ev.id, `Séquence ${ev.title}`),
							d: describeArc(cx, cy, radius - 78 * s, startA, endA > startA ? endA : endA + 360),
							fill: "none",
							stroke: isSel ? selectStroke : col,
							strokeWidth: (isSel ? 17 : 12) * s,
							strokeLinecap: "round",
							opacity: isSel ? 1 : ev.status === "shifted" ? .98 : .84
						}, ev.id);
					}),
					renderCenterHub(String(wedding.timeline.length), shiftedCount > 0 ? `${shiftedCount} décalée(s)` : `${explicitMetric.valueLabel}`, 44 * s, 74 * s)
				] });
			}
			case "invites": {
				const stats = computeGuestStats(wedding);
				const total = wedding.guests.length;
				const goldenAngle = 137.508;
				const dots = wedding.guests.map((g, i) => {
					const rDot = (80 + Math.sqrt((i + .5) / Math.max(1, total)) * 112) * s;
					const ang = -90 + i * goldenAngle;
					const p = polarToCartesian(cx, cy, rDot, ang);
					const isSel = selectedElementId === g.id;
					const color = g.rsvp === "confirmed" ? rose : g.rsvp === "pending" ? i % 3 === 0 ? amber : sky : danger;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						...interactiveProps(g.id, `Invité ${g.name} (${g.rsvp})`),
						cx: p.x,
						cy: p.y,
						r: (isSel ? 8.2 : g.rsvp === "confirmed" ? 5.6 : 6.1) * s,
						fill: color,
						stroke: isSel ? selectStroke : "none",
						strokeWidth: isSel ? 2.4 * s : 0,
						opacity: g.rsvp === "declined" ? .72 : .96
					}, g.id);
				});
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx,
						cy,
						r: radius - 16 * s,
						fill: "none",
						stroke: trackStroke,
						strokeWidth: 1.2 * s
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx,
						cy,
						r: radius - 66 * s,
						fill: "none",
						stroke: trackStroke,
						strokeDasharray: "3 6",
						strokeWidth: 1 * s
					}),
					total === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
						x: cx,
						y: cy - 86 * s,
						textAnchor: "middle",
						fill: textMuted,
						fontSize: 12 * s,
						children: "Aucun invité saisi"
					}) : dots,
					renderCenterHub(String(stats.confirmed), total > 0 ? `réponse ${explicitMetric.ratio}%` : "0 / 0", 46 * s, 64 * s, subtleRing)
				] });
			}
			case "placement": {
				const tables = computeTableStats(wedding);
				const totalSeated = tables.reduce((sum, t) => sum + t.occupied, 0);
				const totalCap = tables.reduce((sum, t) => sum + t.capacity, 0);
				const ringR = tables.length <= 10 ? 138 * s : 144 * s;
				const medR = Math.max(20, Math.min(29, 2 * Math.PI * ringR / Math.max(12, tables.length * 2.55)));
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx,
						cy,
						r: ringR,
						fill: "none",
						stroke: trackStroke,
						strokeWidth: 1.4 * s,
						strokeDasharray: "3 5"
					}),
					tables.map((t, i) => {
						const ang = -90 + i * 360 / Math.max(1, tables.length);
						const p = polarToCartesian(cx, cy, ringR, ang);
						const isSel = selectedElementId === t.id;
						const strokeCol = t.overbooked ? danger : cyan;
						const fillCol = isDark ? "rgba(97,233,200,0.22)" : "rgba(97,233,200,0.24)";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
							...interactiveProps(t.id, `${t.name} : ${t.occupied}/${t.capacity} places`),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: p.x,
								cy: p.y,
								r: medR + (isSel ? 3.5 : 0),
								fill: fillCol,
								stroke: isSel ? selectStroke : strokeCol,
								strokeWidth: (isSel ? 3.2 : 2.2) * s
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
								x: p.x,
								y: p.y + 6 * s,
								textAnchor: "middle",
								fill: textMain,
								fontSize: 16 * s,
								fontWeight: "700",
								className: "aime-tabular",
								children: t.occupied
							})]
						}, t.id);
					}),
					tables.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
						x: cx,
						y: cy - 108 * s,
						textAnchor: "middle",
						fill: textMuted,
						fontSize: 12 * s,
						children: "Aucune table configurée"
					}),
					renderCenterHub(String(totalSeated || totalCap), totalCap > 0 ? `/ ${totalCap} places` : "à configurer", 44 * s, 76 * s, subtleRing)
				] });
			}
			case "budget": {
				const totals = computeBudgetTotals(wedding);
				const topLines = wedding.budget.slice(0, 3);
				const colors = [
					sky,
					lavender,
					cyan
				];
				const radiiList = [
					164 * s,
					134 * s,
					104 * s
				];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [radiiList.map((rArc, i) => {
					const line = topLines[i];
					const pct = line ? Math.min(1, line.actual / Math.max(1, line.planned)) : 0;
					const startDeg = -90 + i * 32;
					const sweep = line ? Math.max(24, pct * 285) : 0;
					const isSel = line && selectedElementId === line.id;
					const arcCol = line && line.actual > line.planned ? amber : colors[i];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						...line ? interactiveProps(line.id, `${line.category} : ${formatEur(line.actual)}`) : {},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx,
							cy,
							r: rArc,
							fill: "none",
							stroke: trackStroke,
							strokeWidth: 18 * s
						}), sweep > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: describeArc(cx, cy, rArc, startDeg, startDeg + sweep),
							fill: "none",
							stroke: isSel ? selectStroke : arcCol,
							strokeWidth: (isSel ? 22 : 18) * s,
							strokeLinecap: "round",
							opacity: .96
						})]
					}, line?.id ?? `empty-${i}`);
				}), renderCenterHub(formatEur(totals.actual), totals.overBudget ? `dépassement` : `engagé · ${explicitMetric.ratio}%`, 27 * s, 80 * s, totals.overBudget ? danger : subtleRing)] });
			}
			case "cagnotte": {
				const totals = computeCagnotteTotals(wedding);
				const confirmedRatio = Math.min(1, totals.confirmed / Math.max(1, totals.target));
				const promisedRatio = Math.min(1, totals.projected / Math.max(1, totals.target));
				const targetRatio = totals.target > 0 ? .78 : .08;
				const bands = [
					{
						r: 164 * s,
						col: sky,
						sweep: Math.max(14, targetRatio * 290),
						start: -135,
						label: "Objectif"
					},
					{
						r: 134 * s,
						col: lavender,
						sweep: Math.max(14, promisedRatio * 270),
						start: -60,
						label: "Promis + confirmé"
					},
					{
						r: 104 * s,
						col: cyan,
						sweep: Math.max(14, confirmedRatio * 260),
						start: 10,
						label: "Confirmé simulé"
					}
				];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					bands.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx,
						cy,
						r: b.r,
						fill: "none",
						stroke: trackStroke,
						strokeWidth: 18 * s
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: describeArc(cx, cy, b.r, b.start, b.start + b.sweep),
						fill: "none",
						stroke: b.col,
						strokeWidth: 18 * s,
						strokeLinecap: "round",
						opacity: .96
					})] }, i)),
					wedding.contributions.slice(0, 6).map((c, idx) => {
						const p = polarToCartesian(cx, cy, 164 * s, -90 + idx * 360 / Math.max(1, Math.min(6, wedding.contributions.length)));
						const isSel = selectedElementId === c.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							...interactiveProps(c.id, `Contribution de ${c.contributor} : ${formatEur(c.amount)}`),
							cx: p.x,
							cy: p.y,
							r: (isSel ? 9 : 5.5) * s,
							fill: isSel ? selectStroke : "#FFFFFF",
							stroke: sky,
							strokeWidth: 2 * s
						}, c.id);
					}),
					renderCenterHub(totals.confirmed > 0 ? formatEur(totals.confirmed) : "€", `couv. ${explicitMetric.ratio}% · simulé`, totals.confirmed > 0 ? 27 * s : 46 * s, 80 * s, subtleRing)
				] });
			}
			case "prestataires": {
				const count = wedding.vendors.length;
				const confirmed = wedding.vendors.filter((v) => v.status === "confirmed").length;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx,
						cy,
						r: 162 * s,
						fill: "none",
						stroke: subtleRing,
						strokeWidth: 1.3 * s
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx,
						cy,
						r: 116 * s,
						fill: "none",
						stroke: trackStroke,
						strokeWidth: 1.2 * s
					}),
					wedding.vendors.map((v, i) => {
						const ang = -90 + i * 360 / Math.max(1, count);
						const rNode = i % 2 === 0 ? 156 * s : 138 * s;
						const p = polarToCartesian(cx, cy, rNode, ang);
						const isSel = selectedElementId === v.id;
						const col = v.status === "confirmed" ? sky : v.status === "delayed" ? amber : amber;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
							...interactiveProps(v.id, `${v.name} — ${v.status}`),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: cx,
								y1: cy,
								x2: p.x,
								y2: p.y,
								stroke: col,
								strokeWidth: (isSel ? 3.2 : 1.8) * s,
								opacity: isSel ? .95 : .48
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: p.x,
								cy: p.y,
								r: (isSel ? 17 : 13) * s,
								fill: col,
								stroke: isSel ? selectStroke : lensBg,
								strokeWidth: (isSel ? 3 : 2) * s,
								opacity: .96
							})]
						}, v.id);
					}),
					renderCenterHub(count > 0 ? String(count) : "0", count > 0 ? `${confirmed}/${count} confirmés` : "aucun prestataire", 46 * s, 64 * s, subtleRing)
				] });
			}
			case "contrats": {
				const totals = computeContractTotals(wedding);
				const step = 360 / Math.max(1, wedding.contracts.length);
				const gap = wedding.contracts.length > 1 ? 5.5 : 0;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx,
						cy,
						r: 148 * s,
						fill: "none",
						stroke: trackStroke,
						strokeWidth: 40 * s
					}),
					wedding.contracts.map((doc, i) => {
						const sDeg = -90 + i * step + gap / 2;
						const eDeg = -90 + (i + 1) * step - gap / 2;
						const isSel = selectedElementId === doc.id;
						const col = doc.status === "due_soon" ? amber : lavender;
						const opacity = doc.status === "signed" ? .98 : doc.status === "due_soon" ? .98 : .56;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							...interactiveProps(doc.id, `${doc.title} — ${doc.status}`),
							d: describeAnnularSector(cx, cy, 120 * s, (isSel ? 182 : 174) * s, sDeg, eDeg),
							fill: col,
							opacity,
							stroke: isSel ? selectStroke : "none",
							strokeWidth: isSel ? 3.2 * s : 0
						}, doc.id);
					}),
					renderCenterHub(`${totals.signed}/${totals.total}`, totals.total > 0 ? `signés · ${explicitMetric.ratio}%` : "aucun contrat", 42 * s, 84 * s, subtleRing)
				] });
			}
			case "logistique": {
				const legs = wedding.logistics;
				const radiiPalette = [
					166 * s,
					140 * s,
					114 * s,
					88 * s
				];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					legs.slice(0, 4).map((leg, i) => {
						const rArc = radiiPalette[i % radiiPalette.length];
						const startDeg = minutesToAngle(leg.timeMinutes) - 110;
						const sweep = leg.status === "ready" ? 215 : leg.status === "alert" ? 140 : 175;
						const isSel = selectedElementId === leg.id;
						const col = leg.status === "ready" ? cyan : leg.status === "alert" ? amber : sky;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
							...interactiveProps(leg.id, `${leg.label} (${leg.status})`),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx,
								cy,
								r: rArc,
								fill: "none",
								stroke: trackStroke,
								strokeWidth: 10 * s
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: describeArc(cx, cy, rArc, startDeg, startDeg + sweep),
								fill: "none",
								stroke: isSel ? selectStroke : col,
								strokeWidth: (isSel ? 14 : 10) * s,
								strokeLinecap: "round",
								opacity: .96
							})]
						}, leg.id);
					}),
					legs.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx,
						cy,
						r: 140 * s,
						fill: "none",
						stroke: trackStroke,
						strokeWidth: 10 * s
					}),
					renderCenterHub(String(legs.length), `${explicitMetric.valueLabel} prêts`, 44 * s, 68 * s, subtleRing)
				] });
			}
			case "musique": {
				const barCount = 36;
				const hasCues = wedding.music.length > 0;
				const bars = Array.from({ length: barCount }).map((_, i) => {
					const ang = -90 + i * 360 / barCount;
					const cue = hasCues ? wedding.music[i % wedding.music.length] : null;
					const energy = cue ? cue.energy : 1;
					const len = hasCues ? (30 + energy * 14 + i * 7 % 24) * s : 18 * s;
					const p1 = polarToCartesian(cx, cy, 86 * s, ang);
					const p2 = polarToCartesian(cx, cy, 86 * s + len, ang);
					const isSel = cue !== null && selectedElementId === cue.id;
					const barCol = i % 2 === 0 ? sky : rose;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						...cue ? interactiveProps(cue.id, `${cue.title} (${cue.moment})`) : {},
						x1: p1.x,
						y1: p1.y,
						x2: p2.x,
						y2: p2.y,
						stroke: isSel ? selectStroke : barCol,
						strokeWidth: (isSel ? 7.5 : 5.2) * s,
						strokeLinecap: "round",
						opacity: isSel ? 1 : hasCues ? .94 : .35
					}, i);
				});
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx,
						cy,
						r: 86 * s,
						fill: "none",
						stroke: trackStroke,
						strokeWidth: 1.2 * s
					}),
					bars,
					renderCenterHub(String(wedding.music.length), hasCues ? `${explicitMetric.ratio}% couverture` : "aucune séquence", 44 * s, 64 * s, subtleRing)
				] });
			}
			case "communication": {
				const awaiting = wedding.messages.filter((m) => m.status === "awaiting_approval").length;
				const count = wedding.messages.length;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx,
						cy,
						r: 162 * s,
						fill: "none",
						stroke: subtleRing,
						strokeWidth: 1.3 * s
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx,
						cy,
						r: 116 * s,
						fill: "none",
						stroke: trackStroke,
						strokeWidth: 1.2 * s
					}),
					wedding.messages.map((msg, i) => {
						const ang = -90 + i * 360 / Math.max(1, count);
						const rNode = msg.status === "awaiting_approval" ? 156 * s : 138 * s;
						const p = polarToCartesian(cx, cy, rNode, ang);
						const isSel = selectedElementId === msg.id;
						const col = msg.status === "awaiting_approval" ? amber : sky;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
							...interactiveProps(msg.id, `${msg.subject} (${msg.status})`),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: cx,
								y1: cy,
								x2: p.x,
								y2: p.y,
								stroke: col,
								strokeWidth: (isSel ? 3.2 : 1.8) * s,
								opacity: isSel ? .95 : .48
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: p.x,
								cy: p.y,
								r: (isSel ? 17 : 13) * s,
								fill: col,
								stroke: isSel ? selectStroke : lensBg,
								strokeWidth: (isSel ? 3 : 2) * s,
								opacity: .96
							})]
						}, msg.id);
					}),
					renderCenterHub(String(awaiting), awaiting > 0 ? "à valider" : count > 0 ? "tout envoyé" : "0 brouillon", 46 * s, 64 * s, awaiting > 0 ? amber : subtleRing)
				] });
			}
			case "souvenirs": {
				const petals = 24;
				const lattice = Array.from({ length: petals }).map((_, i) => {
					const ang = i * 180 / petals;
					const isEven = i % 2 === 0;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx,
						cy,
						rx: 164 * s,
						ry: 58 * s,
						transform: `rotate(${ang} ${cx} ${cy})`,
						fill: "none",
						stroke: isEven ? rose : lavender,
						strokeWidth: 1.6 * s,
						opacity: isDark ? .62 : .52
					}, i);
				});
				const memCount = wedding.memories.length;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					lattice,
					wedding.memories.map((mem, i) => {
						const ang = -90 + i * 360 / Math.max(1, memCount);
						const p = polarToCartesian(cx, cy, 134 * s, ang);
						const isSel = selectedElementId === mem.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							...interactiveProps(mem.id, `Souvenir : ${mem.title}`),
							cx: p.x,
							cy: p.y,
							r: (isSel ? 11 : 7) * s,
							fill: isSel ? selectStroke : mem.type === "video" ? rose : lavender,
							stroke: lensBg,
							strokeWidth: 2 * s
						}, mem.id);
					}),
					renderCenterHub(memCount > 0 ? String(memCount) : "∞", memCount > 0 ? "médias partagés" : "prêt à collecter", memCount > 0 ? 44 * s : 48 * s, 58 * s, lavender)
				] });
			}
			case "securite": {
				const okCount = wedding.securityChecks.filter((c) => c.status === "ok").length;
				const checks = wedding.securityChecks.slice(0, 3);
				const palette = [
					sky,
					cyan,
					lavender
				];
				const ringRadii = [
					164 * s,
					134 * s,
					104 * s
				];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [ringRadii.map((rArc, i) => {
					const chk = checks[i];
					const isSel = chk && selectedElementId === chk.id;
					const col = !chk ? palette[i] : chk.status === "ok" ? palette[i] : amber;
					const sweep = !chk ? 240 : chk.status === "ok" ? 285 : 190;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						...chk ? interactiveProps(chk.id, `${chk.label} — ${chk.status}`) : {},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx,
							cy,
							r: rArc,
							fill: "none",
							stroke: trackStroke,
							strokeWidth: 18 * s
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: describeArc(cx, cy, rArc, -110 + i * 28, -110 + i * 28 + sweep),
							fill: "none",
							stroke: isSel ? selectStroke : col,
							strokeWidth: (isSel ? 22 : 18) * s,
							strokeLinecap: "round",
							opacity: .96
						})]
					}, chk?.id ?? `sec-${i}`);
				}), renderCenterHub(`${okCount}/${wedding.securityChecks.length}`, `conformité ${explicitMetric.ratio}%`, 40 * s, 76 * s, okCount === wedding.securityChecks.length ? cyan : amber)] });
			}
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx,
			cy,
			r: radius + 3,
			fill: lensBg,
			stroke: agent.color,
			strokeWidth: 2
		}),
		renderByAgent(agent.id),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: cx,
			y: cy + radius - 8 * s,
			textAnchor: "middle",
			fill: textMuted,
			fontSize: 10.5 * s,
			fontWeight: "600",
			stroke: lensBg,
			strokeWidth: 4,
			paintOrder: "stroke",
			opacity: .88,
			children: "↩ Vue globale"
		})
	] });
}
function RosaceCanvas({ agents, wedding, selectedAgentId, highlightedAgentIds = [], pulses, activePhase, layoutMode, rosaceMode, convergence, temporalEvents, liveCurrentMinutes, liveRunning, weatherRain, compositionMode = false, compositionAgents = [], isDark, reducedMotion, onSelectAgent, onOpenConvergence, onOpenJourJ, onSelectTimelineEvent, selectedInstrumentElement = null, onSelectInstrumentElement, twinSummary = null }) {
	const { viewBoxSize, center, radii, rosaceCircles, crownTicks, agentCount } = RADIAL_DEFAULTS;
	const containerRef = (0, import_react.useRef)(null);
	const svgRef = (0, import_react.useRef)(null);
	const [containerSize, setContainerSize] = (0, import_react.useState)({
		w: 420,
		h: 420
	});
	const [dragRotationOffset, setDragRotationOffset] = (0, import_react.useState)(0);
	const [zoom, setZoom] = (0, import_react.useState)(1);
	const [hoveredAgentId, setHoveredAgentId] = (0, import_react.useState)(null);
	const [hoveredEvent, setHoveredEvent] = (0, import_react.useState)(null);
	const dragState = (0, import_react.useRef)({
		active: false,
		startAngle: 0,
		startOffset: 0,
		moved: false
	});
	(0, import_react.useEffect)(() => {
		const el = containerRef.current;
		if (!el) return;
		const update = () => {
			const rect = el.getBoundingClientRect();
			if (rect.width > 0 && rect.height > 0) setContainerSize({
				w: rect.width,
				h: rect.height
			});
		};
		update();
		const ro = new ResizeObserver(update);
		ro.observe(el);
		return () => ro.disconnect();
	}, []);
	const availW = containerSize.w - (layoutMode === "detail" ? 4 : 8);
	const availH = containerSize.h - (layoutMode === "detail" ? 4 : 8);
	const fittedPx = Math.max(175, Math.floor(Math.min(availW, availH)));
	const renderScale = fittedPx / viewBoxSize;
	const compactRatio = Math.max(0, Math.min(1, (480 - fittedPx) / 300));
	const nodeBaseR = Math.min(Math.max(30 / renderScale, 34), 46);
	const nodeSelectedR = Math.min(Math.max(33 / renderScale, 38), 51);
	const iconBaseSize = Math.min(Math.max(29 / renderScale, 34), 51);
	const iconSelectedSize = Math.min(Math.max(32 / renderScale, 37), 54);
	const nodeStrokeBase = 1.9 + compactRatio * .9;
	const outerLabelFont = Math.min(Math.max(15 / renderScale, 15), 25);
	const crownLabelFont = 14 + compactRatio * 4.5;
	const centerPrimaryFont = 26 + compactRatio * 10;
	const centerTitleFont = 11.5 + compactRatio * 4;
	const centerSubFont = 9 + compactRatio * 3.4;
	const touchHitboxR = Math.min(92, Math.max(76, Math.round(24 / fittedPx * viewBoxSize)));
	const showOuterLabels = fittedPx >= 215;
	const targetRotation = (0, import_react.useMemo)(() => {
		if (!selectedAgentId) return dragRotationOffset;
		const idx = agents[selectedAgentId].index;
		const baseAngle = agentIndexToAngle(idx, agentCount);
		const delta = shortestAngleDelta(baseAngle + dragRotationOffset, -90);
		return dragRotationOffset + delta;
	}, [
		selectedAgentId,
		agents,
		agentCount,
		dragRotationOffset
	]);
	const wovenCircles = (0, import_react.useMemo)(() => generateWovenRosace(center, center, rosaceCircles, radii.rosaceOrbit, radii.rosaceCircleR), [
		center,
		rosaceCircles,
		radii.rosaceOrbit,
		radii.rosaceCircleR
	]);
	const ticks = (0, import_react.useMemo)(() => generateCrownTicks(center, center, radii.orbit5Inner, radii.orbit5Outer, crownTicks), [
		center,
		radii.orbit5Inner,
		radii.orbit5Outer,
		crownTicks
	]);
	const highlightedSet = (0, import_react.useMemo)(() => new Set(highlightedAgentIds), [highlightedAgentIds]);
	const hasHighlight = highlightedSet.size > 0;
	const focusedId = hoveredAgentId ?? selectedAgentId;
	const focusedAgent = focusedId ? agents[focusedId] : null;
	const urgentSet = (0, import_react.useMemo)(() => {
		const s = new Set(convergence.convergingAgents);
		for (const id of AGENT_ORDER) if (agents[id].state === "conflict" || agents[id].state === "needs_human") s.add(id);
		return s;
	}, [convergence.convergingAgents, agents]);
	const liveClock = (0, import_react.useMemo)(() => getLiveClockSummary(temporalEvents, liveCurrentMinutes), [temporalEvents, liveCurrentMinutes]);
	const contextualEdges = (0, import_react.useMemo)(() => {
		const seen = /* @__PURE__ */ new Set();
		const edges = [];
		for (const fromId of AGENT_ORDER) {
			const fromAgent = agents[fromId];
			for (const toId of fromAgent.dependencies) {
				const pairKey = [fromId, toId].sort().join("--");
				if (seen.has(pairKey)) continue;
				const isPulsing = pulses.some((p) => p.from === fromId && p.to === toId || p.from === toId && p.to === fromId);
				const bothHighlighted = highlightedSet.has(fromId) && highlightedSet.has(toId);
				const touchesFocused = focusedId !== null && (fromId === focusedId || toId === focusedId);
				const touchesUrgent = urgentSet.has(fromId) && urgentSet.has(toId);
				const touchesActiveLive = rosaceMode === "jour_j" && liveClock.active !== null && (fromId === liveClock.active.ownerAgent || toId === liveClock.active.ownerAgent);
				let kind = null;
				if (isPulsing) kind = "active_mission";
				else if (rosaceMode === "impact") {
					if (bothHighlighted) kind = "simulated_impact";
				} else if (rosaceMode === "agent") {
					if (touchesFocused) kind = agents[fromId].state === "conflict" || agents[toId].state === "conflict" ? "decision" : "dependency";
				} else if (rosaceMode === "jour_j") {
					if (touchesActiveLive) kind = liveClock.conflictCount > 0 ? "decision" : "active_mission";
				} else if (bothHighlighted) kind = "simulated_impact";
				else if (touchesUrgent) kind = "decision";
				else if (touchesFocused) kind = "dependency";
				if (!kind) continue;
				seen.add(pairKey);
				const a1 = agentIndexToAngle(fromAgent.index, agentCount);
				const a2 = agentIndexToAngle(agents[toId].index, agentCount);
				edges.push({
					key: pairKey,
					from: fromId,
					to: toId,
					path: describeNeuralCurve(center, center, radii.orbit2Outer - 2, a1, a2, .42),
					kind
				});
			}
		}
		return edges;
	}, [
		agents,
		agentCount,
		center,
		radii.orbit2Outer,
		pulses,
		highlightedSet,
		focusedId,
		urgentSet,
		rosaceMode,
		liveClock
	]);
	const relatedSet = (0, import_react.useMemo)(() => {
		const set = /* @__PURE__ */ new Set();
		if (rosaceMode === "impact" && hasHighlight) {
			for (const id of highlightedSet) set.add(id);
			return set;
		}
		if (hasHighlight) {
			for (const id of highlightedSet) set.add(id);
			if (focusedId) set.add(focusedId);
			return set;
		}
		if (!focusedAgent) return set;
		set.add(focusedAgent.id);
		for (const dep of focusedAgent.dependencies) set.add(dep);
		for (const otherId of AGENT_ORDER) if (agents[otherId].dependencies.includes(focusedAgent.id)) set.add(otherId);
		return set;
	}, [
		focusedAgent,
		agents,
		hasHighlight,
		highlightedSet,
		focusedId,
		rosaceMode
	]);
	const handlePointerDown = (e) => {
		if (!svgRef.current) return;
		if (e.target.closest("[data-interactive-node=\"true\"]")) return;
		const rect = svgRef.current.getBoundingClientRect();
		dragState.current = {
			active: true,
			startAngle: pointerAngleDeg(e.clientX, e.clientY, rect),
			startOffset: targetRotation,
			moved: false
		};
		svgRef.current.setPointerCapture(e.pointerId);
	};
	const handlePointerMove = (e) => {
		if (!dragState.current.active || !svgRef.current) return;
		const rect = svgRef.current.getBoundingClientRect();
		const ang = pointerAngleDeg(e.clientX, e.clientY, rect);
		const delta = shortestAngleDelta(dragState.current.startAngle, ang);
		if (Math.abs(delta) > 2) {
			dragState.current.moved = true;
			setDragRotationOffset(dragState.current.startOffset + delta);
		}
	};
	const handlePointerUp = () => {
		dragState.current.active = false;
	};
	const handleWheel = (e) => {
		if (e.ctrlKey || e.metaKey) {
			e.preventDefault();
			setZoom((prev) => Math.max(.88, Math.min(1.45, Number((prev - e.deltaY * .0015).toFixed(2)))));
		}
	};
	const handleKeyDown = (e) => {
		if (e.key === "Escape" && selectedAgentId) {
			onSelectAgent(null);
			return;
		}
		if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
			e.preventDefault();
			const nextIdx = ((selectedAgentId ? agents[selectedAgentId].index : 0) + (e.key === "ArrowRight" ? 1 : -1) + agentCount) % agentCount;
			onSelectAgent(AGENT_ORDER[nextIdx]);
		}
	};
	const selectedAgent = selectedAgentId ? agents[selectedAgentId] : null;
	const textMain = isDark ? "#F5F8FD" : "#0B1320";
	const textMuted = isDark ? "#A5B6CF" : "#4A5B75";
	const labelHalo = isDark ? "#060A12" : "#F6F8FC";
	const ringTrack = isDark ? "rgba(226,232,240,0.09)" : "rgba(15,23,42,0.07)";
	const ringBorder = isDark ? "rgba(226,232,240,0.2)" : "rgba(15,23,42,0.16)";
	const tickMinor = isDark ? "rgba(226,232,240,0.28)" : "rgba(15,23,42,0.24)";
	const tickMajor = isDark ? "rgba(241,245,251,0.84)" : "rgba(11,19,32,0.78)";
	const amber = isDark ? "#FBBF24" : "#C96D07";
	const danger = isDark ? "#FB7185" : "#C92A2A";
	const impactViolet = AIME_COLORS.memoire;
	const liveCyan = isDark ? AIME_COLORS.architecture : "#0E7C6B";
	const needleAngle = minutesToAngle(liveCurrentMinutes % 1440);
	const needleOuter = polarToCartesian(center, center, radii.orbit5Outer - 19, needleAngle);
	const needleInner = polarToCartesian(center, center, radii.orbit4Outer + 3, needleAngle);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: containerRef,
		className: "relative flex h-full w-full flex-col items-center justify-center select-none overflow-hidden",
		onWheel: handleWheel,
		children: [
			fittedPx >= 310 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute right-2 bottom-1.5 z-10 hidden sm:flex flex-col gap-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setZoom((z) => Math.min(1.45, Number((z + .14).toFixed(2)))),
						"aria-label": "Zoom avant sur la rosace",
						className: "aime-surface flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold text-[var(--text-primary)] transition hover:scale-105",
						children: "+"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setZoom(1),
						"aria-label": "Réinitialiser le zoom",
						className: "aime-surface flex h-7 w-7 items-center justify-center rounded-full font-mono text-[9px] text-[var(--text-secondary)] transition hover:scale-105",
						children: Math.round(zoom * 100)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setZoom((z) => Math.max(.88, Number((z - .14).toFixed(2)))),
						"aria-label": "Zoom arrière sur la rosace",
						className: "aime-surface flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold text-[var(--text-primary)] transition hover:scale-105",
						children: "−"
					})
				]
			}),
			(rosaceMode === "impact" || rosaceMode === "jour_j") && fittedPx >= 260 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-none absolute bottom-1.5 left-2 z-10 hidden sm:flex items-center gap-2.5 text-[10px] text-[var(--text-muted)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "inline-block h-0.5 w-3 bg-[#B5A2FF]" }), " Simulé"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "inline-block h-0.5 w-3 bg-[#61E9C8]" }), " Actif"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "inline-block h-0.5 w-3 bg-[#FBBF24]" }), " À vous de choisir"]
					})
				]
			}),
			hoveredEvent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "aime-surface pointer-events-none absolute top-9 left-1/2 z-20 -translate-x-1/2 rounded-full px-3 py-1 text-[11px] text-[var(--text-primary)] whitespace-nowrap",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono aime-tabular font-semibold",
						style: { color: liveCyan },
						children: formatMinutes(hoveredEvent.recalculatedStartMinutes)
					}),
					hoveredEvent.deltaMinutes !== 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "ml-1 font-mono text-[10px] text-[#C96D07] dark:text-[#FBBF24]",
						children: [
							"(prévu ",
							formatMinutes(hoveredEvent.plannedStartMinutes),
							")"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mx-1.5 text-[var(--text-muted)]",
						children: "·"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: hoveredEvent.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mx-1.5 text-[var(--text-muted)]",
						children: "·"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[var(--text-muted)]",
						children: hoveredEvent.zone
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center justify-center transition-[width,height] duration-300 ease-out",
				style: {
					width: `${fittedPx}px`,
					height: `${fittedPx}px`
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					ref: svgRef,
					viewBox: `0 0 ${viewBoxSize} ${viewBoxSize}`,
					className: "aime-svg-interactive h-full w-full touch-none cursor-grab active:cursor-grabbing",
					style: {
						transform: `scale(${zoom})`,
						transition: reducedMotion ? "none" : "transform 260ms cubic-bezier(0.16, 1, 0.3, 1)"
					},
					role: "application",
					tabIndex: 0,
					"aria-label": `Rosace AIME Wedding — mode ${rosaceMode}`,
					onPointerDown: handlePointerDown,
					onPointerMove: handlePointerMove,
					onPointerUp: handlePointerUp,
					onPointerCancel: handlePointerUp,
					onKeyDown: handleKeyDown,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
								id: "aimeGradPrimary",
								x1: "0%",
								y1: "0%",
								x2: "100%",
								y2: "100%",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "0%",
										stopColor: AIME_COLORS.architecture
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "35%",
										stopColor: AIME_COLORS.intelligente
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "70%",
										stopColor: AIME_COLORS.memoire
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "100%",
										stopColor: AIME_COLORS.ensemble
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
								id: "aimeGradPearl",
								x1: "15%",
								y1: "0%",
								x2: "85%",
								y2: "100%",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "0%",
										stopColor: AIME_COLORS.architecture,
										stopOpacity: isDark ? .72 : .85
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "50%",
										stopColor: AIME_COLORS.memoire,
										stopOpacity: isDark ? .62 : .72
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "100%",
										stopColor: AIME_COLORS.ensemble,
										stopOpacity: isDark ? .68 : .82
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
								id: "aimeMetalRim",
								x1: "0%",
								y1: "0%",
								x2: "95%",
								y2: "100%",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "0%",
										stopColor: isDark ? "#d2cec3" : "#fefefe"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "23%",
										stopColor: isDark ? "#716e68" : "#959faa"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "49%",
										stopColor: isDark ? "#383c42" : "#e1e4e6"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "76%",
										stopColor: isDark ? "#a7a297" : "#a9b0ba"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "100%",
										stopColor: isDark ? "#54555a" : "#f5f4f0"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
								id: "aimeCoreFace",
								cx: "44%",
								cy: "28%",
								r: "80%",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
									offset: "0%",
									stopColor: isDark ? "#252934" : "#ffffff"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
									offset: "100%",
									stopColor: isDark ? "#0b0c12" : "#edf0f3"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
								id: "aimeNodeFinish",
								x1: "0%",
								y1: "0%",
								x2: "100%",
								y2: "100%",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
									offset: "0%",
									stopColor: isDark ? "#272c39" : "#FFFFFF"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
									offset: "100%",
									stopColor: isDark ? "#11131c" : "#EDF0F5"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
								id: "aimeCoreGlow",
								cx: "50%",
								cy: "50%",
								r: "50%",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
									offset: "0%",
									stopColor: rosaceMode === "impact" ? AIME_COLORS.memoire : AIME_COLORS.intelligente,
									stopOpacity: isDark ? .16 : .11
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
									offset: "100%",
									stopColor: AIME_COLORS.ensemble,
									stopOpacity: "0"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("filter", {
								id: "aimeSoftGlow",
								x: "-25%",
								y: "-25%",
								width: "150%",
								height: "150%",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("feGaussianBlur", {
									stdDeviation: "3",
									result: "blur"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("feMerge", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("feMergeNode", { in: "blur" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("feMergeNode", { in: "SourceGraphic" })] })]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: center,
							cy: center,
							r: 474,
							fill: "url(#aimeCoreGlow)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
							className: "aime-concentric",
							"aria-hidden": "true",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: center,
									cy: center,
									r: 487,
									fill: "none",
									stroke: "var(--aime-focus-ring)",
									strokeWidth: 2.6
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: center,
									cy: center,
									r: 479,
									fill: "none",
									stroke: "var(--aime-focus-ring)",
									strokeWidth: 1.4,
									opacity: .55
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: center,
									cy: center,
									r: 469,
									fill: "none",
									stroke: "var(--aime-focus-outer)",
									strokeWidth: 9,
									opacity: .5
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
							id: "orbit-5-temporal-crown",
							"data-interactive-node": "true",
							role: "button",
							tabIndex: 0,
							"aria-label": "Couronne horaire 24 heures — ouvrir Jour J Live",
							className: "cursor-pointer aime-svg-interactive",
							opacity: rosaceMode === "agent" ? .68 : 1,
							onClick: (e) => {
								if (e.target.closest("[data-timeline-event=\"true\"]")) return;
								onOpenJourJ?.();
							},
							onKeyDown: (e) => {
								if (e.key === "Enter" || e.key === " ") {
									e.preventDefault();
									onOpenJourJ?.();
								}
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: center,
									cy: center,
									r: (radii.orbit5Inner + radii.orbit5Outer - 18) / 2,
									fill: "none",
									stroke: "transparent",
									strokeWidth: radii.orbit5Outer - 18 - radii.orbit5Inner + 14
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: center,
									cy: center,
									r: radii.orbit5Outer - 18,
									fill: "none",
									stroke: rosaceMode === "jour_j" ? liveCyan : "url(#aimeMetalRim)",
									strokeWidth: rosaceMode === "jour_j" ? 2 : 3.2
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: center,
									cy: center,
									r: radii.orbit5Inner,
									fill: "none",
									stroke: ringBorder,
									strokeWidth: 1.2
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: center,
									cy: center,
									r: (radii.orbit5Inner + radii.orbit5Outer - 18) / 2,
									fill: "none",
									stroke: ringTrack,
									strokeWidth: radii.orbit5Outer - 18 - radii.orbit5Inner
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
									className: "aime-concentric",
									"aria-hidden": "true",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
											cx: center,
											cy: center,
											r: radii.orbit5Outer - 8,
											fill: "none",
											stroke: "var(--aime-focus-ring)",
											strokeWidth: 2.6
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
											cx: center,
											cy: center,
											r: radii.orbit5Inner + 6,
											fill: "none",
											stroke: "var(--aime-focus-ring)",
											strokeWidth: 2,
											opacity: .75
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
											cx: center,
											cy: center,
											r: (radii.orbit5Inner + radii.orbit5Outer - 18) / 2,
											fill: "none",
											stroke: "var(--aime-focus-outer)",
											strokeWidth: radii.orbit5Outer - 18 - radii.orbit5Inner + 6,
											opacity: .42
										})
									]
								}),
								ticks.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: t.x1,
									y1: t.y1,
									x2: t.x2,
									y2: t.y2,
									stroke: t.isQuarterDay ? tickMajor : t.isHour ? textMuted : tickMinor,
									strokeWidth: t.isQuarterDay ? 2.4 : t.isHour ? 1.5 : .9,
									strokeLinecap: "round"
								}), t.label && t.labelPos && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x: t.labelPos.x,
									y: t.labelPos.y + 5,
									textAnchor: "middle",
									fill: textMain,
									fontSize: crownLabelFont,
									fontWeight: "600",
									fontFamily: "JetBrains Mono, monospace",
									opacity: isDark ? .9 : .85,
									children: t.label
								})] }, t.index)),
								temporalEvents.map((ev) => {
									const pStart = minutesToAngle(ev.plannedStartMinutes % 1440);
									const pEnd = minutesToAngle((ev.plannedStartMinutes + Math.max(22, ev.plannedDurationMinutes)) % 1440);
									const rStart = minutesToAngle(ev.recalculatedStartMinutes % 1440);
									const rEnd = minutesToAngle((ev.recalculatedStartMinutes + Math.max(22, ev.recalculatedDurationMinutes)) % 1440);
									const shifted = ev.deltaMinutes !== 0 || ev.recalculatedDurationMinutes !== ev.plannedDurationMinutes;
									const mid = polarToCartesian(center, center, radii.orbit5Inner + 9, (rStart + rEnd) / 2);
									const evColor = ev.status === "conflict" ? danger : ev.status === "delayed" || ev.status === "compressed" ? amber : ev.status === "active" ? liveCyan : agents[ev.ownerAgent]?.color ?? AIME_COLORS.architecture;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
										"data-interactive-node": "true",
										"data-timeline-event": "true",
										className: "aime-svg-interactive cursor-pointer",
										onMouseEnter: () => setHoveredEvent(ev),
										onMouseLeave: () => setHoveredEvent(null),
										onClick: (e) => {
											e.stopPropagation();
											const raw = wedding.timeline.find((t) => t.id === ev.id);
											if (raw) onSelectTimelineEvent?.(raw);
										},
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
												className: "aime-concentric",
												"aria-hidden": "true",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
														cx: mid.x,
														cy: mid.y,
														r: 11,
														fill: "none",
														stroke: "var(--aime-focus-ring)",
														strokeWidth: 2.4
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
														cx: mid.x,
														cy: mid.y,
														r: 7,
														fill: "none",
														stroke: "var(--aime-focus-ring)",
														strokeWidth: 1.4,
														opacity: .7
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
														cx: mid.x,
														cy: mid.y,
														r: 15,
														fill: "none",
														stroke: "var(--aime-focus-outer)",
														strokeWidth: 5,
														opacity: .45
													})
												]
											}),
											shifted && pEnd > pStart && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												d: describeArc(center, center, radii.orbit5Inner + 4, pStart, pEnd),
												fill: "none",
												stroke: textMuted,
												strokeWidth: 3.5,
												strokeDasharray: "4 4",
												opacity: .55
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												d: describeArc(center, center, radii.orbit5Inner + 9, rStart, rEnd > rStart ? rEnd : rEnd + 360),
												fill: "none",
												stroke: evColor,
												strokeWidth: rosaceMode === "jour_j" ? 9.5 : 7,
												strokeLinecap: "round",
												opacity: ev.status === "done" ? .42 : .94
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
												cx: mid.x,
												cy: mid.y,
												r: ev.fixed ? 5 : 4,
												fill: ev.fixed ? evColor : isDark ? "#060A12" : "#FFFFFF",
												stroke: evColor,
												strokeWidth: 2
											})
										]
									}, ev.id);
								}),
								(rosaceMode === "jour_j" || liveRunning) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
									filter: "url(#aimeSoftGlow)",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
										x1: needleInner.x,
										y1: needleInner.y,
										x2: needleOuter.x,
										y2: needleOuter.y,
										stroke: liveCyan,
										strokeWidth: 3.5,
										strokeLinecap: "round"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: needleOuter.x,
										cy: needleOuter.y,
										r: 6.5,
										fill: "#FFFFFF",
										stroke: liveCyan,
										strokeWidth: 2.5
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
							className: "aime-transition-rotate",
							style: {
								transform: `rotate(${targetRotation}deg)`,
								transformOrigin: `${center}px ${center}px`
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: center,
									cy: center,
									r: radii.orbit4Outer,
									fill: "none",
									stroke: ringBorder,
									strokeWidth: 1.1
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: center,
									cy: center,
									r: radii.orbit4Inner,
									fill: "none",
									stroke: ringBorder,
									strokeWidth: 1.1
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
									id: "orbit-3-agent-activity",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: center,
										cy: center,
										r: (radii.orbit3Inner + radii.orbit3Outer) / 2,
										fill: "none",
										stroke: ringTrack,
										strokeWidth: radii.orbit3Outer - radii.orbit3Inner
									}), AGENT_ORDER.map((id) => {
										const agent = agents[id];
										const centerAng = agentIndexToAngle(agent.index, agentCount);
										const sectorStart = centerAng - 13.5;
										const sectorEnd = centerAng + 13.5;
										const fullSweep = sectorEnd - sectorStart;
										const progressSweep = Math.max(2.5, agent.progress / 100 * fullSweep);
										const isRelated = rosaceMode === "global" && !focusedId && !hasHighlight ? true : relatedSet.has(id);
										const isSelected = selectedAgentId === id;
										const isMobilized = highlightedSet.has(id);
										const twinPos = rosaceMode === "impact" && twinSummary?.positiveAgents.includes(id);
										const twinNeg = rosaceMode === "impact" && twinSummary?.negativeAgents.includes(id);
										const twinDec = rosaceMode === "impact" && twinSummary?.decisionAgents.includes(id);
										const stateColor = rosaceMode === "impact" && isMobilized ? twinNeg ? danger : twinDec ? amber : twinPos ? liveCyan : impactViolet : agent.state === "conflict" ? danger : agent.state === "needs_human" ? amber : agent.color;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
											opacity: isRelated ? 1 : .28,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
													d: describeAnnularSector(center, center, radii.orbit3Inner, radii.orbit3Outer, sectorStart, sectorEnd),
													fill: isDark ? "rgba(226,232,240,0.06)" : "rgba(15,23,42,0.05)",
													stroke: isSelected || isMobilized ? stateColor : "transparent",
													strokeWidth: isSelected || isMobilized ? 2.2 : 0
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
													d: describeAnnularSector(center, center, radii.orbit3Inner + 4, radii.orbit3Outer - 4, sectorStart + 1.2, sectorStart + progressSweep - 1.2),
													fill: stateColor,
													opacity: isSelected || isMobilized ? 1 : agent.state === "completed" ? .94 : .8,
													className: agent.state === "processing" ? "aime-breath" : void 0
												}),
												(agent.state === "needs_human" || agent.state === "conflict" || isMobilized) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
													d: describeArc(center, center, radii.orbit3Outer + 5, sectorStart, sectorEnd),
													fill: "none",
													stroke: rosaceMode === "impact" && isMobilized ? impactViolet : agent.state === "conflict" ? danger : amber,
													strokeWidth: 4.5,
													strokeLinecap: "round",
													filter: "url(#aimeSoftGlow)"
												})
											]
										}, id);
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
									id: "orbit-2-neural-links",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
											cx: center,
											cy: center,
											r: radii.orbit2Outer,
											fill: "none",
											stroke: ringBorder,
											strokeWidth: 1.1
										}),
										contextualEdges.map((edge) => {
											const strokeColor = edge.kind === "simulated_impact" ? impactViolet : edge.kind === "decision" ? amber : edge.kind === "active_mission" ? liveCyan : ringBorder;
											const strokeWidth = edge.kind === "active_mission" ? 3.4 : edge.kind === "simulated_impact" ? 3 : edge.kind === "decision" ? 2.8 : 1.8;
											const dash = edge.kind === "simulated_impact" ? "7 5" : edge.kind === "active_mission" ? "8 5" : void 0;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												d: edge.path,
												fill: "none",
												stroke: strokeColor,
												strokeWidth,
												strokeDasharray: dash,
												opacity: edge.kind === "dependency" ? .72 : .96,
												className: (edge.kind === "active_mission" || edge.kind === "simulated_impact") && !reducedMotion ? "aime-dash-flow" : void 0
											}, edge.key);
										}),
										pulses.map((pulse) => {
											const fromA = agentIndexToAngle(agents[pulse.from].index, agentCount);
											const toA = agentIndexToAngle(agents[pulse.to].index, agentCount);
											const path = describeNeuralCurve(center, center, radii.orbit2Outer - 2, fromA, toA, .42);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
												filter: "url(#aimeSoftGlow)",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
													d: path,
													fill: "none",
													stroke: pulse.color,
													strokeWidth: 3.6,
													opacity: .94
												}), !reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
													r: 7,
													fill: "#FFFFFF",
													stroke: pulse.color,
													strokeWidth: 2.5,
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("animateMotion", {
														dur: "1.15s",
														repeatCount: "1",
														fill: "freeze",
														path
													})
												})]
											}, pulse.id);
										}),
										rosaceMode === "global" && !selectedAgentId && convergence.convergingAgents.map((agentId) => {
											const a = agents[agentId];
											const ang = agentIndexToAngle(a.index, agentCount);
											const outer = polarToCartesian(center, center, radii.orbit4Node - 30, ang);
											const inner = polarToCartesian(center, center, radii.coreInner + 6, ang);
											const rayColor = a.state === "conflict" ? danger : amber;
											const rayPath = `M ${outer.x} ${outer.y} L ${inner.x} ${inner.y}`;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
												opacity: .85,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
													d: rayPath,
													fill: "none",
													stroke: rayColor,
													strokeWidth: 2.2,
													strokeDasharray: "6 6",
													className: !reducedMotion ? "aime-dash-flow" : void 0
												}), !reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
													r: 4.2,
													fill: rayColor,
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("animateMotion", {
														dur: "2.6s",
														repeatCount: "indefinite",
														path: rayPath
													})
												})]
											}, `conv-${agentId}`);
										}),
										compositionMode && compositionAgents.map((agentId) => {
											const a = agents[agentId];
											const ang = agentIndexToAngle(a.index, agentCount);
											const outer = polarToCartesian(center, center, radii.orbit4Node - 28, ang);
											const inner = polarToCartesian(center, center, radii.coreInner + 4, ang);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
												x1: outer.x,
												y1: outer.y,
												x2: inner.x,
												y2: inner.y,
												stroke: "url(#aimeGradPrimary)",
												strokeWidth: 3.4,
												strokeLinecap: "round",
												opacity: .95
											}, `comp-${agentId}`);
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
									id: "orbit-1-info-flow",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
											cx: center,
											cy: center,
											r: (radii.orbit1Inner + radii.orbit1Outer) / 2,
											fill: "none",
											stroke: ringTrack,
											strokeWidth: radii.orbit1Outer - radii.orbit1Inner
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
											cx: center,
											cy: center,
											r: (radii.orbit1Inner + radii.orbit1Outer) / 2,
											fill: "none",
											stroke: rosaceMode === "impact" ? impactViolet : "url(#aimeGradPrimary)",
											strokeWidth: activePhase || hasHighlight || liveRunning ? 5.8 : 3.6,
											strokeDasharray: "38 20 14 24",
											opacity: activePhase || hasHighlight || liveRunning ? 1 : .65,
											className: (activePhase || hasHighlight || liveRunning) && !reducedMotion ? "aime-dash-flow" : void 0
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
											cx: center,
											cy: center,
											r: radii.orbit1Inner,
											fill: "none",
											stroke: ringBorder,
											strokeWidth: 1.1
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
									id: "orbit-4-agent-nodes",
									children: AGENT_ORDER.map((id) => {
										const agent = agents[id];
										const ang = agentIndexToAngle(agent.index, agentCount);
										const pos = polarToCartesian(center, center, radii.orbit4Node, ang);
										const isSelected = selectedAgentId === id;
										const isMobilized = highlightedSet.has(id);
										const isRelated = rosaceMode === "global" && !focusedId && !hasHighlight ? true : relatedSet.has(id);
										const stateMeta = AGENT_STATE_META[agent.state];
										const twinPos = rosaceMode === "impact" && twinSummary?.positiveAgents.includes(id);
										const twinNeg = rosaceMode === "impact" && twinSummary?.negativeAgents.includes(id);
										const twinDec = rosaceMode === "impact" && twinSummary?.decisionAgents.includes(id);
										const nodeColor = rosaceMode === "impact" && isMobilized ? twinNeg ? danger : twinDec ? amber : twinPos ? liveCyan : impactViolet : agent.state === "conflict" ? danger : agent.state === "needs_human" ? amber : isMobilized ? AIME_COLORS.intelligente : agent.color;
										const rBody = isSelected ? nodeSelectedR : nodeBaseR;
										const iconSz = isSelected ? iconSelectedSize : iconBaseSize;
										const worldAngle = (ang + targetRotation) * Math.PI / 180;
										const labelDirection = Math.sin(worldAngle) < -.15 ? -1 : 1;
										const lx = 0;
										const ly = labelDirection * (rBody + 10 + outerLabelFont / 2);
										const badgeX = rBody * .64;
										const badgeY = -labelDirection * rBody * .64;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
											"data-interactive-node": "true",
											role: "button",
											tabIndex: 0,
											"aria-label": `${agent.name} — ${stateMeta.label} — ${agent.summaryMetric} ${agent.summaryLabel}`,
											className: "cursor-pointer aime-svg-interactive",
											opacity: isRelated ? 1 : .36,
											transform: `translate(${pos.x}, ${pos.y}) rotate(${-targetRotation})`,
											style: { transition: reducedMotion ? "none" : "transform 640ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease" },
											onClick: () => onSelectAgent(isSelected ? null : id),
											onMouseEnter: () => setHoveredAgentId(id),
											onMouseLeave: () => setHoveredAgentId(null),
											onKeyDown: (e) => {
												if (e.key === "Enter" || e.key === " ") {
													e.preventDefault();
													onSelectAgent(isSelected ? null : id);
												}
											},
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
													r: touchHitboxR,
													fill: "transparent"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
													className: "aime-concentric",
													"aria-hidden": "true",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
															r: rBody + 10,
															fill: "none",
															stroke: "var(--aime-focus-ring)",
															strokeWidth: 2.6
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
															r: rBody + 6,
															fill: "none",
															stroke: "var(--aime-focus-ring)",
															strokeWidth: 1.5,
															opacity: .7
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
															r: rBody + 14,
															fill: "none",
															stroke: "var(--aime-focus-outer)",
															strokeWidth: 6,
															opacity: .5
														})
													]
												}),
												(agent.state === "processing" || isMobilized) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
													r: rBody + 8,
													fill: "none",
													stroke: nodeColor,
													strokeWidth: 2.5,
													className: "aime-pulse"
												}),
												(agent.state === "needs_human" || agent.state === "conflict") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
													r: rBody + 6,
													fill: "none",
													stroke: nodeColor,
													strokeWidth: 2.8,
													strokeDasharray: agent.state === "conflict" ? "6 3" : void 0
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
													r: rBody,
													fill: "url(#aimeNodeFinish)",
													stroke: isSelected || isMobilized || hoveredAgentId === id ? nodeColor : "url(#aimeMetalRim)",
													strokeWidth: isSelected || isMobilized ? nodeStrokeBase + 1.4 : nodeStrokeBase + 1
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
													r: rBody - 5.5,
													fill: "none",
													stroke: nodeColor,
													strokeWidth: 1.8,
													opacity: isSelected || isMobilized ? .78 : .34
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
													transform: `translate(${-iconSz / 2}, ${-iconSz / 2})`,
													style: { color: isDark ? "#F5F8FD" : "#0B1320" },
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentIcon, {
														id,
														size: iconSz,
														strokeWidth: isSelected ? 2.25 : 2.1
													})
												}),
												compositionMode && compositionAgents.includes(id) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
													transform: `translate(${-rBody * .72}, ${-rBody * .72})`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
														r: 12,
														fill: "url(#aimeGradPrimary)",
														stroke: isDark ? "#060A12" : "#FFFFFF",
														strokeWidth: 1.8
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
														y: 4.2,
														textAnchor: "middle",
														fill: "#060A12",
														fontSize: "12",
														fontWeight: "700",
														className: "aime-tabular",
														children: compositionAgents.indexOf(id) + 1
													})]
												}),
												(agent.state === "needs_human" || agent.state === "conflict" || agent.state === "completed") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
													transform: `translate(${badgeX}, ${badgeY})`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
														r: 9.5,
														fill: nodeColor,
														stroke: isDark ? "#060A12" : "#FFFFFF",
														strokeWidth: 1.6
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
														y: 3.6,
														textAnchor: "middle",
														fill: "#060A12",
														fontSize: "10.5",
														fontWeight: "700",
														children: stateMeta.symbol
													})]
												}),
												showOuterLabels && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
													x: lx,
													y: ly + 4.5,
													textAnchor: "middle",
													fill: textMain,
													fontSize: isSelected || isMobilized ? outerLabelFont + 1.5 : outerLabelFont,
													fontWeight: isSelected || isMobilized ? "700" : "600",
													stroke: labelHalo,
													strokeWidth: 1.6,
													strokeLinejoin: "round",
													paintOrder: "stroke",
													className: "pointer-events-none",
													children: {
														planning: "Calendrier",
														placement: "Tables",
														communication: "Messages"
													}[id] || agent.shortName
												})
											]
										}, id);
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
							id: "aime-center-core",
							"data-interactive-node": "true",
							role: "button",
							tabIndex: 0,
							"aria-label": rosaceMode === "agent" && selectedAgent ? `Revenir à la rosace globale depuis ${selectedAgent.name}` : rosaceMode === "jour_j" ? `Jour J Live ${liveClock.clockLabel} — ouvrir le panneau temporel` : `${convergence.headline} — ouvrir le centre intelligent`,
							className: "cursor-pointer aime-svg-interactive",
							onClick: () => {
								if (rosaceMode === "jour_j") onOpenJourJ?.();
								else if (selectedAgentId) onSelectAgent(null);
								else onOpenConvergence?.();
							},
							onKeyDown: (e) => {
								if (e.key === "Enter" || e.key === " ") {
									e.preventDefault();
									if (rosaceMode === "jour_j") onOpenJourJ?.();
									else if (selectedAgentId) onSelectAgent(null);
									else onOpenConvergence?.();
								}
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
								className: "aime-concentric",
								"aria-hidden": "true",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: center,
										cy: center,
										r: radii.coreInner + 12,
										fill: "none",
										stroke: "var(--aime-focus-ring)",
										strokeWidth: 2.6
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: center,
										cy: center,
										r: radii.coreInner + 6,
										fill: "none",
										stroke: "var(--aime-focus-ring)",
										strokeWidth: 1.4,
										opacity: .7
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: center,
										cy: center,
										r: radii.coreInner + 18,
										fill: "none",
										stroke: "var(--aime-focus-outer)",
										strokeWidth: 7,
										opacity: .45
									})
								]
							}), rosaceMode === "agent" && selectedAgent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpecializedInstrument, {
								agent: selectedAgent,
								wedding,
								cx: center,
								cy: center,
								radius: 208,
								isDark,
								selectedElementId: selectedInstrumentElement,
								onSelectElement: onSelectInstrumentElement
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: center,
									cy: center,
									r: radii.coreInner + 8,
									fill: "none",
									stroke: "url(#aimeMetalRim)",
									strokeWidth: 8
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: center,
									cy: center,
									r: radii.coreInner + 3,
									fill: "url(#aimeCoreFace)",
									stroke: rosaceMode === "impact" ? impactViolet : rosaceMode === "jour_j" ? liveClock.conflictCount > 0 ? danger : liveCyan : convergence.overallHealth === "critical" ? danger : convergence.overallHealth === "attention" ? amber : "url(#aimeGradPrimary)",
									strokeWidth: rosaceMode === "global" && convergence.overallHealth === "calm" ? 1.8 : 2.8
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
									className: (activePhase || liveRunning) && !reducedMotion ? "aime-breath" : void 0,
									children: wovenCircles.map((circle) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: circle.cx,
										cy: circle.cy,
										r: circle.r,
										fill: "none",
										stroke: rosaceMode === "impact" ? impactViolet : "url(#aimeGradPearl)",
										strokeWidth: isDark ? 1.05 : 1.15,
										opacity: isDark ? .5 : .56
									}, circle.index))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: center,
									cy: center,
									r: 66,
									fill: isDark ? "rgba(6,10,18,0.95)" : "rgba(255,255,255,0.97)",
									stroke: rosaceMode === "impact" ? impactViolet : rosaceMode === "jour_j" ? liveCyan : convergence.overallHealth === "critical" ? danger : convergence.overallHealth === "attention" ? amber : ringBorder,
									strokeWidth: 2
								}),
								compositionMode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: center,
										y: center - 10,
										textAnchor: "middle",
										fill: textMain,
										fontSize: centerPrimaryFont,
										fontWeight: "700",
										className: "aime-tabular",
										children: compositionAgents.length
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: center,
										y: center + 14,
										textAnchor: "middle",
										fill: textMain,
										fontSize: centerTitleFont,
										fontWeight: "600",
										children: "Formule"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: center,
										y: center + 30,
										textAnchor: "middle",
										fill: textMuted,
										fontSize: centerSubFont,
										children: "touchez les agents"
									})
								] }) : rosaceMode === "jour_j" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: center,
										y: center - 20,
										textAnchor: "middle",
										fill: textMuted,
										fontSize: centerSubFont,
										fontWeight: "600",
										children: weatherRain ? "JOUR J · PLUIE" : "JOUR J · SIMULÉ"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: center,
										y: center + 3,
										textAnchor: "middle",
										fill: liveClock.conflictCount > 0 ? danger : liveCyan,
										fontSize: centerPrimaryFont - 2,
										fontWeight: "700",
										fontFamily: "JetBrains Mono, monospace",
										className: "aime-tabular",
										children: liveClock.clockLabel
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: center,
										y: center + 21,
										textAnchor: "middle",
										fill: textMain,
										fontSize: centerSubFont + 1,
										fontWeight: "600",
										children: liveClock.next ? `Suiv. ${liveClock.remainingToNextLabel}` : `Reste ${liveClock.remainingDayLabel}`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: center,
										y: center + 36,
										textAnchor: "middle",
										fill: textMuted,
										fontSize: centerSubFont - .5,
										children: liveClock.active ? liveClock.active.title.slice(0, 18) : liveClock.next?.title.slice(0, 18) ?? "Programme terminé"
									})
								] }) : rosaceMode === "impact" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: center,
										y: center - 20,
										textAnchor: "middle",
										fill: textMuted,
										fontSize: centerSubFont,
										fontWeight: "600",
										children: twinSummary ? twinSummary.badgeLabel ?? "JUMEAU NUMÉRIQUE" : "MODE IMPACT"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: center,
										y: center + 3,
										textAnchor: "middle",
										fill: twinSummary && twinSummary.conflictCount > 0 ? danger : impactViolet,
										fontSize: twinSummary && twinSummary.primaryValue.length > 7 ? Math.max(15, centerPrimaryFont - 9) : centerPrimaryFont - 3,
										fontWeight: "700",
										className: "aime-tabular",
										children: twinSummary ? twinSummary.primaryValue : highlightedAgentIds.length
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: center,
										y: center + 21,
										textAnchor: "middle",
										fill: textMain,
										fontSize: centerSubFont + .8,
										fontWeight: "600",
										children: twinSummary ? twinSummary.subtitle : "impactés"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: center,
										y: center + 36,
										textAnchor: "middle",
										fill: textMuted,
										fontSize: centerSubFont - .6,
										children: twinSummary ? `+${twinSummary.positiveAgents.length} / −${twinSummary.negativeAgents.length} / ${twinSummary.decisionAgents.length} déc.` : "simulation sans effet"
									})
								] }) : convergence.overallHealth === "calm" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: center,
										y: center - 12,
										textAnchor: "middle",
										fill: textMain,
										fontSize: 18 + compactRatio * 4,
										fontWeight: "700",
										letterSpacing: "0.1em",
										children: "AIME"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: center,
										y: center + 8,
										textAnchor: "middle",
										fill: liveCyan,
										fontSize: centerSubFont + 1.2,
										fontWeight: "600",
										children: "Tout est sous"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: center,
										y: center + 21,
										textAnchor: "middle",
										fill: liveCyan,
										fontSize: centerSubFont + 1.2,
										fontWeight: "600",
										children: "contrôle"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
										x: center,
										y: center + 36,
										textAnchor: "middle",
										fill: textMuted,
										fontSize: centerSubFont - .4,
										children: [convergence.predictiveAlerts.length, " prévision(s)"]
									})
								] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: center,
										y: center - 13,
										textAnchor: "middle",
										fill: convergence.overallHealth === "critical" ? danger : amber,
										fontSize: centerPrimaryFont,
										fontWeight: "700",
										className: "aime-tabular",
										children: convergence.decisionsCount + convergence.conflictsCount
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: center,
										y: center + 8,
										textAnchor: "middle",
										fill: textMain,
										fontSize: centerTitleFont,
										fontWeight: "600",
										children: convergence.conflictsCount > 0 ? "points à voir" : convergence.decisionsCount > 1 ? "décisions" : "décision"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: center,
										y: center + 25,
										textAnchor: "middle",
										fill: textMuted,
										fontSize: centerSubFont,
										fontFamily: "JetBrains Mono, monospace",
										children: convergence.nextDeadline ?? `${convergence.missionsCount} tâches`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: center,
										y: center + 39,
										textAnchor: "middle",
										fill: textMuted,
										fontSize: centerSubFont - .5,
										children: "Voir les priorités"
									})
								] })
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
							points: `${center - 6},10 ${center + 6},10 ${center},22`,
							fill: selectedAgent ? selectedAgent.color : "url(#aimeGradPrimary)"
						})
					]
				})
			})
		]
	});
}
/**
* Non-overlapping contextual panel rendered strictly inside Zone 2 below (or beside)
* the always-visible Rosace. Uses plain, human-friendly tabs: Aperçu, Actions, Ce qui a été fait.
*/
function ContextPanel({ agent, allAgents, wedding, validations, activeTab, isExpandedDetail, onTabChange, onToggleExpandDetail, onClose, onSelectAgent, onToggleGuestRsvp, onShiftTimelineEvent, onToggleVendorStatus, onToggleContractStatus, onResolveValidation, onUpdatePermission, onAddSimulatedContribution, selectedElementId = null }) {
	const [guestFilter, setGuestFilter] = (0, import_react.useState)("all");
	const [showAdvanced, setShowAdvanced] = (0, import_react.useState)(false);
	const [guestLimit, setGuestLimit] = (0, import_react.useState)(20);
	const meta = AGENT_STATE_META[agent.state];
	const explicitMetric = computeExplicitAgentMetric(agent.id, wedding);
	const metricLabel = {
		planning: "Moments confirmés",
		invites: "Réponses reçues",
		placement: "Invités placés",
		budget: "Budget utilisé",
		cagnotte: "Objectif atteint",
		prestataires: "Prestataires confirmés",
		contrats: "Contrats signés",
		logistique: "Préparatifs prêts",
		musique: "Musique prévue",
		communication: "Messages envoyés",
		souvenirs: "Souvenirs conservés",
		securite: "Vérifications faites"
	}[agent.id] ?? explicitMetric.label;
	const title = {
		planning: "Calendrier",
		placement: "Tables",
		communication: "Messages"
	}[agent.id] ?? agent.name;
	const agentValidations = validations.filter((v) => v.agentId === agent.id && v.status === "pending");
	const renderOverviewData = () => {
		switch (agent.id) {
			case "planning": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-[var(--border-subtle)]",
				children: wedding.timeline.map((ev) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2 py-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-sm font-medium text-[var(--text-primary)]",
							children: ev.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-[var(--text-muted)] aime-tabular",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono",
									children: formatMinutes(ev.startMinutes)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: " · "
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [ev.durationMinutes, " min"] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: " · "
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ev.zone }),
								ev.status === "shifted" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[#C96D07] dark:text-[#FBBF24]",
									children: " · Décalé"
								})
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onShiftTimelineEvent(ev.id, 15),
						className: "min-h-[36px] shrink-0 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap",
						children: "+15 min"
					})]
				}, ev.id))
			});
			case "invites": {
				const stats = computeGuestStats(wedding);
				const baseFiltered = wedding.guests.filter((g) => guestFilter === "all" ? true : g.rsvp === guestFilter);
				const selectedGuest = selectedElementId ? wedding.guests.find((g) => g.id === selectedElementId) : void 0;
				const filtered = selectedGuest && !baseFiltered.slice(0, guestLimit).some((g) => g.id === selectedGuest.id) ? [selectedGuest, ...baseFiltered.slice(0, guestLimit - 1)] : baseFiltered.slice(0, guestLimit);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "aime-inspector-label",
							children: "Les réponses"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "aime-inspector-counts",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: stats.confirmed }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Oui" })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: stats.pending }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "En attente" })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: stats.declined }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Non" })] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "aime-inspector-label",
							children: "Liste des invités"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "aime-inspector-segment flex items-center gap-1 rounded-lg p-1",
							children: [
								"all",
								"confirmed",
								"pending",
								"declined"
							].map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setGuestFilter(f);
									setGuestLimit(20);
								},
								"aria-pressed": guestFilter === f,
								className: `flex-1 min-h-[32px] rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${guestFilter === f ? "bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`,
								children: f === "all" ? "Tous" : f === "confirmed" ? "Oui" : f === "pending" ? "Attente" : "Non"
							}, f))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "divide-y divide-[var(--border-subtle)]",
							children: [filtered.map((g) => {
								const isSel = selectedElementId === g.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `aime-inspector-guest flex items-center justify-between gap-2 py-2 px-1.5 rounded-lg transition ${isSel ? "bg-[#61E9C8]/12 ring-1 ring-[#61E9C8]/40" : ""}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "truncate text-sm font-medium text-[var(--text-primary)]",
											children: g.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-[var(--text-muted)]",
											children: [
												g.group,
												" · ",
												g.dietary
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => onToggleGuestRsvp(g.id),
										className: "min-h-[36px] shrink-0 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap",
										children: g.rsvp === "confirmed" ? "Oui" : g.rsvp === "pending" ? "En attente" : "Non"
									})]
								}, g.id);
							}), filtered.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "py-3 text-xs text-[var(--text-secondary)]",
								children: "Aucun invité dans cette liste."
							})]
						}),
						baseFiltered.length > guestLimit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "aime-inspector-more",
							onClick: () => setGuestLimit((n) => n + 20),
							children: [
								"Voir les invités suivants (",
								baseFiltered.length - guestLimit,
								")"
							]
						})
					]
				});
			}
			case "placement": {
				const tables = computeTableStats(wedding);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y divide-[var(--border-subtle)]",
					children: tables.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3 py-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium text-[var(--text-primary)]",
								children: t.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-[var(--text-muted)] aime-tabular",
								children: [
									t.occupied,
									"/",
									t.capacity,
									" places occupées · ",
									t.free,
									" libre(s)"
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono text-xs font-medium text-[var(--text-secondary)] aime-tabular",
							children: [Math.round(t.occupied / t.capacity * 100), "%"]
						})]
					}, t.id))
				});
			}
			case "budget": {
				const totals = computeBudgetTotals(wedding);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-3 gap-2 border-b border-[var(--border-subtle)] pb-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-[var(--text-muted)]",
								children: "Enveloppe"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold text-[var(--text-primary)] aime-tabular",
								children: formatEur(totals.cap)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-[var(--text-muted)]",
								children: "Engagé"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold text-[var(--text-primary)] aime-tabular",
								children: formatEur(totals.actual)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-[var(--text-muted)]",
								children: "Reste"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `text-sm font-semibold aime-tabular ${totals.overBudget ? "text-[#C92A2A] dark:text-[#FB7185]" : "text-[#0E7C6B] dark:text-[#61E9C8]"}`,
								children: formatEur(totals.remaining)
							})] })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-[var(--border-subtle)]",
						children: wedding.budget.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-sm font-medium text-[var(--text-primary)]",
									children: line.category
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-[var(--text-muted)]",
									children: [
										line.vendor,
										" · réglé ",
										formatEur(line.paid)
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "shrink-0 text-right aime-tabular",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium text-[var(--text-primary)]",
									children: formatEur(line.actual)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-[var(--text-muted)]",
									children: ["prévu ", formatEur(line.planned)]
								})]
							})]
						}, line.id))
					})]
				});
			}
			case "cagnotte": {
				const totals = computeCagnotteTotals(wedding);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-baseline justify-between border-b border-[var(--border-subtle)] pb-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-[var(--text-muted)]",
								children: "Confirmé (simulé)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-lg font-semibold text-[var(--text-primary)] aime-tabular",
								children: formatEur(totals.confirmed)
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-[var(--text-secondary)] aime-tabular",
								children: [
									totals.progress,
									"% · cible ",
									formatEur(totals.target)
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-[var(--border-subtle)]",
							children: wedding.contributions.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 py-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-sm font-medium text-[var(--text-primary)]",
										children: c.contributor
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-[var(--text-muted)]",
										children: [
											c.purpose,
											" · ",
											c.dateLabel,
											" · ",
											c.status === "confirmed" ? "Confirmée" : "Promise"
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "shrink-0 font-mono text-sm font-medium text-[var(--text-primary)] aime-tabular",
									children: formatEur(c.amount)
								})]
							}, c.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onAddSimulatedContribution,
							className: "min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)]",
							children: "Simuler une contribution (+500 €)"
						})
					]
				});
			}
			case "prestataires": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-[var(--border-subtle)]",
				children: wedding.vendors.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2 py-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-sm font-medium text-[var(--text-primary)]",
							children: v.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-[var(--text-muted)]",
							children: [
								v.specialty,
								" · ",
								v.contact,
								v.delayMinutes > 0 && ` · +${v.delayMinutes} min`
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onToggleVendorStatus(v.id),
						className: "min-h-[36px] shrink-0 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] whitespace-nowrap",
						children: v.status === "confirmed" ? "Confirmé" : v.status === "delayed" ? "En retard" : "En attente"
					})]
				}, v.id))
			});
			case "contrats": {
				const totals = computeContractTotals(wedding);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-[var(--text-secondary)] aime-tabular",
						children: [
							totals.signed,
							"/",
							totals.total,
							" signés · ",
							formatEur(totals.amountDue),
							" d’échéances restantes"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-[var(--border-subtle)]",
						children: wedding.contracts.map((doc) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-sm font-medium text-[var(--text-primary)]",
									children: doc.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-[var(--text-muted)] aime-tabular",
									children: [
										doc.dueDate,
										" · ",
										formatEur(doc.amountDue)
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onToggleContractStatus(doc.id),
								className: "min-h-[36px] shrink-0 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] whitespace-nowrap",
								children: doc.status === "signed" ? "Signé" : doc.status === "due_soon" ? "Échéance" : "À signer"
							})]
						}, doc.id))
					})]
				});
			}
			case "logistique": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-[var(--border-subtle)]",
				children: wedding.logistics.map((leg) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-baseline justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-[var(--text-primary)]",
							children: leg.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-xs text-[var(--text-secondary)] aime-tabular",
							children: formatMinutes(leg.timeMinutes)
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-0.5 text-xs text-[var(--text-muted)]",
						children: [
							leg.from,
							" → ",
							leg.to,
							" · ",
							leg.dependency,
							leg.status === "alert" && " · Attention"
						]
					})]
				}, leg.id))
			});
			case "musique": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-[var(--border-subtle)]",
				children: wedding.music.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2 py-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-sm font-medium text-[var(--text-primary)]",
							children: m.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-[var(--text-muted)] aime-tabular",
							children: [
								m.moment,
								" · ",
								formatMinutes(m.startMinutes),
								" · ",
								m.durationMinutes,
								" min · ",
								m.performer
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "shrink-0 font-mono text-xs text-[var(--text-secondary)] aime-tabular",
						children: [m.energy, "/5"]
					})]
				}, m.id))
			});
			case "communication": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-[var(--border-subtle)]",
				children: wedding.messages.map((msg) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-baseline justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium text-[var(--text-primary)]",
								children: msg.subject
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "shrink-0 text-[11px] font-medium text-[var(--text-muted)]",
								children: msg.status === "sent" ? "Simulé envoyé" : "À valider"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-0.5 text-xs text-[var(--text-muted)]",
							children: [
								msg.recipient,
								" · ",
								msg.channel.toUpperCase()
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs leading-relaxed text-[var(--text-secondary)]",
							children: msg.body
						})
					]
				}, msg.id))
			});
			case "souvenirs": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-[var(--border-subtle)]",
				children: wedding.memories.map((mem) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium text-[var(--text-primary)]",
						children: mem.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-[var(--text-muted)]",
						children: [
							mem.type,
							" · ",
							mem.author,
							" · ",
							mem.dateLabel
						]
					})]
				}, mem.id))
			});
			case "securite": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-[var(--border-subtle)]",
				children: wedding.securityChecks.map((check) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-baseline justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-[var(--text-primary)]",
							children: check.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `shrink-0 text-xs font-medium ${check.status === "ok" ? "text-[#0E7C6B] dark:text-[#61E9C8]" : "text-[#C96D07] dark:text-[#FBBF24]"}`,
							children: check.status === "ok" ? "Conforme" : "Attention"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 text-xs text-[var(--text-muted)]",
						children: check.detail
					})]
				}, check.id))
			});
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": `Détails — ${title}`,
		className: "aime-surface aime-inspector-context flex h-full min-h-0 flex-col overflow-hidden rounded-2xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex shrink-0 items-center justify-between gap-2 px-3 pt-3 pb-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-w-0 items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2",
						style: {
							borderColor: agent.color,
							color: agent.color
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentIcon, {
							id: agent.id,
							size: 17
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "min-w-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base",
							children: title
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex shrink-0 items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onToggleExpandDetail,
						"aria-label": isExpandedDetail ? "Agrandir la rosace" : "Agrandir le panneau",
						className: "flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] lg:hidden",
						children: isExpandedDetail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minimize2, { className: "h-3.5 w-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "h-3.5 w-3.5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Revenir à la rosace globale",
						className: "flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "shrink-0 px-3 py-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "aime-inspector-segment flex items-center gap-1 rounded-lg p-1",
					children: [
						["apercu", "Aperçu"],
						["actions", agentValidations.length > 0 ? `Actions (${agentValidations.length})` : "Actions"],
						["historique", "Historique"]
					].map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onTabChange(key),
						"aria-pressed": activeTab === key,
						className: `min-h-[34px] flex-1 rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${activeTab === key ? "bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`,
						children: label
					}, key))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "aime-scroll min-h-0 flex-1 overflow-y-auto px-3 pb-4",
				children: [
					activeTab === "apercu" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 pt-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "aime-inspector-metric",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "aime-inspector-label",
											children: metricLabel
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] text-[var(--text-secondary)]",
											children: meta.label
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "aime-inspector-value aime-tabular",
										children: explicitMetric.valueLabel
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "aime-inspector-progress",
										"aria-hidden": "true",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: {
											width: `${Math.max(0, Math.min(100, explicitMetric.ratio))}%`,
											backgroundColor: agent.color
										} })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
										className: "aime-inspector-calculation",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { children: "Comment est-ce calculé ?" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: explicitMetric.formula }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Source : ", explicitMetric.source] })
										]
									})
								]
							}),
							renderOverviewData(),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border-t border-[var(--border-subtle)] pt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "aime-inspector-label",
									children: "Voir aussi"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-2 flex flex-wrap gap-1.5",
									children: agent.dependencies.map((depId) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => onSelectAgent(depId),
										className: "inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentIcon, {
											id: depId,
											size: 13
										}), allAgents[depId].name]
									}, depId))
								})]
							})
						]
					}),
					activeTab === "actions" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 pt-1",
						children: [agentValidations.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-semibold text-[#C96D07] dark:text-[#FBBF24]",
								children: "Décisions en attente"
							}), agentValidations.map((val) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2 rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/6 p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C96D07] dark:text-[#FBBF24]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold text-[var(--text-primary)]",
												children: val.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-0.5 text-xs text-[var(--text-secondary)]",
												children: val.description
											}),
											val.simulated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-0.5 text-[11px] text-[var(--text-muted)]",
												children: "Simulation — aucune action externe réelle"
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 pl-5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => onResolveValidation(val.id, "approved"),
										className: "inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[var(--text-primary)] px-3 py-1 text-xs font-medium text-[var(--surface-solid)] transition hover:opacity-90 whitespace-nowrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), " Valider"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => onResolveValidation(val.id, "rejected"),
										className: "min-h-[34px] rounded-lg border border-[var(--border-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] whitespace-nowrap",
										children: "Refuser"
									})]
								})]
							}, val.id))]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-semibold text-[var(--text-muted)]",
							children: "Tâches en cours"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1 divide-y divide-[var(--border-subtle)]",
							children: agent.missions.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-baseline justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium text-[var(--text-primary)]",
										children: m.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono text-xs text-[var(--text-secondary)] aime-tabular",
										children: [m.progress, "%"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full rounded-full transition-all",
										style: {
											width: `${m.progress}%`,
											backgroundColor: agent.color
										}
									})
								})]
							}, m.id))
						})] })]
					}),
					activeTab === "historique" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-[var(--border-subtle)]",
							children: agent.activity.map((act) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs leading-relaxed text-[var(--text-primary)]",
									children: act.message
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-0.5 font-mono text-[10px] text-[var(--text-muted)]",
									children: [act.timestamp, act.simulated ? " · simulé" : " · réel local"]
								})]
							}, act.id))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border-t border-[var(--border-subtle)] pt-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setShowAdvanced((v) => !v),
								className: "flex min-h-[38px] w-full items-center justify-between text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Réglages avancés" }), showAdvanced ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-4 w-4" })]
							}), showAdvanced && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 space-y-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] font-semibold text-[var(--text-muted)]",
									children: "Mémoire de l’agent"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-1.5 space-y-1.5 text-xs text-[var(--text-secondary)]",
									children: agent.memory.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
										className: "border-b border-[var(--border-subtle)] pb-1.5",
										children: item
									}, i))
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] font-semibold text-[var(--text-muted)]",
									children: "Autorisations"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-1.5 divide-y divide-[var(--border-subtle)]",
									children: agent.permissions.map((perm) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5 py-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-medium text-[var(--text-primary)]",
											children: perm.action
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] p-0.5",
											children: [
												"auto",
												"validation",
												"bloque"
											].map((mode) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => onUpdatePermission(agent.id, perm.id, mode),
												className: `flex-1 min-h-[30px] rounded-md px-2 py-1 text-[11px] font-medium transition whitespace-nowrap ${perm.mode === mode ? "bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm" : "text-[var(--text-secondary)]"}`,
												children: mode === "auto" ? "Auto" : mode === "validation" ? "Valider" : "Bloqué"
											}, mode))
										})]
									}, perm.id))
								})] })]
							})]
						})]
					})
				]
			})
		]
	});
}
var CONV_EPISTEMIC_META = {
	calculable: {
		label: "Calculable",
		className: "text-[#0E7C6B] dark:text-[#61E9C8]"
	},
	hypothese: {
		label: "Hypothèse",
		className: "text-[#1D6FBF] dark:text-[#50BFFF]"
	},
	negociation: {
		label: "Négociation",
		className: "text-[#C96D07] dark:text-[#FBBF24]"
	},
	impossibilite_demontree: {
		label: "Impossibilité démontrée",
		className: "text-[#C92A2A] dark:text-[#FB7185]"
	}
};
var EPISTEMIC_LABEL = {
	fact: "Fait",
	forecast: "Prévision",
	hypothesis: "Hypothèse"
};
var EPISTEMIC_CLASS = {
	fact: "text-[#0E7C6B] dark:text-[#61E9C8]",
	forecast: "text-[#1D6FBF] dark:text-[#50BFFF]",
	hypothesis: "text-[#6E45D1] dark:text-[#B5A2FF]"
};
var ORIGIN_LABEL = {
	user: "Utilisateur",
	system: "Système",
	simulation: "Simulation",
	gemini: "Gemini"
};
var STATUS_LABEL$1 = {
	validated: "Validée",
	pending: "À confirmer",
	assumed: "Supposée",
	obsolete: "Obsolète"
};
var ISSUE_KIND_LABEL = {
	contradiction: "Contradiction",
	missing: "Info manquante",
	obsolete: "Donnée obsolète"
};
var SYNAPSE_QUAL_META = {
	simulee: {
		label: "Simulée",
		className: "text-[var(--text-muted)]"
	},
	proposition_validee: {
		label: "Proposition validée",
		className: "text-[#1D6FBF] dark:text-[#50BFFF]"
	},
	reel_verifie: {
		label: "Réel vérifié",
		className: "text-[#0E7C6B] dark:text-[#61E9C8]"
	}
};
/**
* In-flow Zone 2 panel uniting:
* - Priorités (Convergence queue + 3-level autonomy + Undo)
* - Prévisions (Predictive intelligence tagged Fait / Prévision / Hypothèse)
* - Mémoire (Single Source of Truth health, protection vs Gemini assumptions)
* - Simuler (Non-mutating Actuel vs Proposé comparator across 4 dimensions)
*/
function ConvergencePanel({ summary, memoryReport, wedding, agents, formulas, automationLevel, autopilot, synapse, lastUndoEntry, onUndo, onChangeAutomationLevel, onToggleAutopilotPause, onRunAutopilotCycle, onUpdateSynapse, onFocusPriority, onFocusAgentGroup, onPreviewAgents, onPreviewTwin, onApplyTwinSimulation, onApplyConvergenceSolution, onUpdatePreferences, onResolveValidation, onClose, onRunPropagationScenario, propagationScenarios, isRunningScenario }) {
	const [tab, setTab] = (0, import_react.useState)("priorites");
	const [simSubTab, setSimSubTab] = (0, import_react.useState)("converger");
	const [convergenceProblemId, setConvergenceProblemId] = (0, import_react.useState)("deficit_3040");
	const [twinScenarioId, setTwinScenarioId] = (0, import_react.useState)("guests_80_to_100");
	const [customGuests, setCustomGuests] = (0, import_react.useState)(() => computeGuestStats(wedding).confirmed);
	const [customDelay, setCustomDelay] = (0, import_react.useState)(0);
	const [customSaving, setCustomSaving] = (0, import_react.useState)(3e3);
	const [customDjOff, setCustomDjOff] = (0, import_react.useState)(false);
	const [customRain, setCustomRain] = (0, import_react.useState)(false);
	const [showCustomSandbox, setShowCustomSandbox] = (0, import_react.useState)(false);
	const [weights, setWeights] = (0, import_react.useState)(DEFAULT_OPTIMIZATION_WEIGHTS);
	const [budgetTargetEur, setBudgetTargetEur] = (0, import_react.useState)(3e3);
	const [newPrefLabel, setNewPrefLabel] = (0, import_react.useState)("");
	const [newPrefStrength, setNewPrefStrength] = (0, import_react.useState)("indispensable");
	const [newPrefNote, setNewPrefNote] = (0, import_react.useState)("");
	const twinInputs = (0, import_react.useMemo)(() => {
		if (showCustomSandbox) return {
			scenarioId: "custom",
			targetGuestCount: customGuests,
			ceremonyDelayMinutes: customDelay,
			budgetSavingTargetEur: customSaving,
			djUnavailable: customDjOff,
			rainPlanB: customRain
		};
		return { scenarioId: twinScenarioId };
	}, [
		showCustomSandbox,
		twinScenarioId,
		customGuests,
		customDelay,
		customSaving,
		customDjOff,
		customRain
	]);
	const twinResult = (0, import_react.useMemo)(() => runDigitalTwinSimulation(wedding, twinInputs), [wedding, twinInputs]);
	const econBreakdown = (0, import_react.useMemo)(() => computeEconomicBreakdown(wedding), [wedding]);
	const detailedSavings = (0, import_react.useMemo)(() => computeDetailedSavingsPlan(wedding, budgetTargetEur), [wedding, budgetTargetEur]);
	const optResult = (0, import_react.useMemo)(() => optimizeMultiCriteria(wedding, weights), [wedding, weights]);
	const convergenceResult = (0, import_react.useMemo)(() => runAimeConvergence(wedding, convergenceProblemId, formulas), [
		wedding,
		convergenceProblemId,
		formulas
	]);
	const liveGoals = (0, import_react.useMemo)(() => autopilot?.goals && autopilot.goals.length > 0 ? autopilot.goals : computeAutopilotGoals(wedding), [autopilot?.goals, wedding]);
	const [showAutopilotDetails, setShowAutopilotDetails] = (0, import_react.useState)(false);
	const [synapseNotice, setSynapseNotice] = (0, import_react.useState)(null);
	const synapseFileInputRef = (0, import_react.useRef)(null);
	const preferences = wedding.preferences ?? [];
	const handleExportSynapse = () => {
		const json = exportGenericSynapseJSON(synapse);
		const blob = new Blob([json], { type: "application/json;charset=utf-8" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `aime-synapse-methodes-v1.json`;
		document.body.appendChild(a);
		a.click();
		a.remove();
		URL.revokeObjectURL(url);
		setSynapseNotice(`Export anonyme effectué (${synapse?.genericMethods.length ?? 0} méthode(s), 0 donnée personnelle).`);
	};
	const handleImportSynapseFile = (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file || !onUpdateSynapse) return;
		const reader = new FileReader();
		reader.onload = () => {
			const res = importGenericSynapseJSON(typeof reader.result === "string" ? reader.result : "", synapse);
			if (!res.ok) {
				setSynapseNotice(`Import refusé : ${res.error ?? "fichier invalide."}`);
				return;
			}
			onUpdateSynapse(res.state, `Synapse importé : ${res.acceptedCount} ajoutée(s), ${res.rejectedCount} écartée(s).`);
			setSynapseNotice(`Import terminé : ${res.acceptedCount} méthode(s) ajoutée(s), ${res.rejectedCount} écartée(s)/doublon(s).`);
		};
		reader.onerror = () => {
			setSynapseNotice("Lecture du fichier impossible.");
		};
		reader.readAsText(file);
	};
	(0, import_react.useEffect)(() => {
		if (tab === "simuler") {
			if (simSubTab === "converger") {
				onPreviewAgents(convergenceResult.mobilizedAgents);
				onPreviewTwin?.(convergenceResult.rosaceSummary);
			} else {
				onPreviewAgents(twinResult.affectedAgents);
				onPreviewTwin?.(twinResult.rosaceSummary);
			}
		} else onPreviewTwin?.(null);
	}, [
		tab,
		simSubTab,
		convergenceResult,
		twinResult,
		onPreviewAgents,
		onPreviewTwin
	]);
	const handleAddPreference = () => {
		const label = newPrefLabel.trim();
		if (!label || !onUpdatePreferences) return;
		onUpdatePreferences([{
			id: `pref-${Date.now()}`,
			domain: "budget",
			label,
			strength: newPrefStrength,
			note: newPrefNote.trim() || "Ajoutée par les mariés.",
			updatedAt: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
		}, ...preferences]);
		setNewPrefLabel("");
		setNewPrefNote("");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Trouver une solution et l’intelligence collective",
		className: "aime-surface flex h-full min-h-0 flex-col overflow-hidden rounded-2xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base",
						children: tab === "priorites" ? summary.headline : tab === "previsions" ? `${summary.predictiveAlerts.length} signal${summary.predictiveAlerts.length > 1 ? "s" : ""} anticipé${summary.predictiveAlerts.length > 1 ? "s" : ""}` : tab === "memoire" ? "Mémoire collective" : "Simulation avant décision"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "truncate text-[11px] text-[var(--text-muted)] aime-tabular",
						children: tab === "memoire" ? `${memoryReport.protectedCount} validée(s) · ${memoryReport.issues.length} point(s) · MAJ ${memoryReport.lastSyncedAt}` : tab === "simuler" ? "Aucune donnée réelle modifiée sans confirmation" : `${summary.missionsCount} mission(s) · ${summary.deadlinesCount} échéance(s) · calcul local (0 € IA)`
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex shrink-0 items-center gap-1.5",
					children: [lastUndoEntry && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onUndo,
						title: `Annuler : ${lastUndoEntry.label}`,
						className: "inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[var(--border-subtle)] px-2.5 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden sm:inline",
							children: "Annuler"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Fermer l’espace Trouver une solution",
						className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "shrink-0 border-b border-[var(--border-subtle)] px-3 py-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "tablist",
					"aria-label": "Sections du centre intelligent",
					className: "flex items-center gap-0.5 rounded-lg bg-[var(--surface-muted)] p-0.5",
					children: [
						{
							id: "priorites",
							label: "Priorités",
							count: summary.decisionsCount + summary.conflictsCount
						},
						{
							id: "previsions",
							label: "Prévisions",
							count: summary.predictiveAlerts.length
						},
						{
							id: "memoire",
							label: "Mémoire",
							count: memoryReport.issues.length
						},
						{
							id: "simuler",
							label: "Et si…",
							count: 0
						}
					].map((item) => {
						const active = tab === item.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							role: "tab",
							type: "button",
							"aria-selected": active,
							onClick: () => setTab(item.id),
							className: `min-h-[32px] flex-1 rounded-md px-1.5 py-1 text-[11px] font-medium transition whitespace-nowrap ${active ? "bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`,
							children: [item.label, item.count > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-1 text-[10px] text-[var(--text-muted)] aime-tabular",
								children: item.count
							})]
						}, item.id);
					})
				})
			}),
			tab === "priorites" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "shrink-0 border-b border-[var(--border-subtle)] px-4 py-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-1 flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] font-medium text-[var(--text-muted)]",
							children: "Autonomie"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate text-[11px] text-[var(--text-secondary)]",
							children: AUTOMATION_LEVEL_META[automationLevel].label
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] p-0.5",
						children: [
							1,
							2,
							3
						].map((lvl) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onChangeAutomationLevel(lvl),
							className: `min-h-[30px] flex-1 rounded-md px-2 py-0.5 text-[11px] font-medium transition whitespace-nowrap ${automationLevel === lvl ? "bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`,
							children: [
								lvl,
								". ",
								AUTOMATION_LEVEL_META[lvl].short
							]
						}, lvl))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex items-center justify-between gap-2 text-[10.5px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setShowAutopilotDetails((v) => !v),
							className: "truncate text-left font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
							children: [
								"Suivi automatique · ",
								autopilot?.paused ? "Suspendu" : "Activé",
								" ",
								showAutopilotDetails ? "▾" : "▸"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex shrink-0 items-center gap-1",
							children: [onRunAutopilotCycle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onRunAutopilotCycle,
								disabled: Boolean(autopilot?.paused),
								className: "min-h-[26px] rounded-md border border-[var(--border-subtle)] px-2 font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)] disabled:opacity-40",
								children: "Vérifier"
							}), onToggleAutopilotPause && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onToggleAutopilotPause,
								className: `min-h-[26px] rounded-md border px-2 font-medium transition ${autopilot?.paused ? "border-[#0E7C6B] text-[#0E7C6B] dark:border-[#61E9C8] dark:text-[#61E9C8]" : "border-[#C96D07]/50 text-[#C96D07] dark:border-[#FBBF24]/50 dark:text-[#FBBF24]"}`,
								children: autopilot?.paused ? "Reprendre" : "Suspendre"
							})]
						})]
					}),
					showAutopilotDetails && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 max-h-56 space-y-2.5 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/35 p-2.5 text-[10.5px]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-semibold uppercase tracking-wide text-[var(--text-muted)]",
									children: [
										"À suivre (",
										liveGoals.length,
										")"
									]
								}), liveGoals.map((goal) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-baseline justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate font-medium text-[var(--text-primary)]",
											children: goal.label
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: `shrink-0 font-mono aime-tabular ${goal.status === "critical" ? "text-[#C92A2A] dark:text-[#FB7185]" : goal.status === "attention" ? "text-[#C96D07] dark:text-[#FBBF24]" : "text-[#0E7C6B] dark:text-[#61E9C8]"}`,
											children: [goal.progressPct, "%"]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[10px] text-[var(--text-muted)] aime-tabular",
										children: [
											goal.metricLabel,
											" · ",
											goal.targetNote
										]
									})]
								}, goal.id))]
							}),
							autopilot && autopilot.missions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1 border-t border-[var(--border-subtle)] pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-semibold uppercase tracking-wide text-[var(--text-muted)]",
									children: [
										"Missions (",
										autopilot.missions.length,
										")"
									]
								}), autopilot.missions.slice(0, 6).map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[var(--text-primary)]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold",
												children: agents[m.agentId].shortName
											}),
											" · ",
											m.title
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[10px] text-[var(--text-muted)]",
										children: [
											AUTOPILOT_AUTH_LABEL[m.authClass],
											" · ",
											m.status,
											m.retryCount > 0 ? ` · retry ${m.retryCount}/${m.maxRetries}` : ""
										]
									})]
								}, m.id))]
							}),
							autopilot && autopilot.history.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1 border-t border-[var(--border-subtle)] pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-semibold uppercase tracking-wide text-[var(--text-muted)]",
									children: [
										"Ce qui a été fait (",
										autopilot.history.length,
										")"
									]
								}), autopilot.history.slice(0, 4).map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[10px] text-[var(--text-secondary)] aime-tabular",
									children: [
										h.at,
										" · ",
										h.summary,
										" (",
										h.totalDurationMs,
										" ms · 0 IA)"
									]
								}, h.id))]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "border-t border-[var(--border-subtle)] pt-1.5 text-[10px] text-[var(--text-muted)]",
								children: "Premier plan uniquement (onglet ouvert). Aucun paiement, envoi externe ou modification d’obligation signée sans autorisation explicite."
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "aime-scroll min-h-0 flex-1 overflow-y-auto px-4 py-3",
				children: [
					tab === "priorites" && (summary.priorities.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center justify-center py-8 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-8 w-8 text-[#0E7C6B] dark:text-[#61E9C8]" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm font-semibold text-[var(--text-primary)]",
								children: "Tout est sous contrôle"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 max-w-xs text-xs text-[var(--text-muted)]",
								children: "Aucune décision ni anomalie détectée. Les douze agents observent la mémoire collective en continu."
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-[var(--border-subtle)]",
						children: summary.priorities.map((item) => {
							const agent = agents[item.agentId];
							const isConflict = item.kind === "conflict";
							const isDecision = item.kind === "decision";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2 py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex min-w-0 items-start gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border",
										style: {
											borderColor: isConflict ? "var(--aime-danger)" : isDecision ? "var(--aime-amber)" : agent.color,
											color: isConflict ? "var(--aime-danger)" : isDecision ? "var(--aime-amber)" : agent.color
										},
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentIcon, {
											id: item.agentId,
											size: 14
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-semibold text-[var(--text-primary)]",
												children: item.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-0.5 text-xs text-[var(--text-secondary)]",
												children: item.description
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mt-1 text-[11px] text-[var(--text-muted)] aime-tabular",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: agent.name }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														"aria-hidden": "true",
														children: " · "
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: isConflict ? "font-medium text-[#C92A2A] dark:text-[#FB7185]" : isDecision ? "font-medium text-[#C96D07] dark:text-[#FBBF24]" : "",
														children: isConflict ? "Anomalie" : isDecision ? "À vous de choisir" : item.kind === "deadline" ? "Échéance" : "Mission"
													}),
													item.financialImpactEur > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														"aria-hidden": "true",
														children: " · "
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatEur(item.financialImpactEur) })] }),
													item.deadlineLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														"aria-hidden": "true",
														children: " · "
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.deadlineLabel })] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														"aria-hidden": "true",
														children: " · "
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.simulated ? "Simulé" : "Local réel" })
												]
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-1.5 pl-9",
									children: [item.validationId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => onResolveValidation(item.validationId, "approved"),
										className: "inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[var(--text-primary)] px-3 py-1 text-xs font-medium text-[var(--surface-solid)] transition hover:opacity-90 whitespace-nowrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), " Valider"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => onResolveValidation(item.validationId, "rejected"),
										className: "min-h-[34px] rounded-lg border border-[var(--border-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] whitespace-nowrap",
										children: "Refuser"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => onFocusPriority(item),
										className: "inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap",
										children: ["Voir sur la rosace ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3 w-3" })]
									})]
								})]
							}, item.id);
						})
					})),
					tab === "previsions" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] leading-relaxed text-[var(--text-muted)]",
							children: [
								"Distinction explicite entre ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: EPISTEMIC_CLASS.fact,
									children: "Fait"
								}),
								" (constaté),",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: EPISTEMIC_CLASS.forecast,
									children: "Prévision"
								}),
								" (calculé) et",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: EPISTEMIC_CLASS.hypothesis,
									children: "Hypothèse"
								}),
								" (à confirmer)."
							]
						}), summary.predictiveAlerts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "py-6 text-center text-xs text-[var(--text-muted)]",
							children: "Aucun risque futur détecté sur les données actuelles."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-[var(--border-subtle)]",
							children: summary.predictiveAlerts.map((alert) => {
								const agent = agents[alert.agentId];
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5 py-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-start justify-between gap-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] font-medium aime-tabular",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: EPISTEMIC_CLASS[alert.epistemic],
															children: EPISTEMIC_LABEL[alert.epistemic]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "mx-1.5 text-[var(--text-muted)]",
															children: "·"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[var(--text-muted)]",
															children: agent.name
														}),
														alert.metricLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "mx-1.5 text-[var(--text-muted)]",
															children: "·"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-mono text-[var(--text-secondary)]",
															children: alert.metricLabel
														})] })
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-0.5 text-sm font-semibold text-[var(--text-primary)]",
													children: alert.title
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-0.5 text-xs text-[var(--text-secondary)]",
													children: alert.detail
												})
											]
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "pt-0.5",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => onFocusAgentGroup(alert.agentId, alert.relatedAgents),
											className: "inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
											children: [
												"Ouvrir ",
												agent.shortName,
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3 w-3" })
											]
										})
									})]
								}, alert.id);
							})
						})]
					}),
					tab === "memoire" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border-b border-[var(--border-subtle)] pb-2.5 text-xs text-[var(--text-secondary)]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium text-[var(--text-primary)]",
									children: "Source unique partagée par les 12 agents"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-0.5 text-[11px] text-[var(--text-muted)]",
									children: [memoryReport.protectedCount, " donnée(s) validée(s) protégée(s) : AIME ne les remplace pas sans votre accord."]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/35 p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-start justify-between gap-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-[11px] font-semibold uppercase tracking-wide text-[var(--text-primary)]",
												children: "AIME SYNAPSE · Capitalisation locale"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mt-0.5 text-[10.5px] text-[var(--text-muted)] aime-tabular",
												children: [
													synapse?.experiences.length ?? 0,
													" exp. · ",
													synapse?.genericMethods.length ?? 0,
													" méthode(s) générique(s) · ",
													synapse?.totalReuses ?? 0,
													" réutilisée(s) · ",
													synapse?.totalRejectedReuses ?? 0,
													" écartée(s)"
												]
											})]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[10.5px] leading-relaxed text-[var(--text-secondary)]",
										children: [
											"Qualification :",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: SYNAPSE_QUAL_META.simulee.className,
												children: "Simulée"
											}),
											" (non réutilisée) ·",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: SYNAPSE_QUAL_META.proposition_validee.className,
												children: "Proposition validée"
											}),
											" ·",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: SYNAPSE_QUAL_META.reel_verifie.className,
												children: "Réel vérifié"
											}),
											"."
										]
									}),
									(synapse?.experiences.length ?? 0) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]",
										children: (synapse?.experiences ?? []).slice(0, 4).map((exp) => {
											const qMeta = SYNAPSE_QUAL_META[exp.qualification];
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-0.5 py-2 text-[11px]",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-baseline justify-between gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "truncate font-medium text-[var(--text-primary)]",
															children: exp.solutionRetained.profileLabel
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "shrink-0 font-mono text-[10px] text-[var(--text-secondary)] aime-tabular",
															children: [exp.reliability, "/100"]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[10px] text-[var(--text-muted)] aime-tabular",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: qMeta.className,
																children: qMeta.label
															}),
															" · ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [exp.solutionsExploredCount, " explorées"] }),
															" · ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: exp.provenance }),
															exp.status === "failed" ? " · échouée" : "",
															exp.reuseCount > 0 ? ` · réutilisée ${exp.reuseCount}×` : ""
														]
													}),
													exp.outcomeVariance && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[10px] text-[#C96D07] dark:text-[#FBBF24]",
														children: ["Écart observé : ", exp.outcomeVariance]
													})
												]
											}, exp.id);
										})
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "border-t border-[var(--border-subtle)] pt-2 text-[10.5px] text-[var(--text-muted)]",
										children: "Aucune résolution capitalisée sur ce projet. Appliquez un compromis « Trouver une solution » ou une action « Suivi automatique » vérifiée pour alimenter la mémoire."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-1.5 border-t border-[var(--border-subtle)] pt-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleExportSynapse,
											className: "inline-flex min-h-[28px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-2.5 text-[10.5px] font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3 w-3" }), " Exporter méthodes (anonyme)"]
										}), onUpdateSynapse && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => synapseFileInputRef.current?.click(),
											className: "inline-flex min-h-[28px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-2.5 text-[10.5px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "h-3 w-3" }), " Importer JSON"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											ref: synapseFileInputRef,
											type: "file",
											accept: "application/json,.json",
											onChange: handleImportSynapseFile,
											className: "hidden",
											"aria-label": "Importer des méthodes génériques Synapse au format JSON"
										})] })]
									}),
									synapseNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] font-medium text-[var(--text-secondary)]",
										children: synapseNotice
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[9.5px] text-[var(--text-muted)]",
										children: "AIME garde les méthodes utiles, sans partager les données privées entre vos projets."
									})
								]
							}),
							memoryReport.issues.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]",
								children: [
									"Cohérence à vérifier (",
									memoryReport.issues.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-[var(--border-subtle)]",
								children: memoryReport.issues.map((issue) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1 py-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px]",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: issue.severity === "critical" ? "font-semibold text-[#C92A2A] dark:text-[#FB7185]" : "font-semibold text-[#C96D07] dark:text-[#FBBF24]",
													children: ISSUE_KIND_LABEL[issue.kind]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "mx-1.5 text-[var(--text-muted)]",
													children: "·"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: EPISTEMIC_CLASS[issue.epistemic],
													children: EPISTEMIC_LABEL[issue.epistemic]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-semibold text-[var(--text-primary)]",
											children: issue.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-[var(--text-secondary)]",
											children: issue.detail
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => onFocusAgentGroup(issue.agentId, issue.relatedAgents),
											className: "mt-0.5 inline-flex min-h-[28px] items-center gap-1 text-[11px] font-medium text-[var(--text-secondary)] underline-offset-2 hover:text-[var(--text-primary)] hover:underline",
											children: [
												"Inspecter ",
												agents[issue.agentId].shortName,
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3 w-3" })
											]
										})
									]
								}, issue.id))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]",
								children: [
									"Registre actif (",
									memoryReport.records.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-[var(--border-subtle)]",
								children: memoryReport.records.map((rec) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-baseline justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-medium text-[var(--text-primary)]",
												children: rec.label
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "shrink-0 font-mono text-[10px] text-[var(--text-muted)]",
												children: STATUS_LABEL$1[rec.validationStatus]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-0.5 text-xs font-semibold text-[var(--text-secondary)] aime-tabular",
											children: rec.value
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-0.5 text-[10.5px] text-[var(--text-muted)]",
											children: [
												"Origine : ",
												ORIGIN_LABEL[rec.origin],
												" · Agent : ",
												agents[rec.ownerAgent].shortName,
												" · MAJ : ",
												rec.updatedAt
											]
										})
									]
								}, rec.id))
							})] })
						]
					}),
					tab === "simuler" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center gap-0.5 rounded-lg bg-[var(--surface-muted)] p-0.5",
								children: [
									{
										id: "converger",
										label: "Converger"
									},
									{
										id: "scenarios",
										label: "Scénarios"
									},
									{
										id: "optimiser",
										label: "Optimiser"
									},
									{
										id: "budget",
										label: "Économie"
									},
									{
										id: "preferences",
										label: "Choix"
									}
								].map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSimSubTab(sub.id),
									className: `min-h-[30px] flex-1 rounded-md px-1 py-0.5 text-[10.5px] font-medium transition whitespace-nowrap ${simSubTab === sub.id ? "bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`,
									children: sub.label
								}, sub.id))
							}),
							simSubTab === "converger" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-1.5",
										children: [
											{
												id: "deficit_3040",
												label: "Déficit 3 040 €"
											},
											{
												id: "ceremony_delay_120",
												label: "Retard +2h / 02h30"
											},
											{
												id: "two_vendors_unavailable",
												label: "2 prestataires"
											}
										].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setConvergenceProblemId(p.id),
											className: `min-h-[30px] rounded-lg border px-2 text-[11px] font-medium transition whitespace-nowrap ${convergenceProblemId === p.id ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--surface-solid)]" : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"}`,
											children: p.label
										}, p.id))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "border-t border-[var(--border-subtle)] pt-2.5 space-y-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-semibold text-[var(--text-primary)]",
												children: convergenceResult.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-[var(--text-secondary)]",
												children: convergenceResult.baselineSummary
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-[var(--text-muted)]",
												children: [convergenceResult.stats.combinationsFeasible, " possibilités étudiées et réalisables."]
											})
										]
									}),
									convergenceResult.businessRuleNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "rounded-xl border border-[#50BFFF]/35 bg-[#50BFFF]/8 p-2.5 text-[11px] leading-relaxed text-[var(--text-primary)]",
										children: convergenceResult.businessRuleNote
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
										className: "space-y-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/35 p-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
											className: "cursor-pointer text-xs font-semibold text-[var(--text-secondary)]",
											children: "Comment AIME a trouvé ces solutions"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "divide-y divide-[var(--border-subtle)]/70",
											children: convergenceResult.phases.map((ph) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-baseline justify-between gap-2 py-1 text-[10.5px]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-semibold text-[var(--text-primary)]",
														children: ph.phase
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "ml-1.5 text-[var(--text-secondary)]",
														children: ph.summary
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "shrink-0 font-mono text-[var(--text-muted)] aime-tabular",
													children: [ph.durationMs, " ms"]
												})]
											}, ph.phase))
										})]
									}),
									convergenceResult.impossibilities.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5 rounded-xl border border-[#DC3545]/35 bg-[#DC3545]/8 p-2.5 text-[11px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-semibold text-[#C92A2A] dark:text-[#FB7185]",
											children: [
												"Impossibilités démontrées (",
												convergenceResult.impossibilities.length,
												")"
											]
										}), convergenceResult.impossibilities.map((imp) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-0.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-medium text-[var(--text-primary)]",
												children: imp.statement
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[10.5px] text-[var(--text-secondary)]",
												children: imp.proof
											})]
										}, imp.id))]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]",
											children: [
												"Compromis réalisables (",
												convergenceResult.solutions.length,
												")"
											]
										}), convergenceResult.solutions.map((sol) => {
											const meta = CONV_EPISTEMIC_META[sol.epistemic];
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-3 space-y-1.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-baseline justify-between gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-xs font-semibold text-[var(--text-primary)]",
															children: sol.profileLabel
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "shrink-0 font-mono text-[11px] font-semibold aime-tabular",
															children: [sol.score, "/100"]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[11px] font-medium aime-tabular text-[var(--text-secondary)]",
														children: [
															sol.title,
															" ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: `ml-1 font-semibold ${meta.className}`,
																children: ["· ", meta.label]
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "space-y-1 pt-0.5 text-[10.5px]",
														children: sol.levers.map((lev, i) => {
															const lm = CONV_EPISTEMIC_META[lev.epistemic];
															return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "text-[var(--text-secondary)]",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "font-semibold text-[var(--text-primary)]",
																		children: agents[lev.agentId].shortName
																	}),
																	" ",
																	": ",
																	lev.label,
																	" ",
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																		className: `font-medium ${lm.className}`,
																		children: [
																			"(",
																			lm.label,
																			")"
																		]
																	})
																]
															}, i);
														})
													}),
													sol.residualRisks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "space-y-0.5 pt-0.5 text-[10.5px] text-[var(--text-muted)]",
														children: sol.residualRisks.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["! ", r] }, i))
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														disabled: !onApplyConvergenceSolution,
														onClick: () => onApplyConvergenceSolution?.(sol, convergenceResult.title),
														className: "mt-1 min-h-[32px] w-full rounded-lg border border-[var(--border-subtle)] px-2.5 text-[11px] font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)] disabled:opacity-40",
														children: "Appliquer ce compromis (annulable)"
													})
												]
											}, sol.id);
										})]
									}),
									convergenceResult.eliminationReasons.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-0.5 text-[10.5px] text-[var(--text-muted)]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-[var(--text-secondary)]",
											children: "Motifs principaux d’élimination"
										}), convergenceResult.eliminationReasons.map((er, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "aime-tabular",
											children: [
												"• ",
												er.reason,
												" (",
												er.count,
												")"
											]
										}, i))]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10.5px] leading-relaxed text-[var(--text-muted)]",
										children: convergenceResult.honestyNote
									})
								]
							}),
							simSubTab === "scenarios" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									propagationScenarios && propagationScenarios.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)]",
											children: "Scénarios de propagation (simulés)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-2 flex flex-wrap gap-1.5",
											children: propagationScenarios.map((sc) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: isRunningScenario,
												onClick: () => onRunPropagationScenario?.(sc.id),
												title: sc.title,
												className: "aime-focus-ring min-h-[36px] rounded-lg border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)] disabled:opacity-40",
												children: [
													"Scénario ",
													sc.code,
													" · ",
													sc.title
												]
											}, sc.id))
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-1.5",
										children: [DIGITAL_TWIN_SCENARIOS.map((sc) => {
											const active = !showCustomSandbox && twinScenarioId === sc.id;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													setShowCustomSandbox(false);
													setTwinScenarioId(sc.id);
												},
												className: `min-h-[30px] rounded-lg border px-2 text-[11px] font-medium transition whitespace-nowrap ${active ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--surface-solid)]" : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"}`,
												children: sc.shortLabel
											}, sc.id);
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setCustomGuests(computeGuestStats(wedding).confirmed);
												setShowCustomSandbox((v) => !v);
											},
											className: `min-h-[30px] rounded-lg border px-2 text-[11px] font-medium transition whitespace-nowrap ${showCustomSandbox ? "border-[#B5A2FF] bg-[#B5A2FF]/20 text-[var(--text-primary)]" : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"}`,
											children: "Combiner…"
										})]
									}),
									showCustomSandbox && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/45 p-2.5 text-[11px]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Invités confirmés" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono font-semibold aime-tabular",
													children: customGuests
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "range",
												min: 20,
												max: 140,
												step: 5,
												value: customGuests,
												onChange: (e) => setCustomGuests(Number(e.target.value)),
												className: "w-full accent-[#61E9C8]"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Retard cérémonie" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-mono font-semibold aime-tabular",
													children: [
														"+",
														customDelay,
														" min"
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "range",
												min: 0,
												max: 180,
												step: 15,
												value: customDelay,
												onChange: (e) => setCustomDelay(Number(e.target.value)),
												className: "w-full accent-[#50BFFF]"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Objectif économie" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono font-semibold aime-tabular",
													children: formatEur(customSaving)
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "range",
												min: 0,
												max: 6e3,
												step: 500,
												value: customSaving,
												onChange: (e) => setCustomSaving(Number(e.target.value)),
												className: "w-full accent-[#B5A2FF]"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-3 pt-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "inline-flex items-center gap-1.5 cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "checkbox",
														checked: customDjOff,
														onChange: (e) => setCustomDjOff(e.target.checked)
													}), "DJ indispo."]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "inline-flex items-center gap-1.5 cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "checkbox",
														checked: customRain,
														onChange: (e) => setCustomRain(e.target.checked)
													}), "Plan B pluie"]
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "border-t border-[var(--border-subtle)] pt-2.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-semibold text-[var(--text-primary)]",
												children: twinResult.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-0.5 text-xs text-[var(--text-secondary)]",
												children: twinResult.summary
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mt-1 text-[10.5px] text-[var(--text-muted)]",
												children: [
													"Copie isolée · ",
													twinResult.affectedAgents.length,
													" agents · ",
													twinResult.mobilizedCapabilities.length,
													" capacité(s) · 0 € IA"
												]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]",
										children: twinResult.dimensions.map((dim) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "py-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-baseline justify-between gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs font-semibold text-[var(--text-primary)]",
														children: dim.dimension
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: `font-mono text-[11px] font-medium aime-tabular ${dim.severity === "critical" ? "text-[#C92A2A] dark:text-[#FB7185]" : dim.severity === "attention" ? "text-[#C96D07] dark:text-[#FBBF24]" : "text-[#0E7C6B] dark:text-[#61E9C8]"}`,
														children: dim.deltaLabel
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "mt-0.5 text-xs text-[var(--text-secondary)] aime-tabular",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: dim.currentValue }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "mx-1.5 text-[var(--text-muted)]",
															children: "→"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-semibold text-[var(--text-primary)]",
															children: dim.proposedValue
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-0.5 text-[11px] text-[var(--text-muted)]",
													children: dim.note
												})
											]
										}, dim.dimension))
									}),
									twinResult.incompatibleConstraints.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-[#DC3545]/35 bg-[#DC3545]/8 p-2.5 space-y-1 text-[11px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-[#C92A2A] dark:text-[#FB7185]",
											children: "Contraintes incompatibles"
										}), twinResult.incompatibleConstraints.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[var(--text-primary)]",
											children: c
										}, i))]
									}),
									twinResult.missingInfo.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/8 p-2.5 space-y-1 text-[11px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-[#C96D07] dark:text-[#FBBF24]",
											children: "Informations manquantes"
										}), twinResult.missingInfo.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[var(--text-secondary)]",
											children: m
										}, i))]
									}),
									twinResult.positiveImpacts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-0.5 text-[11px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-[#0E7C6B] dark:text-[#61E9C8]",
											children: "Conséquences positives"
										}), twinResult.positiveImpacts.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[var(--text-secondary)]",
											children: ["+ ", p]
										}, i))]
									}),
									twinResult.negativeImpacts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-0.5 text-[11px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-[#C92A2A] dark:text-[#FB7185]",
											children: "Points de vigilance"
										}), twinResult.negativeImpacts.map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[var(--text-secondary)]",
											children: ["− ", n]
										}, i))]
									}),
									twinResult.requiredDecisions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-0.5 text-[11px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-[var(--text-primary)]",
											children: "Décisions humaines requises"
										}), twinResult.requiredDecisions.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[var(--text-muted)]",
											children: ["• ", d]
										}, i))]
									}),
									twinResult.preservedPreferences.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10.5px] text-[var(--text-muted)]",
										children: twinResult.preservedPreferences.join(" · ")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 pt-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: !twinResult.applicable || !onApplyTwinSimulation,
											onClick: () => onApplyTwinSimulation?.(twinResult),
											className: "min-h-[38px] flex-1 rounded-xl bg-[var(--text-primary)] px-3 text-xs font-semibold text-[var(--surface-solid)] transition hover:opacity-90 disabled:opacity-40",
											children: twinResult.applyLabel
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setShowCustomSandbox(false);
												onPreviewTwin?.(null);
												onPreviewAgents([]);
												setTab("priorites");
											},
											className: "min-h-[38px] rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]",
											children: "Annuler"
										})]
									})
								]
							}),
							simSubTab === "optimiser" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/40 p-2.5 text-[11px]",
										children: [
											["budget", "Budget"],
											["comfort", "Confort invités"],
											["quality", "Qualité prestations"],
											["schedule", "Respect horaires"],
											["logistics", "Simplicité logistique"],
											["preferences", "Préférences personnelles"]
										].map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "w-32 shrink-0 text-[var(--text-secondary)]",
													children: label
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "range",
													min: 1,
													max: 5,
													step: 1,
													value: weights[key],
													onChange: (e) => setWeights((prev) => ({
														...prev,
														[key]: Number(e.target.value)
													})),
													className: "min-w-0 flex-1 accent-[#50BFFF]"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "w-4 text-right font-mono font-semibold aime-tabular",
													children: weights[key]
												})
											]
										}, key))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-2",
										children: optResult.cards.map((card) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-3 space-y-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-baseline justify-between gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-xs font-semibold text-[var(--text-primary)]",
														children: [
															card.label,
															" ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: `ml-1 font-normal ${card.feasible ? "text-[#0E7C6B] dark:text-[#61E9C8]" : "text-[#C92A2A] dark:text-[#FB7185]"}`,
																children: card.feasible ? "· Réalisable" : "· Contrainte dépassée"
															})
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-mono text-xs font-semibold aime-tabular",
														children: [card.score, "/100"]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-[var(--text-muted)]",
													children: card.subtitle
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] font-medium aime-tabular text-[var(--text-secondary)]",
													children: [
														"Engagé ",
														formatEur(card.projectedCommitted),
														" · Disponible ",
														formatEur(card.projectedAvailable)
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-0.5 text-[10.5px] text-[var(--text-secondary)]",
													children: [card.pros.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["+ ", p] }, i)), card.cons.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[#C96D07] dark:text-[#FBBF24]",
														children: ["− ", c]
													}, i))]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														if (card.appliedInputs.scenarioId === "budget_cut_3000") {
															setShowCustomSandbox(false);
															setTwinScenarioId("budget_cut_3000");
														} else if (card.appliedInputs.rainPlanB) {
															setShowCustomSandbox(true);
															setCustomGuests(card.appliedInputs.targetGuestCount ?? computeGuestStats(wedding).confirmed);
															setCustomRain(true);
															setCustomDelay(0);
															setCustomSaving(0);
															setCustomDjOff(false);
														} else {
															setShowCustomSandbox(false);
															setTwinScenarioId("guests_80_to_100");
														}
														setSimSubTab("scenarios");
													},
													className: "mt-1 min-h-[30px] rounded-lg border border-[var(--border-subtle)] px-2.5 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]",
													children: "Explorer sur la rosace"
												})
											]
										}, card.id))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10.5px] leading-relaxed text-[var(--text-muted)]",
										children: optResult.honestyNote
									})
								]
							}),
							simSubTab === "budget" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-3 gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/40 p-2.5 text-[11px] aime-tabular",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[var(--text-muted)]",
												children: "Prévu"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-semibold text-[var(--text-primary)]",
												children: formatEur(econBreakdown.planned)
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[var(--text-muted)]",
												children: "Engagé"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-semibold text-[var(--text-primary)]",
												children: formatEur(econBreakdown.committed)
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[var(--text-muted)]",
												children: "Payé"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-semibold text-[var(--text-primary)]",
												children: formatEur(econBreakdown.paid)
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[var(--text-muted)]",
												children: "Disponible"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: `font-semibold ${econBreakdown.overBudget ? "text-[#C92A2A] dark:text-[#FB7185]" : "text-[#0E7C6B] dark:text-[#61E9C8]"}`,
												children: formatEur(econBreakdown.available)
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[var(--text-muted)]",
												children: "Prévisionnel"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: `font-semibold ${econBreakdown.forecastOverBudget ? "text-[#C96D07] dark:text-[#FBBF24]" : "text-[var(--text-primary)]"}`,
												children: formatEur(econBreakdown.forecast)
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[var(--text-muted)]",
												children: "Incompress."
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-semibold text-[var(--text-primary)]",
												children: formatEur(econBreakdown.nonCompressibleTotal)
											})] })
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold text-[var(--text-primary)]",
													children: "Objectif d’économie"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono font-semibold aime-tabular",
													children: formatEur(budgetTargetEur)
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "range",
												min: 500,
												max: 6e3,
												step: 500,
												value: budgetTargetEur,
												onChange: (e) => setBudgetTargetEur(Number(e.target.value)),
												className: "w-full accent-[#61E9C8]"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-[11px] aime-tabular",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[#0E7C6B] dark:text-[#61E9C8]",
													children: ["Calculables : ", formatEur(detailedSavings.calculableTotal)]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[#C96D07] dark:text-[#FBBF24]",
													children: ["Hypothétiques : ", formatEur(detailedSavings.hypotheticalTotal)]
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]",
										children: [detailedSavings.suggestions.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "py-2 text-[11px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-baseline justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold text-[var(--text-primary)]",
													children: s.category
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: `font-mono font-semibold aime-tabular ${s.kind === "calculable" ? "text-[#0E7C6B] dark:text-[#61E9C8]" : "text-[#C96D07] dark:text-[#FBBF24]"}`,
													children: [
														"−",
														formatEur(s.saving),
														" (",
														s.kind === "calculable" ? "calculable" : "à négocier",
														")"
													]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-0.5 text-[var(--text-muted)]",
												children: s.detail
											})]
										}, s.id)), detailedSavings.suggestions.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "py-2 text-[11px] text-[var(--text-muted)]",
											children: "Aucune piste d’économie sans toucher aux engagements protégés."
										})]
									}),
									detailedSavings.incompressibleLines.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1 text-[10.5px] text-[var(--text-muted)]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-[var(--text-secondary)]",
											children: "Engagements protégés"
										}), detailedSavings.incompressibleLines.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
											"• ",
											l.category,
											" (",
											formatEur(l.lockedAmount),
											") — ",
											l.reason
										] }, i))]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10.5px] text-[var(--text-muted)]",
										children: detailedSavings.honestyNote
									})
								]
							}),
							simSubTab === "preferences" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-[var(--text-secondary)]",
										children: "Ces choix sont enregistrés dans ce projet et respectés automatiquement par le jumeau numérique et le moteur d’économies."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/40 p-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: newPrefLabel,
											onChange: (e) => setNewPrefLabel(e.target.value),
											placeholder: "Ex. : Feu d’artifice, Photographe, Menu végé…",
											className: "min-h-[34px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-2.5 text-xs"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: newPrefStrength,
												onChange: (e) => setNewPrefStrength(e.target.value),
												className: "min-h-[34px] flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-2 text-xs",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "indispensable",
														children: "Indispensable"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "souhaitable",
														children: "Souhaitable"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "flexible",
														children: "Flexible"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "exclu",
														children: "Exclu"
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: handleAddPreference,
												disabled: !newPrefLabel.trim() || !onUpdatePreferences,
												className: "min-h-[34px] rounded-lg bg-[var(--text-primary)] px-3 text-xs font-semibold text-[var(--surface-solid)] disabled:opacity-40",
												children: "Mémoriser"
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "divide-y divide-[var(--border-subtle)]",
										children: preferences.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "py-3 text-xs text-[var(--text-muted)]",
											children: "Aucune préférence mémorisée sur ce projet."
										}) : preferences.map((pref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1 py-2.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "truncate text-xs font-semibold text-[var(--text-primary)]",
													children: pref.label
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => onUpdatePreferences?.(preferences.filter((p) => p.id !== pref.id)),
													className: "text-[10.5px] text-[var(--text-muted)] hover:text-[#C92A2A]",
													children: "Supprimer"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex items-center gap-1",
												children: [
													"indispensable",
													"souhaitable",
													"flexible",
													"exclu"
												].map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => onUpdatePreferences?.(preferences.map((p) => p.id === pref.id ? {
														...p,
														strength: st
													} : p)),
													className: `min-h-[26px] flex-1 rounded-md border px-1 text-[10px] font-medium transition ${pref.strength === st ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--surface-solid)]" : "border-[var(--border-subtle)] text-[var(--text-secondary)]"}`,
													children: st
												}, st))
											})]
										}, pref.id))
									})
								]
							})
						]
					})
				]
			})
		]
	});
}
var SPEEDS = [
	1,
	15,
	60,
	180
];
/**
* In-flow Zone 2 panel for Temporal Intelligence:
* Avant / Pendant (Jour J Live) / Après, 5 testable simulated incidents,
* constraint-aware reorganization proposals, and accelerated pilot verification.
*/
function TemporalPanel({ snapshot, agents, liveState, temporalEvents, verificationReport, onToggleRun, onResetLive, onChangeSpeed, onScrubMinutes, onTriggerIncident, onAcceptProposal, onRejectProposal, onRunVerification, onSelectAgent, onClose }) {
	const [phase, setPhase] = (0, import_react.useState)("pendant");
	const phases = buildWeddingPhasesSummary(snapshot);
	const clock = getLiveClockSummary(temporalEvents, liveState.currentMinutes);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Orchestration temporelle Avant, Pendant et Après",
		className: "aime-surface flex h-full min-h-0 flex-col overflow-hidden rounded-2xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base",
						children: ["Jour J · ", clock.clockLabel]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "truncate text-[11px] text-[var(--text-muted)] aime-tabular",
						children: ["Simulation — aucun événement réel · ", clock.next ? `Prochain dans ${clock.remainingToNextLabel}` : "Fin de journée"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Fermer l’orchestration temporelle",
					className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "shrink-0 border-b border-[var(--border-subtle)] px-3 py-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "tablist",
					"aria-label": "Périodes du mariage",
					className: "flex items-center gap-0.5 rounded-lg bg-[var(--surface-muted)] p-0.5",
					children: [
						"avant",
						"pendant",
						"apres"
					].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						role: "tab",
						type: "button",
						"aria-selected": phase === p,
						onClick: () => setPhase(p),
						className: `min-h-[32px] flex-1 rounded-md px-2 py-1 text-[11px] font-medium transition whitespace-nowrap ${phase === p ? "bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`,
						children: phases[p].label
					}, p))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "aime-scroll min-h-0 flex-1 overflow-y-auto px-4 py-3 space-y-4",
				children: [
					phase === "avant" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[var(--text-secondary)]",
								children: phases.avant.subtitle
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 gap-2",
								children: phases.avant.metrics.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-[var(--border-subtle)] px-3 py-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-[var(--text-muted)]",
										children: m.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-0.5 text-sm font-semibold text-[var(--text-primary)] aime-tabular",
										children: m.value
									})]
								}, m.label))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]",
								children: snapshot.wedding.contracts.filter((c) => c.status !== "signed").map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 py-2.5 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "truncate font-medium text-[var(--text-primary)]",
											children: c.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-[var(--text-muted)]",
											children: ["Échéance : ", c.dueDate]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => onSelectAgent("contrats"),
										className: "shrink-0 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
										children: "Voir"
									})]
								}, c.id))
							})
						]
					}),
					phase === "apres" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[var(--text-secondary)]",
								children: phases.apres.subtitle
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 gap-2",
								children: phases.apres.metrics.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-[var(--border-subtle)] px-3 py-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-[var(--text-muted)]",
										children: m.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-0.5 text-sm font-semibold text-[var(--text-primary)] aime-tabular",
										children: m.value
									})]
								}, m.label))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]",
								children: snapshot.wedding.memories.map((mem) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-baseline justify-between gap-2 py-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate font-medium text-[var(--text-primary)]",
										children: mem.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "shrink-0 text-[11px] text-[var(--text-muted)]",
										children: [
											mem.author,
											" · ",
											mem.dateLabel
										]
									})]
								}, mem.id))
							})
						]
					}),
					phase === "pendant" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5 border-b border-[var(--border-subtle)] pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: onToggleRun,
										className: "inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[var(--text-primary)] px-3.5 text-xs font-semibold text-[var(--surface-solid)] transition hover:opacity-90",
										children: liveState.running ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "h-3.5 w-3.5" }), " Pause"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "h-3.5 w-3.5" }), " Lecture"] })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: onResetLive,
										"aria-label": "Réinitialiser la simulation Jour J",
										className: "flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-3.5 w-3.5" })
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-center gap-0.5 rounded-lg bg-[var(--surface-muted)] p-0.5",
									children: SPEEDS.map((spd) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => onChangeSpeed(spd),
										className: `min-h-[28px] rounded-md px-2 text-[11px] font-mono font-medium transition ${liveState.speed === spd ? "bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`,
										children: [spd, "×"]
									}, spd))
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: 540,
									max: 1530,
									step: 5,
									value: liveState.currentMinutes,
									onChange: (e) => onScrubMinutes(Number(e.target.value)),
									"aria-label": "Position horaire du Jour J simulé",
									className: "w-full accent-[#50BFFF]"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between font-mono text-[10px] text-[var(--text-muted)] aime-tabular",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "09h00" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-semibold text-[var(--text-primary)]",
											children: [
												clock.clockLabel,
												" · ",
												clock.active ? clock.active.title : "Transition"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "01h30" })
									]
								})]
							})]
						}),
						liveState.pendingProposal && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 rounded-xl border border-[#C96D07]/40 dark:border-[#FBBF24]/40 bg-[var(--surface-muted)] p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] font-semibold text-[#C96D07] dark:text-[#FBBF24]",
									children: "Réorganisation proposée (simulation)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-[var(--text-primary)]",
									children: liveState.pendingProposal.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-[var(--text-secondary)]",
									children: liveState.pendingProposal.summary
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-[var(--text-muted)]",
									children: [
										"Agents mobilisés :",
										" ",
										liveState.pendingProposal.affectedAgents.map((id) => agents[id].shortName).join(", ")
									]
								}),
								liveState.pendingProposal.conflicts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-0.5 text-[11px] text-[#C92A2A] dark:text-[#FB7185]",
									children: liveState.pendingProposal.conflicts.map((c, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: c }, idx))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-[var(--text-muted)]",
									children: [
										"Brouillon préparé (non envoyé) : « ",
										liveState.pendingProposal.draftMessage.subject,
										" »"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: onAcceptProposal,
										className: "inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-lg bg-[var(--text-primary)] px-2.5 text-xs font-semibold text-[var(--surface-solid)] transition hover:opacity-90",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), " Valider"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: onRejectProposal,
										className: "min-h-[34px] rounded-lg border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]",
										children: "Refuser"
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]",
									children: "Tester un imprévu (simulé)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: onRunVerification,
									className: "text-[11px] font-medium text-[#0E7C6B] dark:text-[#61E9C8] hover:underline",
									children: "Vérifier les 5 scénarios"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-1.5",
								children: LIVE_INCIDENTS.map((inc) => {
									const applied = liveState.activeIncidents.includes(inc.id);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => onTriggerIncident(inc.id),
										className: `min-h-[32px] rounded-lg border px-2.5 text-[11px] font-medium transition whitespace-nowrap ${applied ? "border-[#C96D07] dark:border-[#FBBF24] text-[#C96D07] dark:text-[#FBBF24]" : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"}`,
										children: inc.shortLabel
									}, inc.id);
								})
							})]
						}),
						verificationReport && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5 rounded-xl border border-[var(--border-subtle)] p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4 text-[#0E7C6B] dark:text-[#61E9C8]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-semibold text-[var(--text-primary)]",
									children: [
										"Test accéléré (",
										verificationReport.testedAt,
										") · ",
										verificationReport.allPassed ? "Cohérent" : "À vérifier"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-[var(--border-subtle)]",
								children: verificationReport.items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "py-1.5 text-[11px]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-medium text-[var(--text-primary)]",
										children: [
											item.title,
											" · ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[var(--text-muted)]",
												children: item.summary
											})
										]
									})
								}, item.incidentId))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]",
								children: [
									"Programme & contraintes (",
									temporalEvents.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-[var(--border-subtle)]",
								children: temporalEvents.map((ev) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-2.5 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-baseline justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => onSelectAgent(ev.ownerAgent),
												className: "truncate text-left font-semibold text-[var(--text-primary)] hover:underline",
												children: ev.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `shrink-0 font-mono text-[11px] font-semibold aime-tabular ${ev.status === "conflict" ? "text-[#C92A2A] dark:text-[#FB7185]" : ev.status === "delayed" || ev.status === "compressed" ? "text-[#C96D07] dark:text-[#FBBF24]" : ev.status === "active" ? "text-[#0E7C6B] dark:text-[#61E9C8]" : "text-[var(--text-secondary)]"}`,
												children: formatMinutes(ev.recalculatedStartMinutes % 1440)
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-0.5 text-[11px] text-[var(--text-muted)] aime-tabular",
											children: [
												"Prévu ",
												formatMinutes(ev.plannedStartMinutes),
												ev.actualStartMinutes !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" · Réel ", formatMinutes(ev.actualStartMinutes % 1440)] }),
												ev.deltaMinutes !== 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
													" · Écart +",
													ev.deltaMinutes,
													" min"
												] }),
												ev.fixed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: " · Horaire fixe" }),
												ev.contractLimitMinutes && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" · Limite ", formatMinutes(ev.contractLimitMinutes % 1440)] })
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-0.5 text-[11px] text-[var(--text-muted)]",
											children: [
												ev.zone,
												" · ",
												ev.linkedVendorNames.join(", ") || ev.linkedGuestGroup
											]
										}),
										ev.constraintNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: `mt-0.5 text-[11px] font-medium ${ev.status === "conflict" ? "text-[#C92A2A] dark:text-[#FB7185]" : "text-[#C96D07] dark:text-[#FBBF24]"}`,
											children: ev.constraintNote
										})
									]
								}, ev.id))
							})]
						})
					] })
				]
			})
		]
	});
}
/**
* Role-based visibility & edit boundaries preparing future server-side RBAC.
* Guests NEVER see private budget, other guests, or vendor contracts.
* Vendors ONLY see their assigned mission, hours, venue, and linked documents.
*/
var ROLE_PERMISSIONS = {
	maries: {
		role: "maries",
		label: "Mariés",
		subtitle: "Pilotage complet et arbitrages finaux",
		canView: [
			"Mémoire collective",
			"12 agents",
			"Budget privé",
			"Contrats",
			"Invités & régimes",
			"Formules"
		],
		canEdit: [
			"Validations humaines",
			"Programme",
			"Invités",
			"Budget",
			"Rôles & invitations"
		],
		hiddenPrivate: [],
		securityNote: "Accès administrateur local — futur verrou OAuth / serveur à connecter."
	},
	invites: {
		role: "invites",
		label: "Invités",
		subtitle: "Invitation personnalisée & participation (prévisualisation locale)",
		canView: [
			"Faire-part & lieu",
			"Programme autorisé",
			"Lien cagnotte (simulé)",
			"Album souvenirs"
		],
		canEdit: [
			"Sa réponse RSVP",
			"Accompagnant(s)",
			"Préférences alimentaires",
			"Souvenir partagé"
		],
		hiddenPrivate: [
			"Budget privé",
			"Liste des autres invités",
			"Contrats prestataires",
			"Marges financières"
		],
		securityNote: "Prévisualisation locale — aucun lien distant sécurisé actif sans authentification serveur."
	},
	prestataires: {
		role: "prestataires",
		label: "Prestataires",
		subtitle: "Feuille de mission ciblée & disponibilité (prévisualisation locale)",
		canView: [
			"Sa mission",
			"Horaires & lieu",
			"Contraintes techniques",
			"Son contrat autorisé"
		],
		canEdit: ["Confirmation de disponibilité", "Signalement de retard (proposé)"],
		hiddenPrivate: [
			"Budget global du couple",
			"Cagnotte privée",
			"Autres devis concurrents",
			"Liste complète invités"
		],
		securityNote: "Prévisualisation locale — futur portail prestataire isolé par jeton signé."
	}
};
/**
* Pure projection of the Guest Experience straight from the single Collective Memory.
* Strips ALL private budget, contract, and other-guest records.
*/
function buildGuestExperienceProjection(wedding, guestId) {
	const missingInfo = [];
	if (wedding.profile.dateLabel === "Date à définir") missingInfo.push("Date exacte à compléter par les mariés");
	if (wedding.profile.venue === "Lieu à rechercher") missingInfo.push("Lieu de réception à confirmer");
	const publicSchedule = wedding.timeline.filter((ev) => !/installation|préparatifs/i.test(ev.title)).map((ev) => ({
		id: ev.id,
		title: ev.title.replace(/\s*\(proposition\)/i, ""),
		timeLabel: formatMinutes(ev.startMinutes % 1440),
		zone: ev.zone
	}));
	const target = wedding.profile.cagnotteTarget;
	const confirmedContrib = wedding.contributions.filter((c) => c.status === "confirmed").reduce((s, c) => s + c.amount, 0);
	const g = guestId ? wedding.guests.find((x) => x.id === guestId) : wedding.guests[0];
	return {
		coupleNames: wedding.profile.coupleNames,
		dateLabel: wedding.profile.dateLabel,
		venue: wedding.profile.venue,
		missingInfo,
		publicSchedule,
		cagnotteTarget: target,
		cagnotteProgressLabel: target > 0 ? `${Math.min(100, Math.round(confirmedContrib / target * 100))}% de l’objectif` : "À définir",
		memoriesCount: wedding.memories.length,
		selectedGuest: g ? {
			id: g.id,
			name: g.name,
			rsvp: g.rsvp,
			dietary: g.dietary
		} : null,
		simulatedLabel: true
	};
}
/**
* Pure projection of the Vendor Experience straight from the single Collective Memory.
* Shows strictly mission-relevant hours, constraints, and ONLY that vendor's contract.
*/
function buildVendorExperienceProjection(wedding, vendorId) {
	const vendor = vendorId ? wedding.vendors.find((v) => v.id === vendorId) : wedding.vendors[0] ?? null;
	const missingInfo = [];
	if (!vendor) missingInfo.push("Aucun prestataire enregistré pour le moment");
	if (wedding.profile.dateLabel === "Date à définir") missingInfo.push("Date exacte à confirmer");
	if (wedding.profile.venue === "Lieu à rechercher") missingInfo.push("Adresse précise à communiquer");
	const missionSchedule = wedding.timeline.slice(0, 6).map((ev) => ({
		id: ev.id,
		title: ev.title,
		timeLabel: formatMinutes(ev.startMinutes % 1440),
		zone: ev.zone
	}));
	const contract = vendor ? wedding.contracts.find((c) => c.vendorName === vendor.name) ?? null : null;
	const technicalConstraints = wedding.logistics.slice(0, 3).map((l) => `${l.label} : ${l.dependency}`);
	return {
		coupleNames: wedding.profile.coupleNames,
		dateLabel: wedding.profile.dateLabel,
		venue: wedding.profile.venue,
		vendor: vendor ? {
			id: vendor.id,
			name: vendor.name,
			specialty: vendor.specialty,
			status: vendor.status,
			delayMinutes: vendor.delayMinutes
		} : null,
		missionSchedule,
		technicalConstraints,
		authorizedContract: contract ? {
			id: contract.id,
			title: contract.title,
			status: contract.status,
			dueDate: contract.dueDate
		} : null,
		missingInfo,
		simulatedLabel: true
	};
}
/**
* Zone 2 panel projecting THREE role experiences (Mariés / Invités / Prestataires)
* directly from the SINGLE Collective Memory (zero duplicate databases).
* Strictly honest: labeled as local preview without remote auth connected.
*/
function ExperiencePanel({ wedding, initialRole = "invites", onClose, onSimulateGuestRsvp, onSimulateGuestContribution, onSimulateGuestMemory, onSimulateVendorAvailability }) {
	const [role, setRole] = (0, import_react.useState)(initialRole);
	const [selectedGuestId, setSelectedGuestId] = (0, import_react.useState)(wedding.guests[0]?.id ?? "");
	const [selectedVendorId, setSelectedVendorId] = (0, import_react.useState)(wedding.vendors[0]?.id ?? "");
	const [dietaryDraft, setDietaryDraft] = (0, import_react.useState)(wedding.guests[0]?.dietary ?? "Classique");
	const [contribAmount, setContribAmount] = (0, import_react.useState)("150");
	const [memoryDraft, setMemoryDraft] = (0, import_react.useState)("");
	const [feedback, setFeedback] = (0, import_react.useState)(null);
	const spec = ROLE_PERMISSIONS[role];
	const guestView = buildGuestExperienceProjection(wedding, selectedGuestId || void 0);
	const vendorView = buildVendorExperienceProjection(wedding, selectedVendorId || void 0);
	const notify = (msg) => {
		setFeedback(msg);
		window.setTimeout(() => setFeedback(null), 2800);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Expériences participatives issues de la mémoire collective",
		className: "aime-surface flex h-full min-h-0 flex-col overflow-hidden rounded-2xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base",
						children: "Expériences du mariage"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "truncate text-[11px] text-[var(--text-muted)]",
						children: "Projection unique depuis la mémoire collective · prévisualisation locale"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Fermer les expériences participatives",
					className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "shrink-0 px-4 pt-2.5 pb-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] p-1",
					children: [
						{
							id: "maries",
							label: "Mariés",
							Icon: Heart
						},
						{
							id: "invites",
							label: "Invités",
							Icon: Users
						},
						{
							id: "prestataires",
							label: "Prestataires",
							Icon: Briefcase
						}
					].map(({ id, label, Icon }) => {
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setRole(id);
								setFeedback(null);
							},
							className: `inline-flex min-h-[34px] flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${role === id ? "bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-3.5 w-3.5" }), label]
						}, id);
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "aime-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-4 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/8 p-2.5 text-[11px] leading-relaxed text-[var(--text-secondary)]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 font-semibold text-[#C96D07] dark:text-[#FBBF24]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "h-3.5 w-3.5 shrink-0" }), "Prévisualisation locale (authentification serveur non connectée)"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-0.5",
							children: spec.securityNote
						})]
					}),
					feedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "status",
						"aria-live": "polite",
						className: "flex items-center gap-1.5 rounded-xl border border-[#61E9C8]/40 bg-[#61E9C8]/10 px-3 py-2 text-xs font-medium text-[#0E7C6B] dark:text-[#61E9C8]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 shrink-0" }), feedback]
					}),
					role === "maries" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold text-[var(--text-primary)]",
								children: wedding.profile.coupleNames
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-[var(--text-muted)]",
								children: [
									wedding.profile.dateLabel,
									" · ",
									wedding.profile.venue,
									" · ",
									wedding.profile.expectedGuests,
									" invités prévus"
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2 border-t border-[var(--border-subtle)] pt-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-[var(--text-primary)]",
										children: "Visible & modifiable"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs leading-relaxed text-[var(--text-secondary)]",
										children: spec.canView.join(" · ")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-[var(--text-muted)]",
										children: [
											"Actions souveraines : ",
											spec.canEdit.join(" · "),
											"."
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5 border-t border-[var(--border-subtle)] pt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-[var(--text-primary)]",
									children: "Génération automatique des espaces"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs leading-relaxed text-[var(--text-secondary)]",
									children: "Les vues Invités et Prestataires ci-contre sont générées automatiquement à partir des seules données validées dans cette mémoire collective. Aucune confirmation ni aucun paiement fictif n’est ajouté."
								})]
							})
						]
					}),
					role === "invites" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-3.5 space-y-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-mono text-[10px] tracking-wider text-[var(--text-muted)]",
										children: "FAIRE-PART NUMÉRIQUE · APERÇU"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-base font-semibold text-[var(--text-primary)]",
										children: guestView.coupleNames
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-[var(--text-secondary)]",
										children: [
											guestView.dateLabel,
											" · ",
											guestView.venue
										]
									}),
									guestView.missingInfo.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-2 space-y-1 rounded-lg bg-[#F59E0B]/10 p-2 text-[11px] text-[#C96D07] dark:text-[#FBBF24]",
										children: guestView.missingInfo.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "flex items-center gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-3 w-3 shrink-0" }),
												" ",
												m
											]
										}, i))
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2 border-t border-[var(--border-subtle)] pt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-[var(--text-primary)]",
									children: "Ma réponse aux invités (simulée)"
								}), wedding.guests.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-[var(--text-muted)]",
									children: "Aucun invité enregistré dans ce projet. Ajoutez d’abord des invités via « + → Ajouter » pour tester le parcours de réponse aux invités."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: guestView.selectedGuest?.id ?? "",
										onChange: (e) => {
											const id = e.target.value;
											setSelectedGuestId(id);
											const found = wedding.guests.find((x) => x.id === id);
											if (found) setDietaryDraft(found.dietary);
										},
										className: "min-h-[38px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]",
										children: wedding.guests.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: g.id,
											children: [
												g.name,
												" (",
												g.rsvp === "confirmed" ? "Confirmé" : g.rsvp === "pending" ? "En attente" : "Décliné",
												")"
											]
										}, g.id))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: dietaryDraft,
										onChange: (e) => setDietaryDraft(e.target.value),
										placeholder: "Préférence alimentaire (ex. Végétarien, sans gluten)",
										className: "min-h-[36px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
									}),
									guestView.selectedGuest && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-center gap-1.5",
										children: [
											"confirmed",
											"pending",
											"declined"
										].map((status) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												onSimulateGuestRsvp(guestView.selectedGuest.id, status, dietaryDraft.trim() || "Classique");
												notify("Réponse propagée aux invités, au plan de table, au budget, au calendrier et aux messages.");
											},
											className: `min-h-[36px] flex-1 rounded-lg border px-2 text-xs font-medium transition ${guestView.selectedGuest?.rsvp === status ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--surface-solid)]" : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"}`,
											children: status === "confirmed" ? "Présent" : status === "pending" ? "Indécis" : "Absent"
										}, status))
									})
								] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5 border-t border-[var(--border-subtle)] pt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-[var(--text-primary)]",
									children: "Programme public autorisé"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "divide-y divide-[var(--border-subtle)]",
									children: guestView.publicSchedule.map((ev) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-baseline justify-between gap-2 py-1.5 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate font-medium text-[var(--text-primary)]",
											children: ev.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "shrink-0 font-mono text-[11px] text-[var(--text-muted)] aime-tabular",
											children: [
												ev.timeLabel,
												" · ",
												ev.zone
											]
										})]
									}, ev.id))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2 border-t border-[var(--border-subtle)] pt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-baseline justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-[var(--text-primary)]",
										children: "Cagnotte (simulée — 0 transaction)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] text-[var(--text-muted)] aime-tabular",
										children: guestView.cagnotteProgressLabel
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: "10",
										value: contribAmount,
										onChange: (e) => setContribAmount(e.target.value),
										className: "min-h-[36px] w-24 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)] aime-tabular"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											const amt = Number(contribAmount);
											if (!amt || amt <= 0) return;
											onSimulateGuestContribution(guestView.selectedGuest?.name ?? "Invité (simulation)", amt, "Voyage de noces");
											notify(`Contribution simulée de ${formatEur(amt)} enregistrée (aucun paiement réel).`);
										},
										className: "min-h-[36px] flex-1 rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)]",
										children: "Simuler une participation"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2 border-t border-[var(--border-subtle)] pt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-semibold text-[var(--text-primary)]",
									children: [
										"Partager un souvenir (",
										guestView.memoriesCount,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: memoryDraft,
										onChange: (e) => setMemoryDraft(e.target.value),
										placeholder: "Un mot pour les mariés…",
										className: "min-h-[36px] min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											if (!memoryDraft.trim()) return;
											const author = guestView.selectedGuest?.name ?? "Invité";
											onSimulateGuestMemory(memoryDraft.trim(), author);
											setMemoryDraft("");
											notify("Souvenir ajouté à l’album collectif.");
										},
										className: "min-h-[36px] shrink-0 rounded-xl bg-[var(--text-primary)] px-3 text-xs font-medium text-[var(--surface-solid)]",
										children: "Ajouter"
									})]
								})]
							})
						]
					}),
					role === "prestataires" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-4",
						children: wedding.vendors.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-3.5 text-xs text-[var(--text-muted)]",
							children: "Aucun prestataire affecté à ce projet pour le moment. Les feuilles de mission apparaîtront dès qu’un prestataire sera ajouté."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: vendorView.vendor?.id ?? "",
								onChange: (e) => setSelectedVendorId(e.target.value),
								className: "min-h-[38px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]",
								children: wedding.vendors.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: v.id,
									children: [
										v.name,
										" — ",
										v.specialty
									]
								}, v.id))
							}),
							vendorView.vendor && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-3.5 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-baseline justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-sm font-semibold text-[var(--text-primary)]",
											children: vendorView.vendor.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono text-[10px] text-[var(--text-muted)]",
											children: vendorView.vendor.specialty
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-[var(--text-secondary)]",
										children: [
											vendorView.dateLabel,
											" · ",
											vendorView.venue
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 pt-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												onSimulateVendorAvailability(vendorView.vendor.id, "confirmed", 0);
												notify("Disponibilité confirmée — impact vérifié sur le planning.");
											},
											className: `min-h-[36px] flex-1 rounded-lg border px-2 text-xs font-medium transition ${vendorView.vendor.status === "confirmed" ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--surface-solid)]" : "border-[var(--border-subtle)] text-[var(--text-secondary)]"}`,
											children: "Disponible"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												onSimulateVendorAvailability(vendorView.vendor.id, "delayed", 30);
												notify("Retard +30 min signalé — propagé vers le calendrier et la logistique.");
											},
											className: `min-h-[36px] flex-1 rounded-lg border px-2 text-xs font-medium transition ${vendorView.vendor.status === "delayed" ? "border-[#F59E0B] bg-[#F59E0B] text-[#060A12]" : "border-[var(--border-subtle)] text-[var(--text-secondary)]"}`,
											children: "Retard +30 min"
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5 border-t border-[var(--border-subtle)] pt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-[var(--text-primary)]",
									children: "Horaires de mission"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "divide-y divide-[var(--border-subtle)]",
									children: vendorView.missionSchedule.map((ev) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-baseline justify-between gap-2 py-1.5 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate font-medium text-[var(--text-primary)]",
											children: ev.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "shrink-0 font-mono text-[11px] text-[var(--text-muted)] aime-tabular",
											children: [
												ev.timeLabel,
												" · ",
												ev.zone
											]
										})]
									}, ev.id))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5 border-t border-[var(--border-subtle)] pt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-[var(--text-primary)]",
									children: "Contrat autorisé uniquement"
								}), vendorView.authorizedContract ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/50 p-2.5 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-medium text-[var(--text-primary)]",
										children: vendorView.authorizedContract.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-[var(--text-muted)]",
										children: [
											"Échéance : ",
											vendorView.authorizedContract.dueDate,
											" · Statut :",
											" ",
											vendorView.authorizedContract.status === "signed" ? "Signé" : vendorView.authorizedContract.status === "due_soon" ? "Échéance proche" : "À signer"
										]
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-[var(--text-muted)]",
									children: "Aucun contrat associé à ce prestataire."
								})]
							})
						] })
					}),
					spec.hiddenPrivate.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-t border-[var(--border-subtle)] pt-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-muted)]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-3 w-3" }), " Masqué pour ce rôle (confidentialité)"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]",
							children: spec.hiddenPrivate.join(" · ")
						})]
					})
				]
			})
		]
	});
}
async function analyzeIntentWithAI(intent, wedding) {
	const guests = computeGuestStats(wedding);
	const budget = computeBudgetTotals(wedding);
	const cagnotte = computeCagnotteTotals(wedding);
	const contracts = computeContractTotals(wedding);
	try {
		const response = await fetch("/api/ai/intent", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				intent,
				context: {
					coupleNames: wedding.profile.coupleNames,
					dateLabel: wedding.profile.dateLabel,
					venue: wedding.profile.venue,
					guestsConfirmed: guests.confirmed,
					guestsTotal: guests.total,
					guestsPending: guests.pending,
					budgetCap: budget.cap,
					budgetActual: budget.actual,
					budgetRemaining: budget.remaining,
					cagnotteConfirmed: cagnotte.confirmed,
					cagnotteTarget: cagnotte.target,
					contractsSigned: contracts.signed,
					contractsTotal: contracts.total,
					delayedVendors: wedding.vendors.filter((v) => v.status === "delayed").map((v) => v.name)
				}
			})
		});
		const data = await response.json();
		if (!response.ok) return {
			summary: "",
			targetAgents: [],
			cyclePhase: "COMPRENDRE",
			proposedActions: [],
			deterministicNotes: [],
			mode: "error",
			errorMessage: data?.error || "Le moteur IA serveur n’a pas pu répondre."
		};
		return {
			...data,
			mode: "gemini"
		};
	} catch (err) {
		return {
			summary: "",
			targetAgents: [],
			cyclePhase: "COMPRENDRE",
			proposedActions: [],
			deterministicNotes: [],
			mode: "error",
			errorMessage: err instanceof Error ? `Erreur réseau : ${err.message}` : "Impossible de joindre le moteur IA serveur."
		};
	}
}
var CONNECTOR_REGISTRY = [
	{
		id: "local-engine",
		name: "Moteur proactif & règles déterministes",
		category: "Noyau",
		status: "operationnel",
		statusLabel: "Opérationnel",
		description: "Détection locale, convergence des priorités, calculs exacts et déduplication (0 € IA)."
	},
	{
		id: "server-eval",
		name: "Évaluation proactive serveur (/api/engine/evaluate)",
		category: "Serveur",
		status: "connecte",
		statusLabel: "Prêt serveur",
		description: "Point d’entrée prêt pour exécuter les vérifications même application fermée."
	},
	{
		id: "local-storage",
		name: "Mémoire locale du navigateur",
		category: "Persistance",
		status: "operationnel",
		statusLabel: "Opérationnel",
		description: "Sauvegarde automatique des modifications, priorités et niveau d’autonomie."
	},
	{
		id: "gemini-server",
		name: "Orchestrateur IA à la demande (Gemini)",
		category: "Intelligence",
		status: "connecte",
		statusLabel: "Connecté",
		description: "Sollicité uniquement pour les intentions complexes ou la recherche de solutions."
	},
	{
		id: "demo-wedding",
		name: "Données pilotes & scénarios A / B / C",
		category: "Données",
		status: "simule",
		statusLabel: "Simulé",
		description: "Mariage Camille & Gabriel (26 juin 2027, 80 invités, 25 000 €) entièrement fictif."
	},
	{
		id: "supabase",
		name: "Supabase (Base & synchronisation)",
		category: "Backend",
		status: "a_connecter",
		statusLabel: "À connecter",
		description: "Synchronisation multi-appareils, comptes couple/témoins et stockage photos privé."
	},
	{
		id: "email-sms",
		name: "Messagerie Email / SMS",
		category: "Communication",
		status: "a_connecter",
		statusLabel: "À connecter",
		description: "Aucun message externe réel n’est envoyé ; tous les envois restent simulés."
	},
	{
		id: "payments",
		name: "Passerelle de paiement & cagnotte",
		category: "Finance",
		status: "a_connecter",
		statusLabel: "À connecter",
		description: "Paiements et encaissements strictement bloqués sans connecteur et accord humain."
	},
	{
		id: "esign",
		name: "Signature électronique & agenda",
		category: "Contrats",
		status: "a_connecter",
		statusLabel: "À connecter",
		description: "Signatures contractuelles et synchronisation Google Calendar à activer ultérieurement."
	}
];
function FormulaPanel({ formulas, agents, selectedCompositionAgents, onToggleCompositionAgent, onSetCompositionAgents, onSaveFormula, onToggleFormulaEnabled, onDeleteFormula, onRunFormula }) {
	const [subTab, setSubTab] = (0, import_react.useState)("library");
	const [draftName, setDraftName] = (0, import_react.useState)("");
	const [draftTrigger, setDraftTrigger] = (0, import_react.useState)("");
	const [draftDescription, setDraftDescription] = (0, import_react.useState)("");
	const [aiPrompt, setAiPrompt] = (0, import_react.useState)("");
	const [aiLoading, setAiLoading] = (0, import_react.useState)(false);
	const [aiError, setAiError] = (0, import_react.useState)(null);
	const [runFeedback, setRunFeedback] = (0, import_react.useState)(null);
	const [expandedId, setExpandedId] = (0, import_react.useState)(null);
	const [customCaps, setCustomCaps] = (0, import_react.useState)({});
	const draftFormula = (0, import_react.useMemo)(() => {
		const base = buildFormulaFromAgents({
			name: draftName || "Nouvelle formule AIME",
			description: draftDescription || "Composée directement sur la rosace.",
			triggerLabel: draftTrigger || "Déclenchement manuel",
			agents: selectedCompositionAgents,
			origin: "composee"
		});
		return {
			...base,
			steps: base.steps.map((s) => {
				const chosenCapId = customCaps[s.agentId];
				const cap = chosenCapId ? getCapabilityById(chosenCapId) : void 0;
				return cap && cap.agentId === s.agentId ? {
					...s,
					capabilityId: cap.id,
					requiresHumanValidation: cap.requiresHumanValidation,
					note: cap.name
				} : s;
			})
		};
	}, [
		draftName,
		draftDescription,
		draftTrigger,
		selectedCompositionAgents,
		customCaps
	]);
	const draftReport = (0, import_react.useMemo)(() => validateFormula(draftFormula), [draftFormula]);
	const handleDownloadJSON = (formula) => {
		const blob = new Blob([exportFormulaAsJSON(formula)], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${formula.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.aime-formula.json`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	};
	const handleComposeWithGemini = async (e) => {
		e.preventDefault();
		if (!aiPrompt.trim() || aiLoading) return;
		setAiLoading(true);
		setAiError(null);
		try {
			const response = await fetch("/api/ai/compose-formula", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ intent: aiPrompt.trim() })
			});
			const data = await response.json();
			if (!response.ok) {
				setAiError(data?.error || "Impossible de composer cette formule avec Gemini.");
				setAiLoading(false);
				return;
			}
			if (Array.isArray(data.agents)) onSetCompositionAgents(data.agents);
			if (typeof data.name === "string") setDraftName(data.name);
			if (typeof data.triggerLabel === "string") setDraftTrigger(data.triggerLabel);
			if (typeof data.description === "string") setDraftDescription(data.description);
			if (data.capabilities && typeof data.capabilities === "object") setCustomCaps(data.capabilities);
			setAiPrompt("");
		} catch (err) {
			setAiError(err instanceof Error ? err.message : "Erreur réseau.");
		} finally {
			setAiLoading(false);
		}
	};
	const handleSaveDraft = () => {
		if (!draftReport.valid) return;
		onSaveFormula({
			...draftFormula,
			id: `form-${Date.now().toString(36)}`
		});
		setDraftName("");
		setDraftTrigger("");
		setDraftDescription("");
		setCustomCaps({});
		onSetCompositionAgents([]);
		setSubTab("library");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] p-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => setSubTab("library"),
				className: `min-h-[34px] flex-1 rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${subTab === "library" ? "bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm" : "text-[var(--text-secondary)]"}`,
				children: [
					"Bibliothèque (",
					formulas.length,
					")"
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => setSubTab("compose"),
				className: `min-h-[34px] flex-1 rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${subTab === "compose" ? "bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm" : "text-[var(--text-secondary)]"}`,
				children: [
					"Composer (",
					selectedCompositionAgents.length,
					")"
				]
			})]
		}), subTab === "library" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "divide-y divide-[var(--border-subtle)]",
			children: formulas.map((formula) => {
				const report = validateFormula(formula);
				const isExpanded = expandedId === formula.id;
				const feedback = runFeedback?.formulaId === formula.id ? runFeedback : null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-3 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-semibold text-[var(--text-primary)]",
									children: formula.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-[var(--text-muted)]",
									children: [
										formula.trigger.label,
										" · ",
										formula.steps.length,
										" étape(s)",
										report.humanValidationCount > 0 ? " · validation requise" : "",
										!formula.enabled ? " · désactivée" : ""
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onToggleFormulaEnabled(formula.id),
								"aria-label": formula.enabled ? "Désactiver la formule" : "Activer la formule",
								className: `flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${formula.enabled ? "border-[#0E7C6B]/40 text-[#0E7C6B] dark:border-[#61E9C8]/40 dark:text-[#61E9C8]" : "border-[var(--border-subtle)] text-[var(--text-muted)]"}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Power, { className: "h-3.5 w-3.5" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center gap-1 text-[11px] text-[var(--text-secondary)]",
							children: formula.agents.map((agId, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1",
								children: [idx > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[var(--text-muted)]",
									children: "→"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: agents[agId]?.shortName ?? agId })]
							}, `${formula.id}-${agId}`))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: !formula.enabled,
									onClick: () => {
										const out = onRunFormula(formula, "simulate");
										setRunFeedback({
											formulaId: formula.id,
											logs: out.logs,
											mode: "simulate"
										});
									},
									className: "inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-40 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "h-3 w-3" }), " Simuler"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: !formula.enabled,
									onClick: () => {
										const out = onRunFormula(formula, "live");
										setRunFeedback({
											formulaId: formula.id,
											logs: out.logs,
											mode: "live"
										});
									},
									className: "inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-[var(--text-primary)] px-2.5 py-1 text-xs font-medium text-[var(--surface-solid)] transition hover:opacity-90 disabled:opacity-40 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "h-3 w-3" }), " Exécuter"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => handleDownloadJSON(formula),
									"aria-label": "Exporter en JSON",
									className: "inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 py-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3 w-3" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setExpandedId(isExpanded ? null : formula.id),
									className: "inline-flex min-h-[32px] items-center gap-0.5 px-2 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]",
									children: ["Ce qui a été fait", isExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "h-3.5 w-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-3.5 w-3.5" })]
								}),
								formula.origin !== "bibliotheque" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onDeleteFormula(formula.id),
									"aria-label": "Supprimer la formule",
									className: "inline-flex min-h-[32px] items-center px-1.5 text-[var(--text-muted)] hover:text-[#C92A2A] dark:hover:text-[#FB7185]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
								})
							]
						}),
						feedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg bg-[var(--surface-muted)] px-3 py-2 text-[11px] text-[var(--text-secondary)] space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold text-[var(--text-primary)]",
								children: feedback.mode === "simulate" ? "Résultat simulation (sans modification)" : "Exécution terminée"
							}), feedback.logs.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["• ", line] }, i))]
						}),
						isExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5 pt-1 text-[11px] text-[var(--text-muted)]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Résultat attendu : ", formula.expectedOutcome] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Vérification : ", formula.verificationRule] }),
								formula.history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "italic",
									children: "Aucune exécution enregistrée."
								}) : formula.history.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-mono text-[10px]",
									children: [
										h.timestamp,
										" · ",
										h.mode === "simulate" ? "simu" : "réel",
										" · ",
										h.summary
									]
								}, h.id))
							]
						})
					]
				}, formula.id);
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-[var(--text-secondary)]",
					children: "Touchez les agents directement sur la rosace pour les relier au centre et composer l’ordre d’exécution."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleComposeWithGemini,
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: aiPrompt,
						onChange: (e) => setAiPrompt(e.target.value),
						placeholder: "Demander une formule à Gemini…",
						className: "min-h-[38px] min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] aime-focus-field"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "submit",
						disabled: aiLoading || !aiPrompt.trim(),
						className: "inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] disabled:opacity-40 whitespace-nowrap",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-3 w-3" }),
							" ",
							aiLoading ? "…" : "Proposer"
						]
					})]
				}),
				aiError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-[#C92A2A] dark:text-[#FB7185]",
					children: aiError
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 gap-2 sm:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: draftName,
						onChange: (e) => setDraftName(e.target.value),
						placeholder: "Nom de la formule",
						className: "min-h-[38px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: draftTrigger,
						onChange: (e) => setDraftTrigger(e.target.value),
						placeholder: "Déclencheur (ex. : Alerte pluie)",
						className: "min-h-[38px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
					})]
				}),
				selectedCompositionAgents.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] px-3",
					children: draftFormula.steps.map((step) => {
						const caps = getCapabilitiesForAgent(step.agentId);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono text-[10px] text-[var(--text-muted)]",
											children: [step.order, "."]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentIcon, {
											id: step.agentId,
											size: 14
										}),
										agents[step.agentId].name
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onToggleCompositionAgent(step.agentId),
									className: "text-[11px] text-[var(--text-muted)] hover:text-[#C92A2A] dark:hover:text-[#FB7185]",
									children: "Retirer"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: step.capabilityId,
								onChange: (e) => setCustomCaps((prev) => ({
									...prev,
									[step.agentId]: e.target.value
								})),
								className: "min-h-[34px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-2 text-xs text-[var(--text-primary)]",
								children: caps.map((cap) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: cap.id,
									children: [cap.name, cap.status === "a_connecter" ? " (à connecter)" : cap.status === "simule" ? " (simulé)" : ""]
								}, cap.id))
							})]
						}, step.id);
					})
				}),
				draftReport.errors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-1 text-xs text-[#C92A2A] dark:text-[#FB7185]",
					children: draftReport.errors.map((err, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-3.5 w-3.5 shrink-0" }),
							" ",
							err
						]
					}, i))
				}),
				draftReport.warnings.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-1 text-[11px] text-[#C96D07] dark:text-[#FBBF24]",
					children: draftReport.warnings.map((w, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["• ", w] }, i))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: !draftReport.valid,
							onClick: () => {
								const out = onRunFormula(draftFormula, "simulate");
								setRunFeedback({
									formulaId: draftFormula.id,
									logs: out.logs,
									mode: "simulate"
								});
							},
							className: "inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] disabled:opacity-40 whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "h-3.5 w-3.5" }), " Simuler"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: !draftReport.valid,
							onClick: handleSaveDraft,
							className: "inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-xl bg-[var(--text-primary)] px-3 text-xs font-semibold text-[var(--surface-solid)] disabled:opacity-40 whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), " Enregistrer"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: !draftReport.valid,
							onClick: () => handleDownloadJSON(draftFormula),
							"aria-label": "Exporter le brouillon en JSON",
							className: "flex min-h-[38px] w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] disabled:opacity-40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3.5 w-3.5" })
						})
					]
				}),
				runFeedback?.formulaId === draftFormula.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg bg-[var(--surface-muted)] px-3 py-2 text-[11px] text-[var(--text-secondary)] space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold text-[var(--text-primary)]",
						children: "Prévisualisation simulée"
					}), runFeedback.logs.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["• ", line] }, i))]
				})
			]
		})]
	});
}
var STATUS_META = {
	confirme: {
		label: "Confirmé",
		cls: "text-[#0E7C6B] dark:text-[#61E9C8]"
	},
	deduit: {
		label: "Déduit",
		cls: "text-[#1D6FBF] dark:text-[#50BFFF]"
	},
	propose: {
		label: "Proposé",
		cls: "text-[#6E45D1] dark:text-[#B5A2FF]"
	},
	manquant: {
		label: "Manquant",
		cls: "text-[#C96D07] dark:text-[#FBBF24]"
	}
};
/**
* In-flow Zone 2 « Créer mon projet » inside the existing + capsule:
* - Free-text human intention + optional progressive details (0 Gemini calls)
* - Epistemic breakdown across 12 dimensions (confirmé / déduit / proposé / manquant)
* - 3 comparable scenarios (Économique / Équilibré / Expérience prioritaire)
* - High-impact progressive questions & accept/refuse proposed preferences
* - Activates AIME AUTOPILOT cleanly upon validation (0 fake records)
*/
function ProjectPanel({ projects, activeProjectId, onCreateProject, onPreviewGenesis, onSwitchProject, onRenameProject, onDeleteProject }) {
	const [view, setView] = (0, import_react.useState)("create");
	const [rawIntent, setRawIntent] = (0, import_react.useState)("");
	const [showDetails, setShowDetails] = (0, import_react.useState)(false);
	const [coupleNames, setCoupleNames] = (0, import_react.useState)("");
	const [dateLabel, setDateLabel] = (0, import_react.useState)("");
	const [venue, setVenue] = (0, import_react.useState)("");
	const [guestCount, setGuestCount] = (0, import_react.useState)("");
	const [budgetCap, setBudgetCap] = (0, import_react.useState)("");
	const [preferences, setPreferences] = (0, import_react.useState)("");
	const [nonNegotiables, setNonNegotiables] = (0, import_react.useState)("");
	const [selectedScenario, setSelectedScenario] = (0, import_react.useState)("equilibre");
	const [rejectedLabels, setRejectedLabels] = (0, import_react.useState)([]);
	const [showBlueprints, setShowBlueprints] = (0, import_react.useState)(false);
	const [editingId, setEditingId] = (0, import_react.useState)(null);
	const [editingName, setEditingName] = (0, import_react.useState)("");
	const briefInput = (0, import_react.useMemo)(() => ({
		rawIntent,
		coupleNames,
		dateLabel,
		venue,
		guestCount: guestCount ? Number(guestCount) : null,
		budgetCap: budgetCap ? Number(budgetCap) : null,
		preferences,
		nonNegotiables,
		rejectedPreferenceLabels: rejectedLabels
	}), [
		rawIntent,
		coupleNames,
		dateLabel,
		venue,
		guestCount,
		budgetCap,
		preferences,
		nonNegotiables,
		rejectedLabels
	]);
	const genesis = (0, import_react.useMemo)(() => composeGenesisPlan(briefInput), [briefInput]);
	(0, import_react.useEffect)(() => {
		if (view === "create" && (rawIntent.trim() || guestCount || budgetCap || coupleNames.trim())) onPreviewGenesis?.(genesis.rosaceSummary);
		else if (view !== "create") onPreviewGenesis?.(null);
	}, [
		view,
		rawIntent,
		guestCount,
		budgetCap,
		coupleNames,
		genesis.rosaceSummary,
		onPreviewGenesis
	]);
	const handleSubmit = (e) => {
		e.preventDefault();
		const acceptedPrefs = genesis.proposedPreferences.map((p) => ({
			id: p.id,
			domain: p.domain,
			label: p.label,
			strength: p.origin === "confirme" ? p.strength : "souhaitable",
			note: p.note,
			updatedAt: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
		}));
		onCreateProject(briefInput, selectedScenario, acceptedPrefs);
		setRawIntent("");
		setCoupleNames("");
		setDateLabel("");
		setVenue("");
		setGuestCount("");
		setBudgetCap("");
		setPreferences("");
		setNonNegotiables("");
		setRejectedLabels([]);
		setShowDetails(false);
		onPreviewGenesis?.(null);
	};
	const handleExport = (project) => {
		const json = exportProjectAsJSON(project);
		const blob = new Blob([json], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `aime-${project.id}.json`;
		a.click();
		URL.revokeObjectURL(url);
	};
	const activeScenarioObj = genesis.scenarios.find((s) => s.id === selectedScenario) ?? genesis.scenarios[1];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] p-0.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setView("create"),
				className: `min-h-[32px] flex-1 rounded-md px-2 text-[11px] font-medium transition whitespace-nowrap ${view === "create" ? "bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm" : "text-[var(--text-secondary)]"}`,
				children: "Créer mon projet"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => setView("list"),
				className: `min-h-[32px] flex-1 rounded-md px-2 text-[11px] font-medium transition whitespace-nowrap ${view === "list" ? "bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm" : "text-[var(--text-secondary)]"}`,
				children: [
					"Mes projets (",
					projects.length,
					")"
				]
			})]
		}), view === "create" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: handleSubmit,
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-[var(--text-secondary)]",
					children: "Exprimez librement votre mariage idéal. AIME compose 3 scénarios sans jamais inventer de prestataire, devis ou paiement."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					rows: 2,
					value: rawIntent,
					onChange: (e) => setRawIntent(e.target.value),
					placeholder: "Ex. : Mariage champêtre de Léa et Hugo en septembre 2027 à Lyon pour 90 invités, budget 22 000 €, végétarien, musique acoustique puis DJ…",
					className: "w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] aime-focus-field"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setShowDetails((v) => !v),
					className: "text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
					children: showDetails ? "Masquer les précisions manuelles" : "+ Préciser manuellement (sans IA)"
				}),
				showDetails && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2 border-t border-[var(--border-subtle)] pt-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: coupleNames,
							onChange: (e) => setCoupleNames(e.target.value),
							placeholder: "Prénoms des mariés",
							className: "min-h-[36px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: dateLabel,
								onChange: (e) => setDateLabel(e.target.value),
								placeholder: "Date ou période",
								className: "min-h-[36px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: venue,
								onChange: (e) => setVenue(e.target.value),
								placeholder: "Lieu / région",
								className: "min-h-[36px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: "2",
								max: "1000",
								value: guestCount,
								onChange: (e) => setGuestCount(e.target.value),
								placeholder: "Invités (~)",
								className: "min-h-[36px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)] aime-tabular"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: "1000",
								step: "500",
								value: budgetCap,
								onChange: (e) => setBudgetCap(e.target.value),
								placeholder: "Budget max (€)",
								className: "min-h-[36px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)] aime-tabular"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: preferences,
							onChange: (e) => setPreferences(e.target.value),
							placeholder: "Ambiance, musique, alimentation, PMR, navettes…",
							className: "min-h-[36px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: nonNegotiables,
							onChange: (e) => setNonNegotiables(e.target.value),
							placeholder: "Éléments non négociables (séparés par virgule)",
							className: "min-h-[36px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--text-primary)]"
						})
					]
				}),
				genesis.incompatible && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1 rounded-xl border border-[#DC3545]/35 bg-[#DC3545]/8 p-2.5 text-[11px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold text-[#C92A2A] dark:text-[#FB7185]",
						children: "Contraintes incompatibles détectées"
					}), genesis.incompatibilityReasons.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[var(--text-primary)]",
						children: r
					}, i))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10.5px] font-semibold uppercase tracking-wide text-[var(--text-muted)]",
							children: "3 organisations comparables (estimations indicatives)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-3 gap-1",
							children: genesis.scenarios.map((sc) => {
								const active = selectedScenario === sc.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setSelectedScenario(sc.id),
									className: `rounded-xl border px-1.5 py-2 text-center transition ${active ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--surface-solid)]" : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-[10.5px] font-semibold",
										children: sc.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-0.5 font-mono text-[10px] aime-tabular",
										children: formatEur(sc.estimatedTotalEur)
									})]
								}, sc.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/45 p-2.5 text-[10.5px] space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-semibold text-[var(--text-primary)]",
									children: [
										activeScenarioObj.label,
										" · ",
										formatEur(activeScenarioObj.perGuestEstimatedEur),
										" / inv. (réserve ",
										formatEur(activeScenarioObj.reserveEur),
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[var(--text-secondary)]",
									children: activeScenarioObj.tagline
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[var(--text-muted)]",
									children: activeScenarioObj.tradeoffs.join(" · ")
								}),
								activeScenarioObj.constraints.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[#C96D07] dark:text-[#FBBF24]",
									children: activeScenarioObj.constraints[0]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "italic text-[var(--text-muted)]",
									children: activeScenarioObj.estimationDisclaimer
								})
							]
						})
					]
				}),
				genesis.questions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/30 p-2.5 text-[10.5px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-semibold text-[var(--text-primary)]",
						children: [
							"Questions prioritaires (",
							genesis.questions.length,
							")"
						]
					}), genesis.questions.slice(0, 3).map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[var(--text-secondary)]",
						children: [
							"• ",
							q.question,
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[var(--text-muted)]",
								children: [
									"(débloque ",
									q.unlocksMissionsCount,
									" missions)"
								]
							})
						]
					}, q.id))]
				}),
				genesis.proposedPreferences.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1 text-[10.5px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold text-[var(--text-muted)]",
						children: "Préférences retenues (refusables)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-1",
						children: genesis.proposedPreferences.map((pref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 py-0.5 text-[var(--text-secondary)]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								pref.label,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: STATUS_META[pref.origin].cls,
									children: [
										"(",
										pref.origin === "deduit" ? "déduit" : pref.strength,
										")"
									]
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": `Refuser ${pref.label}`,
								onClick: () => setRejectedLabels((prev) => [...prev, pref.label.replace(/^Ambiance : /, "")]),
								className: "text-[var(--text-muted)] hover:text-[#C92A2A]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3 w-3" })
							})]
						}, pref.id))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setShowBlueprints((v) => !v),
					className: "text-[10.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
					children: showBlueprints ? "Masquer le plan des 12 agents ▾" : "Voir le plan des 12 agents (0 faux donnée) ▸"
				}),
				showBlueprints && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "max-h-40 space-y-1 overflow-y-auto rounded-xl border border-[var(--border-subtle)] p-2 text-[10px]",
					children: genesis.agentBlueprints.map((bp) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-baseline justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate font-medium text-[var(--text-primary)]",
							children: bp.deliverable
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `shrink-0 ${STATUS_META[bp.epistemic].cls}`,
							children: STATUS_META[bp.epistemic].label
						})]
					}, bp.agentId))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "submit",
					className: "inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--text-primary)] text-xs font-semibold text-[var(--surface-solid)] transition hover:opacity-90",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }),
						" Valider « ",
						activeScenarioObj.label,
						" » & activer le suivi automatique"
					]
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "divide-y divide-[var(--border-subtle)]",
			children: projects.map((proj) => {
				const isActive = proj.id === activeProjectId;
				const isEditing = editingId === proj.id;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5 py-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-start justify-between gap-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [isEditing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: (e) => {
									e.preventDefault();
									if (editingName.trim()) onRenameProject(proj.id, editingName.trim());
									setEditingId(null);
								},
								className: "flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: editingName,
									onChange: (e) => setEditingName(e.target.value),
									autoFocus: true,
									className: "min-h-[30px] flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-solid)] px-2 text-xs text-[var(--text-primary)]"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									"aria-label": "Enregistrer le nom",
									className: "flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--text-primary)] text-[var(--surface-solid)]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" })
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "truncate text-xs font-semibold text-[var(--text-primary)]",
								children: [proj.name, isActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-1.5 text-[10px] font-medium text-[#0E7C6B] dark:text-[#61E9C8]",
									children: "· Actif"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-0.5 truncate text-[11px] text-[var(--text-muted)] aime-tabular",
								children: [
									proj.snapshot.wedding.profile.dateLabel,
									" ·",
									" ",
									proj.snapshot.wedding.profile.expectedGuests,
									" inv. ·",
									" ",
									proj.snapshot.wedding.profile.budgetCap.toLocaleString("fr-FR"),
									" €",
									proj.isDemo ? " · Démonstration isolée" : " · Projet local"
								]
							})]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-1.5",
						children: [
							!isActive && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onSwitchProject(proj.id),
								className: "inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-[var(--text-primary)] px-2.5 text-[11px] font-medium text-[var(--surface-solid)]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, { className: "h-3 w-3" }), " Ouvrir"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setEditingId(proj.id);
									setEditingName(proj.name);
								},
								className: "inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-3 w-3" }), " Renommer"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleExport(proj),
								className: "inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3 w-3" }), " Exporter"]
							}),
							!proj.isDemo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onDeleteProject(proj.id),
								"aria-label": `Supprimer ${proj.name}`,
								className: "inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 text-[11px] text-[#C92A2A] dark:text-[#FB7185] hover:border-[#C92A2A]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3 w-3" })
							})
						]
					})]
				}, proj.id);
			})
		})]
	});
}
var VAULT_FORMAT = "aime-vault";
var VAULT_ITERATIONS = 6e5;
function bytesToHex(bytes) {
	return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}
function hexToBytes(hex) {
	if (hex.length % 2 !== 0 || /[^0-9a-fA-F]/.test(hex)) throw new Error("Hex invalide.");
	const out = new Uint8Array(hex.length / 2);
	for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
	return out;
}
function utf8ToString(bytes) {
	return new TextDecoder().decode(bytes);
}
function stringToBytes(s) {
	return new TextEncoder().encode(s);
}
function bytesToBase64(bytes) {
	let binary = "";
	for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
	return btoa(binary);
}
function base64ToBytes(b64) {
	const binary = atob(b64);
	const out = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
	return out;
}
function getCrypto() {
	const c = globalThis.crypto;
	if (!c?.subtle) throw new Error("WebCrypto indisponible dans cet environnement.");
	return c;
}
async function deriveKey(password, saltHex, iterations) {
	const c = getCrypto();
	const saltBytes = hexToBytes(saltHex);
	const passwordKey = await c.subtle.importKey("raw", stringToBytes(password), "PBKDF2", false, ["deriveKey"]);
	return c.subtle.deriveKey({
		name: "PBKDF2",
		salt: saltBytes,
		iterations,
		hash: "SHA-256"
	}, passwordKey, {
		name: "AES-GCM",
		length: 256
	}, false, ["encrypt", "decrypt"]);
}
function stripSecrets(project) {
	return JSON.parse(JSON.stringify(project, (key, value) => {
		if (/key|token|secret|password|credential/i.test(String(key))) return void 0;
		return value;
	}));
}
function validateProjectRecord(p) {
	if (typeof p !== "object" || p === null) throw new Error("Projet illisible dans la mémoire portable.");
	if (typeof p.id !== "string" || p.id.length === 0) throw new Error("Projet sans identifiant valide.");
	if (typeof p.name !== "string" || p.name.length === 0) throw new Error("Projet sans nom valide.");
	if (!p.snapshot || typeof p.snapshot !== "object") throw new Error("Projet sans snapshot valide.");
	const w = p.snapshot.wedding;
	if (!w || typeof w !== "object") throw new Error("Snapshot sans données de mariage valide.");
	if (!w.profile || typeof w.profile !== "object") throw new Error("Profil de mariage manquant.");
	if (!Array.isArray(w.timeline) || !Array.isArray(w.guests) || !Array.isArray(w.tables) || !Array.isArray(w.budget)) throw new Error("Snapshot incohérent (tableaux manquants).");
	if (!Array.isArray(w.vendors) || !Array.isArray(w.contracts) || !Array.isArray(w.contributions)) throw new Error("Snapshot incohérent (prestataires/contrats/contributions manquants).");
}
var MIGRATIONS = { 0: (payload) => ({
	...payload,
	schema: "aime-vault-payload",
	version: 1,
	project: payload.project ?? {
		id: "migrated",
		name: "Projet migré",
		isDemo: false,
		createdAt: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		updatedAt: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		missingFields: [],
		preferences: "",
		snapshot: payload.snapshot,
		formulas: payload.formulas ?? []
	}
}) };
function migratePayload(payload) {
	if (!payload || typeof payload !== "object") throw new Error("Payload illisible.");
	let current = payload;
	const version = Number(current.version ?? 0);
	if (version === 1) return current;
	const migrate = MIGRATIONS[version];
	if (!migrate) throw new Error(`Version de mémoire ${version} non supportée (attendu 1).`);
	const next = migrate(current);
	if (Number(next.version) !== 1) throw new Error(`Migration interrompue : version incohérente ${next.version}.`);
	return next;
}
async function exportProjectVault(project, password) {
	if (typeof password !== "string" || password.length < 8) throw new Error("Mot de passe trop faible (8 caractères minimum).");
	const safe = stripSecrets(project);
	validateProjectRecord(safe);
	const c = getCrypto();
	const saltBytes = c.getRandomValues(/* @__PURE__ */ new Uint8Array(16));
	const ivBytes = c.getRandomValues(/* @__PURE__ */ new Uint8Array(12));
	const saltHex = bytesToHex(saltBytes);
	const ivHex = bytesToHex(ivBytes);
	const payloadBytes = stringToBytes(JSON.stringify({
		schema: "aime-vault-payload",
		version: 1,
		project: safe
	}));
	const key = await deriveKey(password, saltHex, VAULT_ITERATIONS);
	const ciphertext = await c.subtle.encrypt({
		name: "AES-GCM",
		iv: ivBytes
	}, key, payloadBytes);
	const envelope = {
		format: VAULT_FORMAT,
		version: 1,
		createdAt: (/* @__PURE__ */ new Date()).toISOString(),
		kdf: {
			name: "PBKDF2",
			hash: "SHA-256",
			iterations: VAULT_ITERATIONS,
			saltHex
		},
		cipher: {
			name: "AES-GCM",
			ivHex
		},
		projectId: safe.id,
		projectName: safe.name,
		payload: bytesToBase64(new Uint8Array(ciphertext))
	};
	return JSON.stringify(envelope, null, 2);
}
async function importProjectVault(raw, password) {
	if (typeof password !== "string" || password.length === 0) throw new Error("Mot de passe manquant.");
	let envelope;
	try {
		envelope = JSON.parse(raw);
	} catch {
		throw new Error("Archive .aime illisible (JSON invalide).");
	}
	if (envelope === null || typeof envelope !== "object") throw new Error("Archive .aime invalide.");
	if (envelope.format !== "aime-vault") throw new Error("Archive .aime : format inconnu.");
	if (typeof envelope.version !== "number") throw new Error("Archive .aime : version manquante.");
	if (!envelope.kdf || envelope.kdf.name !== "PBKDF2" || envelope.kdf.hash !== "SHA-256") throw new Error("Archive .aime : KDF inconnu.");
	if (!envelope.cipher || envelope.cipher.name !== "AES-GCM") throw new Error("Archive .aime : chiffrement inconnu.");
	const iter = Number(envelope.kdf.iterations ?? 0);
	if (!Number.isFinite(iter) || iter < 1e5) throw new Error("Archive .aime : force de dérivation trop faible.");
	const saltHex = String(envelope.kdf.saltHex ?? "");
	const ivHex = String(envelope.cipher.ivHex ?? "");
	if (saltHex.length < 32) throw new Error("Archive .aime : sel invalide.");
	if (ivHex.length !== 24) throw new Error("Archive .aime : nonce invalide.");
	const c = getCrypto();
	const key = await deriveKey(password, saltHex, iter);
	const payloadRaw = String(envelope.payload ?? "");
	if (payloadRaw.length === 0) throw new Error("Archive .aime : payload manquant (archive corrompue).");
	let ciphertext;
	try {
		ciphertext = base64ToBytes(payloadRaw);
	} catch {
		throw new Error("Archive .aime : payload illisible.");
	}
	if (ciphertext.length < 1) throw new Error("Archive .aime : payload illisible.");
	let plaintextBytes;
	try {
		const plain = await c.subtle.decrypt({
			name: "AES-GCM",
			iv: hexToBytes(ivHex)
		}, key, ciphertext);
		plaintextBytes = new Uint8Array(plain);
	} catch {
		throw new Error("Archive .aime illisible : mot de passe incorrect ou archive corrompue.");
	}
	let payload;
	try {
		payload = JSON.parse(utf8ToString(plaintextBytes));
	} catch {
		throw new Error("Archive .aime : contenu déchiffré illisible.");
	}
	const migrated = migratePayload(payload);
	if (migrated.schema !== "aime-vault-payload") throw new Error("Payload .aime inconnu.");
	validateProjectRecord(migrated.project);
	if (migrated.project.id !== envelope.projectId) throw new Error("Archive .aime : incohérence d’identifiant de projet.");
	return migrated.project;
}
/**
* AIME — Mémoire portable (.aime).
* Export : projet actuel chiffré en AES-GCM (PBKDF2) avec mot de passe.
* Import : fichier .aime lu puis déchiffré et validé. Jamais déposé par défaut :
* l'utilisateur contrôle le nom et le contenu du fichier.
*/
function VaultPanel({ project, onExport, onImport, onFeedback }) {
	const [password, setPassword] = (0, import_react.useState)("");
	const [pending, setPending] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const fileInputRef = (0, import_react.useRef)(null);
	const handleExport = async () => {
		if (!project) return;
		setError(null);
		setPending("export");
		setTimeout(() => {
			Promise.resolve().then(() => exportProjectVault(project, password)).then((vaultJson) => {
				onExport(vaultJson, project.name);
				onFeedback(`Archive chiffrée exportée — ${project.name}`);
				setPassword("");
			}).catch((err) => {
				setError(err instanceof Error ? err.message : "Échec de l’export.");
				onFeedback(null);
			}).finally(() => setPending(null));
		}, 0);
	};
	const handleImportFile = async (file) => {
		setError(null);
		setPending("import");
		try {
			const imported = await importProjectVault(await file.text(), password);
			onImport(imported);
			onFeedback(`Archive restaurée : ${imported.name}`);
			setPassword("");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Échec de l’import.");
			onFeedback(null);
		} finally {
			setPending(null);
			if (fileInputRef.current) fileInputRef.current.value = "";
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Ma sauvegarde .aime",
		className: "border-t border-[var(--border-subtle)] pt-3 space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
					className: "h-4 w-4 text-[#0E7C6B] dark:text-[#61E9C8]",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] font-semibold text-[var(--text-muted)]",
					children: "Ma sauvegarde (.aime)"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] leading-snug text-[var(--text-muted)]",
				children: "Un seul projet = une archive chiffrée (PBKDF2 + AES-GCM). Aucun secret technique n’est jamais exporté."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-[11px] font-medium text-[var(--text-secondary)]",
						children: ["Mot de passe (8 caractères minimum)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							autoComplete: "new-password",
							value: password,
							onChange: (e) => setPassword(e.target.value),
							placeholder: "••••••••",
							className: "aime-focus-field mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleExport,
							disabled: !project || password.length < 8 || pending !== null,
							className: "aime-focus-ring inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[var(--text-primary)] px-3 text-xs font-semibold text-[var(--surface-solid)] transition hover:opacity-90 disabled:opacity-40",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileDown, { className: "h-4 w-4" }), " Exporter .aime"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => fileInputRef.current?.click(),
							disabled: password.length < 8 || pending !== null,
							className: "aime-focus-ring inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:opacity-90 disabled:opacity-40",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileUp, { className: "h-4 w-4" }), " Restaurer"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: fileInputRef,
						type: "file",
						accept: ".aime,application/json",
						className: "hidden",
						onChange: (e) => {
							const file = e.target.files?.[0];
							if (file) handleImportFile(file);
						}
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "rounded-lg border border-[#DC3545]/40 bg-[#DC3545]/10 px-3 py-2 text-[11px] font-medium text-[#DC3545] dark:text-[#FB7185]",
						children: error
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[10px] leading-snug text-[var(--text-muted)]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileLock2, {
							className: "mr-1 inline h-3 w-3 align-[-2px]",
							"aria-hidden": "true"
						}), "Chargement local uniquement — jamais envoyé à un serveur."]
					})
				]
			})
		]
	});
}
/**
* Validation structurelle d'un objet MissionSpec.
* C'est la garde-fou principale de l'import : si le document ne passe pas,
* il ne peut jamais être rechargé.
*/
function validateMission(spec) {
	const errors = [];
	const warnings = [];
	if (typeof spec !== "object" || spec === null) return {
		valid: false,
		errors: ["Document de mission illisible (non-objet)."],
		warnings
	};
	const s = spec;
	if (s.schemaVersion !== "1.0.0") errors.push(`schemaVersion inattendu (${String(s.schemaVersion)}) — attendu ${MISSION_SCHEMA_VERSION}.`);
	if (typeof s.id !== "string" || s.id.trim().length === 0) errors.push("id manquant.");
	if (typeof s.projectId !== "string" || s.projectId.trim().length === 0) errors.push("projectId manquant.");
	if (s.domain !== "wedding" && s.domain !== "generic") errors.push("domain manquant ou invalide.");
	const intention = s.intention;
	if (!intention || typeof intention.summary !== "string" || intention.summary.trim().length === 0) errors.push("intention.summary manquant.");
	const listCheck = (key, allowed) => {
		const v = s[key];
		if (!Array.isArray(v)) {
			errors.push(`${key} doit être un tableau.`);
			return;
		}
		if (v.length === 0) {
			warnings.push(`${key} est vide — mission sans éléments.`);
			return;
		}
		for (const item of v) if (typeof item !== "object" || item === null) errors.push(`entrée${allowed ? ` (${allowed.join("|")})` : ""} illisible dans ${key}`);
	};
	listCheck("objectives");
	listCheck("facts");
	listCheck("constraints");
	listCheck("resources");
	listCheck("authorizations");
	listCheck("decisions");
	listCheck("memory");
	listCheck("dependencies");
	listCheck("history");
	if (!Array.isArray(s.capabilities)) errors.push("capabilities doit être un tableau.");
	if (!Array.isArray(s.agents)) errors.push("agents doit être un tableau.");
	if (!Array.isArray(s.events)) errors.push("events doit être un tableau.");
	const costs = s.costs;
	if (!costs || typeof costs !== "object") errors.push("costs manquant.");
	else for (const key of [
		"estimatedEur",
		"committedEur",
		"aiEur",
		"simulatedEur"
	]) {
		const v = costs[key];
		if (typeof v !== "number" || Number.isNaN(v) || v < 0) errors.push(`costs.${key} invalide.`);
	}
	const conv = s.convergenceCriteria;
	if (!conv || typeof conv !== "object") errors.push("convergenceCriteria manquant.");
	else {
		if (!Array.isArray(conv.conditions)) errors.push("convergenceCriteria.conditions doit être un tableau.");
		const pct = conv.convergencePct;
		if (typeof pct !== "number" || pct < 0 || pct > 100) errors.push("convergenceCriteria.convergencePct invalide (0..100).");
		if (!Array.isArray(conv.blockers)) errors.push("convergenceCriteria.blockers doit être un tableau.");
	}
	const status = s.status;
	if (![
		"pending",
		"active",
		"blocked",
		"converged",
		"closed"
	].includes(String(status))) errors.push(`status invalide (${String(status)}).`);
	if (status === "converged" && Array.isArray(conv?.conditions ?? []) && (conv?.conditions).length === 0) warnings.push("Mission marquée convergée sans conditions.");
	return {
		valid: errors.length === 0,
		errors,
		warnings
	};
}
function exportMissionJSON(spec) {
	const report = validateMission(spec);
	if (!report.valid) throw new Error(`Mission non exportable : ${report.errors.join(" ")}`);
	return JSON.stringify(spec, null, 2);
}
var STATUS_LABEL = {
	pending: "En attente",
	active: "Active",
	blocked: "Bloquée",
	converged: "Convergée",
	closed: "Clôturée"
};
var STATUS_CLASS = {
	pending: "text-[var(--text-secondary)]",
	active: "text-[#0E7C6B] dark:text-[#61E9C8]",
	blocked: "text-[#D97706] dark:text-[#FBBF24]",
	converged: "text-[#0E7C6B] dark:text-[#61E9C8]",
	closed: "text-[var(--text-muted)]"
};
/**
* AIME — Mission portability summary.
* Display of the derived mission spec (portable, versioned, deterministic) and
* its JSON export. Nothing here invents data: it is a pure projection of the
* live snapshot via the wedding adapter.
*/
function MissionPanel({ mission, onExport, onFeedback }) {
	const [error, setError] = (0, import_react.useState)(null);
	const blockersCount = (0, import_react.useMemo)(() => {
		if (!mission) return 0;
		return mission.convergenceCriteria?.blockers?.length ?? 0;
	}, [mission]);
	const pct = (0, import_react.useMemo)(() => {
		if (!mission) return 0;
		return Math.round(mission.convergenceCriteria?.convergencePct ?? 0);
	}, [mission]);
	const handleExport = () => {
		if (!mission) return;
		setError(null);
		try {
			onExport(exportMissionJSON(mission), mission.projectId);
			onFeedback(`Mission exportée — ${mission.projectId}`);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Échec de l’export.");
			onFeedback(null);
		}
	};
	const questions = [
		{
			icon: MapPin,
			q: "Où en suis-je ?",
			a: mission ? `${mission.status} — ${pct}% de convergence` : "Non démarré"
		},
		{
			icon: Info,
			q: "Que dois-je savoir ?",
			a: mission ? `${mission.objectives.length} objectif(s) · ${blockersCount} bloqueur(s)` : "Aucune donnée"
		},
		{
			icon: ArrowRight,
			q: "Que puis-je faire ?",
			a: mission ? "Exporter la mission ou vérifier les autorisations" : "Commencer un projet"
		},
		{
			icon: History,
			q: "Qu’est-ce qui a été fait ?",
			a: mission ? `Version v${mission.schemaVersion}` : "Rien pour le moment"
		}
	];
	if (!mission) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Informations du projet",
		className: "border-t border-[var(--border-subtle)] pt-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] font-semibold text-[var(--text-muted)]",
			children: "Informations du projet"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-[11px] text-[var(--text-muted)]",
			children: "Aucune mission dérivée du projet actif."
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Informations du projet",
		className: "border-t border-[var(--border-subtle)] pt-3 space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-1.5",
				children: questions.map(({ icon: Icon, q, a }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-2 py-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wide text-[var(--text-muted)]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
							className: "h-3 w-3",
							"aria-hidden": "true"
						}), q]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 text-[11px] font-semibold leading-snug text-[var(--text-primary)]",
						children: a
					})]
				}, q))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] font-semibold text-[var(--text-muted)]",
					children: "Informations du projet"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `text-[10px] font-semibold ${STATUS_CLASS[mission.status]}`,
					children: STATUS_LABEL[mission.status]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] leading-snug text-[var(--text-secondary)]",
				children: mission.intention.humanSummary
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-2 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-lg font-bold text-[var(--text-primary)]",
							children: [pct, "%"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[9px] uppercase tracking-wide text-[var(--text-muted)]",
							children: "Accord"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-2 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-lg font-bold text-[var(--text-primary)]",
							children: mission.objectives.length
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[9px] uppercase tracking-wide text-[var(--text-muted)]",
							children: "Objectifs"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-2 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-lg font-bold text-[var(--text-primary)]",
							children: blockersCount
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[9px] uppercase tracking-wide text-[var(--text-muted)]",
							children: "Bloqueurs"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-[10px] leading-snug text-[var(--text-muted)]",
				children: [
					"Version v",
					mission.schemaVersion,
					" · ",
					mission.authorizations.length,
					" autorisation(s)",
					(() => {
						const bloque = mission.authorizations.filter((a) => a.mode === "bloque").length;
						return bloque > 0 ? ` · ${bloque} strictement bloqué(e)(s)` : "";
					})(),
					" · ",
					"0 € IA"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: handleExport,
				className: "aime-focus-ring inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:opacity-90",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileDown, { className: "h-4 w-4" }), "Exporter la mission (.json)"]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "rounded-lg border border-[#DC3545]/40 bg-[#DC3545]/10 px-3 py-2 text-[11px] font-medium text-[#DC3545] dark:text-[#FB7185]",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-[10px] leading-snug text-[var(--text-muted)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
					className: "mr-1 inline h-3 w-3 align-[-2px]",
					"aria-hidden": "true"
				}), "Portable et versionné — cohérent avec la mémoire .aime chiffrée."]
			})
		]
	});
}
var EXAMPLE_INTENTS = [
	"Optimise le placement des invités.",
	"Trouve une solution pour réduire le budget de 2 000 €.",
	"Préviens les prestataires du changement d’horaire.",
	"Organise mon mariage."
];
/**
* Non-overlapping contextual panel for AI, +, and ME rendered strictly inside Zone 2
* so the Rosace remains 100% visible at all times.
*/
function CapsulePanel({ sheet, snapshot, linearMode, isRunningScenario, onClose, onToggleLinearMode, onRunScenario, onSelectAgent, onHighlightAgents, onAddGuest, onAddBudgetLine, onAddContribution, onAddMemory, onResetDemo, onRecordAICall, formulas, addMode, selectedCompositionAgents, onChangeAddMode, onToggleCompositionAgent, onSetCompositionAgents, onSaveFormula, onToggleFormulaEnabled, onDeleteFormula, onRunFormula, projects, activeProjectId, onCreateProject, onPreviewGenesis, onSwitchProject, onRenameProject, onDeleteProject, rosaceMode, onChangeRosaceMode, onOpenExperiences, activeProject, onExportVault, onImportVault, onVaultFeedback, mission, onExportMission, onMissionFeedback }) {
	const [intentInput, setIntentInput] = (0, import_react.useState)("");
	const [aiLoading, setAiLoading] = (0, import_react.useState)(false);
	const [aiResult, setAiResult] = (0, import_react.useState)(null);
	const [showAdvancedSettings, setShowAdvancedSettings] = (0, import_react.useState)(false);
	const [addType, setAddType] = (0, import_react.useState)("guest");
	const [guestName, setGuestName] = (0, import_react.useState)("");
	const [guestGroup, setGuestGroup] = (0, import_react.useState)("Amis");
	const [budgetCat, setBudgetCat] = (0, import_react.useState)("");
	const [budgetVendor, setBudgetVendor] = (0, import_react.useState)("");
	const [budgetAmount, setBudgetAmount] = (0, import_react.useState)("");
	const [contribName, setContribName] = (0, import_react.useState)("");
	const [contribAmount, setContribAmount] = (0, import_react.useState)("");
	const [contribPurpose, setContribPurpose] = (0, import_react.useState)("Cagnotte libre");
	const [memoryTitle, setMemoryTitle] = (0, import_react.useState)("");
	const [memoryAuthor, setMemoryAuthor] = (0, import_react.useState)("Camille");
	const [addFeedback, setAddFeedback] = (0, import_react.useState)(null);
	const handleSubmitIntent = async (textOverride) => {
		const query = (textOverride ?? intentInput).trim();
		if (!query || aiLoading) return;
		setIntentInput(query);
		setAiLoading(true);
		setAiResult(null);
		const res = await analyzeIntentWithAI(query, snapshot.wedding);
		setAiResult(res);
		setAiLoading(false);
		if (res.mode === "gemini") {
			onRecordAICall(query, res);
			if (res.targetAgents.length > 0) onHighlightAgents(res.targetAgents);
		}
	};
	const handleQuickAddSubmit = (e) => {
		e.preventDefault();
		setAddFeedback(null);
		if (addType === "guest") {
			if (!guestName.trim()) return;
			onAddGuest(guestName.trim(), guestGroup);
			setGuestName("");
			setAddFeedback("Invité ajouté à la rosace.");
		} else if (addType === "budget") {
			const amt = Number(budgetAmount);
			if (!budgetCat.trim() || !amt || amt <= 0) return;
			onAddBudgetLine(budgetCat.trim(), budgetVendor.trim() || "À définir", amt);
			setBudgetCat("");
			setBudgetVendor("");
			setBudgetAmount("");
			setAddFeedback("Dépense ajoutée au budget.");
		} else if (addType === "contribution") {
			const amt = Number(contribAmount);
			if (!contribName.trim() || !amt || amt <= 0) return;
			onAddContribution(contribName.trim(), amt, contribPurpose.trim() || "Cagnotte libre");
			setContribName("");
			setContribAmount("");
			setAddFeedback("Contribution simulée ajoutée.");
		} else if (addType === "memory") {
			if (!memoryTitle.trim()) return;
			onAddMemory(memoryTitle.trim(), memoryAuthor.trim() || "Invité");
			setMemoryTitle("");
			setAddFeedback("Souvenir ajouté.");
		}
	};
	const savingsPlan = computeBudgetSavingsPlan(snapshot.wedding, 2e3);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		role: "region",
		"aria-label": sheet === "ai" ? "Assistant AI et scénarios collectifs" : sheet === "add" ? "Ajouter un élément au mariage" : "Paramètres Camille & Gabriel",
		className: "aime-surface flex h-full min-h-0 flex-col overflow-hidden rounded-2xl",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-2.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base",
					children: sheet === "ai" ? "Demander à AIME" : sheet === "add" ? addMode === "formulas" ? "Automatismes" : addMode === "projects" ? "Mariages & Projets" : "Ajouter un élément" : snapshot.wedding.profile.coupleNames
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "truncate text-[11px] text-[var(--text-muted)] aime-tabular",
					children: sheet === "ai" ? "Dites ce que vous souhaitez faire." : sheet === "add" ? addMode === "formulas" ? "Composer une fois, réutiliser à l’infini" : addMode === "projects" ? "Vos mariages, chacun dans son espace" : "Ajoutez ce dont vous avez besoin" : `${snapshot.wedding.profile.dateLabel} · ${snapshot.wedding.profile.venue} · ${snapshot.wedding.profile.expectedGuests} inv. · ${formatEur(snapshot.wedding.profile.budgetCap)}`
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onClose,
				"aria-label": "Fermer et agrandir la rosace",
				className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "aime-scroll min-h-0 flex-1 overflow-y-auto px-4 py-3 space-y-4",
			children: [
				sheet === "ai" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: (e) => {
							e.preventDefault();
							handleSubmitIntent();
						},
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: intentInput,
							onChange: (e) => setIntentInput(e.target.value),
							placeholder: "Ex. : Réduire le budget de 2 000 €…",
							className: "min-h-[42px] min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] aime-focus-field"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							disabled: aiLoading || !intentInput.trim(),
							className: "inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--text-primary)] px-3.5 text-xs font-semibold text-[var(--surface-solid)] transition hover:opacity-90 disabled:opacity-45 whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-3.5 w-3.5" }), aiLoading ? "Analyse…" : "Envoyer"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-1.5",
						children: EXAMPLE_INTENTS.map((ex) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => handleSubmitIntent(ex),
							className: "min-h-[34px] rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-left text-xs text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
							children: ex
						}, ex))
					}),
					aiResult && aiResult.mode === "error" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-[#DC3545]/35 bg-[#DC3545]/8 p-3 text-xs text-[var(--text-primary)]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 font-semibold text-[#C92A2A] dark:text-[#FB7185]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-3.5 w-3.5" }), "Réponse IA indisponible"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-[var(--text-secondary)]",
								children: aiResult.errorMessage
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-[var(--text-muted)]",
								children: [
									"Estimation locale déterministe (-2 000 €) :",
									" ",
									savingsPlan.suggestions.map((s) => `${s.item} (-${formatEur(s.saving)})`).join(" · "),
									"."
								]
							})
						]
					}),
					aiResult && aiResult.mode === "gemini" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/55 p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-baseline justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-[var(--text-primary)]",
									children: "Plan proposé (Gemini réel)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono text-[10px] text-[var(--text-muted)]",
									children: aiResult.cyclePhase
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs leading-relaxed text-[var(--text-secondary)]",
								children: aiResult.summary
							}),
							aiResult.targetAgents.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-1.5",
								children: aiResult.targetAgents.map((id) => {
									const ag = snapshot.agents[id];
									if (!ag) return null;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => onSelectAgent(id),
										className: "inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-solid)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentIcon, {
											id,
											size: 13
										}), ag.name]
									}, id);
								})
							}),
							aiResult.proposedActions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-[var(--border-subtle)]",
								children: aiResult.proposedActions.map((act, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-medium text-[var(--text-primary)]",
										children: [act.title, act.requiresHumanValidation && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ml-1.5 text-[#C96D07] dark:text-[#FBBF24]",
											children: "· Validation requise"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[var(--text-muted)]",
										children: act.detail
									})]
								}, idx))
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-t border-[var(--border-subtle)] pt-3 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-baseline justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-semibold text-[var(--text-muted)]",
								children: "Tester un scénario collectif (simulé)"
							}), isRunningScenario && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-[10px] text-[#0E7C6B] dark:text-[#61E9C8]",
								children: "En cours…"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-[var(--border-subtle)]",
							children: SCENARIOS.map((sc) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "truncate text-xs font-semibold text-[var(--text-primary)]",
										children: [
											sc.code,
											". ",
											sc.title
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-[11px] text-[var(--text-muted)]",
										children: sc.subtitle
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: isRunningScenario,
									onClick: () => onRunScenario(sc.id),
									className: "inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)] disabled:opacity-45 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "h-3 w-3" }), " Lancer"]
								})]
							}, sc.id))
						})]
					})
				] }),
				sheet === "add" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] p-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onChangeAddMode("projects"),
								className: `min-h-[34px] flex-1 rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${addMode === "projects" ? "bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm" : "text-[var(--text-secondary)]"}`,
								children: "Projets"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onChangeAddMode("item"),
								className: `min-h-[34px] flex-1 rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${addMode === "item" ? "bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm" : "text-[var(--text-secondary)]"}`,
								children: "Ajouter"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onChangeAddMode("formulas"),
								className: `min-h-[34px] flex-1 rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${addMode === "formulas" ? "bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm" : "text-[var(--text-secondary)]"}`,
								children: "Automatismes"
							})
						]
					}), addMode === "projects" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectPanel, {
						projects,
						activeProjectId,
						onCreateProject,
						onPreviewGenesis,
						onSwitchProject,
						onRenameProject,
						onDeleteProject
					}) : addMode === "formulas" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormulaPanel, {
						formulas,
						agents: snapshot.agents,
						selectedCompositionAgents,
						onToggleCompositionAgent,
						onSetCompositionAgents,
						onSaveFormula,
						onToggleFormulaEnabled,
						onDeleteFormula,
						onRunFormula
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleQuickAddSubmit,
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] p-1",
								children: [
									["guest", "Invité"],
									["budget", "Dépense"],
									["contribution", "Cagnotte"],
									["memory", "Souvenir"]
								].map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setAddType(key);
										setAddFeedback(null);
									},
									className: `min-h-[34px] flex-1 rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${addType === key ? "bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm" : "text-[var(--text-secondary)]"}`,
									children: label
								}, key))
							}),
							addType === "guest" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									value: guestName,
									onChange: (e) => setGuestName(e.target.value),
									placeholder: "Prénom et nom de l’invité",
									className: "min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)]"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: guestGroup,
									onChange: (e) => setGuestGroup(e.target.value),
									className: "min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Famille Camille",
											children: "Famille Camille"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Famille Gabriel",
											children: "Famille Gabriel"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Témoins",
											children: "Témoins"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Amis",
											children: "Amis"
										})
									]
								})]
							}),
							addType === "budget" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									value: budgetCat,
									onChange: (e) => setBudgetCat(e.target.value),
									placeholder: "Poste (ex. : Guirlandes guinguette)",
									className: "min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)]"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: budgetVendor,
										onChange: (e) => setBudgetVendor(e.target.value),
										placeholder: "Prestataire",
										className: "min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)]"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: "1",
										required: true,
										value: budgetAmount,
										onChange: (e) => setBudgetAmount(e.target.value),
										placeholder: "Montant (€)",
										className: "min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)] aime-tabular"
									})]
								})]
							}),
							addType === "contribution" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									value: contribName,
									onChange: (e) => setContribName(e.target.value),
									placeholder: "Nom du contributeur",
									className: "min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)]"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: "1",
										required: true,
										value: contribAmount,
										onChange: (e) => setContribAmount(e.target.value),
										placeholder: "Montant (€)",
										className: "min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)] aime-tabular"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: contribPurpose,
										onChange: (e) => setContribPurpose(e.target.value),
										placeholder: "Affectation",
										className: "min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)]"
									})]
								})]
							}),
							addType === "memory" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									value: memoryTitle,
									onChange: (e) => setMemoryTitle(e.target.value),
									placeholder: "Titre du souvenir",
									className: "min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)]"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: memoryAuthor,
									onChange: (e) => setMemoryAuthor(e.target.value),
									placeholder: "Auteur",
									className: "min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)]"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								className: "inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--text-primary)] text-sm font-semibold text-[var(--surface-solid)] transition hover:opacity-90",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Enregistrer"]
							}),
							addFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-center text-xs font-medium text-[#0E7C6B] dark:text-[#61E9C8]",
								children: addFeedback
							})
						]
					})]
				}),
				sheet === "me" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									onToggleLinearMode();
									onClose();
								},
								className: "flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, { className: "h-4 w-4" }), linearMode ? "Vue rosace" : "Vue liste"]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border-t border-[var(--border-subtle)] pt-3 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-semibold text-[var(--text-muted)]",
								children: "Partager mon mariage"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: onOpenExperiences,
								className: "flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:opacity-90",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-4 w-4" }), "Aperçu : mariés, invités et prestataires"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VaultPanel, {
							project: activeProject,
							onExport: onExportVault,
							onImport: onImportVault,
							onFeedback: onVaultFeedback
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border-t border-[var(--border-subtle)] pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setShowAdvancedSettings((v) => !v),
								className: "flex min-h-[40px] w-full items-center justify-between text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Réglages avancés" }), showAdvancedSettings ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-4 w-4" })]
							}), showAdvancedSettings && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											onResetDemo();
											onClose();
										},
										className: "flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-4 w-4" }), "Réinitialiser démo"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "border-t border-[var(--border-subtle)] pt-3 space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-semibold text-[var(--text-muted)]",
											children: "Autres façons de voir le mariage"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											role: "tablist",
											"aria-label": "Modes de la rosace",
											className: "flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] p-1",
											children: [
												{
													id: "global",
													label: "Ensemble"
												},
												{
													id: "agent",
													label: "Détail"
												},
												{
													id: "impact",
													label: "Et si…"
												},
												{
													id: "jour_j",
													label: "Jour J"
												}
											].map((m) => {
												const active = rosaceMode === m.id;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													role: "tab",
													type: "button",
													"aria-selected": active,
													onClick: () => {
														onChangeRosaceMode(m.id);
														if (m.id === "global") onClose();
													},
													className: `min-h-[34px] flex-1 rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${active ? "bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm font-semibold" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`,
													children: m.label
												}, m.id);
											})
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissionPanel, {
										mission,
										onExport: onExportMission,
										onFeedback: onMissionFeedback
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "divide-y divide-[var(--border-subtle)]",
										children: CONNECTOR_REGISTRY.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start justify-between gap-3 py-2.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs font-semibold text-[var(--text-primary)]",
													children: c.name
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-[var(--text-muted)]",
													children: c.description
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `shrink-0 text-[11px] font-medium whitespace-nowrap ${c.status === "operationnel" ? "text-[#0E7C6B] dark:text-[#61E9C8]" : c.status === "connecte" ? "text-[#0077C2] dark:text-[#50BFFF]" : c.status === "simule" ? "text-[#C96D07] dark:text-[#FBBF24]" : "text-[var(--text-muted)]"}`,
												children: c.statusLabel
											})]
										}, c.id))
									})
								]
							})]
						})
					]
				})
			]
		})]
	});
}
/** Marque centrale officielle de la capsule : rosace colorée + cercle de compas. */
function CapsuleMark({ size = 26, ringColor }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 32 32",
		width: size,
		height: size,
		"aria-hidden": "true",
		fill: "none",
		strokeWidth: "1.7",
		strokeLinecap: "round",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
				id: "capsuleGrad",
				x1: "0%",
				y1: "0%",
				x2: "100%",
				y2: "100%",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0%",
						stopColor: "#61E9C8"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "40%",
						stopColor: "#50BFFF"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "75%",
						stopColor: "#B5A2FF"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "100%",
						stopColor: "#F68BC9"
					})
				]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "16",
				cy: "16",
				r: "13.5",
				stroke: "url(#capsuleGrad)",
				strokeWidth: "2.4"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "16",
				cy: "16",
				r: "9.5",
				stroke: "url(#capsuleGrad)",
				strokeOpacity: "0.72"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "16",
				cy: "16",
				r: "5.6",
				stroke: "url(#capsuleGrad)",
				strokeOpacity: "0.45"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M16 12.2v7.6M12.2 16h7.6",
				stroke: "url(#capsuleGrad)",
				strokeWidth: "2.2"
			})
		]
	});
}
/**
* In-flow Zone 3 universal capsule bar : never overlaps any button, form, or text.
*/
function CapsuleBar({ activeSheet, pendingValidations, onSetSheet, hero = false }) {
	const size = hero ? {
		navPad: "px-3 pt-2 pb-3 sm:px-6",
		mark: 40,
		pill: "p-1.5",
		segMinH: "min-h-[64px]",
		segMinW: "min-w-[108px]",
		segPx: "px-7",
		text: "text-base",
		midMinW: "min-w-[86px]",
		midPx: "px-5",
		gap: "gap-3"
	} : {
		navPad: "px-3 pt-2 pb-2",
		mark: 38,
		pill: "p-1",
		segMinH: "min-h-[44px]",
		segMinW: "min-w-[74px]",
		segPx: "px-5",
		text: "text-sm",
		midMinW: "min-w-[58px]",
		midPx: "px-4",
		gap: "gap-0"
	};
	const pillClass = hero ? "bg-[#0C1423]/92 border border-white/15 shadow-[0_18px_60px_-12px_rgba(0,0,0,0.65)] backdrop-blur-sm" : "aime-surface";
	const segOn = hero ? "bg-white text-[#0B1320]" : "bg-[var(--text-primary)] text-[var(--surface-solid)]";
	const segOff = hero ? "text-white hover:bg-white/10" : "text-[var(--text-primary)] hover:bg-[var(--surface-muted)]";
	const separator = hero ? "bg-white/20" : "bg-[var(--border-subtle)]";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		"aria-label": "Capsule universelle AIME",
		className: `pb-safe flex shrink-0 items-center justify-center ${size.navPad}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `aime-device-capsule inline-flex items-center rounded-full ${size.pill} ${size.gap} ${pillClass}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onSetSheet(activeSheet === "ai" ? null : "ai"),
					"aria-label": "AI — Comprendre",
					"aria-pressed": activeSheet === "ai",
					className: `aime-device-wing ${size.segMinH} ${size.segMinW} ${size.segPx} rounded-full ${size.text} font-semibold tracking-wide transition whitespace-nowrap aime-focus-ring ${activeSheet === "ai" ? segOn : segOff}`,
					children: "AI"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `w-px ${separator} ${hero ? "h-8" : "h-5"}`,
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onSetSheet(activeSheet === "add" ? null : "add"),
					"aria-label": "Rosace — Composer",
					"aria-pressed": activeSheet === "add",
					title: "Rosace — Composer",
					className: `aime-device-core flex ${size.segMinH} ${size.midMinW} ${size.midPx} items-center justify-center rounded-full transition aime-focus-ring ${activeSheet === "add" ? segOn : segOff}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CapsuleMark, {
						size: size.mark,
						ringColor: activeSheet === "add" ? "currentColor" : void 0
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `w-px ${separator} ${hero ? "h-8" : "h-5"}`,
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onSetSheet(activeSheet === "me" ? null : "me"),
					"aria-label": "ME — Maîtriser",
					"aria-pressed": activeSheet === "me",
					className: `aime-device-wing ${size.segMinH} ${size.segMinW} ${size.segPx} rounded-full ${size.text} font-semibold tracking-wide transition whitespace-nowrap aime-focus-ring ${activeSheet === "me" ? segOn : segOff}`,
					children: ["ME", pendingValidations > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ml-1.5 font-mono text-[11px] font-semibold text-[#C96D07] dark:text-[#FBBF24] aime-tabular",
						"aria-label": `${pendingValidations} validations en attente`,
						children: pendingValidations
					})]
				})
			]
		})
	});
}
/**
* Accessible linear alternative to the radial SVG rosace for screen readers
* and keyboard-first navigation.
*/
function LinearView({ snapshot, onSelectAgent, onRunScenario, onExitLinear }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "aime-scroll mx-auto h-full w-full max-w-4xl overflow-y-auto px-5 py-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "text-2xl font-semibold text-[var(--text-primary)]",
					children: [snapshot.wedding.profile.coupleNames, " — Vue linéaire accessible"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-[var(--text-muted)]",
					children: [
						snapshot.wedding.profile.dateLabel,
						" · ",
						snapshot.wedding.profile.venue,
						" · Données simulées de démonstration"
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onExitLinear,
					className: "rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]",
					children: "Revenir à la rosace"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "agents-heading",
				className: "mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "agents-heading",
					className: "text-sm font-semibold text-[var(--text-muted)]",
					children: "Douze agents spécialisés"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]",
					children: AGENT_ORDER.map((id) => {
						const agent = snapshot.agents[id];
						const meta = AGENT_STATE_META[agent.state];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								onExitLinear();
								onSelectAgent(id);
							},
							className: "flex w-full items-center justify-between gap-4 py-3.5 text-left transition hover:bg-[var(--surface-muted)]/50 px-2 rounded-lg",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									style: { color: agent.color },
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentIcon, {
										id,
										size: 20
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-semibold text-[var(--text-primary)]",
										children: agent.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "truncate text-xs text-[var(--text-muted)]",
										children: [
											PILLAR_LABELS[agent.pillar],
											" · ",
											meta.symbol,
											" ",
											meta.label,
											" · ",
											agent.role
										]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "shrink-0 text-right aime-tabular",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-semibold text-[var(--text-primary)]",
									children: agent.summaryMetric
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-[var(--text-muted)]",
									children: [
										agent.summaryLabel,
										" · ",
										agent.progress,
										"%"
									]
								})]
							})]
						}, id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "scenarios-heading",
				className: "mt-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "scenarios-heading",
					className: "text-sm font-semibold text-[var(--text-muted)]",
					children: "Scénarios de réaction en chaîne (simulés)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]",
					children: SCENARIOS.map((sc) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-medium text-[var(--text-primary)]",
							children: [
								"Scénario ",
								sc.code,
								" · ",
								sc.title
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[var(--text-muted)]",
							children: sc.subtitle
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								onExitLinear();
								onRunScenario(sc.id);
							},
							className: "shrink-0 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]",
							children: "Exécuter"
						})]
					}, sc.id))
				})]
			})
		]
	});
}
var STORAGE_KEY = "aime-wedding-state-v1";
var FORMULAS_KEY = "aime-wedding-formulas-v1";
var THEME_KEY = "aime-theme";
var REDUCED_MOTION_KEY = "aime-reduced-motion";
var PROJECTS_KEY = "aime-wedding-projects-v1";
var ACTIVE_PROJECT_KEY = "aime-wedding-active-project-v1";
function loadInitialFormulas() {
	try {
		const raw = localStorage.getItem(FORMULAS_KEY);
		if (!raw) return createInitialFormulas();
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) && parsed.length > 0 ? parsed : createInitialFormulas();
	} catch {
		return createInitialFormulas();
	}
}
function loadInitialSnapshot() {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return recomputeAgentMetrics(createInitialSnapshot());
		const parsed = JSON.parse(raw);
		if (!parsed?.agents || !parsed?.wedding) return recomputeAgentMetrics(createInitialSnapshot());
		return recomputeAgentMetrics({
			...parsed,
			pulses: [],
			activePhase: null,
			activeScenario: null
		});
	} catch {
		return recomputeAgentMetrics(createInitialSnapshot());
	}
}
function loadInitialProjects() {
	try {
		const raw = localStorage.getItem(PROJECTS_KEY);
		if (raw) {
			const parsed = JSON.parse(raw);
			if (Array.isArray(parsed) && parsed.length > 0) return parsed.some((p) => p.id === "demo-camille-gabriel") ? parsed : [createDemoProject(), ...parsed];
		}
	} catch {}
	const migratedDemo = createDemoProject();
	migratedDemo.snapshot = loadInitialSnapshot();
	migratedDemo.formulas = loadInitialFormulas();
	return [migratedDemo];
}
function loadInitialActiveProjectId(projects) {
	try {
		const saved = localStorage.getItem(ACTIVE_PROJECT_KEY);
		if (saved && projects.some((p) => p.id === saved)) return saved;
	} catch {}
	return projects[0]?.id ?? "demo-camille-gabriel";
}
function Application() {
	const initialProjects = (0, import_react.useMemo)(() => loadInitialProjects(), []);
	const initialActiveId = (0, import_react.useMemo)(() => loadInitialActiveProjectId(initialProjects), [initialProjects]);
	const initialActiveProject = initialProjects.find((p) => p.id === initialActiveId) ?? initialProjects[0];
	const [projects, setProjects] = (0, import_react.useState)(initialProjects);
	const [activeProjectId, setActiveProjectId] = (0, import_react.useState)(initialActiveProject.id);
	const [snapshot, setSnapshot] = (0, import_react.useState)(() => {
		const base = recomputeAgentMetrics({
			...initialActiveProject.snapshot,
			pulses: [],
			activePhase: null,
			activeScenario: null
		});
		const { snapshot: synced } = runProactiveCycle({
			...base,
			automationLevel: base.automationLevel ?? 2,
			localRuleRuns: base.localRuleRuns ?? 0
		});
		return recomputeAgentMetrics(synced);
	});
	const [selectedAgentId, setSelectedAgentId] = (0, import_react.useState)(null);
	const [showConvergence, setShowConvergence] = (0, import_react.useState)(false);
	const [agentTab, setAgentTab] = (0, import_react.useState)("apercu");
	const [activeSheet, setActiveSheet] = (0, import_react.useState)(null);
	const [isExpandedDetail, setIsExpandedDetail] = (0, import_react.useState)(false);
	const [highlightedAgentIds, setHighlightedAgentIds] = (0, import_react.useState)([]);
	const [formulas, setFormulas] = (0, import_react.useState)(() => initialActiveProject.formulas);
	const [addMode, setAddMode] = (0, import_react.useState)("projects");
	const [selectedCompositionAgents, setSelectedCompositionAgents] = (0, import_react.useState)([]);
	const [linearMode, setLinearMode] = (0, import_react.useState)(false);
	const [keyboardOpen, setKeyboardOpen] = (0, import_react.useState)(false);
	const [isDark, setIsDark] = (0, import_react.useState)(() => {
		try {
			return localStorage.getItem(THEME_KEY) === "dark";
		} catch {
			return false;
		}
	});
	const [reducedMotion, setReducedMotion] = (0, import_react.useState)(() => {
		try {
			return localStorage.getItem(REDUCED_MOTION_KEY) === "true";
		} catch {
			return false;
		}
	});
	(0, import_react.useEffect)(() => {
		const sync = () => {
			setIsDark(document.documentElement.classList.contains("dark"));
			setReducedMotion(document.documentElement.dataset.reducedMotion === "true");
		};
		sync();
		window.addEventListener("aime:preferences-change", sync);
		return () => window.removeEventListener("aime:preferences-change", sync);
	}, []);
	const [statusBanner, setStatusBanner] = (0, import_react.useState)(null);
	const [isRunningScenario, setIsRunningScenario] = (0, import_react.useState)(false);
	const [undoStack, setUndoStack] = (0, import_react.useState)([]);
	const [showTemporal, setShowTemporal] = (0, import_react.useState)(false);
	const [showExperiences, setShowExperiences] = (0, import_react.useState)(false);
	const [selectedInstrumentElement, setSelectedInstrumentElement] = (0, import_react.useState)(null);
	const [rosaceModeOverride, setRosaceModeOverride] = (0, import_react.useState)(null);
	const [twinSummary, setTwinSummary] = (0, import_react.useState)(null);
	const [liveState, setLiveState] = (0, import_react.useState)(createInitialLiveState);
	const [verificationReport, setVerificationReport] = (0, import_react.useState)(null);
	const timersRef = (0, import_react.useRef)([]);
	(0, import_react.useEffect)(() => {
		const cleanSnapshot = {
			...snapshot,
			pulses: [],
			activePhase: null,
			activeScenario: null
		};
		const updatedDate = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
		setProjects((prev) => {
			const next = prev.map((p) => p.id === activeProjectId ? {
				...p,
				snapshot: cleanSnapshot,
				formulas,
				updatedAt: updatedDate
			} : p);
			try {
				localStorage.setItem(PROJECTS_KEY, JSON.stringify(next));
				localStorage.setItem(ACTIVE_PROJECT_KEY, activeProjectId);
			} catch {}
			return next;
		});
	}, [
		snapshot,
		formulas,
		activeProjectId
	]);
	const handlePreviewGenesis = (0, import_react.useCallback)((summary) => {
		setTwinSummary(summary);
		setRosaceModeOverride(summary ? "impact" : null);
		if (summary) setHighlightedAgentIds(summary.affectedAgents);
	}, []);
	const handleCreateProject = (input, scenarioId = "equilibre", acceptedPreferences) => {
		clearTimers();
		const createdRaw = buildProjectFromGenesis(input, scenarioId, acceptedPreferences);
		const genesisSynapse = capitalizeExperience(createdRaw.snapshot.synapse, {
			projectId: createdRaw.id,
			wedding: createdRaw.snapshot.wedding,
			problemType: "genesis_composition",
			initialSituation: input.rawIntent?.trim() || `Composition initiale (${scenarioId})`,
			constraintsApplicable: ["Aucune donnée absente inventée", "Isolation stricte du projet"],
			mobilizedAgents: [
				"planning",
				"budget",
				"invites",
				"securite"
			],
			capabilitiesUsed: ["genesis_composition", "synapse_cumulative"],
			formulasUsed: createdRaw.formulas.filter((f) => f.enabled).map((f) => f.id).slice(0, 6),
			solutionsExploredCount: 3,
			solutionRetained: {
				profileLabel: `Scénario ${scenarioId}`,
				leversSummary: [createdRaw.name],
				epistemic: "hypothese"
			},
			humanValidation: "approved",
			expectedOutcome: "Structure initiale créée selon intention humaine validée.",
			reuseConditions: ["Même tranche d’invités", "Validation humaine explicite"],
			qualification: "proposition_validee",
			provenance: "genesis"
		});
		const created = {
			...createdRaw,
			snapshot: {
				...createdRaw.snapshot,
				synapse: genesisSynapse
			}
		};
		setProjects((prev) => {
			const next = [created, ...prev];
			try {
				localStorage.setItem(PROJECTS_KEY, JSON.stringify(next));
				localStorage.setItem(ACTIVE_PROJECT_KEY, created.id);
			} catch {}
			return next;
		});
		setActiveProjectId(created.id);
		setSnapshot(created.snapshot);
		setFormulas(created.formulas);
		setUndoStack([]);
		setLiveState(createInitialLiveState());
		setVerificationReport(null);
		setSelectedAgentId(null);
		setSelectedInstrumentElement(null);
		setShowConvergence(false);
		setShowTemporal(false);
		setShowExperiences(false);
		setRosaceModeOverride(null);
		setTwinSummary(null);
		setHighlightedAgentIds([]);
		setActiveSheet(null);
		setStatusBanner(`« ${created.name} » initialisé (12 agents prêts).`);
		const t = window.setTimeout(() => setStatusBanner(null), 3200);
		timersRef.current.push(t);
	};
	const handleSwitchProject = (id) => {
		const target = projects.find((p) => p.id === id);
		if (!target) return;
		clearTimers();
		setActiveProjectId(target.id);
		setSnapshot(recomputeAgentMetrics({
			...target.snapshot,
			pulses: [],
			activePhase: null,
			activeScenario: null
		}));
		setFormulas(target.formulas);
		setUndoStack([]);
		setLiveState(createInitialLiveState());
		setVerificationReport(null);
		setSelectedAgentId(null);
		setSelectedInstrumentElement(null);
		setShowConvergence(false);
		setShowTemporal(false);
		setShowExperiences(false);
		setRosaceModeOverride(null);
		setTwinSummary(null);
		setHighlightedAgentIds([]);
		setActiveSheet(null);
		setStatusBanner(`Projet ouvert : ${target.name}`);
		const t = window.setTimeout(() => setStatusBanner(null), 2600);
		timersRef.current.push(t);
	};
	const handleRenameProject = (id, nextName) => {
		setProjects((prev) => {
			const next = prev.map((p) => p.id === id ? {
				...p,
				name: nextName
			} : p);
			try {
				localStorage.setItem(PROJECTS_KEY, JSON.stringify(next));
			} catch {}
			return next;
		});
	};
	const handleDeleteProject = (id) => {
		if (id === "demo-camille-gabriel") return;
		const remaining = projects.filter((p) => p.id !== id);
		const fallback = remaining[0] ?? createDemoProject();
		setProjects(remaining.length > 0 ? remaining : [fallback]);
		try {
			localStorage.setItem(PROJECTS_KEY, JSON.stringify(remaining.length > 0 ? remaining : [fallback]));
		} catch {}
		if (activeProjectId === id) handleSwitchProject(fallback.id);
	};
	(0, import_react.useEffect)(() => {
		const vv = window.visualViewport;
		if (!vv) return;
		const handleViewport = () => {
			const diff = window.innerHeight - vv.height;
			setKeyboardOpen(diff > 140);
		};
		vv.addEventListener("resize", handleViewport);
		return () => vv.removeEventListener("resize", handleViewport);
	}, []);
	(0, import_react.useEffect)(() => {
		return () => {
			timersRef.current.forEach((id) => window.clearTimeout(id));
		};
	}, []);
	const clearTimers = () => {
		timersRef.current.forEach((id) => window.clearTimeout(id));
		timersRef.current = [];
	};
	const convergence = (0, import_react.useMemo)(() => evaluateConvergence(snapshot), [snapshot]);
	const memoryReport = (0, import_react.useMemo)(() => buildCollectiveMemoryReport(snapshot), [snapshot]);
	const temporalEvents = (0, import_react.useMemo)(() => recomputeScheduleWithConstraints(snapshot.wedding, liveState), [snapshot.wedding, liveState]);
	(0, import_react.useEffect)(() => {
		if (!liveState.running) return;
		const stepMinutes = liveState.speed === 1 ? 1 : liveState.speed === 15 ? 5 : liveState.speed === 60 ? 15 : 30;
		const intervalId = window.setInterval(() => {
			setLiveState((prev) => {
				if (!prev.running) return prev;
				const nextMin = prev.currentMinutes + stepMinutes;
				if (nextMin >= 1530) return {
					...prev,
					currentMinutes: 1530,
					running: false
				};
				return {
					...prev,
					currentMinutes: nextMin
				};
			});
		}, 650);
		return () => window.clearInterval(intervalId);
	}, [liveState.running, liveState.speed]);
	const commitProactiveUpdate = (0, import_react.useCallback)((updater, options) => {
		setSnapshot((prev) => {
			if (options?.undoLabel) {
				const d = /* @__PURE__ */ new Date();
				const entry = {
					id: `undo-${Date.now().toString(36)}`,
					label: options.undoLabel,
					timestamp: `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
					previousWedding: prev.wedding,
					previousValidations: prev.validations
				};
				setUndoStack((stack) => [entry, ...stack.slice(0, 19)]);
			}
			const { snapshot: evaluated, newConvergingPulses } = runProactiveCycle(updater(prev));
			let next = recomputeAgentMetrics(runAutopilotCycle(evaluated, {
				triggerLabel: options?.undoLabel ?? "Événement mémoire collective",
				formulas
			}).snapshot);
			const pulsesToEmit = [...newConvergingPulses];
			if (options?.sourceDomain) {
				const trace = traceImpacts(options.sourceDomain, formulas, 1);
				for (const node of trace.direct) if (node.agentId !== trace.sourceAgent) pulsesToEmit.push({
					from: trace.sourceAgent,
					to: node.agentId,
					label: node.reason
				});
				next = {
					...next,
					lastImpactedAgents: trace.affectedAgents
				};
			}
			if (pulsesToEmit.length > 0) {
				const created = pulsesToEmit.slice(0, 6).map((p) => createPulse(p.from, p.to, next.agents[p.from].color, p.label));
				next = {
					...next,
					pulses: [...next.pulses.slice(-3), ...created]
				};
				const clearT = window.setTimeout(() => {
					setSnapshot((curr) => ({
						...curr,
						pulses: []
					}));
				}, 1900);
				timersRef.current.push(clearT);
			}
			return next;
		});
	}, [formulas]);
	const handleUndoLastChange = (0, import_react.useCallback)(() => {
		setUndoStack((stack) => {
			if (stack.length === 0) return stack;
			const [latest, ...rest] = stack;
			setSnapshot((prev) => recomputeAgentMetrics(appendEvent({
				...prev,
				wedding: latest.previousWedding,
				validations: latest.previousValidations,
				pulses: []
			}, {
				idempotencyKey: `undo-${latest.id}`,
				source: "user",
				targets: latest.sourceAgent ? [latest.sourceAgent] : ["securite"],
				phase: "SYNCHRONISER",
				message: `Modification annulée : « ${latest.label} ».`,
				simulated: false
			})));
			setStatusBanner(`Annulé : ${latest.label}`);
			const t = window.setTimeout(() => setStatusBanner(null), 2600);
			timersRef.current.push(t);
			return rest;
		});
	}, []);
	const handleHighlightAgents = (0, import_react.useCallback)((ids) => {
		setHighlightedAgentIds(ids);
		if (ids.length >= 2) {
			setSnapshot((prev) => {
				const nextPulses = [];
				for (let i = 0; i < ids.length - 1; i++) {
					const from = ids[i];
					const to = ids[i + 1];
					nextPulses.push(createPulse(from, to, prev.agents[from].color, "Intention AI"));
				}
				return {
					...prev,
					pulses: [...prev.pulses, ...nextPulses]
				};
			});
			const t = window.setTimeout(() => {
				setSnapshot((prev) => ({
					...prev,
					pulses: []
				}));
			}, 2400);
			timersRef.current.push(t);
		}
	}, []);
	const handleRunScenario = (0, import_react.useCallback)((scenarioId) => {
		clearTimers();
		const def = SCENARIOS.find((s) => s.id === scenarioId);
		if (!def) return;
		setActiveSheet(null);
		setIsExpandedDetail(false);
		setHighlightedAgentIds(def.chain);
		setIsRunningScenario(true);
		setStatusBanner(`Scénario ${def.code} · ${def.title} (simulé)`);
		const steps = buildScenarioSteps(scenarioId);
		steps.forEach((step, idx) => {
			const timerId = window.setTimeout(() => {
				setSnapshot((prev) => {
					let next = step.apply(prev);
					if (step.pulse) {
						const color = next.agents[step.pulse.from].color;
						const pulse = createPulse(step.pulse.from, step.pulse.to, color, step.pulse.label);
						next = {
							...next,
							pulses: [...next.pulses.slice(-5), pulse]
						};
					}
					return next;
				});
				setSelectedAgentId(step.focusAgent);
				setAgentTab(idx === steps.length - 1 ? "actions" : "apercu");
				setStatusBanner(`${step.phase} · ${def.title}`);
				if (idx === steps.length - 1) {
					const doneTimer = window.setTimeout(() => {
						setSnapshot((prev) => ({
							...prev,
							pulses: [],
							activePhase: null,
							activeScenario: null
						}));
						setIsRunningScenario(false);
						setStatusBanner(`Scénario ${def.code} terminé — validation humaine prête.`);
						const hideTimer = window.setTimeout(() => setStatusBanner(null), 3200);
						timersRef.current.push(hideTimer);
					}, 1300);
					timersRef.current.push(doneTimer);
				}
			}, step.delayMs);
			timersRef.current.push(timerId);
		});
	}, []);
	const compositionMode = activeSheet === "add" && addMode === "formulas" && !linearMode;
	const handleToggleCompositionAgent = (id) => {
		setSelectedCompositionAgents((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 8));
	};
	const handleSelectAgent = (id) => {
		if (compositionMode && id) {
			handleToggleCompositionAgent(id);
			return;
		}
		setSelectedAgentId(id);
		setSelectedInstrumentElement(null);
		setTwinSummary(null);
		if (id) {
			setActiveSheet(null);
			setShowConvergence(false);
			setShowExperiences(false);
			setAgentTab("apercu");
			setHighlightedAgentIds([]);
			setIsExpandedDetail(false);
		} else {
			setHighlightedAgentIds([]);
			setIsExpandedDetail(false);
		}
	};
	const handleSaveFormula = (formula) => {
		setFormulas((prev) => [formula, ...prev]);
		setStatusBanner(`Formule « ${formula.name} » enregistrée.`);
		const t = window.setTimeout(() => setStatusBanner(null), 2600);
		timersRef.current.push(t);
	};
	const handleToggleFormulaEnabled = (id) => {
		setFormulas((prev) => prev.map((f) => f.id === id ? {
			...f,
			enabled: !f.enabled
		} : f));
	};
	const handleDeleteFormula = (id) => {
		setFormulas((prev) => prev.filter((f) => f.id !== id));
	};
	const handleRunFormula = (formula, mode) => {
		let logs = [];
		let status = "ok";
		const outcome = executeFormula(snapshot, formula, mode);
		logs = outcome.logs;
		status = outcome.status;
		setFormulas((prev) => prev.map((f) => f.id === formula.id ? outcome.updatedFormula : f));
		if (mode === "live") commitProactiveUpdate(() => outcome.nextSnapshot);
		if (formula.agents.length > 0) handleHighlightAgents(formula.agents);
		setStatusBanner(mode === "simulate" ? `Simulation : « ${formula.name} »` : `Formule exécutée : « ${formula.name} »`);
		const t = window.setTimeout(() => setStatusBanner(null), 2800);
		timersRef.current.push(t);
		return {
			logs,
			status
		};
	};
	const handleOpenConvergence = () => {
		setSelectedAgentId(null);
		setSelectedInstrumentElement(null);
		setActiveSheet(null);
		setShowExperiences(false);
		setShowConvergence((prev) => !prev);
		setHighlightedAgentIds(convergence.convergingAgents);
		setIsExpandedDetail(false);
	};
	const handleFocusPriority = (item) => {
		setShowConvergence(false);
		setActiveSheet(null);
		setSelectedAgentId(item.agentId);
		setAgentTab(item.requiresHumanValidation ? "actions" : "apercu");
		setHighlightedAgentIds([item.agentId, ...item.relatedAgents]);
	};
	const handleFocusAgentGroup = (agentId, relatedAgents) => {
		setShowConvergence(false);
		setActiveSheet(null);
		setSelectedAgentId(agentId);
		setAgentTab("apercu");
		setHighlightedAgentIds([agentId, ...relatedAgents]);
	};
	const handlePreviewAgents = (0, import_react.useCallback)((agentIds) => {
		setHighlightedAgentIds(agentIds);
		setRosaceModeOverride(agentIds.length > 0 ? "impact" : null);
	}, []);
	const handleChangeRosaceMode = (mode) => {
		setRosaceModeOverride(mode);
		setShowExperiences(false);
		if (mode !== "impact") setTwinSummary(null);
		if (mode === "global") {
			setSelectedAgentId(null);
			setSelectedInstrumentElement(null);
			setShowTemporal(false);
			setHighlightedAgentIds([]);
		} else if (mode === "jour_j") {
			setSelectedAgentId(null);
			setSelectedInstrumentElement(null);
			setShowConvergence(false);
			setActiveSheet(null);
			setShowTemporal(true);
			setHighlightedAgentIds([]);
		} else if (mode === "agent") {
			setShowTemporal(false);
			setShowConvergence(false);
			setActiveSheet(null);
			if (!selectedAgentId) setSelectedAgentId("planning");
		} else if (mode === "impact") {
			setShowTemporal(false);
			setSelectedAgentId(null);
			setSelectedInstrumentElement(null);
			setActiveSheet(null);
			setShowConvergence(true);
			if (highlightedAgentIds.length === 0) setHighlightedAgentIds(convergence.convergingAgents.length > 0 ? convergence.convergingAgents : [
				"invites",
				"placement",
				"budget"
			]);
		}
	};
	const handleOpenJourJ = () => {
		setSelectedAgentId(null);
		setSelectedInstrumentElement(null);
		setShowConvergence(false);
		setShowExperiences(false);
		setActiveSheet(null);
		setTwinSummary(null);
		setShowTemporal(true);
		setRosaceModeOverride("jour_j");
	};
	const handleOpenExperiences = () => {
		setSelectedAgentId(null);
		setSelectedInstrumentElement(null);
		setShowConvergence(false);
		setShowTemporal(false);
		setActiveSheet(null);
		setRosaceModeOverride(null);
		setTwinSummary(null);
		setShowExperiences(true);
	};
	const handleSelectInstrumentElement = (elementId) => {
		setSelectedInstrumentElement((prev) => prev === elementId ? null : elementId);
		setAgentTab("apercu");
	};
	const handleToggleLiveRun = () => {
		setLiveState((prev) => ({
			...prev,
			running: !prev.running,
			currentMinutes: prev.currentMinutes >= 1530 ? 895 : prev.currentMinutes
		}));
	};
	const handleResetLive = () => {
		setLiveState(createInitialLiveState());
		setVerificationReport(null);
		setHighlightedAgentIds([]);
		setStatusBanner("Simulation Jour J réinitialisée.");
		const t = window.setTimeout(() => setStatusBanner(null), 2200);
		timersRef.current.push(t);
	};
	const handleTriggerIncident = (incidentId) => {
		const proposal = proposeIncidentReorganization(snapshot.wedding, liveState, incidentId, formulas);
		setLiveState((prev) => ({
			...prev,
			running: false,
			pendingProposal: proposal
		}));
		setHighlightedAgentIds(proposal.affectedAgents);
		setRosaceModeOverride("impact");
		setStatusBanner(`Proposition prête : ${proposal.title}`);
		const t = window.setTimeout(() => setStatusBanner(null), 3e3);
		timersRef.current.push(t);
	};
	const handleAcceptProposal = () => {
		const prop = liveState.pendingProposal;
		if (!prop) return;
		setLiveState((prev) => {
			const nextDelays = { ...prev.eventDelaysMinutes };
			const nextDurations = { ...prev.eventDurationOverrides };
			let nextWeather = prev.weatherMode;
			if (prop.incidentId === "ceremony_delay") nextDelays["e4"] = (nextDelays["e4"] ?? 0) + 25;
			else if (prop.incidentId === "vendor_absent") nextDelays["e5"] = (nextDelays["e5"] ?? 0) + 15;
			else if (prop.incidentId === "music_change") nextDurations["e5"] = (nextDurations["e5"] ?? 120) + 35;
			else if (prop.incidentId === "weather_change") {
				nextWeather = "rain_plan_b";
				nextDelays["e3"] = (nextDelays["e3"] ?? 0) + 20;
			} else if (prop.incidentId === "duration_overrun") nextDurations["e7"] = (nextDurations["e7"] ?? 150) + 45;
			return {
				...prev,
				weatherMode: nextWeather,
				eventDelaysMinutes: nextDelays,
				eventDurationOverrides: nextDurations,
				activeIncidents: Array.from(/* @__PURE__ */ new Set([...prev.activeIncidents, prop.incidentId])),
				pendingProposal: null
			};
		});
		commitProactiveUpdate((prev) => {
			const draft = {
				id: `msg-live-${Date.now()}`,
				recipient: prop.draftMessage.recipient,
				channel: "sms",
				subject: prop.draftMessage.subject,
				body: prop.draftMessage.body,
				status: "awaiting_approval",
				simulated: true
			};
			return appendEvent({
				...prev,
				wedding: {
					...prev.wedding,
					messages: [draft, ...prev.wedding.messages]
				}
			}, {
				idempotencyKey: `live-inc-${prop.incidentId}-${Date.now()}`,
				source: "planning",
				targets: prop.affectedAgents,
				phase: "SYNCHRONISER",
				message: `Jour J (simulé) : « ${prop.title} » appliqué avec brouillon soumis à validation humaine.`,
				simulated: true
			});
		}, {
			undoLabel: `Imprévu : ${prop.title}`,
			sourceDomain: "timeline"
		});
		setRosaceModeOverride("jour_j");
		setStatusBanner(`Réorganisation appliquée (simulée) · brouillon créé`);
		const t = window.setTimeout(() => setStatusBanner(null), 3200);
		timersRef.current.push(t);
	};
	const handleRejectProposal = () => {
		setLiveState((prev) => ({
			...prev,
			pendingProposal: null
		}));
		setHighlightedAgentIds([]);
		setRosaceModeOverride("jour_j");
	};
	const handleRunVerification = () => {
		const report = runPilotDayVerification(snapshot.wedding, formulas);
		setVerificationReport(report);
		setStatusBanner(report.allPassed ? "Vérification accélérée réussie (5 scénarios simulés)." : "Vérification accélérée terminée avec points à revoir.");
		const t = window.setTimeout(() => setStatusBanner(null), 3e3);
		timersRef.current.push(t);
	};
	const handleApplySimulation = (0, import_react.useCallback)((presetId) => {
		const outcome = applySimulationPreset(snapshot, presetId);
		commitProactiveUpdate((prev) => appendEvent({
			...prev,
			wedding: outcome.nextSnapshot.wedding
		}, {
			idempotencyKey: `sim-apply-${presetId}-${Date.now()}`,
			source: outcome.sourceAgent,
			targets: ["budget", "securite"],
			phase: "EXÉCUTER",
			message: `Modification appliquée après simulation : « ${outcome.label} ».`,
			simulated: true
		}), {
			undoLabel: outcome.label,
			sourceDomain: presetId === "add_10_guests" ? "guests" : presetId === "move_ceremony" ? "timeline" : presetId === "remove_vendor" ? "vendors" : presetId === "change_venue" ? "logistics" : "budget"
		});
		setStatusBanner(`Appliqué : ${outcome.label} (annulable)`);
		const t = window.setTimeout(() => setStatusBanner(null), 3200);
		timersRef.current.push(t);
	}, [snapshot, commitProactiveUpdate]);
	const handleApplyTwinSimulation = (0, import_react.useCallback)((result) => {
		if (!result.applicable) return;
		const clonedNext = cloneWeddingState(result.twinWedding);
		const src = result.affectedAgents[0] ?? "budget";
		commitProactiveUpdate((prev) => {
			const nextSynapse = capitalizeExperience(prev.synapse, {
				projectId: activeProjectId,
				wedding: clonedNext,
				problemType: `twin_${result.scenarioId}`,
				initialSituation: result.title,
				constraintsApplicable: ["Simulation isolée puis confirmée par les mariés"],
				mobilizedAgents: result.affectedAgents.slice(0, 12),
				capabilitiesUsed: ["jumeau_numerique", "synapse_cumulative"],
				formulasUsed: formulas.filter((f) => f.enabled).map((f) => f.id).slice(0, 6),
				solutionsExploredCount: 1,
				solutionRetained: {
					profileLabel: result.title,
					leversSummary: [result.scenarioId],
					epistemic: "calculable"
				},
				humanValidation: "approved",
				expectedOutcome: result.title,
				reuseConditions: ["Même profil de contraintes", "Validation humaine explicite"],
				qualification: "proposition_validee",
				provenance: "jumeau"
			});
			const pulse = createPulse(src, "souvenirs", prev.agents[src].color, "Synapse jumeau");
			return appendEvent({
				...prev,
				wedding: clonedNext,
				synapse: nextSynapse,
				pulses: [...prev.pulses.slice(-5), pulse]
			}, {
				idempotencyKey: `twin-apply-${result.scenarioId}-${Date.now()}`,
				source: src,
				targets: result.affectedAgents.slice(0, 6),
				phase: "EXÉCUTER",
				message: `Futur appliqué depuis « Et si… » et capitalisé : ${result.title}.`,
				simulated: true
			});
		}, {
			undoLabel: result.title,
			sourceDomain: "budget"
		});
		const pulseTimer = window.setTimeout(() => {
			setSnapshot((prev) => ({
				...prev,
				pulses: []
			}));
		}, 2200);
		timersRef.current.push(pulseTimer);
		setTwinSummary(null);
		setRosaceModeOverride(null);
		setHighlightedAgentIds([]);
		setStatusBanner(`Futur appliqué et capitalisé : ${result.title}`);
		const t = window.setTimeout(() => setStatusBanner(null), 3200);
		timersRef.current.push(t);
	}, [
		commitProactiveUpdate,
		activeProjectId,
		formulas
	]);
	const handleApplyConvergenceSolution = (0, import_react.useCallback)((solution, problemTitle) => {
		const clonedNext = cloneWeddingState(solution.twinWedding);
		const mobilized = Array.from(new Set(solution.levers.map((l) => l.agentId)));
		const sourceAgent = mobilized[0] ?? "securite";
		commitProactiveUpdate((prev) => {
			const nextSynapse = capitalizeExperience(prev.synapse, {
				projectId: activeProjectId,
				wedding: clonedNext,
				problemType: "convergence_applied",
				initialSituation: problemTitle,
				constraintsApplicable: ["Contrats signés respectés", "Aucune donnée privée exposée"],
				mobilizedAgents: mobilized,
				capabilitiesUsed: ["convergence_multi_agents", "jumeau_numerique"],
				formulasUsed: formulas.filter((f) => f.enabled).map((f) => f.id).slice(0, 8),
				solutionsExploredCount: solution.levers.length,
				solutionRetained: {
					profileLabel: solution.profileLabel,
					leversSummary: solution.levers.map((l) => l.label),
					epistemic: solution.epistemic
				},
				humanValidation: "approved",
				expectedOutcome: solution.title,
				reuseConditions: ["Même profil de contraintes", "Validation humaine explicite"],
				qualification: "proposition_validee",
				provenance: "convergence"
			});
			const pulse = createPulse(sourceAgent, "souvenirs", prev.agents[sourceAgent].color, "Synapse capitalisé");
			return appendEvent({
				...prev,
				wedding: clonedNext,
				synapse: nextSynapse,
				pulses: [...prev.pulses.slice(-5), pulse]
			}, {
				idempotencyKey: `conv-apply-${solution.id}-${Date.now()}`,
				source: sourceAgent,
				targets: mobilized.slice(0, 6),
				phase: "SYNCHRONISER",
				message: `Compromis AIME CONVERGENCE appliqué et capitalisé dans Synapse : « ${solution.profileLabel} » (${problemTitle}).`,
				simulated: true
			});
		}, {
			undoLabel: `Convergence : ${solution.profileLabel}`,
			sourceDomain: "budget"
		});
		const pulseTimer = window.setTimeout(() => {
			setSnapshot((prev) => ({
				...prev,
				pulses: []
			}));
		}, 2200);
		timersRef.current.push(pulseTimer);
		setTwinSummary(null);
		setRosaceModeOverride(null);
		setHighlightedAgentIds([]);
		setStatusBanner(`Compromis appliqué et capitalisé : ${solution.profileLabel}`);
		const t = window.setTimeout(() => setStatusBanner(null), 3200);
		timersRef.current.push(t);
	}, [
		commitProactiveUpdate,
		activeProjectId,
		formulas
	]);
	const handleUpdateSynapse = (0, import_react.useCallback)((next, message) => {
		setSnapshot((prev) => ({
			...prev,
			synapse: next
		}));
		if (message) {
			setStatusBanner(message);
			const t = window.setTimeout(() => setStatusBanner(null), 3200);
			timersRef.current.push(t);
		}
	}, []);
	const handleUpdatePreferences = (0, import_react.useCallback)((nextPrefs) => {
		commitProactiveUpdate((prev) => ({
			...prev,
			wedding: {
				...prev.wedding,
				preferences: nextPrefs
			}
		}), { undoLabel: "Préférences mises à jour" });
	}, [commitProactiveUpdate]);
	const handleToggleAutopilotPause = (0, import_react.useCallback)(() => {
		setSnapshot((prev) => {
			const current = prev.autopilot ?? createInitialAutopilotState();
			const nextPaused = !current.paused;
			const base = {
				...prev,
				autopilot: {
					...current,
					paused: nextPaused
				}
			};
			if (!nextPaused && current.pendingTriggers.length > 0) {
				const catchUp = runAutopilotCycle(base, {
					triggerLabel: `Reprise après suspension (${current.pendingTriggers.length} en attente)`,
					formulas,
					eventKey: `resume-${Date.now()}`
				});
				setHighlightedAgentIds(catchUp.mobilizedAgents);
				setStatusBanner("Autopilot repris — événements en attente vérifiés.");
				const t = window.setTimeout(() => setStatusBanner(null), 2800);
				timersRef.current.push(t);
				return recomputeAgentMetrics(catchUp.snapshot);
			}
			setStatusBanner(nextPaused ? "Autopilot suspendu immédiatement." : "Autopilot actif (supervisé).");
			const t = window.setTimeout(() => setStatusBanner(null), 2400);
			timersRef.current.push(t);
			return base;
		});
	}, [formulas]);
	const handleRunAutopilotCycle = (0, import_react.useCallback)(() => {
		setSnapshot((prev) => {
			const out = runAutopilotCycle(prev, {
				triggerLabel: "Cycle manuel supervisé",
				formulas,
				eventKey: `manual-${Date.now()}`
			});
			let nextSnap = out.snapshot;
			if (out.actionsExecuted > 0) {
				const src = out.mobilizedAgents[0] ?? "securite";
				const nextSynapse = capitalizeExperience(prev.synapse, {
					projectId: activeProjectId,
					wedding: out.snapshot.wedding,
					problemType: "autopilot_verified_action",
					initialSituation: "Cycle manuel supervisé Autopilot",
					constraintsApplicable: ["Actions internes autorisées uniquement", "Contrôle post-action validé"],
					mobilizedAgents: out.mobilizedAgents,
					capabilitiesUsed: ["autopilot_supervise", "synapse_cumulative"],
					formulasUsed: formulas.filter((f) => f.enabled).map((f) => f.id).slice(0, 6),
					solutionsExploredCount: out.actionsExecuted,
					solutionRetained: {
						profileLabel: "Action interne vérifiée",
						leversSummary: [out.entry.summary],
						epistemic: "calculable"
					},
					humanValidation: "approved",
					expectedOutcome: out.entry.summary,
					observedOutcome: "Vérification post-action réussie sans violation d’invariant.",
					reuseConditions: ["Mêmes droits d’autonomie", "Données source renseignées"],
					qualification: "reel_verifie",
					provenance: "autopilot"
				});
				const pulse = createPulse(src, "souvenirs", out.snapshot.agents[src].color, "Synapse vérifié");
				nextSnap = {
					...out.snapshot,
					synapse: nextSynapse,
					pulses: [...out.snapshot.pulses.slice(-5), pulse]
				};
				const pulseTimer = window.setTimeout(() => {
					setSnapshot((p) => ({
						...p,
						pulses: []
					}));
				}, 2200);
				timersRef.current.push(pulseTimer);
			}
			setHighlightedAgentIds(out.mobilizedAgents);
			setStatusBanner(`Autopilot : ${out.entry.summary}`);
			const t = window.setTimeout(() => setStatusBanner(null), 3e3);
			timersRef.current.push(t);
			return recomputeAgentMetrics(nextSnap);
		});
	}, [formulas, activeProjectId]);
	(0, import_react.useEffect)(() => {
		return createBrowserForegroundScheduler().start(() => {
			setSnapshot((prev) => {
				if (prev.autopilot?.paused) return prev;
				const out = runAutopilotCycle(prev, {
					triggerLabel: "Surveillance périodique (onglet actif)",
					formulas
				});
				return out.changedWedding ? recomputeAgentMetrics(out.snapshot) : out.snapshot;
			});
		}, 6e4);
	}, [formulas]);
	const handleChangeAutomationLevel = (level) => {
		commitProactiveUpdate((prev) => ({
			...prev,
			automationLevel: level
		}));
		setStatusBanner(level === 1 ? "Autonomie 1 : Observer et conseiller" : level === 2 ? "Autonomie 2 : Préparer et demander validation" : "Autonomie 3 : Actions internes autorisées");
		const t = window.setTimeout(() => setStatusBanner(null), 2600);
		timersRef.current.push(t);
	};
	const handleSetSheet = (sheet) => {
		setActiveSheet(sheet);
		setTwinSummary(null);
		if (sheet) {
			setSelectedAgentId(null);
			setSelectedInstrumentElement(null);
			setShowConvergence(false);
			setShowTemporal(false);
			setShowExperiences(false);
			setRosaceModeOverride(null);
			setIsExpandedDetail(false);
			if (sheet !== "ai") setHighlightedAgentIds([]);
		} else {
			setHighlightedAgentIds([]);
			setRosaceModeOverride(null);
		}
	};
	const handleSimulateGuestRsvp = (guestId, nextRsvp, dietary) => {
		commitProactiveUpdate((prev) => {
			const guests = prev.wedding.guests.map((g) => g.id === guestId ? {
				...g,
				rsvp: nextRsvp,
				dietary,
				tableId: nextRsvp === "confirmed" ? g.tableId ?? null : null
			} : g);
			return appendEvent({
				...prev,
				wedding: {
					...prev.wedding,
					guests
				}
			}, {
				idempotencyKey: `exp-rsvp-${guestId}-${Date.now()}`,
				source: "invites",
				targets: [
					"placement",
					"budget",
					"planning",
					"communication"
				],
				phase: "SYNCHRONISER",
				message: `RSVP simulé (${nextRsvp}, ${dietary}) propagé dans la mémoire collective.`,
				simulated: true
			});
		}, {
			undoLabel: "RSVP invité (prévisualisation)",
			sourceDomain: "guests"
		});
		setHighlightedAgentIds([
			"invites",
			"placement",
			"budget",
			"planning",
			"communication"
		]);
	};
	const handleSimulateVendorAvailability = (vendorId, nextStatus, delayMinutes) => {
		commitProactiveUpdate((prev) => {
			const vendors = prev.wedding.vendors.map((v) => v.id === vendorId ? {
				...v,
				status: nextStatus,
				delayMinutes
			} : v);
			return appendEvent({
				...prev,
				wedding: {
					...prev.wedding,
					vendors
				}
			}, {
				idempotencyKey: `exp-vendor-${vendorId}-${Date.now()}`,
				source: "prestataires",
				targets: [
					"planning",
					"logistique",
					"communication"
				],
				phase: "SYNCHRONISER",
				message: nextStatus === "delayed" ? `Retard prestataire (+${delayMinutes} min) signalé — impact programmé.` : "Disponibilité prestataire confirmée.",
				simulated: true
			});
		}, {
			undoLabel: "Disponibilité prestataire (prévisualisation)",
			sourceDomain: "vendors"
		});
		setHighlightedAgentIds([
			"prestataires",
			"planning",
			"logistique",
			"communication"
		]);
	};
	const handleToggleGuestRsvp = (guestId) => {
		commitProactiveUpdate((prev) => {
			const guests = prev.wedding.guests.map((g) => {
				if (g.id !== guestId) return g;
				const nextRsvp = g.rsvp === "confirmed" ? "pending" : g.rsvp === "pending" ? "declined" : "confirmed";
				return {
					...g,
					rsvp: nextRsvp,
					tableId: nextRsvp === "confirmed" ? g.tableId ?? null : null
				};
			});
			return appendEvent({
				...prev,
				wedding: {
					...prev.wedding,
					guests
				}
			}, {
				idempotencyKey: `rsvp-${guestId}-${Date.now()}`,
				source: "invites",
				targets: ["placement", "budget"],
				phase: "SYNCHRONISER",
				message: "Présence mise à jour — graphe de dépendances propagé (0 € IA).",
				simulated: false
			});
		}, {
			undoLabel: "Changement de statut RSVP",
			sourceDomain: "guests"
		});
	};
	const handleShiftTimelineEvent = (eventId, deltaMinutes) => {
		commitProactiveUpdate((prev) => {
			const timeline = prev.wedding.timeline.map((ev) => ev.id === eventId ? {
				...ev,
				startMinutes: (ev.startMinutes + deltaMinutes) % 1440,
				status: "shifted"
			} : ev);
			return appendEvent({
				...prev,
				wedding: {
					...prev.wedding,
					timeline
				}
			}, {
				idempotencyKey: `shift-${eventId}-${Date.now()}`,
				source: "planning",
				targets: ["logistique", "musique"],
				phase: "EXÉCUTER",
				message: `Horaire ajusté de +${deltaMinutes} min sur la couronne 24h.`,
				simulated: false
			});
		}, {
			undoLabel: `Horaire +${deltaMinutes} min`,
			sourceDomain: "timeline"
		});
	};
	const handleToggleVendorStatus = (vendorId) => {
		commitProactiveUpdate((prev) => {
			const vendors = prev.wedding.vendors.map((v) => {
				if (v.id !== vendorId) return v;
				const nextStatus = v.status === "confirmed" ? "pending" : v.status === "pending" ? "delayed" : "confirmed";
				return {
					...v,
					status: nextStatus,
					delayMinutes: nextStatus === "delayed" ? 30 : 0
				};
			});
			return {
				...prev,
				wedding: {
					...prev.wedding,
					vendors
				}
			};
		}, {
			undoLabel: "Statut prestataire modifié",
			sourceDomain: "vendors"
		});
	};
	const handleToggleContractStatus = (contractId) => {
		commitProactiveUpdate((prev) => {
			const contracts = prev.wedding.contracts.map((c) => {
				if (c.id !== contractId) return c;
				const nextStatus = c.status === "signed" ? "pending_signature" : c.status === "pending_signature" ? "due_soon" : "signed";
				return {
					...c,
					status: nextStatus
				};
			});
			return {
				...prev,
				wedding: {
					...prev.wedding,
					contracts
				}
			};
		}, {
			undoLabel: "Statut contrat modifié",
			sourceDomain: "contracts"
		});
	};
	const handleResolveValidation = (validationId, decision) => {
		commitProactiveUpdate((prev) => {
			const val = prev.validations.find((v) => v.id === validationId);
			if (!val) return prev;
			const validations = prev.validations.map((v) => v.id === validationId ? {
				...v,
				status: decision
			} : v);
			const messages = decision === "approved" && val.agentId === "communication" ? prev.wedding.messages.map((m) => m.status === "awaiting_approval" ? {
				...m,
				status: "sent"
			} : m) : prev.wedding.messages;
			return appendEvent({
				...prev,
				validations,
				wedding: {
					...prev.wedding,
					messages
				}
			}, {
				idempotencyKey: `val-${validationId}-${decision}`,
				source: val.agentId,
				targets: ["securite"],
				phase: "SYNCHRONISER",
				message: decision === "approved" ? `Action validée : « ${val.title} » (simulation).` : `Action refusée : « ${val.title} ».`,
				simulated: true
			});
		}, {
			undoLabel: decision === "approved" ? "Validation appliquée" : "Décision refusée",
			sourceDomain: "missions"
		});
	};
	const handleUpdatePermission = (agentId, permId, mode) => {
		setSnapshot((prev) => {
			const agent = prev.agents[agentId];
			const permissions = agent.permissions.map((p) => p.id === permId ? {
				...p,
				mode
			} : p);
			return {
				...prev,
				agents: {
					...prev.agents,
					[agentId]: {
						...agent,
						permissions
					}
				}
			};
		});
	};
	const handleAddGuest = (name, group) => {
		commitProactiveUpdate((prev) => {
			const newGuest = {
				id: `g-${Date.now()}`,
				name,
				group,
				rsvp: "confirmed",
				dietary: "Classique",
				tableId: null
			};
			return {
				...prev,
				wedding: {
					...prev.wedding,
					guests: [newGuest, ...prev.wedding.guests]
				}
			};
		}, {
			undoLabel: `Ajout invité : ${name}`,
			sourceDomain: "guests"
		});
	};
	const handleAddBudgetLine = (category, vendor, amount) => {
		commitProactiveUpdate((prev) => ({
			...prev,
			wedding: {
				...prev.wedding,
				budget: [...prev.wedding.budget, {
					id: `b-${Date.now()}`,
					category,
					vendor,
					planned: amount,
					actual: amount,
					paid: 0
				}]
			}
		}), {
			undoLabel: `Ligne budgétaire : ${category}`,
			sourceDomain: "budget"
		});
	};
	const handleAddContribution = (contributor, amount, purpose) => {
		commitProactiveUpdate((prev) => ({
			...prev,
			wedding: {
				...prev.wedding,
				contributions: [{
					id: `c-${Date.now()}`,
					contributor,
					amount,
					purpose,
					dateLabel: "Aujourd’hui",
					status: "confirmed",
					simulated: true
				}, ...prev.wedding.contributions]
			}
		}), {
			undoLabel: `Contribution : ${contributor}`,
			sourceDomain: "contributions"
		});
	};
	const handleAddMemory = (title, author) => {
		commitProactiveUpdate((prev) => ({
			...prev,
			wedding: {
				...prev.wedding,
				memories: [{
					id: `mem-${Date.now()}`,
					title,
					type: "note",
					author,
					dateLabel: "Aujourd’hui"
				}, ...prev.wedding.memories]
			}
		}), {
			undoLabel: `Souvenir : ${title}`,
			sourceDomain: "memories"
		});
	};
	const handleRecordAICall = (intent, result) => {
		setSnapshot((prev) => {
			const guarded = applyMemoryOverride(prev.memoryMeta, `mem:ai.lastProposal`, {
				origin: "gemini",
				previousValue: prev.memoryMeta?.["mem:ai.lastProposal"]?.history?.[0]?.newValue ?? "Aucune",
				newValue: result.summary,
				validationStatus: "assumed",
				note: `Intention : ${intent}`
			});
			return appendEvent({
				...prev,
				aiCallsCount: prev.aiCallsCount + 1,
				memoryMeta: guarded.meta
			}, {
				idempotencyKey: `ai-${Date.now()}`,
				source: "ai",
				targets: result.targetAgents,
				phase: result.cyclePhase,
				message: `Proposition Gemini (statut supposé, mémoire validée protégée) : « ${intent} »`,
				simulated: false,
				costEstimateEur: .001
			});
		});
	};
	const activeProject = (0, import_react.useMemo)(() => {
		const base = projects.find((p) => p.id === activeProjectId) ?? null;
		if (!base) return null;
		const cleanSnapshot = {
			...snapshot,
			pulses: [],
			activePhase: null,
			activeScenario: null
		};
		return {
			...base,
			snapshot: cleanSnapshot,
			formulas
		};
	}, [
		projects,
		activeProjectId,
		snapshot,
		formulas
	]);
	const activeMission = (0, import_react.useMemo)(() => {
		if (!projects.find((p) => p.id === activeProjectId)) return null;
		const cleanSnapshot = {
			...snapshot,
			pulses: [],
			activePhase: null,
			activeScenario: null
		};
		try {
			return missionFromWeddingSnapshot(cleanSnapshot, activeProjectId);
		} catch {
			return null;
		}
	}, [
		projects,
		activeProjectId,
		snapshot,
		formulas
	]);
	const handleExportVault = (0, import_react.useCallback)((vaultJson, projectName) => {
		const safeName = projectName.toLowerCase().replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "aime";
		const blob = new Blob([vaultJson], { type: "application/json;charset=utf-8" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${safeName}.aime`;
		document.body.appendChild(a);
		a.click();
		a.remove();
		URL.revokeObjectURL(url);
		setStatusBanner(`Mémoire portable exportée — ${projectName}`);
		const t = window.setTimeout(() => setStatusBanner(null), 3200);
		timersRef.current.push(t);
	}, []);
	const handleImportVault = (0, import_react.useCallback)((imported) => {
		const finalProject = projects.some((p) => p.id === imported.id) ? {
			...imported,
			id: `${imported.id}-imported-${Date.now().toString(36)}`,
			name: `${imported.name} (importé)`
		} : imported;
		clearTimers();
		setProjects((prev) => {
			const next = [finalProject, ...prev.filter((p) => p.id !== finalProject.id)];
			try {
				localStorage.setItem(PROJECTS_KEY, JSON.stringify(next));
				localStorage.setItem(ACTIVE_PROJECT_KEY, finalProject.id);
			} catch {}
			return next;
		});
		setActiveProjectId(finalProject.id);
		setSnapshot(recomputeAgentMetrics({
			...finalProject.snapshot,
			pulses: [],
			activePhase: null,
			activeScenario: null
		}));
		setFormulas(finalProject.formulas);
		setUndoStack([]);
		setLiveState(createInitialLiveState());
		setVerificationReport(null);
		setSelectedAgentId(null);
		setSelectedInstrumentElement(null);
		setShowConvergence(false);
		setShowTemporal(false);
		setShowExperiences(false);
		setRosaceModeOverride(null);
		setTwinSummary(null);
		setHighlightedAgentIds([]);
		setActiveSheet(null);
		setStatusBanner(`Mémoire importée : ${finalProject.name}`);
		const t = window.setTimeout(() => setStatusBanner(null), 3200);
		timersRef.current.push(t);
	}, [projects]);
	const handleVaultFeedback = (0, import_react.useCallback)((message) => {
		if (message) {
			setStatusBanner(message);
			const t = window.setTimeout(() => setStatusBanner(null), 3200);
			timersRef.current.push(t);
		}
	}, []);
	const handleExportMission = (0, import_react.useCallback)((missionJson, name) => {
		const safeName = name.toLowerCase().replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "aime-mission";
		const blob = new Blob([missionJson], { type: "application/json;charset=utf-8" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${safeName}.mission.json`;
		document.body.appendChild(a);
		a.click();
		a.remove();
		URL.revokeObjectURL(url);
		setStatusBanner(`Mission exportée — ${name}`);
		const t = window.setTimeout(() => setStatusBanner(null), 3200);
		timersRef.current.push(t);
	}, []);
	const handleMissionFeedback = (0, import_react.useCallback)((message) => {
		if (message) {
			setStatusBanner(message);
			const t = window.setTimeout(() => setStatusBanner(null), 3200);
			timersRef.current.push(t);
		}
	}, []);
	const handleResetDemo = () => {
		clearTimers();
		localStorage.removeItem(STORAGE_KEY);
		setSnapshot(recomputeAgentMetrics(createInitialSnapshot()));
		setSelectedAgentId(null);
		setActiveSheet(null);
		setTwinSummary(null);
		setRosaceModeOverride(null);
		setHighlightedAgentIds([]);
		setIsExpandedDetail(false);
		setStatusBanner("Mariage de démonstration réinitialisé.");
		const t = window.setTimeout(() => setStatusBanner(null), 2400);
		timersRef.current.push(t);
	};
	const handleSelectTimelineEvent = (ev) => {
		handleSelectAgent(ev.ownerAgent);
	};
	const selectedAgent = selectedAgentId ? snapshot.agents[selectedAgentId] : null;
	const hasContextOpen = !linearMode && (selectedAgent !== null || activeSheet !== null || showConvergence || showTemporal || showExperiences);
	const pendingValidations = convergence.decisionsCount + convergence.conflictsCount;
	const effectiveRosaceMode = rosaceModeOverride ?? (showTemporal ? "jour_j" : selectedAgent !== null ? "agent" : highlightedAgentIds.length > 0 && showConvergence ? "impact" : "global");
	const layoutMode = !hasContextOpen ? "global" : activeSheet !== null || showConvergence || showTemporal || showExperiences || isExpandedDetail || keyboardOpen ? "detail" : "agent";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "aime-canvas-bg mx-auto flex h-full w-full flex-col overflow-hidden text-[var(--text-primary)]",
		children: [
			statusBanner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "status",
				"aria-live": "polite",
				className: "shrink-0 truncate px-4 py-1 text-center text-[11px] font-medium text-[var(--text-secondary)]",
				children: statusBanner
			}),
			linearMode ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "min-h-0 flex-1 overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinearView, {
					snapshot,
					onSelectAgent: (id) => handleSelectAgent(id),
					onRunScenario: handleRunScenario,
					onExitLinear: () => setLinearMode(false)
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "flex min-h-0 flex-1 flex-col gap-2 overflow-hidden px-2.5 pb-1 sm:px-4 lg:flex-row lg:gap-4 landscape:flex-row landscape:gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `aime-zone-transition flex items-center justify-center overflow-hidden ${layoutMode === "global" ? "flex-1 w-full min-h-0" : layoutMode === "detail" ? "shrink-0 h-[41dvh] min-h-[195px] w-full lg:h-full lg:min-h-0 lg:flex-1 landscape:h-full landscape:min-h-0 landscape:flex-1" : "shrink-0 h-[50dvh] min-h-[225px] w-full lg:h-full lg:min-h-0 lg:flex-1 landscape:h-full landscape:min-h-0 landscape:flex-1"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RosaceCanvas, {
						agents: snapshot.agents,
						wedding: snapshot.wedding,
						selectedAgentId,
						highlightedAgentIds,
						pulses: snapshot.pulses,
						activePhase: snapshot.activePhase,
						layoutMode,
						rosaceMode: effectiveRosaceMode,
						convergence,
						twinSummary,
						temporalEvents,
						liveCurrentMinutes: liveState.currentMinutes,
						liveRunning: liveState.running,
						weatherRain: liveState.weatherMode === "rain_plan_b",
						compositionMode,
						compositionAgents: selectedCompositionAgents,
						isDark,
						reducedMotion,
						onSelectAgent: (id) => {
							setRosaceModeOverride(id ? "agent" : null);
							setShowTemporal(false);
							handleSelectAgent(id);
						},
						onChangeRosaceMode: handleChangeRosaceMode,
						onOpenConvergence: () => {
							setShowTemporal(false);
							setRosaceModeOverride(null);
							handleOpenConvergence();
						},
						onOpenJourJ: handleOpenJourJ,
						onSelectTimelineEvent: handleSelectTimelineEvent,
						selectedInstrumentElement,
						onSelectInstrumentElement: handleSelectInstrumentElement
					})
				}), hasContextOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "aime-inspector min-h-0 min-w-0 flex-1 overflow-hidden lg:w-[336px] lg:flex-none lg:py-3 landscape:w-[42%] landscape:max-w-[350px] landscape:flex-none",
					children: showTemporal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TemporalPanel, {
						snapshot,
						agents: snapshot.agents,
						liveState,
						temporalEvents,
						verificationReport,
						onToggleRun: handleToggleLiveRun,
						onResetLive: handleResetLive,
						onChangeSpeed: (speed) => setLiveState((prev) => ({
							...prev,
							speed
						})),
						onScrubMinutes: (minutes) => setLiveState((prev) => ({
							...prev,
							running: false,
							currentMinutes: minutes
						})),
						onTriggerIncident: handleTriggerIncident,
						onAcceptProposal: handleAcceptProposal,
						onRejectProposal: handleRejectProposal,
						onRunVerification: handleRunVerification,
						onSelectAgent: (id) => {
							setShowTemporal(false);
							setRosaceModeOverride("agent");
							handleSelectAgent(id);
						},
						onClose: () => {
							setShowTemporal(false);
							setRosaceModeOverride(null);
							setHighlightedAgentIds([]);
						}
					}) : selectedAgent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContextPanel, {
						agent: selectedAgent,
						allAgents: snapshot.agents,
						wedding: snapshot.wedding,
						validations: snapshot.validations,
						activeTab: agentTab,
						isExpandedDetail,
						onTabChange: (t) => {
							setAgentTab(t);
							if (t !== "apercu" && !isExpandedDetail) setIsExpandedDetail(false);
						},
						onToggleExpandDetail: () => setIsExpandedDetail((e) => !e),
						onClose: () => handleSelectAgent(null),
						onSelectAgent: (id) => handleSelectAgent(id),
						onToggleGuestRsvp: handleToggleGuestRsvp,
						onShiftTimelineEvent: handleShiftTimelineEvent,
						onToggleVendorStatus: handleToggleVendorStatus,
						onToggleContractStatus: handleToggleContractStatus,
						onResolveValidation: handleResolveValidation,
						onUpdatePermission: handleUpdatePermission,
						onAddSimulatedContribution: () => handleAddContribution("Contribution rapide (démo)", 500, "Réception"),
						selectedElementId: selectedInstrumentElement
					}) : showExperiences ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExperiencePanel, {
						wedding: snapshot.wedding,
						onClose: () => {
							setShowExperiences(false);
							setHighlightedAgentIds([]);
						},
						onSimulateGuestRsvp: handleSimulateGuestRsvp,
						onSimulateGuestContribution: handleAddContribution,
						onSimulateGuestMemory: handleAddMemory,
						onSimulateVendorAvailability: handleSimulateVendorAvailability
					}) : showConvergence ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConvergencePanel, {
						summary: convergence,
						memoryReport,
						wedding: snapshot.wedding,
						agents: snapshot.agents,
						formulas,
						automationLevel: snapshot.automationLevel,
						autopilot: snapshot.autopilot,
						synapse: snapshot.synapse,
						lastUndoEntry: undoStack[0] ?? null,
						onUndo: handleUndoLastChange,
						onChangeAutomationLevel: handleChangeAutomationLevel,
						onToggleAutopilotPause: handleToggleAutopilotPause,
						onRunAutopilotCycle: handleRunAutopilotCycle,
						onRunPropagationScenario: handleRunScenario,
						propagationScenarios: SCENARIOS,
						isRunningScenario,
						onUpdateSynapse: handleUpdateSynapse,
						onFocusPriority: handleFocusPriority,
						onFocusAgentGroup: handleFocusAgentGroup,
						onPreviewAgents: handlePreviewAgents,
						onPreviewTwin: setTwinSummary,
						onApplySimulation: handleApplySimulation,
						onApplyTwinSimulation: handleApplyTwinSimulation,
						onApplyConvergenceSolution: handleApplyConvergenceSolution,
						onUpdatePreferences: handleUpdatePreferences,
						onResolveValidation: handleResolveValidation,
						onClose: () => {
							setShowConvergence(false);
							setTwinSummary(null);
							setRosaceModeOverride(null);
							setHighlightedAgentIds([]);
						}
					}) : activeSheet ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CapsulePanel, {
						sheet: activeSheet,
						snapshot,
						linearMode,
						isRunningScenario,
						onClose: () => handleSetSheet(null),
						onToggleLinearMode: () => setLinearMode((l) => !l),
						onRunScenario: handleRunScenario,
						onSelectAgent: (id) => handleSelectAgent(id),
						onHighlightAgents: handleHighlightAgents,
						onAddGuest: handleAddGuest,
						onAddBudgetLine: handleAddBudgetLine,
						onAddContribution: handleAddContribution,
						onAddMemory: handleAddMemory,
						onResetDemo: handleResetDemo,
						onRecordAICall: handleRecordAICall,
						formulas,
						addMode,
						selectedCompositionAgents,
						onChangeAddMode: setAddMode,
						onToggleCompositionAgent: handleToggleCompositionAgent,
						onSetCompositionAgents: setSelectedCompositionAgents,
						onSaveFormula: handleSaveFormula,
						onToggleFormulaEnabled: handleToggleFormulaEnabled,
						onDeleteFormula: handleDeleteFormula,
						onRunFormula: handleRunFormula,
						projects,
						activeProjectId,
						activeProject,
						onExportVault: handleExportVault,
						onImportVault: handleImportVault,
						onVaultFeedback: handleVaultFeedback,
						mission: activeMission,
						onExportMission: handleExportMission,
						onMissionFeedback: handleMissionFeedback,
						onCreateProject: handleCreateProject,
						onPreviewGenesis: handlePreviewGenesis,
						onSwitchProject: handleSwitchProject,
						onRenameProject: handleRenameProject,
						onDeleteProject: handleDeleteProject,
						rosaceMode: effectiveRosaceMode,
						onChangeRosaceMode: handleChangeRosaceMode,
						onOpenExperiences: handleOpenExperiences
					}) : null
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CapsuleBar, {
				activeSheet,
				pendingValidations,
				onSetSheet: handleSetSheet
			})
		]
	});
}
export { Application as default };
