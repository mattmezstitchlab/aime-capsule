import { r as __toESM } from "../_runtime.mjs";
import { i as seedSpaces, n as createInitialFormulas, r as seedPerson, t as Shell } from "./seed-DubAeAuW.mjs";
import { qt as require_react, x as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { A as nowMs, C as executeFormula, M as roundMs, S as createInitialSnapshot, T as formatEur, d as computeBudgetSavingsPlan, v as computeGuestStats } from "./formulaEngine-CEsKHFnO.mjs";
import { C as runAutopilotCycle, E as simulateChange, s as buildCollectiveMemoryReport } from "./autopilotEngine-BRMvKO0E.mjs";
import { r as runCirclePlus } from "./circlePlus-DfHndQCA.mjs";
import { a as receptionBudget, i as quoteFromRequest, n as fillTemplate, o as shiftBlocks, r as matchSkills, t as classifyDocument } from "./journeys-DyiwOFqi.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-XR8XhwS8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NOTE = "Aucun gain de temps n’est estimé : il n’existe pas de mesure de référence sur le terrain. Seule la durée du cycle local est mesurée.";
function measure(start, partial) {
	return {
		tasksAutomated: partial.tasksAutomated ?? 0,
		reentriesAvoided: partial.reentriesAvoided ?? 0,
		errorsDetected: partial.errorsDetected ?? 0,
		decisionsPrepared: partial.decisionsPrepared ?? 0,
		durationMs: roundMs(start),
		timeSavedMinutes: null,
		timeSavedNote: NOTE
	};
}
/** Twenty demonstrations. The first nine are the existing formula library, executed, not described. */
function listExampleTitles() {
	const head = createInitialFormulas().map((f, i) => ({
		id: f.id,
		index: i + 1,
		title: f.name,
		keptFrom: "Bibliothèque de formules existante"
	}));
	const tail = [
		[
			"ex-autopilot",
			"Suivi automatique du mariage pilote",
			"autopilotEngine"
		],
		[
			"ex-plus10",
			"Et si +10 invités",
			"consequenceSimulator"
		],
		[
			"ex-savings",
			"Plan d’économie 2 000 €",
			"calculations"
		],
		[
			"ex-memory",
			"Rapport de mémoire collective",
			"collectiveMemory"
		],
		[
			"ex-circle",
			"Objectif : un invité se désiste",
			"CIRCLE +"
		],
		[
			"ex-quote",
			"Demande client → devis préparé",
			"Parcours indépendant"
		],
		[
			"ex-reception",
			"Invités × menu",
			"Calcul réception"
		],
		[
			"ex-skills",
			"Besoin → compétences",
			"Identité partagée"
		],
		[
			"ex-doc",
			"Import de document",
			"Classement local"
		],
		[
			"ex-shift",
			"Retard et dépendances",
			"Planning"
		],
		[
			"ex-letter",
			"Document personnalisé",
			"Modèle + préférences"
		]
	].map(([id, title, keptFrom], i) => ({
		id,
		index: head.length + i + 1,
		title,
		keptFrom
	}));
	return [...head, ...tail];
}
function runExample(id) {
	const start = nowMs();
	const titles = listExampleTitles();
	const meta = titles.find((t) => t.id === id) ?? titles[0];
	const snap = createInitialSnapshot();
	const formulas = createInitialFormulas();
	const formula = formulas.find((f) => f.id === id);
	if (formula) {
		const out = executeFormula(snap, formula, "simulate");
		const human = formula.steps.filter((s) => s.requiresHumanValidation).length;
		return {
			...meta,
			epistemic: "simulation",
			lines: [
				out.logs.join(" · ") || "Simulation sans journal.",
				`Source : ${formula.id}. Aucune donnée du mariage n’est modifiée.`,
				formula.verificationRule
			],
			measure: measure(start, {
				tasksAutomated: out.logs.length,
				reentriesAvoided: formula.steps.length,
				decisionsPrepared: human
			})
		};
	}
	if (id === "ex-autopilot") {
		const out = runAutopilotCycle(snap, {
			triggerLabel: "exemple-flotte",
			formulas
		});
		return {
			...meta,
			epistemic: "simulation",
			lines: [
				`${out.actionsExecuted} action(s) interne(s) proposée(s).`,
				`Agents : ${out.mobilizedAgents.join(", ") || "aucun"}.`,
				out.entry.summary ?? "Cycle autopilot terminé.",
				"Source : autopilotEngine. Les actions externes restent bloquées."
			],
			measure: measure(start, {
				tasksAutomated: out.actionsExecuted,
				decisionsPrepared: out.entry.phases?.filter((p) => p.phase === "Agir").length ?? 0,
				reentriesAvoided: 3
			})
		};
	}
	if (id === "ex-plus10") {
		const cmp = simulateChange(snap.wedding, "add_10_guests");
		return {
			...meta,
			epistemic: "simulation",
			lines: [
				cmp.subtitle,
				...cmp.dimensions.map((d) => `${d.dimension} : ${d.currentValue} → ${d.proposedValue}`),
				"Source : simulateChange. Le mariage vivant n’est pas modifié."
			],
			measure: measure(start, {
				tasksAutomated: cmp.dimensions.length,
				reentriesAvoided: 2
			})
		};
	}
	if (id === "ex-savings") {
		const plan = computeBudgetSavingsPlan(snap.wedding, 2e3);
		return {
			...meta,
			epistemic: "proposition",
			lines: [
				`Économie projetée ${formatEur(plan.totalSaving)} pour une cible de 2 000 €.`,
				...plan.suggestions.map((s) => `${s.item} : ${formatEur(s.saving)}`),
				"Source : computeBudgetSavingsPlan. Pistes, pas des décisions."
			],
			measure: measure(start, {
				tasksAutomated: plan.suggestions.length,
				decisionsPrepared: plan.suggestions.length
			})
		};
	}
	if (id === "ex-memory") {
		const report = buildCollectiveMemoryReport(snap);
		return {
			...meta,
			epistemic: "fait",
			lines: [
				`${report.records.length} enregistrement(s), ${report.issues.length} tension(s).`,
				...report.issues.slice(0, 4).map((i) => `${i.kind} : ${i.title}`),
				"Source : buildCollectiveMemoryReport. Lecture seule."
			],
			measure: measure(start, {
				errorsDetected: report.issues.length,
				reentriesAvoided: 1
			})
		};
	}
	if (id === "ex-circle") {
		const circle = runCirclePlus({
			objective: "Un invité se désiste",
			contextId: "mariage",
			mode: "simulate",
			snapshot: snap,
			formulas
		});
		return {
			...meta,
			epistemic: circle.epistemic,
			lines: [...circle.phases.map((p) => `${p.label} — ${p.detail}`), circle.stoppedReason],
			measure: circle.measure
		};
	}
	if (id === "ex-quote") {
		const out = quoteFromRequest({
			client: "Atelier Nord",
			need: "Prestation saxophone, cocktail",
			hours: 3,
			rateEur: 280
		});
		return {
			...meta,
			epistemic: out.epistemic,
			lines: [out.draft ?? "Pas de brouillon.", ...out.numbers.map((n) => `${n.label} = ${n.value} (${n.formula})`)],
			measure: measure(start, {
				tasksAutomated: out.steps.filter((s) => s.status === "ok").length,
				reentriesAvoided: out.reusedFields.length,
				decisionsPrepared: out.steps.filter((s) => s.status === "needs_human").length,
				errorsDetected: out.missing.length
			})
		};
	}
	if (id === "ex-reception") {
		const g = computeGuestStats(snap.wedding);
		const out = receptionBudget(g.confirmed, snap.wedding.profile.cateringPerGuest);
		return {
			...meta,
			epistemic: out.epistemic,
			lines: out.numbers.map((n) => `${n.label} : ${n.value} · ${n.formula}`),
			measure: measure(start, {
				tasksAutomated: 1,
				reentriesAvoided: 2
			})
		};
	}
	if (id === "ex-skills") {
		const person = seedPerson();
		const allowed = seedSpaces()[1].members.some((m) => m.personId === person.id && m.canRead.includes("competences"));
		const out = matchSkills("saxophone cocktail musique", person, allowed);
		return {
			...meta,
			epistemic: out.epistemic,
			lines: out.steps.map((s) => s.detail),
			measure: measure(start, {
				tasksAutomated: 1,
				reentriesAvoided: out.reusedFields.length
			})
		};
	}
	if (id === "ex-doc") {
		const out = classifyDocument("Devis traiteur 4 800 € échéance 12/03/2027. Menu assis.");
		return {
			...meta,
			epistemic: "hypothese",
			lines: [...out.steps.map((s) => s.detail), ...out.conflicts],
			measure: measure(start, {
				tasksAutomated: 1,
				errorsDetected: out.missing.length,
				decisionsPrepared: 1,
				reentriesAvoided: 1
			})
		};
	}
	if (id === "ex-shift") {
		const blocks = seedSpaces()[1].blocks;
		const out = shiftBlocks(blocks, blocks[0]?.id ?? "", 20);
		return {
			...meta,
			epistemic: out.epistemic,
			lines: [out.draft ?? "Aucun scénario.", ...out.numbers.map((n) => `${n.label} : ${n.value}`)],
			measure: measure(start, {
				tasksAutomated: 1,
				reentriesAvoided: 1
			})
		};
	}
	const person = seedPerson();
	const out = fillTemplate("Bonjour {{client}}, {{prenom}} propose {{offre}} selon la préférence « {{preference}} ».", {
		client: "Atelier Nord",
		prenom: person.displayName.split(" ")[0] ?? person.displayName,
		offre: "une prestation",
		preference: person.preferences[0] ?? ""
	});
	return {
		...meta,
		epistemic: out.epistemic,
		lines: [out.draft ?? "", out.missing.length ? `Manque : ${out.missing.join(", ")}` : "Champs complets."],
		measure: measure(start, {
			tasksAutomated: 1,
			reentriesAvoided: out.reusedFields.length,
			decisionsPrepared: out.missing.length ? 1 : 0
		})
	};
}
var TITLES = listExampleTitles();
function DiscoverView() {
	const [run, setRun] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const play = (id) => {
		setBusy(true);
		window.setTimeout(() => {
			setRun(runExample(id));
			setBusy(false);
		}, 16);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "aime-canvas-bg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:px-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-[0.22em] text-[var(--text-muted)] uppercase",
					children: "AIME® · Architecture Intelligente de la Mémoire Ensemble"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "mt-3 max-w-xl text-4xl leading-[1.15] font-medium text-[var(--text-primary)] sm:text-5xl",
					children: ["Une seule capsule.", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block",
						children: "Tous vos projets."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 max-w-lg text-base leading-relaxed text-[var(--text-secondary)]",
					children: "ME garde l’identité. AI range les capacités. CIRCLE + coordonne la flotte. Les espaces ne recopient personne : ils relient."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/capsule",
							className: "aime-nav-btn !bg-[var(--text-primary)] !text-[var(--canvas)]",
							children: "Ouvrir ma capsule"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/espaces",
							className: "aime-nav-btn",
							children: "Voir les espaces"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "aime-nav-btn",
							href: "/living-product.html",
							children: "Récit 3D"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 max-w-lg text-sm leading-relaxed text-[var(--text-muted)]",
					children: "Le récit 3D est le prototype visuel d’origine (coque, rosace, couches éclatées). Les compétences qu’il compose ne s’exécutent pas toutes seules. Les vingt exemples ci-contre, eux, passent par les moteurs."
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CapsuleMark, {})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mx-auto max-w-6xl px-4 pb-16 lg:px-8",
			"aria-labelledby": "exemples",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-4 flex items-end justify-between gap-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "exemples",
					className: "text-2xl font-medium text-[var(--text-primary)]",
					children: "Vingt exemples, mêmes moteurs"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-[var(--text-secondary)]",
					children: "Les neuf premières formules viennent de la bibliothèque mariage. Le reste appelle Autopilot, le jumeau, la mémoire ou un calcul local. Rien n’est un gain de temps inventé."
				})] })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-[0.9fr_1.1fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "aime-surface max-h-[540px] space-y-1 overflow-auto rounded-2xl p-2",
					children: TITLES.map((ex) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "flex min-h-11 w-full items-baseline gap-3 rounded-xl px-3 py-2 text-left hover:bg-[var(--surface-muted)]",
						onClick: () => play(ex.id),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-6 font-mono text-xs text-[var(--text-muted)]",
							children: String(ex.index).padStart(2, "0")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm text-[var(--text-primary)]",
							children: ex.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs text-[var(--text-muted)]",
							children: ex.keptFrom
						})] })]
					}) }, ex.id))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "aime-surface rounded-2xl p-5",
					"aria-live": "polite",
					children: [!run && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-[var(--text-secondary)]",
						children: busy ? "Calcul…" : "Choisissez un exemple. Le résultat affiché est celui du moteur, pas un texte figé."
					}), run && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs tracking-[0.16em] text-[var(--text-muted)] uppercase",
							children: [
								run.epistemic,
								" · ",
								run.keptFrom
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mt-1 text-xl font-medium",
							children: run.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]",
							children: run.lines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "border-b border-[var(--border-subtle)] pb-2",
								children: line
							}, line))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
									k: "Tâches du cycle",
									v: String(run.measure.tasksAutomated)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
									k: "Ressaisies évitées",
									v: String(run.measure.reentriesAvoided)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
									k: "Écarts signalés",
									v: String(run.measure.errorsDetected)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
									k: "Décisions préparées",
									v: String(run.measure.decisionsPrepared)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
									k: "Durée mesurée",
									v: `${run.measure.durationMs} ms`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
									k: "Temps économisé",
									v: "non affirmé"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-xs leading-relaxed text-[var(--text-muted)]",
							children: run.measure.timeSavedNote
						})
					] })]
				})]
			})]
		})]
	});
}
function Metric({ k, v }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl bg-[var(--surface-muted)] px-3 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-xs text-[var(--text-muted)]",
			children: k
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "font-medium text-[var(--text-primary)]",
			children: v
		})]
	});
}
function CapsuleMark() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 420 280",
		className: "w-full",
		role: "img",
		"aria-label": "Trois cercles AI, plus, ME",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				width: "420",
				height: "280",
				fill: "none"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "120",
				cy: "140",
				r: "78",
				fill: "none",
				stroke: "var(--aime-intel)",
				strokeWidth: "1.4"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "300",
				cy: "140",
				r: "78",
				fill: "none",
				stroke: "var(--aime-mem)",
				strokeWidth: "1.4"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "210",
				cy: "140",
				r: "34",
				fill: "var(--icon-bg)",
				stroke: "var(--icon-stroke)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "120",
				y: "146",
				textAnchor: "middle",
				fill: "var(--text-primary)",
				fontSize: "22",
				fontFamily: "Outfit, sans-serif",
				children: "AI"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "300",
				y: "146",
				textAnchor: "middle",
				fill: "var(--text-primary)",
				fontSize: "22",
				fontFamily: "Outfit, sans-serif",
				children: "ME"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "210",
				y: "148",
				textAnchor: "middle",
				fill: "var(--text-primary)",
				fontSize: "22",
				fontFamily: "Outfit, sans-serif",
				children: "+"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "120",
				y: "248",
				textAnchor: "middle",
				fill: "var(--text-muted)",
				fontSize: "11",
				fontFamily: "Outfit, sans-serif",
				children: "Capacités"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "210",
				y: "248",
				textAnchor: "middle",
				fill: "var(--text-muted)",
				fontSize: "11",
				fontFamily: "Outfit, sans-serif",
				children: "Coordination"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "300",
				y: "248",
				textAnchor: "middle",
				fill: "var(--text-muted)",
				fontSize: "11",
				fontFamily: "Outfit, sans-serif",
				children: "Mémoire"
			})
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscoverView, {}) });
export { SplitComponent as component };
