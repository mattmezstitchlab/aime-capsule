import { t as Shell } from "./seed-DubAeAuW.mjs";
import { x as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as contextById, r as useAimeStore, t as CONTEXTS } from "./store-f4gu3au4.mjs";
// node_modules/.nitro/vite/services/ssr/assets/espaces.index-D3NG-76j.js
var import_jsx_runtime = require_jsx_runtime();
function SpacesView() {
	const { data } = useAimeStore();
	const openIds = new Set(data.spaces.map((s) => s.contextId));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "aime-canvas-bg px-4 py-8 lg:px-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl font-medium",
					children: "Mes espaces"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]",
					children: [data.person.displayName, " participe à plusieurs espaces. L’identité reste une. Les fiches ci-dessous ne contiennent pas de copie des documents personnels."]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-6 grid gap-3 sm:grid-cols-2",
					children: data.spaces.map((space) => {
						const ctx = contextById(space.contextId);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "aime-surface rounded-2xl p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs tracking-[0.14em] text-[var(--text-muted)] uppercase",
									children: ctx.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mt-1 text-xl font-medium",
									children: space.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-[var(--text-secondary)]",
									children: ctx.summary
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-xs text-[var(--text-muted)]",
									children: [
										space.simulated ? "Démonstration" : "Espace",
										" · membre ",
										space.members.map((m) => m.role).join(", "),
										" · référence ",
										space.members.map((m) => m.personId).join(", ")
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/espaces/$spaceId",
									params: { spaceId: space.id },
									className: "mt-3 inline-flex min-h-11 items-center text-sm underline",
									children: "Entrer"
								})
							]
						}, space.id);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-10 text-lg font-medium",
					children: "Configurations préparées"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 max-w-2xl text-sm text-[var(--text-secondary)]",
					children: "Même moteur, pas une autre application. Elles restent identifiées tant qu’une expertise ou une intégration manque. Aucune conformité n’est simulée."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
					children: CONTEXTS.filter((c) => !openIds.has(c.id) || c.readiness === "prepare").map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-2xl border border-dashed border-[var(--border-strong)] p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-medium",
								children: c.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs leading-relaxed text-[var(--text-muted)]",
								children: c.compliance ?? c.summary
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-xs",
								children: ["Instruments prévus : ", c.instruments.join(", ")]
							})
						]
					}, c.id))
				})
			]
		})
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpacesView, {}) });
export { SplitComponent as component };
