import { r as __toESM } from "../_runtime.mjs";
import { t as Shell } from "./seed-DubAeAuW.mjs";
import { qt as require_react, x as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as contextById, r as useAimeStore } from "./store-f4gu3au4.mjs";
import { i as quoteFromRequest, o as shiftBlocks, r as matchSkills, t as classifyDocument } from "./journeys-DyiwOFqi.mjs";
import { n as Route } from "./router-DsfGvpD2.mjs";
// node_modules/.nitro/vite/services/ssr/assets/espaces._spaceId-XF3IUwuO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Application = (0, import_react.lazy)(() => import("./Application-CpeHXp64.mjs"));
function SpaceRoom({ spaceId }) {
	const store = useAimeStore();
	const space = store.data.spaces.find((s) => s.id === spaceId);
	if (!store.ready) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "p-6 text-sm",
		children: "Ouverture de l’espace…"
	});
	if (!space) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Cet espace n’est pas dans la capsule." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/espaces",
			className: "underline",
			children: "Retour"
		})]
	});
	if (space.contextId === "mariage") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "p-6 text-sm",
			children: "Rosace mariage…"
		}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-full min-h-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Application, {})
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GenericSpace, { spaceId: space.id });
}
function GenericSpace({ spaceId }) {
	const store = useAimeStore();
	const space = store.data.spaces.find((s) => s.id === spaceId);
	const ctx = contextById(space.contextId);
	const member = space.members.find((m) => m.personId === store.data.person.id);
	const person = store.data.person;
	const sharedDocs = person.documents.filter((d) => d.shareWithSpaceIds.includes(space.id));
	const [out, setOut] = (0, import_react.useState)(null);
	const [need, setNeed] = (0, import_react.useState)(space.requests[0]?.need ?? "");
	const [hours, setHours] = (0, import_react.useState)(String(space.requests[0]?.hours ?? ""));
	const [rate, setRate] = (0, import_react.useState)(String(space.requests[0]?.rateEur ?? ""));
	const [client, setClient] = (0, import_react.useState)(space.requests[0]?.client ?? "");
	const [doc, setDoc] = (0, import_react.useState)("");
	const [delta, setDelta] = (0, import_react.useState)("15");
	const allowedSkills = Boolean(member?.canRead.includes("competences"));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "aime-canvas-bg px-4 py-6 lg:px-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs tracking-[0.16em] text-[var(--text-muted)] uppercase",
					children: [
						ctx.name,
						" · ",
						ctx.readiness
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 text-3xl font-medium",
					children: space.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-[var(--text-secondary)]",
					children: ctx.summary
				}),
				ctx.compliance && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm",
					children: ctx.compliance
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 text-xs text-[var(--text-muted)]",
					children: [
						"Instruments de ce contexte : ",
						ctx.instruments.join(" · "),
						". La flotte complète reste dans la capsule, sur demande."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-xs text-[var(--text-muted)]",
					children: [
						"Membre ",
						member?.role ?? "—",
						" (",
						member?.personId,
						"). Lecture : ",
						member?.canRead.join(", ") || "aucune",
						"."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "aime-surface mt-5 rounded-2xl p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-medium",
							children: "Documents autorisés"
						}),
						sharedDocs.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-[var(--text-muted)]",
							children: "Aucun document personnel n’est partagé avec cet espace."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 space-y-2 text-sm",
							children: sharedDocs.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								d.title,
								" — ",
								d.text
							] }, d.id))
						}),
						!allowedSkills && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-xs",
							children: "Les compétences de la personne ne sont pas lisibles ici."
						}),
						allowedSkills && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-xs text-[var(--text-secondary)]",
							children: [
								"Compétences visibles : ",
								person.skills.map((s) => s.label).join(", "),
								"."
							]
						})
					]
				}),
				space.contextId === "independant" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "aime-surface mt-4 rounded-2xl p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-medium",
							children: "Demande → devis préparé"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 grid gap-2 sm:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Client",
									value: client,
									onChange: setClient
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Besoin",
									value: need,
									onChange: setNeed
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Heures",
									value: hours,
									onChange: setHours
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Tarif €/h",
									value: rate,
									onChange: setRate
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "mt-3 min-h-11 rounded-full bg-[var(--text-primary)] px-4 text-sm text-[var(--canvas)]",
							onClick: () => {
								const outcome = quoteFromRequest({
									client,
									need,
									hours: hours.trim() ? Number(hours) : null,
									rateEur: rate.trim() ? Number(rate) : null
								});
								setOut(outcome);
								if (outcome.draft) store.updateSpace({
									...space,
									requests: [{
										id: `req-${Date.now()}`,
										client,
										need,
										hours: hours.trim() ? Number(hours) : null,
										rateEur: rate.trim() ? Number(rate) : null,
										status: outcome.missing.length ? "brouillon" : "devis_prepare"
									}, ...space.requests],
									facts: [{
										id: `fact-${Date.now()}`,
										kind: "proposition",
										text: outcome.draft,
										source: "universal.quote_draft",
										at: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
									}, ...space.facts]
								});
							},
							children: "Préparer"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "aime-surface mt-4 rounded-2xl p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-medium",
							children: "Planning"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 text-sm",
							children: space.blocks.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								b.label,
								" · ",
								fmt(b.startMinutes),
								" · dépend de ",
								b.dependsOn.join(", ") || "rien"
							] }, b.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mt-3 block text-xs text-[var(--text-muted)]",
							children: ["Retard en minutes sur le premier bloc", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "aime-focus-field mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] px-3",
								value: delta,
								onChange: (e) => setDelta(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "mt-2 min-h-11 rounded-full border border-[var(--border-strong)] px-4 text-sm",
							onClick: () => setOut(shiftBlocks(space.blocks, space.blocks[0]?.id ?? "", Number(delta) || 0)),
							children: "Simuler l’impact"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "aime-surface mt-4 rounded-2xl p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-medium",
							children: "Document"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "aime-focus-field mt-2 min-h-24 w-full rounded-xl border border-[var(--border-subtle)] p-3 text-sm",
							placeholder: "Collez un texte. Aucun fichier ne quitte cet appareil.",
							value: doc,
							onChange: (e) => setDoc(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 rounded-full border border-[var(--border-strong)] px-4 text-sm",
								onClick: () => setOut(classifyDocument(doc)),
								children: "Classer"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 rounded-full border border-[var(--border-strong)] px-4 text-sm",
								onClick: () => setOut(matchSkills(need || doc, person, allowedSkills)),
								children: "Relier aux compétences"
							})]
						})
					]
				}),
				out && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outcome, { outcome: out }),
				space.facts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-medium",
						children: "Mémoire collective de l’espace"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 space-y-2 text-sm",
						children: space.facts.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "border-b border-[var(--border-subtle)] pb-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs text-[var(--text-muted)]",
								children: [
									f.kind,
									" · ",
									f.source
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: f.text })]
						}, f.id))
					})]
				})
			]
		})
	});
}
function Outcome({ outcome }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-4 rounded-2xl border border-[var(--border-subtle)] p-4",
		"aria-live": "polite",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs tracking-[0.14em] text-[var(--text-muted)] uppercase",
				children: outcome.epistemic
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-medium",
				children: outcome.title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 space-y-1 text-sm text-[var(--text-secondary)]",
				children: outcome.steps.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					s.label,
					" — ",
					s.detail,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-mono text-[11px]",
						children: [
							"(",
							s.source,
							")"
						]
					})
				] }, s.id))
			}),
			outcome.numbers.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm",
				children: [
					n.label,
					" : ",
					n.value,
					" · ",
					n.formula
				]
			}, n.label)),
			outcome.missing.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm",
				children: [
					"Il manque seulement : ",
					outcome.missing.join(", "),
					"."
				]
			}),
			outcome.draft && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
				className: "mt-3 whitespace-pre-wrap font-mono text-xs leading-relaxed",
				children: outcome.draft
			}),
			outcome.conflicts.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm",
				children: c
			}, c))
		]
	});
}
function Field({ label, value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "text-xs text-[var(--text-muted)]",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			className: "aime-focus-field mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)]",
			value,
			onChange: (e) => onChange(e.target.value)
		})]
	});
}
function fmt(mins) {
	const m = (mins % 1440 + 1440) % 1440;
	return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}
var SplitComponent = function SpacePage() {
	const { spaceId } = Route.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, {
		lock: spaceId === "space-mariage",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpaceRoom, { spaceId })
	});
};
export { SplitComponent as component };
