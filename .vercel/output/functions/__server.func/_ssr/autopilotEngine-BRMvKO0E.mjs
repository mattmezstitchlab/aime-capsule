import { A as nowMs, D as getCapabilityById, M as roundMs, O as nowHHMM, T as formatEur, _ as computeExpectedCatering, b as computeVendorSummary, f as computeBudgetTotals, g as computeEconomicBreakdown, h as computeDetailedSavingsPlan, j as recalculateCateringLine, m as computeContractTotals, o as RADIAL_DEFAULTS, p as computeCagnotteTotals, u as cloneWeddingState, v as computeGuestStats, y as computeTableStats } from "./formulaEngine-CEsKHFnO.mjs";
// node_modules/.nitro/vite/services/ssr/assets/autopilotEngine-BRMvKO0E.js
/**
* Guard rule required by AIME Collective Memory:
* A Gemini assumption must NEVER silently overwrite a validated datum.
*/
function canOverwriteMemory(existingStatus, incomingOrigin) {
	if (existingStatus === "validated" && incomingOrigin === "gemini") return {
		allowed: false,
		reason: "Donnée validée protégée : une hypothèse Gemini ne peut pas la remplacer silencieusement."
	};
	return {
		allowed: true,
		reason: "Mise à jour autorisée."
	};
}
function applyMemoryOverride(existingMeta, recordId, params) {
	const prev = existingMeta?.[recordId];
	if (prev) {
		const check = canOverwriteMemory(prev.validationStatus, params.origin);
		if (!check.allowed) return {
			meta: existingMeta ?? {},
			applied: false,
			blockedReason: check.reason
		};
	}
	const entry = {
		at: nowHHMM(),
		origin: params.origin,
		previousValue: params.previousValue,
		newValue: params.newValue,
		note: params.note
	};
	return {
		applied: true,
		meta: {
			...existingMeta ?? {},
			[recordId]: {
				origin: params.origin,
				updatedAt: entry.at,
				validationStatus: params.validationStatus,
				history: [entry, ...(prev?.history ?? []).slice(0, 7)]
			}
		}
	};
}
/**
* Domain-to-agent mapping for the real wedding dependency graph.
*/
var DOMAIN_OWNER_AGENT = {
	guests: "invites",
	tables: "placement",
	vendors: "prestataires",
	contracts: "contrats",
	budget: "budget",
	contributions: "cagnotte",
	timeline: "planning",
	logistics: "logistique",
	music: "musique",
	messages: "communication",
	memories: "souvenirs",
	missions: "securite"
};
/**
* Real dependency graph linking guests, tables, vendors, contracts, budget,
* contributions, schedule, logistics, music, messages, memories, and missions.
*/
var DEPENDENCY_GRAPH = {
	guests: [
		{
			to: "tables",
			reason: "Capacité des tables et placement"
		},
		{
			to: "budget",
			reason: "Coût traiteur par convive"
		},
		{
			to: "logistics",
			reason: "Rotations navettes et accueil"
		},
		{
			to: "messages",
			reason: "Notifications et rappels RSVP"
		}
	],
	tables: [{
		to: "guests",
		reason: "Assignations des invités confirmés"
	}, {
		to: "vendors",
		reason: "Service traiteur par table"
	}],
	vendors: [
		{
			to: "contracts",
			reason: "Avenants et signatures prestataires"
		},
		{
			to: "budget",
			reason: "Engagements financiers engagés"
		},
		{
			to: "timeline",
			reason: "Disponibilités et créneaux jour J"
		},
		{
			to: "messages",
			reason: "Coordination prestataires"
		}
	],
	contracts: [
		{
			to: "budget",
			reason: "Acomptes et restes à payer"
		},
		{
			to: "contributions",
			reason: "Couverture par la cagnotte"
		},
		{
			to: "missions",
			reason: "Vérifications juridiques et échéances"
		}
	],
	budget: [
		{
			to: "contributions",
			reason: "Besoin de financement complémentaire"
		},
		{
			to: "contracts",
			reason: "Validation des échéances"
		},
		{
			to: "missions",
			reason: "Contrôle du plafond budgétaire"
		}
	],
	contributions: [{
		to: "budget",
		reason: "Capacité de couverture disponible"
	}, {
		to: "contracts",
		reason: "Affectation possible aux acomptes"
	}],
	timeline: [
		{
			to: "logistics",
			reason: "Horaires navettes et transferts"
		},
		{
			to: "music",
			reason: "Enchaînement des sets musicaux"
		},
		{
			to: "vendors",
			reason: "Heures d’intervention prestataires"
		},
		{
			to: "messages",
			reason: "Diffusion des horaires ajustés"
		}
	],
	logistics: [{
		to: "timeline",
		reason: "Contraintes de trajet et marge horaire"
	}, {
		to: "messages",
		reason: "Consignes envoyées aux témoins"
	}],
	music: [{
		to: "timeline",
		reason: "Durée des temps forts de la soirée"
	}, {
		to: "vendors",
		reason: "Matériel et horaires DJ/musiciens"
	}],
	messages: [{
		to: "missions",
		reason: "Validation humaine avant envoi externe"
	}],
	memories: [{
		to: "messages",
		reason: "Partage et collecte des souvenirs"
	}],
	missions: [{
		to: "budget",
		reason: "Contrôle des seuils financiers"
	}, {
		to: "timeline",
		reason: "Suivi des séquences critiques"
	}]
};
/**
* Breadth-first dependency trace with strict visited-set cycle guard.
* Prevents infinite loops and identifies direct vs indirect impacts
* plus existing reusable Formules AIME covering those domains.
*/
function traceImpacts(sourceDomain, formulas = [], maxDepth = 2) {
	const visited = /* @__PURE__ */ new Set([sourceDomain]);
	const queue = [{
		domain: sourceDomain,
		depth: 0
	}];
	const direct = [];
	const indirect = [];
	while (queue.length > 0) {
		const current = queue.shift();
		if (current.depth >= maxDepth) continue;
		const edges = DEPENDENCY_GRAPH[current.domain] ?? [];
		for (const edge of edges) {
			if (visited.has(edge.to)) continue;
			visited.add(edge.to);
			const node = {
				domain: edge.to,
				agentId: DOMAIN_OWNER_AGENT[edge.to],
				depth: current.depth + 1,
				reason: edge.reason
			};
			if (node.depth === 1) direct.push(node);
			else indirect.push(node);
			queue.push({
				domain: edge.to,
				depth: node.depth
			});
		}
	}
	const sourceAgent = DOMAIN_OWNER_AGENT[sourceDomain];
	const affectedAgents = Array.from(/* @__PURE__ */ new Set([
		sourceAgent,
		...direct.map((d) => d.agentId),
		...indirect.map((i) => i.agentId)
	]));
	const affectedSet = new Set(affectedAgents);
	return {
		sourceDomain,
		sourceAgent,
		direct,
		indirect,
		affectedAgents,
		linkedFormulaIds: formulas.filter((f) => f.enabled && f.agents.some((a) => affectedSet.has(a)) && f.agents.includes(sourceAgent)).slice(0, 3).map((f) => f.id),
		guardNote: "Parcours borné sans boucle (ensemble visité + profondeur max 2)."
	};
}
/**
* Builds the live Collective Memory projection straight from the single source of truth
* (EngineSnapshot.wedding) with origin, timestamp, validation status, history,
* and automatic detection of contradictions, missing info, and obsolete records.
*/
function buildCollectiveMemoryReport(snapshot) {
	const { wedding, memoryMeta } = snapshot;
	const gStats = computeGuestStats(wedding);
	const tStats = computeTableStats(wedding);
	const bStats = computeBudgetTotals(wedding);
	const cStats = computeCagnotteTotals(wedding);
	const kStats = computeContractTotals(wedding);
	const catering = computeExpectedCatering(wedding);
	const totalSeats = tStats.reduce((s, t) => s + t.capacity, 0);
	const ts = nowHHMM();
	const resolveMeta = (id, defaultOrigin, defaultStatus) => {
		const o = memoryMeta?.[id];
		return {
			origin: o?.origin ?? defaultOrigin,
			updatedAt: o?.updatedAt ?? "Initial",
			validationStatus: o?.validationStatus ?? defaultStatus,
			history: o?.history ?? []
		};
	};
	const makeRecord = (id, domain, label, value, ownerAgent, defaultOrigin, defaultStatus) => ({
		id,
		domain,
		label,
		value,
		ownerAgent,
		...resolveMeta(id, defaultOrigin, defaultStatus)
	});
	const cateringLine = wedding.budget.find((l) => l.perGuestUnit);
	const delayedVendors = wedding.vendors.filter((v) => v.status === "delayed");
	const shiftedEvents = wedding.timeline.filter((e) => e.status === "shifted");
	const awaitingMessages = wedding.messages.filter((m) => m.status === "awaiting_approval");
	const hasSimulatedContrib = wedding.contributions.some((c) => c.simulated);
	const records = [
		makeRecord("mem:profile.couple", "missions", "Couple & date du mariage", `${wedding.profile.coupleNames} · ${wedding.profile.dateLabel}`, "planning", "user", "validated"),
		makeRecord("mem:profile.venue", "logistics", "Lieu de réception", wedding.profile.venue, "logistique", "user", "validated"),
		makeRecord("mem:profile.budgetCap", "budget", "Plafond budgétaire", formatEur(wedding.profile.budgetCap), "budget", "user", "validated"),
		makeRecord("mem:guests.confirmed", "guests", "Invités confirmés / total", `${gStats.confirmed} confirmés · ${gStats.pending} en attente / ${gStats.total}`, "invites", "system", gStats.pending > 0 ? "pending" : "validated"),
		makeRecord("mem:tables.capacity", "tables", "Capacité des tables", `${gStats.seated} assis / ${totalSeats} places`, "placement", "system", gStats.unseated > 0 ? "pending" : "validated"),
		makeRecord("mem:budget.catering", "budget", "Ligne traiteur calculée", `${formatEur(cateringLine?.actual ?? catering.expectedActual)} (${catering.confirmedCount} × ${catering.unitCost} €)`, "budget", "system", cateringLine && cateringLine.actual === catering.expectedActual ? "validated" : "pending"),
		makeRecord("mem:cagnotte.confirmed", "contributions", "Cagnotte confirmée", `${formatEur(cStats.confirmed)} / ${formatEur(cStats.target)}`, "cagnotte", hasSimulatedContrib ? "simulation" : "user", hasSimulatedContrib ? "assumed" : "validated"),
		makeRecord("mem:contracts.status", "contracts", "Contrats signés & restants", `${kStats.signed}/${kStats.total} signés · ${formatEur(kStats.amountDue)} dus`, "contrats", "system", kStats.dueSoon > 0 || kStats.pendingSignature > 0 ? "pending" : "validated"),
		makeRecord("mem:timeline.schedule", "timeline", "Séquences du jour J", `${wedding.timeline.length} séquences (${shiftedEvents.length} décalée${shiftedEvents.length > 1 ? "s" : ""})`, "planning", "system", shiftedEvents.length > 0 ? "obsolete" : "validated"),
		makeRecord("mem:messages.queue", "messages", "Communications en attente", awaitingMessages.length > 0 ? `${awaitingMessages.length} brouillon(s) à valider` : "Aucune en attente", "communication", awaitingMessages.some((m) => m.simulated) ? "simulation" : "system", awaitingMessages.length > 0 ? "pending" : "validated")
	];
	const issues = [];
	if (cateringLine && cateringLine.actual !== catering.expectedActual) issues.push({
		id: "issue-catering-drift",
		kind: "contradiction",
		severity: "critical",
		domain: "budget",
		agentId: "budget",
		relatedAgents: ["invites", "prestataires"],
		title: "Écart traiteur vs invités confirmés",
		detail: `Ligne traiteur (${formatEur(cateringLine.actual)}) différente du calcul exact (${formatEur(catering.expectedActual)}).`,
		epistemic: "fact"
	});
	if (gStats.confirmed > totalSeats) issues.push({
		id: "issue-capacity-contradiction",
		kind: "contradiction",
		severity: "critical",
		domain: "tables",
		agentId: "placement",
		relatedAgents: ["invites", "planning"],
		title: "Invités confirmés > places disponibles",
		detail: `${gStats.confirmed} confirmés pour seulement ${totalSeats} places assises.`,
		epistemic: "fact"
	});
	if (bStats.overBudget) issues.push({
		id: "issue-budget-cap-exceeded",
		kind: "contradiction",
		severity: "critical",
		domain: "budget",
		agentId: "budget",
		relatedAgents: [
			"cagnotte",
			"prestataires",
			"securite"
		],
		title: "Engagements supérieurs au plafond validé",
		detail: `${formatEur(bStats.actual)} engagés contre un plafond validé de ${formatEur(bStats.cap)}.`,
		epistemic: "fact"
	});
	const overbooked = tStats.filter((t) => t.overbooked);
	if (overbooked.length > 0) issues.push({
		id: "issue-table-overbooked",
		kind: "contradiction",
		severity: "critical",
		domain: "tables",
		agentId: "placement",
		relatedAgents: ["invites"],
		title: `${overbooked.length} table(s) dépassent leur capacité`,
		detail: overbooked.map((t) => `${t.name} (${t.occupied}/${t.capacity})`).join(", "),
		epistemic: "fact"
	});
	if (gStats.unseated > 0) issues.push({
		id: "issue-missing-seats",
		kind: "missing",
		severity: "attention",
		domain: "tables",
		agentId: "placement",
		relatedAgents: ["invites"],
		title: `${gStats.unseated} invité(s) confirmé(s) sans table`,
		detail: "Des places existent encore ; le placement doit être complété.",
		epistemic: "fact"
	});
	const missingDietary = wedding.guests.filter((g) => g.rsvp === "confirmed" && (!g.dietary || g.dietary.trim() === ""));
	if (missingDietary.length > 0) issues.push({
		id: "issue-missing-dietary",
		kind: "missing",
		severity: "attention",
		domain: "guests",
		agentId: "invites",
		relatedAgents: ["prestataires"],
		title: `${missingDietary.length} régime(s) alimentaire(s) manquant(s)`,
		detail: "Information requise par le traiteur avant le verrouillage du menu.",
		epistemic: "fact"
	});
	if (gStats.pending > 0) issues.push({
		id: "issue-missing-rsvp",
		kind: "missing",
		severity: "attention",
		domain: "guests",
		agentId: "invites",
		relatedAgents: [
			"budget",
			"placement",
			"communication"
		],
		title: `${gStats.pending} réponse(s) RSVP manquante(s)`,
		detail: `Impact potentiel sur le traiteur : jusqu’à +${formatEur(gStats.pending * catering.unitCost)}.`,
		epistemic: "forecast"
	});
	if (kStats.pendingSignature > 0 || kStats.dueSoon > 0) issues.push({
		id: "issue-missing-signatures",
		kind: "missing",
		severity: "attention",
		domain: "contracts",
		agentId: "contrats",
		relatedAgents: ["prestataires", "securite"],
		title: `${kStats.pendingSignature + kStats.dueSoon} contrat(s) à finaliser`,
		detail: `${formatEur(kStats.amountDue)} d’engagements restant à sécuriser.`,
		epistemic: "fact"
	});
	if (delayedVendors.length > 0 && wedding.logistics.every((l) => l.status === "ready")) issues.push({
		id: "issue-obsolete-logistics",
		kind: "obsolete",
		severity: "attention",
		domain: "logistics",
		agentId: "logistique",
		relatedAgents: ["planning", "prestataires"],
		title: "Horaires logistiques potentiellement obsolètes",
		detail: `${delayedVendors[0].name} affiche +${delayedVendors[0].delayMinutes} min de retard sans alerte navette.`,
		epistemic: "hypothesis"
	});
	if (shiftedEvents.length > 0) issues.push({
		id: "issue-obsolete-schedule",
		kind: "obsolete",
		severity: "attention",
		domain: "timeline",
		agentId: "planning",
		relatedAgents: [
			"communication",
			"logistique",
			"musique"
		],
		title: `${shiftedEvents.length} horaire(s) décalé(s) à resynchroniser`,
		detail: "Vérifiez que les prestataires et invités disposent de la dernière version.",
		epistemic: "fact"
	});
	return {
		records,
		issues,
		contradictionsCount: issues.filter((i) => i.kind === "contradiction").length,
		missingCount: issues.filter((i) => i.kind === "missing").length,
		obsoleteCount: issues.filter((i) => i.kind === "obsolete").length,
		protectedCount: records.filter((r) => r.validationStatus === "validated").length,
		lastSyncedAt: ts
	};
}
/**
* Convert polar coordinates (radius, angle in degrees where -90° is 12 o'clock / top)
* to SVG Cartesian coordinates around a single center.
*/
function polarToCartesian(cx, cy, radius, angleDeg) {
	const rad = angleDeg * Math.PI / 180;
	return {
		x: Number((cx + radius * Math.cos(rad)).toFixed(3)),
		y: Number((cy + radius * Math.sin(rad)).toFixed(3))
	};
}
/**
* Normalize an angle to [-180, 180) for shortest-path orbital rotation.
*/
function shortestAngleDelta(fromDeg, toDeg) {
	let diff = (toDeg - fromDeg + 180) % 360 - 180;
	if (diff < -180) diff += 360;
	return diff;
}
/**
* Agent index (0..count-1) to polar angle in degrees with index 0 at 12 o'clock (-90°).
*/
function agentIndexToAngle(index, count = RADIAL_DEFAULTS.agentCount) {
	return -90 + index * (360 / count);
}
/**
* Build an SVG arc stroke path from startAngle to endAngle (degrees).
*/
function describeArc(cx, cy, radius, startAngleDeg, endAngleDeg) {
	const clampedSweep = Math.min(Math.abs(endAngleDeg - startAngleDeg), 359.99);
	const adjustedEnd = endAngleDeg >= startAngleDeg ? startAngleDeg + clampedSweep : startAngleDeg - clampedSweep;
	const start = polarToCartesian(cx, cy, radius, adjustedEnd);
	const end = polarToCartesian(cx, cy, radius, startAngleDeg);
	const largeArcFlag = clampedSweep <= 180 ? "0" : "1";
	const sweepFlag = adjustedEnd >= startAngleDeg ? "0" : "1";
	return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} ${sweepFlag} ${end.x} ${end.y}`;
}
/**
* Build a thick annular ring sector (donut slice) path for instrument rings.
*/
function describeAnnularSector(cx, cy, innerRadius, outerRadius, startAngleDeg, endAngleDeg) {
	const sweep = Math.min(Math.abs(endAngleDeg - startAngleDeg), 359.99);
	const s = startAngleDeg;
	const e = endAngleDeg >= startAngleDeg ? startAngleDeg + sweep : startAngleDeg - sweep;
	const p1 = polarToCartesian(cx, cy, outerRadius, s);
	const p2 = polarToCartesian(cx, cy, outerRadius, e);
	const p3 = polarToCartesian(cx, cy, innerRadius, e);
	const p4 = polarToCartesian(cx, cy, innerRadius, s);
	const largeArc = sweep > 180 ? 1 : 0;
	return [
		`M ${p1.x} ${p1.y}`,
		`A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${p2.x} ${p2.y}`,
		`L ${p3.x} ${p3.y}`,
		`A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${p4.x} ${p4.y}`,
		"Z"
	].join(" ");
}
/**
* Build a curved neural connection path between two polar nodes through an inward tension point.
*/
function describeNeuralCurve(cx, cy, radius, fromAngleDeg, toAngleDeg, pullFactor = .38) {
	const a = polarToCartesian(cx, cy, radius, fromAngleDeg);
	const b = polarToCartesian(cx, cy, radius, toAngleDeg);
	const delta = shortestAngleDelta(fromAngleDeg, toAngleDeg);
	const midAngle = fromAngleDeg + delta / 2;
	const ctrlRadius = radius * (1 - pullFactor * (.55 + Math.abs(delta) / 180 * .45));
	const ctrl = polarToCartesian(cx, cy, Math.max(24, ctrlRadius), midAngle);
	return `M ${a.x} ${a.y} Q ${ctrl.x} ${ctrl.y} ${b.x} ${b.y}`;
}
/**
* Generate the 30 interlaced circles forming the woven AIME center rosace.
*/
function generateWovenRosace(cx, cy, count = RADIAL_DEFAULTS.rosaceCircles, orbitRadius = RADIAL_DEFAULTS.radii.rosaceOrbit, circleRadius = RADIAL_DEFAULTS.radii.rosaceCircleR) {
	const circles = [];
	for (let i = 0; i < count; i++) {
		const angle = i * 360 / count;
		const p = polarToCartesian(cx, cy, orbitRadius, angle);
		circles.push({
			index: i,
			cx: p.x,
			cy: p.y,
			r: circleRadius,
			angle
		});
	}
	return circles;
}
/**
* Generate the 144 graduations (10-minute precision across 24 hours).
*/
function generateCrownTicks(cx, cy, innerRadius, outerRadius, tickCount = RADIAL_DEFAULTS.crownTicks) {
	const ticks = [];
	for (let i = 0; i < tickCount; i++) {
		const minutes = i * (1440 / tickCount);
		const angle = -90 + i * 360 / tickCount;
		const isHour = i % 6 === 0;
		const isHalfHour = i % 3 === 0;
		const isQuarterDay = i % 18 === 0;
		const len = isQuarterDay ? 22 : isHour ? 15 : isHalfHour ? 9 : 5;
		const pOuter = polarToCartesian(cx, cy, outerRadius - 22, angle);
		const pInner = polarToCartesian(cx, cy, outerRadius - 22 - len, angle);
		let label;
		let labelPos;
		if (isQuarterDay) {
			const hour = Math.floor(minutes / 60);
			label = `${String(hour).padStart(2, "0")}h`;
			labelPos = polarToCartesian(cx, cy, outerRadius - 6, angle);
		}
		ticks.push({
			index: i,
			minutes,
			angle,
			isHour,
			isQuarterDay,
			x1: pInner.x,
			y1: pInner.y,
			x2: pOuter.x,
			y2: pOuter.y,
			label,
			labelPos
		});
	}
	return ticks;
}
/**
* Convert minutes from midnight (0..1439) to polar angle (-90° = 00:00).
*/
function minutesToAngle(minutes) {
	return -90 + (minutes % 1440 + 1440) % 1440 / 1440 * 360;
}
function formatMinutes(minutes) {
	const wrapped = (minutes % 1440 + 1440) % 1440;
	const h = Math.floor(wrapped / 60);
	const m = wrapped % 60;
	return `${String(h).padStart(2, "0")}h${String(m).padStart(2, "0")}`;
}
/**
* Compute pointer angle around a DOM rect center (degrees).
*/
function pointerAngleDeg(clientX, clientY, rect) {
	const cx = rect.left + rect.width / 2;
	const cy = rect.top + rect.height / 2;
	return Math.atan2(clientY - cy, clientX - cx) * 180 / Math.PI;
}
/**
* Predictive Intelligence Engine (zero Gemini cost).
* Explicitly labels every signal as:
*  - 'fact' (fait établi dans les données)
*  - 'forecast' (prévision déterministe extrapolée)
*  - 'hypothesis' (hypothèse à confirmer humainement)
*/
function computePredictiveAlerts(wedding, memoryReport) {
	const alerts = [];
	const gStats = computeGuestStats(wedding);
	const tStats = computeTableStats(wedding);
	const bStats = computeBudgetTotals(wedding);
	const cStats = computeCagnotteTotals(wedding);
	const kStats = computeContractTotals(wedding);
	const catering = computeExpectedCatering(wedding);
	const totalSeats = tStats.reduce((s, t) => s + t.capacity, 0);
	if (bStats.overBudget) alerts.push({
		id: "pred-fact-overbudget",
		epistemic: "fact",
		severity: "critical",
		agentId: "budget",
		relatedAgents: [
			"prestataires",
			"cagnotte",
			"securite"
		],
		title: `Dépassement budgétaire avéré (${formatEur(Math.abs(bStats.remaining))})`,
		detail: `Engagements actuels : ${formatEur(bStats.actual)} pour un plafond de ${formatEur(bStats.cap)}.`,
		metricLabel: `${formatEur(bStats.actual)} / ${formatEur(bStats.cap)}`
	});
	else {
		const pendingCost = gStats.pending * catering.unitCost;
		const projectedBudget = bStats.actual + pendingCost;
		if (gStats.pending > 0 && projectedBudget > bStats.cap) alerts.push({
			id: "pred-forecast-budget",
			epistemic: "forecast",
			severity: "attention",
			agentId: "budget",
			relatedAgents: ["invites", "cagnotte"],
			title: `Risque de dépassement si les ${gStats.pending} RSVP confirment`,
			detail: `Projection déterministe : ${formatEur(projectedBudget)} (+${formatEur(pendingCost)} traiteur) contre ${formatEur(bStats.cap)}.`,
			metricLabel: `+${formatEur(projectedBudget - bStats.cap)} projetés`
		});
		else if (bStats.remaining < 1500) alerts.push({
			id: "pred-forecast-margin",
			epistemic: "forecast",
			severity: "attention",
			agentId: "budget",
			relatedAgents: ["prestataires"],
			title: "Marge budgétaire inférieure à 1 500 €",
			detail: `Seulement ${formatEur(bStats.remaining)} de marge disponible avant imprévus.`,
			metricLabel: formatEur(bStats.remaining)
		});
	}
	const urgentContracts = wedding.contracts.filter((c) => c.status !== "signed");
	if (urgentContracts.length > 0) {
		const first = urgentContracts[0];
		alerts.push({
			id: "pred-fact-contract",
			epistemic: "fact",
			severity: first.status === "due_soon" ? "critical" : "attention",
			agentId: "contrats",
			relatedAgents: [
				"prestataires",
				"budget",
				"securite"
			],
			title: `Échéance contractuelle : ${first.title}`,
			detail: `${first.vendorName} — ${formatEur(first.amountDue)} à sécuriser avant le ${first.dueDate}.`,
			deadlineLabel: first.dueDate
		});
	}
	const maxGuests = gStats.confirmed + gStats.pending;
	if (gStats.confirmed > totalSeats) alerts.push({
		id: "pred-fact-capacity",
		epistemic: "fact",
		severity: "critical",
		agentId: "placement",
		relatedAgents: ["invites", "logistique"],
		title: `Capacité insuffisante (${gStats.confirmed}/${totalSeats} places)`,
		detail: "Il manque des sièges pour les invités déjà confirmés.",
		metricLabel: `−${gStats.confirmed - totalSeats} places`
	});
	else if (maxGuests > totalSeats) alerts.push({
		id: "pred-forecast-capacity",
		epistemic: "forecast",
		severity: "attention",
		agentId: "placement",
		relatedAgents: ["invites"],
		title: `Risque de saturation des tables (${maxGuests}/${totalSeats})`,
		detail: `Si les ${gStats.pending} invités en attente confirment, il faudra prévoir ${maxGuests - totalSeats} place(s) de plus.`,
		metricLabel: `+${maxGuests - totalSeats} à prévoir`
	});
	const sortedEvents = [...wedding.timeline].sort((a, b) => a.startMinutes - b.startMinutes);
	for (let i = 0; i < sortedEvents.length - 1; i++) {
		const cur = sortedEvents[i];
		const nxt = sortedEvents[i + 1];
		const curEnd = cur.startMinutes + cur.durationMinutes;
		if (curEnd > nxt.startMinutes) {
			alerts.push({
				id: `pred-overlap-${cur.id}-${nxt.id}`,
				epistemic: "fact",
				severity: "critical",
				agentId: "planning",
				relatedAgents: ["logistique", "musique"],
				title: `Conflit horaire : ${cur.title} / ${nxt.title}`,
				detail: `${formatMinutes(curEnd)} déborde sur ${nxt.title} prévu à ${formatMinutes(nxt.startMinutes)}.`,
				deadlineLabel: formatMinutes(nxt.startMinutes)
			});
			break;
		}
	}
	const unpaidTotal = bStats.unpaid;
	if (cStats.confirmed < unpaidTotal && kStats.amountDue > cStats.confirmed) {
		const gap = kStats.amountDue - cStats.confirmed;
		alerts.push({
			id: "pred-forecast-funding",
			epistemic: "forecast",
			severity: "info",
			agentId: "cagnotte",
			relatedAgents: ["budget", "contrats"],
			title: `Écart entre cagnotte confirmée et acomptes dus`,
			detail: `Cagnotte confirmée (${formatEur(cStats.confirmed)}) inférieure aux échéances contractuelles (${formatEur(kStats.amountDue)}).`,
			metricLabel: `Écart ${formatEur(gap)}`
		});
	}
	if (gStats.pending >= 5) alerts.push({
		id: "pred-hyp-rsvp-lag",
		epistemic: "hypothesis",
		severity: "info",
		agentId: "communication",
		relatedAgents: ["invites", "budget"],
		title: `${gStats.pending} réponses tardives probables`,
		detail: "Hypothèse basée sur un taux d’attente élevé : une relance douce réduirait l’incertitude traiteur.",
		metricLabel: `${gStats.responseRate}% répondus`
	});
	const missingCount = memoryReport.missingCount + memoryReport.obsoleteCount;
	if (missingCount > 0) {
		const sample = memoryReport.issues.find((i) => i.kind !== "contradiction");
		if (sample) alerts.push({
			id: "pred-hyp-memory-gap",
			epistemic: sample.epistemic,
			severity: "info",
			agentId: sample.agentId,
			relatedAgents: sample.relatedAgents,
			title: `${missingCount} point(s) d’information à consolider`,
			detail: sample.title
		});
	}
	return alerts;
}
/**
* Pure non-mutating what-if consequence simulator.
* Never mutates the live WeddingDataState; compares current vs proposed
* across Financial, Human, Temporal, and Logistical dimensions.
*/
function simulateChange(wedding, presetId) {
	const gStats = computeGuestStats(wedding);
	const tStats = computeTableStats(wedding);
	const bStats = computeBudgetTotals(wedding);
	const totalSeats = tStats.reduce((s, t) => s + t.capacity, 0);
	const unit = wedding.profile.cateringPerGuest;
	if (presetId === "add_10_guests") {
		const extraGuests = 10;
		const extraCost = extraGuests * unit;
		const newActual = bStats.actual + extraCost;
		const newRemaining = bStats.cap - newActual;
		const newConfirmed = gStats.confirmed + extraGuests;
		const seatDelta = newConfirmed - totalSeats;
		return {
			id: presetId,
			title: "Ajouter 10 invités confirmés",
			subtitle: "Simulation sans effet tant que vous ne validez pas",
			affectedAgents: [
				"invites",
				"placement",
				"budget",
				"prestataires",
				"logistique",
				"cagnotte"
			],
			dimensions: [
				{
					dimension: "Financier",
					currentValue: formatEur(bStats.actual),
					proposedValue: formatEur(newActual),
					deltaLabel: `+${formatEur(extraCost)}`,
					severity: newRemaining < 0 ? "critical" : "attention",
					note: newRemaining < 0 ? `Dépasse le plafond de ${formatEur(Math.abs(newRemaining))}.` : `Marge restante estimée : ${formatEur(newRemaining)}.`
				},
				{
					dimension: "Humain",
					currentValue: `${gStats.confirmed} confirmés`,
					proposedValue: `${newConfirmed} confirmés`,
					deltaLabel: "+10 convives",
					severity: seatDelta > 0 ? "critical" : "ok",
					note: seatDelta > 0 ? `${seatDelta} invité(s) sans table disponible.` : "Capacité de salle suffisante."
				},
				{
					dimension: "Temporel",
					currentValue: "Service actuel",
					proposedValue: "+10 min service",
					deltaLabel: "Impact léger",
					severity: "ok",
					note: "Prévoir un rappel traiteur avant validation du menu."
				},
				{
					dimension: "Logistique",
					currentValue: `${totalSeats} places`,
					proposedValue: `${Math.max(totalSeats, newConfirmed)} places`,
					deltaLabel: seatDelta > 0 ? `+1 table min.` : "Aucun ajout",
					severity: seatDelta > 0 ? "attention" : "ok",
					note: "Capacité navettes retour à recontrôler (+10 passagers)."
				}
			],
			warnings: [newRemaining < 0 ? `Dépassement budgétaire prévu de ${formatEur(Math.abs(newRemaining))}.` : "", seatDelta > 0 ? `Tables saturées : +${seatDelta} siège(s) requis.` : ""].filter(Boolean),
			summary: `Coût traiteur estimé à +${formatEur(extraCost)} (${extraGuests} × ${unit} €).`,
			applyLabel: "Appliquer (+10 invités)"
		};
	}
	if (presetId === "move_ceremony") {
		const currentStart = wedding.timeline[0]?.startMinutes ?? 900;
		const nextStart = Math.min(1380, currentStart + 60);
		const affectedAgents = [
			"planning",
			"logistique",
			"musique",
			"prestataires",
			"communication"
		];
		const shuttle = wedding.logistics[wedding.logistics.length - 1];
		const shuttleNext = shuttle ? Math.min(1435, shuttle.timeMinutes + 60) : 1410;
		return {
			id: presetId,
			title: "Déplacer la cérémonie (+60 min)",
			subtitle: "Cascade horaire calculée sur la couronne 24h",
			affectedAgents,
			dimensions: [
				{
					dimension: "Financier",
					currentValue: formatEur(bStats.actual),
					proposedValue: formatEur(bStats.actual + 350),
					deltaLabel: "+350 € (est.)",
					severity: "attention",
					note: "Hypothèse d’heures supplémentaires DJ/équipe de nuit à vérifier."
				},
				{
					dimension: "Humain",
					currentValue: "Invités prévenus",
					proposedValue: "Relance requise",
					deltaLabel: `${gStats.confirmed} à informer`,
					severity: "attention",
					note: "Un brouillon sera préparé sans envoi automatique."
				},
				{
					dimension: "Temporel",
					currentValue: formatMinutes(currentStart),
					proposedValue: formatMinutes(nextStart),
					deltaLabel: "+60 min",
					severity: "critical",
					note: "Cocktail, dîner et ouverture de bal décalés d’une heure."
				},
				{
					dimension: "Logistique",
					currentValue: shuttle ? formatMinutes(shuttle.timeMinutes) : "23h00",
					proposedValue: formatMinutes(shuttleNext),
					deltaLabel: "Navettes +1h",
					severity: "attention",
					note: "Vérifier l’accord du prestataire transport pour le créneau tardif."
				}
			],
			warnings: ["Le dîner et les rotations navettes devront être confirmés par les prestataires.", "Coût d’heures supplémentaires indiqué comme hypothèse (non contractuel)."],
			summary: `La cérémonie passe de ${formatMinutes(currentStart)} à ${formatMinutes(nextStart)}, impactant ${affectedAgents.length} agents.`,
			applyLabel: "Appliquer (+60 min)"
		};
	}
	if (presetId === "remove_vendor") {
		const floralLine = wedding.budget.find((l) => l.id === "b5") ?? wedding.budget.find((l) => !l.perGuestUnit);
		const saving = floralLine?.actual ?? 0;
		const newActual = Math.max(0, bStats.actual - saving);
		const newRemaining = bStats.cap - newActual;
		return {
			id: presetId,
			title: `Retirer : ${floralLine?.vendor ?? "Prestation florale"}`,
			subtitle: "Impact financier et contractuel avant suppression",
			affectedAgents: [
				"prestataires",
				"contrats",
				"budget",
				"communication"
			],
			dimensions: [
				{
					dimension: "Financier",
					currentValue: formatEur(bStats.actual),
					proposedValue: formatEur(newActual),
					deltaLabel: `−${formatEur(saving)}`,
					severity: "ok",
					note: `Nouvelle marge disponible : ${formatEur(newRemaining)}.`
				},
				{
					dimension: "Humain",
					currentValue: "Décoration complète",
					proposedValue: "Alternative interne",
					deltaLabel: "Scénographie réduite",
					severity: "attention",
					note: "Les témoins ou la famille devront gérer une décoration alternative."
				},
				{
					dimension: "Temporel",
					currentValue: "Installation J-0",
					proposedValue: "Créneau libéré",
					deltaLabel: "−1 intervention",
					severity: "ok",
					note: "Moins de coordination le matin du mariage."
				},
				{
					dimension: "Logistique",
					currentValue: "Contrat actif",
					proposedValue: "Résiliation à vérifier",
					deltaLabel: "Clause acompte",
					severity: "critical",
					note: "Un acompte déjà engagé peut rester dû selon le contrat signé."
				}
			],
			warnings: ["Vérifiez les clauses d’annulation avant toute communication externe."],
			summary: `Économie brute potentielle de ${formatEur(saving)}, sous réserve des conditions contractuelles.`,
			applyLabel: "Appliquer la suppression"
		};
	}
	if (presetId === "budget_minus_2000") {
		const newCap = Math.max(1e3, bStats.cap - 2e3);
		const newRemaining = newCap - bStats.actual;
		return {
			id: presetId,
			title: "Réduire le plafond de 2 000 €",
			subtitle: "Test de résistance financière",
			affectedAgents: [
				"budget",
				"cagnotte",
				"prestataires",
				"securite"
			],
			dimensions: [
				{
					dimension: "Financier",
					currentValue: formatEur(bStats.cap),
					proposedValue: formatEur(newCap),
					deltaLabel: "−2 000 €",
					severity: newRemaining < 0 ? "critical" : "attention",
					note: newRemaining < 0 ? `Crée un dépassement immédiat de ${formatEur(Math.abs(newRemaining))}.` : `Marge restante réduite à ${formatEur(newRemaining)}.`
				},
				{
					dimension: "Humain",
					currentValue: `${gStats.confirmed} invités`,
					proposedValue: `${gStats.confirmed} invités`,
					deltaLabel: "Inchangé",
					severity: "ok",
					note: "Aucun retrait d’invité imposé à ce stade."
				},
				{
					dimension: "Temporel",
					currentValue: "Planning inchangé",
					proposedValue: "Arbitrage requis",
					deltaLabel: "Avant échéances",
					severity: "ok",
					note: "Plan d’économie à décider avant la signature des derniers devis."
				},
				{
					dimension: "Logistique",
					currentValue: "Niveau actuel",
					proposedValue: "Options à trier",
					deltaLabel: "2 postes ciblés",
					severity: "attention",
					note: "Prioriser la résorption des dépassements réels (ex. fleurs)."
				}
			],
			warnings: newRemaining < 0 ? [`Dépassement immédiat détecté : ${formatEur(Math.abs(newRemaining))}.`] : [],
			summary: `Le plafond passe à ${formatEur(newCap)} (${newRemaining < 0 ? "en dépassement" : "équilibré"}).`,
			applyLabel: "Appliquer (−2 000 €)"
		};
	}
	if (presetId === "budget_plus_3000") {
		const newCap = bStats.cap + 3e3;
		const newRemaining = newCap - bStats.actual;
		return {
			id: presetId,
			title: "Augmenter le plafond de 3 000 €",
			subtitle: "Projection de marge de sécurité",
			affectedAgents: [
				"budget",
				"cagnotte",
				"contrats"
			],
			dimensions: [
				{
					dimension: "Financier",
					currentValue: formatEur(bStats.cap),
					proposedValue: formatEur(newCap),
					deltaLabel: "+3 000 €",
					severity: "ok",
					note: `Marge disponible portée à ${formatEur(newRemaining)}.`
				},
				{
					dimension: "Humain",
					currentValue: `${gStats.confirmed} confirmés`,
					proposedValue: `Jusqu’à +${Math.floor(3e3 / unit)} possible`,
					deltaLabel: "Capacité financière",
					severity: "ok",
					note: "Permet d’absorber les réponses RSVP en attente sans stress."
				},
				{
					dimension: "Temporel",
					currentValue: "Inchangé",
					proposedValue: "Inchangé",
					deltaLabel: "0 min",
					severity: "ok",
					note: "Aucun impact sur la couronne temporelle."
				},
				{
					dimension: "Logistique",
					currentValue: "Actuelle",
					proposedValue: "Plan B finançable",
					deltaLabel: "Confort accru",
					severity: "ok",
					note: "Marge suffisante pour tente météo ou navette supplémentaire."
				}
			],
			warnings: [],
			summary: `Nouveau plafond : ${formatEur(newCap)} avec ${formatEur(newRemaining)} de marge.`,
			applyLabel: "Appliquer (+3 000 €)"
		};
	}
	return {
		id: presetId,
		title: "Changer de lieu de réception",
		subtitle: "Comparatif Domaine du Mont Noir vs Alternative +16 places",
		affectedAgents: [
			"logistique",
			"budget",
			"placement",
			"planning",
			"communication",
			"contrats"
		],
		dimensions: [
			{
				dimension: "Financier",
				currentValue: formatEur(bStats.actual),
				proposedValue: formatEur(bStats.actual + 1800),
				deltaLabel: "+1 800 € (est.)",
				severity: bStats.remaining - 1800 < 0 ? "critical" : "attention",
				note: "Estimation incluant location de salle et transport additionnel."
			},
			{
				dimension: "Humain",
				currentValue: `${totalSeats} places`,
				proposedValue: `${totalSeats + 16} places`,
				deltaLabel: "+16 places",
				severity: "ok",
				note: "Résout tout risque de saturation de la salle."
			},
			{
				dimension: "Temporel",
				currentValue: "Plan actuel",
				proposedValue: "Reconnaissance +1j",
				deltaLabel: "Révision planning",
				severity: "attention",
				note: "Les temps de trajet devront être recalculés sur le cadran."
			},
			{
				dimension: "Logistique",
				currentValue: wedding.profile.venue,
				proposedValue: "Domaine de la Clairière (démo)",
				deltaLabel: "Refonte accès",
				severity: "critical",
				note: "Tous les prestataires et invités devront recevoir la nouvelle adresse."
			}
		],
		warnings: ["Un changement de lieu invalide temporairement les itinéraires navettes et contrats liés.", "Action simulée : vérifiez les disponibilités réelles avant décision."],
		summary: "Alternative plus spacieuse (+16 places) mais impact logistique majeur et +1 800 € estimés.",
		applyLabel: "Appliquer le changement de lieu"
	};
}
/**
* Applies a previously previewed simulation ONLY after explicit human confirmation.
* Returns updated snapshot + descriptive label for the Undo stack.
*/
function applySimulationPreset(snapshot, presetId) {
	const w = snapshot.wedding;
	if (presetId === "add_10_guests") {
		const extras = Array.from({ length: 10 }, (_, idx) => ({
			id: `g-sim-${Date.now()}-${idx}`,
			name: `Invité ajouté #${idx + 1} (simulé)`,
			group: "Amis",
			rsvp: "confirmed",
			dietary: "Classique",
			tableId: null,
			simulated: true
		}));
		const updatedWedding = {
			...w,
			guests: [...extras, ...w.guests]
		};
		const catering = recalculateCateringLine(updatedWedding);
		return {
			nextSnapshot: {
				...snapshot,
				wedding: {
					...updatedWedding,
					budget: catering.budget
				}
			},
			label: "+10 invités confirmés",
			sourceAgent: "invites"
		};
	}
	if (presetId === "move_ceremony") {
		const timeline = w.timeline.map((ev) => ({
			...ev,
			startMinutes: Math.min(1430, ev.startMinutes + 60),
			status: "shifted"
		}));
		const logistics = w.logistics.map((leg) => ({
			...leg,
			timeMinutes: Math.min(1435, leg.timeMinutes + 60),
			status: "alert"
		}));
		return {
			nextSnapshot: {
				...snapshot,
				wedding: {
					...w,
					timeline,
					logistics
				}
			},
			label: "Cérémonie déplacée (+60 min)",
			sourceAgent: "planning"
		};
	}
	if (presetId === "remove_vendor") {
		const budget = w.budget.filter((l) => l.id !== "b5");
		const vendors = w.vendors.filter((v) => !v.specialty.toLowerCase().includes("fleur"));
		return {
			nextSnapshot: {
				...snapshot,
				wedding: {
					...w,
					budget,
					vendors
				}
			},
			label: "Prestation florale retirée",
			sourceAgent: "prestataires"
		};
	}
	if (presetId === "budget_minus_2000") return {
		nextSnapshot: {
			...snapshot,
			wedding: {
				...w,
				profile: {
					...w.profile,
					budgetCap: Math.max(1e3, w.profile.budgetCap - 2e3)
				}
			}
		},
		label: "Plafond budgétaire −2 000 €",
		sourceAgent: "budget"
	};
	if (presetId === "budget_plus_3000") return {
		nextSnapshot: {
			...snapshot,
			wedding: {
				...w,
				profile: {
					...w.profile,
					budgetCap: w.profile.budgetCap + 3e3
				}
			}
		},
		label: "Plafond budgétaire +3 000 €",
		sourceAgent: "budget"
	};
	const updatedTables = [
		...w.tables,
		{
			id: `t-ext-${Date.now()}`,
			name: "Table Panorama A",
			capacity: 8,
			angleDeg: 18
		},
		{
			id: `t-ext-${Date.now() + 1}`,
			name: "Table Panorama B",
			capacity: 8,
			angleDeg: 54
		}
	];
	const updatedBudget = [...w.budget, {
		id: `b-venue-${Date.now()}`,
		category: "Ajustement lieu",
		vendor: "Domaine de la Clairière (démo)",
		planned: 1800,
		actual: 1800,
		paid: 0
	}];
	return {
		nextSnapshot: {
			...snapshot,
			wedding: {
				...w,
				profile: {
					...w.profile,
					venue: "Domaine de la Clairière (démo)"
				},
				tables: updatedTables,
				budget: updatedBudget
			}
		},
		label: "Lieu modifié (Domaine de la Clairière)",
		sourceAgent: "logistique"
	};
}
var DEFAULT_OPTIMIZATION_WEIGHTS = {
	budget: 4,
	comfort: 4,
	quality: 3,
	schedule: 4,
	logistics: 3,
	preferences: 5
};
var DIGITAL_TWIN_SCENARIOS = [
	{
		id: "guests_80_to_100",
		shortLabel: "80 → 100 inv.",
		title: "Passage à 100 invités confirmés",
		description: "Teste la capacité de salle, le surcoût traiteur, les tables et les navettes sur copie isolée."
	},
	{
		id: "budget_cut_3000",
		shortLabel: "Budget −3 k€",
		title: "Objectif de réduction de 3 000 €",
		description: "Sépare économies calculables et hypothétiques sans toucher aux contrats signés."
	},
	{
		id: "ceremony_delay_120",
		shortLabel: "Cérémonie +2h",
		title: "Retard de cérémonie de 2 heures",
		description: "Propage +120 min sur cocktail, dîner, DJ, navettes et limite nocturne contractuelle."
	},
	{
		id: "dj_unavailable",
		shortLabel: "DJ indispo.",
		title: "Indisponibilité du DJ",
		description: "Évalue le repli musical, l’impact ambiance, les risques contractuels et les décisions requises."
	},
	{
		id: "weather_plan_b",
		shortLabel: "Plan B météo",
		title: "Activation du Plan B pluie / orage",
		description: "Bascule cérémonie et cocktail vers l’Orangerie avec contrôle capacité, son et signalétique."
	},
	{
		id: "incompatible_constraints",
		shortLabel: "Conflit strict",
		title: "Contraintes incompatibles",
		description: "Budget maximal inférieur aux contrats signés avec 100 invités obligatoires."
	},
	{
		id: "insufficient_data",
		shortLabel: "Infos manquantes",
		title: "Données insuffisantes",
		description: "Vérifie comment le moteur signale explicitement les paramètres manquants sans inventer."
	},
	{
		id: "remove_vendor",
		shortLabel: "Sans fleuriste",
		title: "Retirer la prestation florale",
		description: "Simule la suppression d’une prestation non signée et l’économie associée."
	},
	{
		id: "change_venue",
		shortLabel: "Autre lieu",
		title: "Changer de lieu de réception",
		description: "Évalue un lieu alternatif (+16 places, +1 800 € estimés) face aux engagements actuels."
	}
];
function resolveCapabilities(ids) {
	const out = [];
	for (const id of ids) {
		const cap = getCapabilityById(id);
		if (cap) out.push({
			id: cap.id,
			agentId: cap.agentId,
			name: cap.name
		});
	}
	return out;
}
function detectMissingInfo(wedding) {
	const missing = [];
	if (!wedding.profile.dateISO || wedding.profile.dateLabel === "Date à définir") missing.push("Date exacte du mariage non renseignée.");
	if (!wedding.profile.venue || wedding.profile.venue === "Lieu à rechercher") missing.push("Lieu de réception non confirmé.");
	if (wedding.profile.cateringPerGuest <= 0) missing.push("Tarif unitaire traiteur manquant : coût par convive non calculable.");
	if (wedding.guests.length === 0) missing.push("Liste nominative des invités vide.");
	if (wedding.tables.length === 0) missing.push("Plan de tables non configuré.");
	if (wedding.vendors.length === 0) missing.push("Aucun prestataire enregistré.");
	if (wedding.contracts.length === 0) missing.push("Aucun contrat renseigné (clauses et acomptes inconnus).");
	return missing;
}
function checkPreservedPreferences(prefs, scenarioId, twinWedding) {
	const preserved = [];
	const broken = [];
	if (!prefs || prefs.length === 0) return {
		preserved,
		broken
	};
	for (const p of prefs) {
		const lower = p.label.toLowerCase();
		if (p.strength === "indispensable") {
			if (scenarioId === "change_venue" && lower.includes("domaine")) broken.push(`Préférence indispensable impactée : « ${p.label} » (changement de lieu).`);
			else if (scenarioId === "dj_unavailable" && (lower.includes("dj") || lower.includes("musique"))) broken.push(`Préférence indispensable impactée : « ${p.label} ».`);
			else if (scenarioId === "remove_vendor" && (lower.includes("fleur") || lower.includes("scéno"))) broken.push(`Préférence indispensable impactée : « ${p.label} ».`);
			else if (twinWedding.budget.some((l) => l.vendor.toLowerCase().includes(lower) && l.actual > 0) || p.domain === "logistics" || p.domain === "vendors") preserved.push(`Protégé (${p.strength}) : « ${p.label} ».`);
		} else if (p.strength === "exclu") preserved.push(`Exclusion respectée : « ${p.label} ».`);
	}
	return {
		preserved,
		broken
	};
}
/**
* Universal Digital Twin simulation engine.
* Works exclusively on a deep-cloned copy of the live wedding state and mobilizes
* the 12 existing agents through CAPABILITY_REGISTRY without modifying validated data.
*/
function runDigitalTwinSimulation(realWedding, inputs) {
	const twin = cloneWeddingState(realWedding);
	const econBefore = computeEconomicBreakdown(realWedding);
	const gBefore = computeGuestStats(realWedding);
	const totalSeatsBefore = computeTableStats(realWedding).reduce((s, t) => s + t.capacity, 0);
	const unit = twin.profile.cateringPerGuest;
	let title = "Simulation personnalisée";
	let summary = "";
	let primaryValue = "Jumeau";
	let subtitle = "copie isolée";
	let savingsPlan = null;
	const positiveImpacts = [];
	const negativeImpacts = [];
	const requiredDecisions = [];
	const incompatibleConstraints = [];
	const missingInfo = detectMissingInfo(twin);
	const positiveAgents = /* @__PURE__ */ new Set();
	const negativeAgents = /* @__PURE__ */ new Set();
	const decisionAgents = /* @__PURE__ */ new Set();
	const affectedAgents = /* @__PURE__ */ new Set();
	const capabilityIds = /* @__PURE__ */ new Set(["securite.audit_gates"]);
	const addAgents = (list) => list.forEach((a) => affectedAgents.add(a));
	const sid = inputs.scenarioId;
	if (sid === "insufficient_data" || inputs.simulateInsufficientData) {
		title = "Simulation sur données insuffisantes";
		twin.profile.dateLabel = "Date à définir";
		twin.profile.dateISO = "";
		twin.profile.venue = "Lieu à rechercher";
		twin.profile.cateringPerGuest = 0;
		twin.guests = [];
		twin.tables = [];
		twin.vendors = [];
		twin.contracts = [];
		missingInfo.length = 0;
		missingInfo.push(...detectMissingInfo(twin));
		addAgents([
			"planning",
			"invites",
			"placement",
			"budget",
			"prestataires",
			"contrats",
			"securite"
		]);
		decisionAgents.add("invites");
		decisionAgents.add("budget");
		negativeAgents.add("securite");
		capabilityIds.add("contrats.check_deadlines");
		negativeImpacts.push(`${missingInfo.length} information(s) critique(s) manquante(s) — aucun chiffre inventé.`);
		requiredDecisions.push("Renseigner le lieu, la date, l’effectif estimé et le tarif traiteur avant toute optimisation.");
		primaryValue = `${missingInfo.length} manques`;
		subtitle = "aucun tarif inventé";
		summary = "Le moteur refuse de fabriquer des tarifs ou engagements fictifs et liste précisément les données à compléter.";
	} else {
		const desiredConfirmed = sid === "guests_80_to_100" ? 100 : sid === "incompatible_constraints" ? 100 : inputs.targetGuestCount;
		if (typeof desiredConfirmed === "number" && desiredConfirmed !== gBefore.confirmed) {
			const delta = desiredConfirmed - gBefore.confirmed;
			if (delta > 0) twin.guests = [...Array.from({ length: delta }, (_, i) => ({
				id: `g-twin-${i + 1}`,
				name: `Invité simulé #${i + 1} (simulé)`,
				group: "Amis",
				rsvp: "confirmed",
				dietary: "Classique",
				tableId: null,
				simulated: true
			})), ...twin.guests];
			else {
				let toRemove = Math.abs(delta);
				twin.guests = twin.guests.map((g) => {
					if (toRemove > 0 && g.rsvp === "confirmed") {
						toRemove--;
						return {
							...g,
							rsvp: "declined",
							tableId: null
						};
					}
					return g;
				});
			}
			const cat = recalculateCateringLine(twin);
			twin.budget = cat.budget;
			twin.profile.expectedGuests = Math.max(twin.profile.expectedGuests, desiredConfirmed);
			const costDelta = cat.expectedActual - cat.previousActual;
			const seatDelta = desiredConfirmed - totalSeatsBefore;
			addAgents([
				"invites",
				"placement",
				"budget",
				"prestataires",
				"logistique",
				"cagnotte",
				"communication"
			]);
			capabilityIds.add("invites.update_rsvp");
			capabilityIds.add("placement.rebalance_tables");
			capabilityIds.add("budget.recalc_catering");
			capabilityIds.add("prestataires.prepare_update");
			if (delta > 0) {
				positiveImpacts.push(`+${delta} convives accueillis (total confirmé : ${desiredConfirmed}).`);
				positiveAgents.add("invites");
				if (costDelta > 0) {
					negativeImpacts.push(`Traiteur recalculé à +${formatEur(costDelta)} (${delta} × ${formatEur(unit)}).`);
					negativeAgents.add("budget");
					decisionAgents.add("budget");
				}
				if (seatDelta > 0) {
					const extraTables = Math.ceil(seatDelta / 8);
					negativeImpacts.push(`Capacité dépassée de ${seatDelta} place(s) : +${extraTables} table(s) requise(s).`);
					negativeAgents.add("placement");
					decisionAgents.add("placement");
					requiredDecisions.push(`Valider l’ajout de ${extraTables} table(s) (${seatDelta} sièges) et vérifier les navettes.`);
				}
				requiredDecisions.push(`Confirmer la hausse d’effectif auprès du traiteur avant signature définitive.`);
				if (sid === "guests_80_to_100") {
					title = `Passage à ${desiredConfirmed} invités confirmés`;
					primaryValue = costDelta >= 0 ? `+${formatEur(costDelta)}` : formatEur(costDelta);
					subtitle = `${seatDelta > 0 ? `+${seatDelta} sièges requis` : "capacité OK"}`;
					summary = `Le traiteur passe de ${formatEur(cat.previousActual)} à ${formatEur(cat.expectedActual)}. ${seatDelta > 0 ? `Il manque ${seatDelta} places assises.` : "La salle actuelle suffit."}`;
				}
			} else {
				positiveImpacts.push(`Économie traiteur calculable de ${formatEur(Math.abs(costDelta))} (${Math.abs(delta)} couverts).`);
				positiveAgents.add("budget");
				positiveAgents.add("placement");
				negativeImpacts.push(`${Math.abs(delta)} invité(s) retiré(s) de la projection.`);
				negativeAgents.add("invites");
			}
		}
		const savingTarget = sid === "budget_cut_3000" ? 3e3 : inputs.budgetSavingTargetEur && inputs.budgetSavingTargetEur > 0 ? inputs.budgetSavingTargetEur : 0;
		if (savingTarget > 0) {
			savingsPlan = computeDetailedSavingsPlan(twin, savingTarget);
			addAgents([
				"budget",
				"contrats",
				"prestataires",
				"cagnotte",
				"securite"
			]);
			capabilityIds.add("budget.savings_plan");
			capabilityIds.add("contrats.check_deadlines");
			for (const s of savingsPlan.suggestions.filter((x) => x.kind === "calculable")) twin.budget = twin.budget.map((line) => line.category === s.category && line.vendor === s.vendor ? {
				...line,
				actual: Math.max(line.paid, line.actual - s.saving)
			} : line);
			if (savingsPlan.calculableTotal > 0) {
				positiveImpacts.push(`Économie calculable sans toucher aux contrats signés : −${formatEur(savingsPlan.calculableTotal)}.`);
				positiveAgents.add("budget");
			}
			if (savingsPlan.hypotheticalTotal > 0) {
				negativeImpacts.push(`Économie hypothétique nécessitant négociation : −${formatEur(savingsPlan.hypotheticalTotal)}.`);
				decisionAgents.add("prestataires");
				requiredDecisions.push("Négocier les devis non signés (aucun tarif fictif appliqué automatiquement).");
			}
			if (savingsPlan.unmetTarget > 0) {
				incompatibleConstraints.push(`Objectif de −${formatEur(savingTarget)} partiellement atteignable : il reste ${formatEur(savingsPlan.unmetTarget)} non couverts sans rompre des contrats signés ou des préférences indispensables.`);
				negativeAgents.add("contrats");
				negativeAgents.add("budget");
			}
			if (sid === "budget_cut_3000") {
				title = "Objectif de réduction budgétaire de 3 000 €";
				primaryValue = `−${formatEur(savingsPlan.calculableTotal)}`;
				subtitle = `calculables · −${formatEur(savingsPlan.hypotheticalTotal)} hyp.`;
				summary = `${formatEur(savingsPlan.calculableTotal)} immédiatement calculables sur dépassements non signés ; ${formatEur(savingsPlan.hypotheticalTotal)} à négocier humainement.`;
			}
		}
		if (sid === "incompatible_constraints") {
			const impossiblyLowCap = Math.max(1e3, econBefore.nonCompressibleTotal - 2e3);
			twin.profile.budgetCap = impossiblyLowCap;
			const econCheck = computeEconomicBreakdown(twin);
			addAgents([
				"budget",
				"invites",
				"placement",
				"contrats",
				"securite",
				"prestataires"
			]);
			decisionAgents.add("budget");
			decisionAgents.add("contrats");
			negativeAgents.add("budget");
			negativeAgents.add("contrats");
			negativeAgents.add("placement");
			negativeAgents.add("securite");
			incompatibleConstraints.push(`Plafond fixé à ${formatEur(impossiblyLowCap)} inférieur aux seuls engagements incompressibles (${formatEur(econCheck.nonCompressibleTotal)}).`);
			incompatibleConstraints.push(`Déficit incompressible de ${formatEur(econCheck.committed - impossiblyLowCap)} avec 100 invités maintenus.`);
			requiredDecisions.push("Relâcher au moins une contrainte : plafond budgétaire, nombre d’invités ou périmètre prestataires.");
			title = "Contraintes incompatibles détectées";
			primaryValue = "Conflit";
			subtitle = `écart ${formatEur(econCheck.committed - impossiblyLowCap)}`;
			summary = "Aucune solution réalisable ne respecte simultanément ce plafond, les contrats signés et 100 invités confirmés.";
		}
		const delayMin = sid === "ceremony_delay_120" ? 120 : inputs.ceremonyDelayMinutes ?? 0;
		if (delayMin > 0) {
			twin.timeline = twin.timeline.map((ev) => {
				if (ev.startMinutes >= 870) return {
					...ev,
					startMinutes: ev.startMinutes + delayMin,
					status: "shifted"
				};
				return ev;
			});
			twin.logistics = twin.logistics.map((leg) => leg.timeMinutes >= 840 ? {
				...leg,
				timeMinutes: leg.timeMinutes + delayMin,
				status: "alert"
			} : leg);
			addAgents([
				"planning",
				"logistique",
				"musique",
				"prestataires",
				"souvenirs",
				"communication",
				"securite"
			]);
			capabilityIds.add("planning.shift_timeline");
			capabilityIds.add("logistique.check_dependencies");
			capabilityIds.add("musique.adapt_set");
			capabilityIds.add("communication.draft_notice");
			const dinner = twin.timeline.find((e) => e.id === "e7");
			const party = twin.timeline.find((e) => e.id === "e8");
			const partyEnd = party ? party.startMinutes + party.durationMinutes : 1530 + delayMin;
			const pastLimit = partyEnd > 1590;
			negativeAgents.add("planning");
			negativeAgents.add("logistique");
			negativeAgents.add("musique");
			decisionAgents.add("communication");
			decisionAgents.add("prestataires");
			negativeImpacts.push(`Cascade de +${delayMin} min : dîner repoussé à ${dinner ? formatMinutes(dinner.startMinutes) : "tardif"} et fin de soirée à ${formatMinutes(partyEnd)}.`);
			if (pastLimit) incompatibleConstraints.push(`La fin de soirée simulée (${formatMinutes(partyEnd)}) dépasse la limite sonore habituelle (02h30).`);
			requiredDecisions.push("Arbitrer entre compression du cocktail et prolongation nocturne négociée (DJ / navettes).");
			requiredDecisions.push("Valider le brouillon d’information destiné aux invités et prestataires (aucun envoi auto).");
			if (sid === "ceremony_delay_120") {
				title = "Retard de cérémonie de 2 heures (+120 min)";
				primaryValue = "+120 min";
				subtitle = pastLimit ? "dépassement limite nuit" : "cascade horaire";
				summary = `Toutes les séquences dès l’accueil glissent de 2 heures. Risque direct sur la durée de soirée, le coucher de soleil photo et les navettes retour.`;
			}
		}
		if (sid === "dj_unavailable" || inputs.djUnavailable) {
			twin.vendors = twin.vendors.map((v) => /dj|musique/i.test(v.specialty) ? {
				...v,
				status: "delayed",
				delayMinutes: 999
			} : v);
			addAgents([
				"musique",
				"prestataires",
				"contrats",
				"planning",
				"communication",
				"budget",
				"securite"
			]);
			capabilityIds.add("musique.adapt_set");
			capabilityIds.add("prestataires.prepare_update");
			capabilityIds.add("communication.draft_notice");
			negativeAgents.add("musique");
			negativeAgents.add("prestataires");
			decisionAgents.add("musique");
			decisionAgents.add("contrats");
			const djContract = twin.contracts.find((c) => /dj|sono/i.test(c.title));
			positiveImpacts.push("La playlist de secours locale permet de maintenir une ambiance continue pendant le dîner.");
			positiveAgents.add("souvenirs");
			negativeImpacts.push("Ouverture de bal et soirée dansante exposées sans prestation DJ confirmée.");
			if (djContract && djContract.status !== "signed") {
				positiveImpacts.push(`Contrat « ${djContract.title} » non encore signé : flexibilité juridique supérieure.`);
				positiveAgents.add("contrats");
			} else if (djContract) negativeImpacts.push(`Contrat signé : vérifier la clause de remplacement ou de remboursement d’acompte.`);
			requiredDecisions.push("Contacter un DJ remplaçant (tarif réel à obtenir — aucun tarif inventé) ou activer la formule acoustique prolongée.");
			requiredDecisions.push("Valider le brouillon de relance contractuelle avant tout envoi externe.");
			if (sid === "dj_unavailable") {
				title = "Indisponibilité du DJ";
				primaryValue = "DJ absent";
				subtitle = "repli acoustique prêt";
				summary = "La cérémonie et le cocktail restent couverts par le trio acoustique ; la soirée dansante nécessite une décision de remplacement.";
			}
		}
		if (sid === "weather_plan_b" || inputs.rainPlanB) {
			twin.timeline = twin.timeline.map((ev) => {
				if (/terrasse|cour|vignes|allée/i.test(ev.zone)) return {
					...ev,
					zone: "Orangerie (Plan B)",
					status: "shifted"
				};
				return ev;
			});
			twin.logistics = twin.logistics.map((l) => l.id === "l2" ? {
				...l,
				to: "Orangerie (Plan B)",
				status: "alert"
			} : l);
			addAgents([
				"planning",
				"logistique",
				"placement",
				"musique",
				"souvenirs",
				"communication",
				"securite"
			]);
			capabilityIds.add("planning.activate_plan_b");
			capabilityIds.add("logistique.check_dependencies");
			capabilityIds.add("communication.draft_notice");
			positiveImpacts.push("Orangerie déjà référencée comme espace couvert de repli au Domaine du Mont Noir.");
			positiveAgents.add("securite");
			negativeImpacts.push("Sonorisation et éclairage extérieur à transférer sous abri (+30 min de manutention estimés).");
			negativeImpacts.push("Séance photo extérieure « Vignes Hautes » à adapter en intérieur / sous porche.");
			negativeAgents.add("logistique");
			negativeAgents.add("souvenirs");
			decisionAgents.add("planning");
			decisionAgents.add("communication");
			requiredDecisions.push("Valider la bascule vers l’Orangerie et vérifier la capacité debout/assise avec le lieu.");
			requiredDecisions.push("Valider le message météo à envoyer aux invités la veille (simulation).");
			if (sid === "weather_plan_b") {
				title = "Plan B météo (repli Orangerie)";
				primaryValue = "Plan B";
				subtitle = "repli couvert actif";
				summary = "Cérémonie, cocktail et sonorisation sont redirigés vers l’Orangerie avec une hausse de coordination logistique maîtrisable.";
			}
		}
		if (sid === "remove_vendor" || inputs.removeFloral) {
			const floral = twin.budget.find((l) => l.id === "b5") ?? twin.budget.find((l) => /fleur/i.test(l.category));
			if (floral) {
				const saving = Math.max(0, floral.actual - floral.paid);
				twin.budget = twin.budget.filter((l) => l.id !== floral.id);
				twin.vendors = twin.vendors.filter((v) => !/fleur/i.test(v.specialty));
				positiveImpacts.push(`Économie potentielle jusqu’à ${formatEur(saving)} (hors acompte déjà payé de ${formatEur(floral.paid)}).`);
				positiveAgents.add("budget");
				negativeImpacts.push("Scénographie florale réduite — alternative maison ou témoins à prévoir.");
				negativeAgents.add("prestataires");
				decisionAgents.add("contrats");
				addAgents([
					"prestataires",
					"contrats",
					"budget",
					"communication",
					"souvenirs"
				]);
				requiredDecisions.push("Vérifier les conditions d’annulation avant toute décision définitive.");
				if (sid === "remove_vendor") {
					title = `Retirer : ${floral.vendor}`;
					primaryValue = `−${formatEur(saving)}`;
					subtitle = "hors acompte versé";
					summary = `La suppression réduit le budget engagé mais exige de vérifier l’acompte (${formatEur(floral.paid)}) déjà versé.`;
				}
			}
		}
		if (sid === "change_venue" || inputs.changeVenue) {
			twin.profile.venue = "Domaine de la Clairière (alternative)";
			twin.tables = [
				...twin.tables,
				{
					id: "t-alt-a",
					name: "Table Panorama A",
					capacity: 8,
					angleDeg: 18
				},
				{
					id: "t-alt-b",
					name: "Table Panorama B",
					capacity: 8,
					angleDeg: 54
				}
			];
			twin.budget = [...twin.budget, {
				id: "b-alt-venue",
				category: "Ajustement lieu (est.)",
				vendor: "Alternative",
				planned: 1800,
				actual: 1800,
				paid: 0
			}];
			addAgents([
				"logistique",
				"budget",
				"placement",
				"planning",
				"contrats",
				"communication"
			]);
			positiveImpacts.push("+16 places assises supplémentaires résolvant tout risque de saturation.");
			positiveAgents.add("placement");
			negativeImpacts.push("Impact logistique majeur : +1 800 € estimés (à confirmer par devis réel) et refonte des navettes.");
			negativeAgents.add("budget");
			negativeAgents.add("logistique");
			decisionAgents.add("contrats");
			requiredDecisions.push("Contrôler les pénalités de résiliation de la convention signée au Domaine du Mont Noir.");
			if (sid === "change_venue") {
				title = "Changer de lieu de réception";
				primaryValue = "+16 pl.";
				subtitle = "+1 800 € estimés";
				summary = "Alternative plus vaste mais lourde contractuellement et logistiquement si la convention initiale est déjà signée.";
			}
		}
	}
	const econAfter = computeEconomicBreakdown(twin);
	const prefCheck = checkPreservedPreferences(realWedding.preferences, sid, twin);
	if (prefCheck.broken.length > 0) {
		incompatibleConstraints.push(...prefCheck.broken);
		negativeAgents.add("securite");
	}
	if (sid === "custom" && !title.includes("—")) {
		title = "Simulation combinée (Jumeau numérique)";
		const deltaEur = econAfter.committed - econBefore.committed;
		primaryValue = deltaEur === 0 ? "Neutre" : deltaEur > 0 ? `+${formatEur(deltaEur)}` : formatEur(deltaEur);
		subtitle = `${affectedAgents.size} agents mobilisés`;
		summary = `État alternatif isolé comparant ${affectedAgents.size} agent(s) sans modifier vos données validées.`;
	}
	if (typeof inputs.customBudgetCapEur === "number" && inputs.customBudgetCapEur > 0) twin.profile.budgetCap = inputs.customBudgetCapEur;
	const finalEconAfter = computeEconomicBreakdown(twin);
	if (finalEconAfter.overBudget && sid !== "insufficient_data" && !incompatibleConstraints.some((c) => c.includes("Dépassement"))) {
		negativeImpacts.push(`Dépassement budgétaire simulé : ${formatEur(Math.abs(finalEconAfter.available))}.`);
		negativeAgents.add("budget");
	}
	const gAfter = computeGuestStats(twin);
	const totalSeatsAfter = computeTableStats(twin).reduce((s, t) => s + t.capacity, 0);
	const ceremonyBefore = realWedding.timeline.find((e) => e.id === "e4")?.startMinutes ?? 900;
	const ceremonyAfter = twin.timeline.find((e) => e.id === "e4")?.startMinutes ?? 900;
	const dimensions = [
		{
			dimension: "Financier",
			currentValue: formatEur(econBefore.committed),
			proposedValue: formatEur(finalEconAfter.committed),
			deltaLabel: finalEconAfter.committed === econBefore.committed ? "0 €" : finalEconAfter.committed > econBefore.committed ? `+${formatEur(finalEconAfter.committed - econBefore.committed)}` : `−${formatEur(econBefore.committed - finalEconAfter.committed)}`,
			severity: finalEconAfter.overBudget ? "critical" : finalEconAfter.available < 1200 ? "attention" : "ok",
			note: `Disponible : ${formatEur(finalEconAfter.available)} · Prévisionnel : ${formatEur(finalEconAfter.forecast)}.`
		},
		{
			dimension: "Humain",
			currentValue: `${gBefore.confirmed} confirmés`,
			proposedValue: `${gAfter.confirmed} confirmés`,
			deltaLabel: gAfter.confirmed === gBefore.confirmed ? "Inchangé" : `${gAfter.confirmed > gBefore.confirmed ? "+" : ""}${gAfter.confirmed - gBefore.confirmed} inv.`,
			severity: gAfter.confirmed > totalSeatsAfter ? "critical" : "ok",
			note: gAfter.confirmed > totalSeatsAfter ? `${gAfter.confirmed - totalSeatsAfter} invité(s) sans place assise.` : "Capacité d’assise couverte."
		},
		{
			dimension: "Temporel",
			currentValue: formatMinutes(ceremonyBefore),
			proposedValue: formatMinutes(ceremonyAfter),
			deltaLabel: ceremonyAfter === ceremonyBefore ? "0 min" : `+${ceremonyAfter - ceremonyBefore} min`,
			severity: ceremonyAfter - ceremonyBefore >= 90 ? "critical" : ceremonyAfter > ceremonyBefore ? "attention" : "ok",
			note: ceremonyAfter > ceremonyBefore ? "Cascade appliquée aux séquences suivantes sur la couronne 24h." : "Horaires du jour J préservés."
		},
		{
			dimension: "Logistique",
			currentValue: `${totalSeatsBefore} places · ${realWedding.profile.venue}`,
			proposedValue: `${totalSeatsAfter} places · ${twin.profile.venue}`,
			deltaLabel: sid === "weather_plan_b" ? "Repli Orangerie" : `${twin.vendors.filter((v) => v.status === "delayed").length > 0 ? "Alerte prestataire" : "Flux suivi"}`,
			severity: twin.vendors.some((v) => v.status === "delayed") || sid === "weather_plan_b" || sid === "change_venue" ? "attention" : "ok",
			note: `${prefCheck.preserved.length} préférence(s) protégée(s).`
		}
	];
	if (affectedAgents.size === 0) addAgents([
		"planning",
		"budget",
		"securite"
	]);
	const affectedList = Array.from(affectedAgents);
	const posList = Array.from(positiveAgents);
	const negList = Array.from(negativeAgents);
	const decList = Array.from(decisionAgents);
	return {
		scenarioId: sid,
		title,
		summary,
		twinWedding: twin,
		affectedAgents: affectedList,
		positiveAgents: posList,
		negativeAgents: negList,
		decisionAgents: decList,
		mobilizedCapabilities: resolveCapabilities(Array.from(capabilityIds)),
		dimensions,
		positiveImpacts,
		negativeImpacts,
		requiredDecisions,
		incompatibleConstraints,
		missingInfo,
		preservedPreferences: prefCheck.preserved,
		economicBefore: econBefore,
		economicAfter: finalEconAfter,
		savingsPlan,
		rosaceSummary: {
			headline: title,
			primaryValue,
			subtitle,
			positiveAgents: posList,
			negativeAgents: negList,
			decisionAgents: decList,
			affectedAgents: affectedList,
			conflictCount: incompatibleConstraints.length
		},
		applicable: sid !== "insufficient_data" && sid !== "incompatible_constraints",
		applyLabel: sid === "insufficient_data" ? "Compléter les données d’abord" : sid === "incompatible_constraints" ? "Résoudre le conflit avant d’appliquer" : "Appliquer ce futur proposé",
		simulated: true
	};
}
/**
* Multi-criteria deterministic scenario comparator.
* Compares Économique, Équilibré, and Confort strictly from available data.
* NEVER claims mathematical global optimality — scores are transparent weighted heuristics.
*/
function optimizeMultiCriteria(wedding, weights) {
	const missingData = detectMissingInfo(wedding);
	const econ = computeEconomicBreakdown(wedding);
	const gStats = computeGuestStats(wedding);
	const totalSeats = computeTableStats(wedding).reduce((s, t) => s + t.capacity, 0);
	const savings3k = computeDetailedSavingsPlan(wedding, 3e3);
	const totalW = Math.max(1, weights.budget + weights.comfort + weights.quality + weights.schedule + weights.logistics + weights.preferences);
	const scoreFormula = (raw) => Math.round((raw.budget * weights.budget + raw.comfort * weights.comfort + raw.quality * weights.quality + raw.schedule * weights.schedule + raw.logistics * weights.logistics + raw.preferences * weights.preferences) / totalW);
	const ecoCommitted = Math.max(econ.nonCompressibleTotal, econ.committed - savings3k.calculableTotal);
	const ecoAvail = econ.cap - ecoCommitted;
	const ecoBroken = [];
	const ecoPrefScore = (wedding.preferences ?? []).some((p) => p.strength === "indispensable" && /fleur/i.test(p.label)) ? 60 : 88;
	const ecoCard = {
		id: "economique",
		label: "Économique",
		subtitle: "Préserve les contrats signés, résorbe les dépassements non signés",
		feasible: ecoAvail >= 0 && ecoBroken.length === 0,
		score: scoreFormula({
			budget: 94,
			comfort: 72,
			quality: 74,
			schedule: 88,
			logistics: 86,
			preferences: ecoPrefScore
		}),
		projectedCommitted: ecoCommitted,
		projectedAvailable: ecoAvail,
		guestCapacityDelta: totalSeats - gStats.confirmed,
		pros: [`Réduit l’engagé de ${formatEur(savings3k.calculableTotal)} (économie calculable).`, "Aucun contrat signé ni acompte remis en cause."],
		cons: [savings3k.unmetTarget > 0 ? `Reste ${formatEur(savings3k.unmetTarget)} à négocier manuellement pour atteindre −3 000 €.` : "Marges de décoration plus contenues."],
		constraintsBroken: ecoBroken,
		appliedInputs: {
			scenarioId: "budget_cut_3000",
			budgetSavingTargetEur: 3e3
		}
	};
	const balCard = {
		id: "equilibre",
		label: "Équilibré",
		subtitle: "Maintient le projet validé actuel avec suivi des risques",
		feasible: !econ.overBudget && gStats.confirmed <= totalSeats,
		score: scoreFormula({
			budget: econ.overBudget ? 45 : 78,
			comfort: 85,
			quality: 86,
			schedule: 90,
			logistics: 84,
			preferences: 95
		}),
		projectedCommitted: econ.committed,
		projectedAvailable: econ.available,
		guestCapacityDelta: totalSeats - gStats.confirmed,
		pros: ["Toutes les préférences indispensables et les horaires actuels sont conservés.", "Aucun réengagement ni changement de prestataire requis."],
		cons: [econ.forecastOverBudget ? `Risque si tous les invités en attente confirment (prévisionnel : ${formatEur(econ.forecast)}).` : "Marge disponible à surveiller jusqu’aux dernières signatures."],
		constraintsBroken: econ.overBudget ? ["Plafond budgétaire dépassé"] : [],
		appliedInputs: { scenarioId: "custom" }
	};
	const comfortGuests = Math.max(gStats.confirmed, gStats.confirmed + gStats.pending);
	const comfortCost = econ.committed + gStats.pending * wedding.profile.cateringPerGuest;
	const comfortAvail = econ.cap - comfortCost;
	const comfortBroken = [];
	if (comfortAvail < 0) comfortBroken.push(`Dépassement prévisionnel de ${formatEur(Math.abs(comfortAvail))} sans hausse du plafond.`);
	if (comfortGuests > totalSeats) comfortBroken.push(`Il manque ${comfortGuests - totalSeats} place(s) si tous les invités en attente confirment.`);
	return {
		cards: [
			ecoCard,
			balCard,
			{
				id: "confort",
				label: "Confort",
				subtitle: "Intègre les invités en attente et sécurise le repli météo",
				feasible: comfortBroken.length === 0,
				score: scoreFormula({
					budget: comfortAvail >= 0 ? 68 : 38,
					comfort: 95,
					quality: 92,
					schedule: 86,
					logistics: 78,
					preferences: 94
				}),
				projectedCommitted: comfortCost,
				projectedAvailable: comfortAvail,
				guestCapacityDelta: totalSeats - comfortGuests,
				pros: ["Absorbe tous les invités potentiels sans réduire l’accueil.", "Repli Orangerie anticipé pour le confort météo."],
				cons: comfortBroken.length > 0 ? comfortBroken : ["Marge financière plus serrée en fin de préparation."],
				constraintsBroken: comfortBroken,
				appliedInputs: {
					scenarioId: "custom",
					targetGuestCount: comfortGuests,
					rainPlanB: true
				}
			}
		],
		missingData,
		weightsUsed: weights,
		honestyNote: "Les scores sont des indicateurs pondérés calculés localement sur les données disponibles — aucune solution n’est déclarée optimale au sens mathématique absolu."
	};
}
var MAX_COMBINATIONS_CAP = 640;
var MAX_ROUNDS_CAP = 3;
var SOUND_CURFEW_MINUTES = 1590;
var SHUTTLE_DEFAULT_END_MINUTES = 1530;
function formatClock(totalMinutes) {
	const norm = (Math.round(totalMinutes) % 1440 + 1440) % 1440;
	const h = Math.floor(norm / 60);
	const m = norm % 60;
	return `${String(h).padStart(2, "0")}h${String(m).padStart(2, "0")}`;
}
function resolveCaps(ids) {
	const out = [];
	for (const id of ids) {
		const cap = getCapabilityById(id);
		if (cap) out.push({
			id: cap.id,
			agentId: cap.agentId,
			name: cap.name
		});
	}
	return out;
}
function matchFormulaIds(formulas, agents) {
	if (!formulas || formulas.length === 0) return [];
	const set = new Set(agents);
	return formulas.filter((f) => f.enabled && f.agents.some((a) => set.has(a))).map((f) => f.id);
}
function addReason(map, reason) {
	map.set(reason, (map.get(reason) ?? 0) + 1);
}
/**
* Helper verifying whether signed contracts & paid deposits are strictly preserved.
*/
function checkProtectedCommitments(original, candidate) {
	const signedVendors = new Set(original.contracts.filter((c) => c.status === "signed").map((c) => c.vendorName));
	for (const origLine of original.budget) {
		const candLine = candidate.budget.find((l) => l.id === origLine.id);
		if (signedVendors.has(origLine.vendor)) {
			if (!candLine || candLine.actual < origLine.actual) return {
				ok: false,
				violation: `Contrat signé altéré (${origLine.vendor})`
			};
		}
		if (origLine.paid > 0 && (!candLine || candLine.actual < origLine.paid)) return {
			ok: false,
			violation: `Acompte payé non couvert (${origLine.vendor})`
		};
	}
	return { ok: true };
}
/**
* Scenario 1: Solve the 3 040 € deficit caused by moving from 80 registered (72 confirmed) to 100 confirmed guests.
* Reuses real catering unit rate, unsigned budget variances, cagnotte confirmed funds, and table capacity.
*/
function solveDeficit3040(realWedding, formulas) {
	const t0 = nowMs();
	const phases = [];
	const eliminationMap = /* @__PURE__ */ new Map();
	const p1 = nowMs();
	const baseline = cloneWeddingState(realWedding);
	const gOrig = computeGuestStats(baseline);
	const unitCost = baseline.profile.cateringPerGuest;
	const origSeats = computeTableStats(baseline).reduce((s, t) => s + t.capacity, 0);
	const signedVendors = new Set(baseline.contracts.filter((c) => c.status === "signed").map((c) => c.vendorName));
	const targetConfirmed = 100;
	const deltaTo100 = Math.max(0, targetConfirmed - gOrig.confirmed);
	if (deltaTo100 > 0) {
		baseline.guests = [...Array.from({ length: deltaTo100 }, (_, i) => ({
			id: `g-conv-${i + 1}`,
			name: `Invité simulé #${i + 1} (simulé)`,
			group: "Amis",
			rsvp: "confirmed",
			dietary: "Classique",
			tableId: null,
			simulated: true
		})), ...baseline.guests];
		baseline.budget = recalculateCateringLine(baseline).budget;
		baseline.profile.expectedGuests = Math.max(baseline.profile.expectedGuests, targetConfirmed);
	}
	const baseEcon = computeEconomicBreakdown(baseline);
	const baseDeficit = Math.max(0, baseEcon.committed - baseline.profile.budgetCap);
	const seatShortfall = Math.max(0, targetConfirmed - origSeats);
	const cagnotteTotals = computeCagnotteTotals(baseline);
	const floralLine = baseline.budget.find((l) => !l.perGuestUnit && !signedVendors.has(l.vendor) && l.actual > l.planned);
	const floralVariance = floralLine ? Math.min(floralLine.actual - floralLine.planned, floralLine.actual - floralLine.paid) : 0;
	const floralUnpaid = floralLine ? Math.max(0, floralLine.actual - floralLine.paid) : 0;
	const businessRuleNote = `Règle métier vérifiée : la liste initiale compte ${gOrig.total} invités inscrits (${gOrig.confirmed} confirmés, ${gOrig.pending} en attente, ${gOrig.declined} déclinés) pour ${origSeats} places assises. La ligne traiteur facture strictement les invités confirmés (${gOrig.confirmed} × ${formatEur(unitCost)} = ${formatEur(gOrig.confirmed * unitCost)}). Passer à ${targetConfirmed} confirmés ajoute donc ${deltaTo100} repas (+${formatEur(deltaTo100 * unitCost)}), et non ${targetConfirmed - gOrig.total} (+${formatEur((targetConfirmed - gOrig.total) * unitCost)}).`;
	phases.push({
		phase: "Détecter",
		summary: `Déficit ${formatEur(baseDeficit)} (${formatEur(baseEcon.committed)} vs ${formatEur(baseline.profile.budgetCap)}), manque ${seatShortfall} places, écart floral calculable ${formatEur(floralVariance)}.`,
		count: 3,
		durationMs: roundMs(p1)
	});
	const p2 = nowMs();
	const mobilizedAgents = [
		"invites",
		"placement",
		"budget",
		"cagnotte",
		"prestataires",
		"contrats",
		"logistique",
		"securite"
	];
	const mobilizedCapabilities = resolveCaps([
		"invites.update_rsvp",
		"placement.rebalance_tables",
		"budget.recalc_catering",
		"budget.savings_plan",
		"cagnotte.register_contribution",
		"contrats.check_deadlines",
		"prestataires.prepare_update",
		"securite.audit_gates"
	]);
	const reusedFormulaIds = matchFormulaIds(formulas, mobilizedAgents);
	const agentConstraints = [
		{
			agentId: "contrats",
			constraint: `Contrats signés intouchables (${formatEur(baseEcon.nonCompressibleTotal)} incompressibles).`
		},
		{
			agentId: "placement",
			constraint: `Places assises ≥ invités confirmés (${origSeats} places actuelles, +8 par table).`
		},
		{
			agentId: "budget",
			constraint: `Total engagé ≤ plafond effectif (${formatEur(baseline.profile.budgetCap)} + rallonge validée).`
		},
		{
			agentId: "cagnotte",
			constraint: `Fonds confirmés simulés : ${formatEur(cagnotteTotals.confirmed)} (affectation soumise à accord humain).`
		},
		{
			agentId: "securite",
			constraint: "Aucun paiement, signature ou envoi externe automatique ; aucun tarif fictif."
		}
	];
	phases.push({
		phase: "Mobiliser",
		summary: `${mobilizedAgents.length} agents, ${mobilizedCapabilities.length} capacités réelles, ${reusedFormulaIds.length} formule(s) AIME reliée(s).`,
		count: mobilizedAgents.length,
		durationMs: roundMs(p2)
	});
	const p3 = nowMs();
	const guestOptions = [
		{
			confirmed: 100,
			label: "Maintenir 100 confirmés",
			epistemic: "calculable"
		},
		{
			confirmed: 92,
			label: "Limiter à 92 confirmés (+20 repas vs 72)",
			epistemic: "calculable"
		},
		{
			confirmed: 86,
			label: "Limiter à 86 confirmés (+14 repas vs 72)",
			epistemic: "calculable"
		},
		{
			confirmed: 80,
			label: "Rester à 80 confirmés (capacité exacte)",
			epistemic: "calculable"
		}
	];
	const floralOptions = [
		{
			id: "none",
			saving: 0,
			label: "Scénographie inchangée",
			epistemic: "calculable"
		},
		...floralVariance > 0 ? [{
			id: "variance",
			saving: floralVariance,
			label: `Résorber écart floral (−${formatEur(floralVariance)})`,
			epistemic: "calculable"
		}] : [],
		...floralUnpaid >= 700 ? [{
			id: "negoc700",
			saving: 700,
			label: `Négocier devis floral (−700 € sur solde non signé)`,
			epistemic: "negociation"
		}] : [],
		...floralUnpaid > 700 ? [{
			id: "negocMax",
			saving: floralUnpaid,
			label: `Reporter tout le solde floral non signé (−${formatEur(floralUnpaid)})`,
			epistemic: "negociation"
		}] : []
	];
	const tableOptions = [
		{
			extraTables: 0,
			label: "Aucune table ajoutée",
			epistemic: "calculable"
		},
		{
			extraTables: 1,
			label: "+1 table (+8 places, coût location à chiffrer)",
			epistemic: "negociation"
		},
		{
			extraTables: 2,
			label: "+2 tables (+16 places, coût location à chiffrer)",
			epistemic: "negociation"
		},
		{
			extraTables: 3,
			label: "+3 tables (+24 places, coût location à chiffrer)",
			epistemic: "negociation"
		}
	];
	const capOptions = [
		{
			extraCap: 0,
			cagnotteUsed: 0,
			label: "Plafond strict 25 000 €",
			epistemic: "calculable"
		},
		...cagnotteTotals.confirmed >= 1e3 ? [
			{
				extraCap: 1e3,
				cagnotteUsed: 1e3,
				label: "Affecter 1 000 € de cagnotte confirmée (simulé)",
				epistemic: "hypothese"
			},
			{
				extraCap: 2e3,
				cagnotteUsed: 2e3,
				label: "Affecter 2 000 € de cagnotte confirmée (simulé)",
				epistemic: "hypothese"
			},
			{
				extraCap: Math.min(cagnotteTotals.confirmed, 3100),
				cagnotteUsed: Math.min(cagnotteTotals.confirmed, 3100),
				label: `Affecter ${formatEur(Math.min(cagnotteTotals.confirmed, 3100))} de cagnotte confirmée (simulé)`,
				epistemic: "hypothese"
			}
		] : [],
		{
			extraCap: 3100,
			cagnotteUsed: 0,
			label: "Relever le plafond de +3 100 € (trésorerie)",
			epistemic: "negociation"
		}
	];
	const candidates = [];
	for (const guestOpt of guestOptions) for (const floralOpt of floralOptions) for (const tableOpt of tableOptions) for (const capOpt of capOptions) {
		if (candidates.length >= MAX_COMBINATIONS_CAP) break;
		candidates.push({
			guestOpt,
			floralOpt,
			tableOpt,
			capOpt
		});
	}
	phases.push({
		phase: "Explorer",
		summary: `${candidates.length} combinaisons générées (4 effectifs × ${floralOptions.length} fleuriste × 4 tables × ${capOptions.length} financement).`,
		count: candidates.length,
		durationMs: roundMs(p3)
	});
	const p4 = nowMs();
	let simDuration = 0;
	let verifDuration = 0;
	let feasibleCount = 0;
	let eliminatedCount = 0;
	const feasible = [];
	for (const cand of candidates) {
		const s0 = nowMs();
		const twin = cloneWeddingState(baseline);
		const reduceBy = targetConfirmed - cand.guestOpt.confirmed;
		if (reduceBy > 0) {
			let rem = reduceBy;
			twin.guests = twin.guests.map((g) => {
				if (rem > 0 && g.rsvp === "confirmed" && g.id.startsWith("g-conv-")) {
					rem--;
					return {
						...g,
						rsvp: "declined",
						tableId: null
					};
				}
				return g;
			});
			if (rem > 0) twin.guests = twin.guests.map((g) => {
				if (rem > 0 && g.rsvp === "confirmed") {
					rem--;
					return {
						...g,
						rsvp: "declined",
						tableId: null
					};
				}
				return g;
			});
			twin.budget = recalculateCateringLine(twin).budget;
		}
		if (cand.floralOpt.saving > 0 && floralLine) twin.budget = twin.budget.map((l) => l.id === floralLine.id ? {
			...l,
			actual: Math.max(l.paid, l.actual - cand.floralOpt.saving)
		} : l);
		if (cand.tableOpt.extraTables > 0) {
			const added = Array.from({ length: cand.tableOpt.extraTables }, (_, i) => ({
				id: `t-conv-${i + 1}`,
				name: `Table ajoutée #${i + 1}`,
				capacity: 8,
				angleDeg: -90 + i * 24
			}));
			twin.tables = [...twin.tables, ...added];
		}
		const effectiveCap = baseline.profile.budgetCap + cand.capOpt.extraCap;
		twin.profile.budgetCap = effectiveCap;
		const econ = computeEconomicBreakdown(twin);
		const tableSeats = twin.tables.reduce((s, t) => s + t.capacity, 0);
		simDuration += nowMs() - s0;
		const v0 = nowMs();
		const protCheck = checkProtectedCommitments(realWedding, twin);
		if (!protCheck.ok) {
			eliminatedCount++;
			addReason(eliminationMap, protCheck.violation ?? "Engagement protégé altéré");
			verifDuration += nowMs() - v0;
			continue;
		}
		if (cand.guestOpt.confirmed > tableSeats) {
			eliminatedCount++;
			addReason(eliminationMap, `Capacité tables insuffisante (${tableSeats} < ${cand.guestOpt.confirmed})`);
			verifDuration += nowMs() - v0;
			continue;
		}
		if (econ.committed > effectiveCap) {
			eliminatedCount++;
			addReason(eliminationMap, `Budget engagé supérieur au plafond (${formatEur(econ.committed)} > ${formatEur(effectiveCap)})`);
			verifDuration += nowMs() - v0;
			continue;
		}
		if (cand.capOpt.cagnotteUsed > cagnotteTotals.confirmed) {
			eliminatedCount++;
			addReason(eliminationMap, "Cagnotte confirmée insuffisante");
			verifDuration += nowMs() - v0;
			continue;
		}
		if (cand.tableOpt.extraTables > Math.ceil(Math.max(0, cand.guestOpt.confirmed - origSeats) / 8)) {
			eliminatedCount++;
			addReason(eliminationMap, "Tables excédentaires non nécessaires");
			verifDuration += nowMs() - v0;
			continue;
		}
		verifDuration += nowMs() - v0;
		feasibleCount++;
		const hasNegoc = cand.floralOpt.epistemic === "negociation" || cand.tableOpt.epistemic === "negociation" || cand.capOpt.epistemic === "negociation";
		const hasHyp = cand.capOpt.epistemic === "hypothese";
		const epistemic = hasNegoc ? "negociation" : hasHyp ? "hypothese" : "calculable";
		const margin = effectiveCap - econ.committed;
		const guestRetention = cand.guestOpt.confirmed / 100;
		const pureBonus = epistemic === "calculable" ? 18 : epistemic === "hypothese" ? 8 : 0;
		const negocPenalty = (cand.floralOpt.id === "negocMax" ? 12 : cand.floralOpt.id === "negoc700" ? 5 : 0) + (cand.capOpt.cagnotteUsed > 0 ? 4 : 0) + (cand.capOpt.extraCap > 0 && cand.capOpt.cagnotteUsed === 0 ? 10 : 0);
		const score = Math.max(1, Math.min(100, Math.round(guestRetention * 60 + Math.min(20, margin / 150) + pureBonus - negocPenalty)));
		feasible.push({
			cand,
			twin,
			committed: econ.committed,
			effectiveCap,
			margin,
			tableSeats,
			epistemic,
			score,
			unpricedCount: cand.tableOpt.extraTables > 0 ? 1 : 0
		});
	}
	phases.push({
		phase: "Simuler",
		summary: `${candidates.length} copies isolées évaluées (état réel intouché).`,
		count: candidates.length,
		durationMs: Math.max(.01, Math.round(simDuration * 100) / 100)
	});
	phases.push({
		phase: "Vérifier",
		summary: `${feasibleCount} réalisables · ${eliminatedCount} éliminées par contraintes strictes.`,
		count: feasibleCount,
		durationMs: Math.max(.01, Math.round((verifDuration || (nowMs() - p4) * .4) * 100) / 100)
	});
	const p6 = nowMs();
	let rounds = 0;
	let working = [...feasible];
	rounds++;
	const bestByBucket = /* @__PURE__ */ new Map();
	for (const item of working) {
		const key = `${item.cand.guestOpt.confirmed}|${item.epistemic}|${item.cand.capOpt.cagnotteUsed > 0 ? "cag" : "nocag"}`;
		const existing = bestByBucket.get(key);
		if (!existing || item.score > existing.score || item.score === existing.score && item.margin > existing.margin) bestByBucket.set(key, item);
	}
	working = Array.from(bestByBucket.values());
	rounds++;
	working.sort((a, b) => b.score - a.score || b.margin - a.margin);
	rounds++;
	const selected = [];
	const usedIds = /* @__PURE__ */ new Set();
	const pick = (profile, predicate) => {
		const found = working.find((x) => {
			const k = `${x.cand.guestOpt.confirmed}-${x.cand.floralOpt.id}-${x.cand.capOpt.extraCap}-${x.cand.capOpt.cagnotteUsed}`;
			return !usedIds.has(k) && predicate(x);
		});
		if (found) {
			const k = `${found.cand.guestOpt.confirmed}-${found.cand.floralOpt.id}-${found.cand.capOpt.extraCap}-${found.cand.capOpt.cagnotteUsed}`;
			usedIds.add(k);
			selected.push({
				profile,
				item: found
			});
		}
	};
	pick("Calculable pur (0 hypothèse)", (x) => x.epistemic === "calculable");
	pick("Maintien 100 invités (cagnotte)", (x) => x.cand.guestOpt.confirmed === 100 && x.cand.capOpt.cagnotteUsed > 0);
	pick("Compromis 92 invités (+20 repas)", (x) => x.cand.guestOpt.confirmed === 92);
	pick("Négociation minimale (plafond)", (x) => x.cand.guestOpt.confirmed === 100 && x.cand.capOpt.cagnotteUsed === 0);
	if (selected.length < 3) pick("Alternative équilibrée", () => true);
	phases.push({
		phase: "Améliorer",
		summary: `${rounds} passes bornées : élagage des solutions dominées → ${selected.length} compromis distincts.`,
		count: selected.length,
		durationMs: roundMs(p6)
	});
	const p7 = nowMs();
	const solutions = selected.map(({ profile, item }, idx) => {
		const { cand } = item;
		const cateringDelta = (cand.guestOpt.confirmed - 100) * unitCost;
		const levers = [];
		if (cand.guestOpt.confirmed !== 100) levers.push({
			agentId: "invites",
			capabilityId: "invites.update_rsvp",
			label: cand.guestOpt.label,
			detail: `${cand.guestOpt.confirmed - 100} couvert(s) × ${formatEur(unitCost)} = ${formatEur(cateringDelta)}`,
			epistemic: "calculable",
			deltaEur: cateringDelta,
			deltaGuests: cand.guestOpt.confirmed - 100,
			requiresHumanValidation: true
		});
		if (cand.floralOpt.saving > 0) levers.push({
			agentId: "budget",
			capabilityId: "budget.savings_plan",
			label: cand.floralOpt.label,
			detail: cand.floralOpt.epistemic === "calculable" ? "Alignement du devis non signé Herbier Sauvage sur le prévu (1 950 €)." : "Négociation sur le solde non payé d’Herbier Sauvage (acompte 700 € préservé).",
			epistemic: cand.floralOpt.epistemic,
			deltaEur: -cand.floralOpt.saving,
			requiresHumanValidation: true
		});
		if (cand.tableOpt.extraTables > 0) levers.push({
			agentId: "placement",
			capabilityId: "placement.rebalance_tables",
			label: cand.tableOpt.label,
			detail: `${item.tableSeats} places assises totales (coût de location à obtenir — aucun tarif inventé).`,
			epistemic: "negociation",
			deltaEur: 0,
			deltaTables: cand.tableOpt.extraTables,
			requiresHumanValidation: true
		});
		if (cand.capOpt.extraCap > 0) levers.push({
			agentId: cand.capOpt.cagnotteUsed > 0 ? "cagnotte" : "budget",
			capabilityId: cand.capOpt.cagnotteUsed > 0 ? "cagnotte.register_contribution" : "budget.recalc_catering",
			label: cand.capOpt.label,
			detail: cand.capOpt.cagnotteUsed > 0 ? "Couverture de trésorerie via la cagnotte confirmée simulée (virement manuel requis)." : "Décision humaine de relèvement de plafond (aucune recette ajoutée automatiquement).",
			epistemic: cand.capOpt.epistemic,
			deltaEur: -cand.capOpt.extraCap,
			requiresHumanValidation: true
		});
		const residualRisks = [];
		if (cand.tableOpt.extraTables > 0) residualRisks.push(`Coût mobilier (+${cand.tableOpt.extraTables} table(s)) et capacité maximale réelle de la salle à confirmer.`);
		if (cand.capOpt.cagnotteUsed > 0) residualRisks.push("La cagnotte est actuellement simulée (pas de passerelle Stripe connectée).");
		if (cand.floralOpt.epistemic === "negociation") residualRisks.push("Réduction florale soumise à l’accord d’Herbier Sauvage avant signature.");
		return {
			id: `conv-def-${idx + 1}`,
			profileLabel: profile,
			title: `${cand.guestOpt.confirmed} invités · Engagé ${formatEur(item.committed)}`,
			epistemic: item.epistemic,
			feasible: true,
			score: item.score,
			levers,
			constraintsVerified: [
				`Contrats signés préservés (${formatEur(baseEcon.nonCompressibleTotal)} intouchés)`,
				`Capacité respectée (${cand.guestOpt.confirmed} ≤ ${item.tableSeats} sièges)`,
				`Budget couvert (${formatEur(item.committed)} ≤ ${formatEur(item.effectiveCap)})`
			],
			residualRisks,
			metrics: {
				committedEur: item.committed,
				effectiveCapEur: item.effectiveCap,
				marginEur: item.margin,
				confirmedGuests: cand.guestOpt.confirmed,
				tableSeats: item.tableSeats,
				cagnotteUsedEur: cand.capOpt.cagnotteUsed,
				unpricedItemsCount: item.unpricedCount
			},
			twinWedding: item.twin
		};
	});
	const impossibilities = [{
		id: "imp-100-strict",
		kind: "impossibilite_demontree",
		statement: "100 invités confirmés + plafond strict 25 000 € + 0 négociation + 0 cagnotte",
		proof: `Même après résorption calculable de l’écart floral (−${formatEur(floralVariance)}), le total engagé reste à ${formatEur(baseEcon.committed - floralVariance)}, soit un déficit incompressible démontré de ${formatEur(baseEcon.committed - floralVariance - baseline.profile.budgetCap)}.`,
		agents: [
			"budget",
			"invites",
			"contrats"
		]
	}, {
		id: "imp-100-no-tables",
		kind: "impossibilite_demontree",
		statement: "100 invités confirmés sans ajout de table",
		proof: `Les 10 tables existantes offrent ${origSeats} sièges. Il manque mathématiquement ${seatShortfall} places assises (+${Math.ceil(seatShortfall / 8)} tables de 8).`,
		agents: ["placement", "invites"]
	}];
	phases.push({
		phase: "Converger",
		summary: `${solutions.length} compromis classés + ${impossibilities.length} impossibilités démontrées.`,
		count: solutions.length,
		durationMs: roundMs(p7)
	});
	const elapsedMs = roundMs(t0);
	const top = solutions[0];
	return {
		problemId: "deficit_3040",
		title: "Résolution du déficit de 3 040 € (100 invités)",
		subtitle: `${candidates.length} combinaisons explorées · ${solutions.length} compromis · ${elapsedMs} ms`,
		businessRuleNote,
		mobilizedAgents,
		mobilizedCapabilities,
		reusedFormulaIds,
		agentConstraints,
		phases,
		stats: {
			combinationsExplored: candidates.length,
			combinationsEliminated: eliminatedCount,
			combinationsFeasible: feasibleCount,
			refinementRounds: rounds,
			maxCombinationsCap: MAX_COMBINATIONS_CAP,
			maxRoundsCap: MAX_ROUNDS_CAP,
			elapsedMs,
			aiCallsCount: 0
		},
		baselineSummary: `Passage à 100 confirmés : engagé ${formatEur(baseEcon.committed)} vs plafond ${formatEur(baseline.profile.budgetCap)} (déficit ${formatEur(baseDeficit)}, manque ${seatShortfall} places).`,
		solutions,
		impossibilities,
		eliminationReasons: Array.from(eliminationMap.entries()).map(([reason, count]) => ({
			reason,
			count
		})).sort((a, b) => b.count - a.count).slice(0, 5),
		rosaceSummary: {
			badgeLabel: "AIME CONVERGENCE",
			headline: "Convergence · Déficit 3 040 €",
			primaryValue: top ? formatEur(top.metrics.committedEur ?? baseEcon.committed) : "Conflit",
			subtitle: `${solutions.length} compromis · ${eliminatedCount} élim.`,
			positiveAgents: [
				"budget",
				"invites",
				"placement"
			],
			negativeAgents: ["contrats"],
			decisionAgents: [
				"cagnotte",
				"prestataires",
				"securite"
			],
			affectedAgents: mobilizedAgents,
			conflictCount: impossibilities.length
		},
		honestyNote: "Boucle locale déterministe bornée (0 appel Gemini). Aucun contrat signé modifié, aucun tarif de mobilier inventé et aucun virement exécuté."
	};
}
/**
* Scenario 2: Ceremony delay (+120 min) with strict sound curfew at 02h30 (1590 min).
*/
function solveCeremonyDelay120(realWedding, formulas) {
	const t0 = nowMs();
	const phases = [];
	const eliminationMap = /* @__PURE__ */ new Map();
	const p1 = nowMs();
	const baseline = cloneWeddingState(realWedding);
	const delayMin = 120;
	baseline.timeline = baseline.timeline.map((ev) => ev.startMinutes >= 870 ? {
		...ev,
		startMinutes: ev.startMinutes + delayMin,
		status: "shifted"
	} : ev);
	const baseParty = baseline.timeline.find((e) => e.id === "e8");
	const rawPartyEnd = baseParty ? baseParty.startMinutes + baseParty.durationMinutes : 1650;
	const overrunMin = Math.max(0, rawPartyEnd - SOUND_CURFEW_MINUTES);
	phases.push({
		phase: "Détecter",
		summary: `Retard +${delayMin} min : fin de soirée glissée à ${formatClock(rawPartyEnd)}, dépassement limite sonore 02h30 de +${overrunMin} min.`,
		count: 2,
		durationMs: roundMs(p1)
	});
	const p2 = nowMs();
	const mobilizedAgents = [
		"planning",
		"musique",
		"logistique",
		"souvenirs",
		"contrats",
		"prestataires",
		"communication",
		"securite"
	];
	const mobilizedCapabilities = resolveCaps([
		"planning.shift_timeline",
		"musique.adapt_set",
		"logistique.check_dependencies",
		"souvenirs.log_event",
		"contrats.check_deadlines",
		"communication.draft_notice",
		"securite.audit_gates"
	]);
	const reusedFormulaIds = matchFormulaIds(formulas, mobilizedAgents);
	const agentConstraints = [
		{
			agentId: "contrats",
			constraint: "Limite sonore habituelle : 02h30 (dérogation = négociation manuelle)."
		},
		{
			agentId: "musique",
			constraint: "Cocktail ≥ 60 min · Soirée dansante ≥ 120 min."
		},
		{
			agentId: "planning",
			constraint: "Dîner assis ≥ 120 min sans chevauchement entre séquences."
		},
		{
			agentId: "souvenirs",
			constraint: "Séance photo ≥ 20 min."
		},
		{
			agentId: "logistique",
			constraint: "Navettes retour alignées sur la nouvelle heure de fin."
		}
	];
	phases.push({
		phase: "Mobiliser",
		summary: `${mobilizedAgents.length} agents et ${mobilizedCapabilities.length} capacités mobilisés autour du cadran 24h.`,
		count: mobilizedAgents.length,
		durationMs: roundMs(p2)
	});
	const p3 = nowMs();
	const cocktailCuts = [
		0,
		30,
		60
	];
	const photoCuts = [
		0,
		15,
		20
	];
	const dinnerCuts = [0, 30];
	const partyCuts = [
		0,
		30,
		60,
		90
	];
	const derogations = [0, 60];
	const candidates = [];
	for (const cocktailCut of cocktailCuts) for (const photoCut of photoCuts) for (const dinnerCut of dinnerCuts) for (const partyCut of partyCuts) for (const derogation of derogations) {
		if (candidates.length >= MAX_COMBINATIONS_CAP) break;
		candidates.push({
			cocktailCut,
			photoCut,
			dinnerCut,
			partyCut,
			derogation
		});
	}
	phases.push({
		phase: "Explorer",
		summary: `${candidates.length} combinaisons horaires générées (cocktail × photo × dîner × soirée × dérogation).`,
		count: candidates.length,
		durationMs: roundMs(p3)
	});
	const sStart = nowMs();
	let feasibleCount = 0;
	let eliminatedCount = 0;
	const feasible = [];
	for (const cand of candidates) {
		const twin = cloneWeddingState(baseline);
		const e5 = twin.timeline.find((e) => e.id === "e5");
		const e6 = twin.timeline.find((e) => e.id === "e6");
		const e7 = twin.timeline.find((e) => e.id === "e7");
		const e8 = twin.timeline.find((e) => e.id === "e8");
		const cDur = (e5?.durationMinutes ?? 120) - cand.cocktailCut;
		const pDur = (e6?.durationMinutes ?? 40) - cand.photoCut;
		const dDur = (e7?.durationMinutes ?? 150) - cand.dinnerCut;
		const sDur = (e8?.durationMinutes ?? 210) - cand.partyCut;
		if (cDur < 60) {
			eliminatedCount++;
			addReason(eliminationMap, "Cocktail trop court (< 60 min)");
			continue;
		}
		if (pDur < 20) {
			eliminatedCount++;
			addReason(eliminationMap, "Séance photo trop courte (< 20 min)");
			continue;
		}
		if (dDur < 120) {
			eliminatedCount++;
			addReason(eliminationMap, "Dîner trop compressé (< 120 min)");
			continue;
		}
		if (sDur < 120) {
			eliminatedCount++;
			addReason(eliminationMap, "Soirée dansante trop courte (< 120 min)");
			continue;
		}
		const partyStart = (e8?.startMinutes ?? 1440) - cand.cocktailCut - cand.photoCut - cand.dinnerCut;
		const endMin = partyStart + sDur;
		const limitMin = SOUND_CURFEW_MINUTES + cand.derogation;
		if (endMin > limitMin) {
			eliminatedCount++;
			addReason(eliminationMap, `Fin après limite sonore (${formatClock(endMin)} > ${formatClock(limitMin)})`);
			continue;
		}
		if (e5) e5.durationMinutes = cDur;
		if (e6) {
			e6.startMinutes = (e6.startMinutes ?? 1200) - cand.cocktailCut;
			e6.durationMinutes = pDur;
		}
		if (e7) {
			e7.startMinutes = (e7.startMinutes ?? 1260) - cand.cocktailCut - cand.photoCut;
			e7.durationMinutes = dDur;
		}
		if (e8) {
			e8.startMinutes = partyStart;
			e8.durationMinutes = sDur;
		}
		const shuttleShift = Math.max(0, endMin - SHUTTLE_DEFAULT_END_MINUTES);
		if (shuttleShift > 0) twin.logistics = twin.logistics.map((l) => l.id === "l4" ? {
			...l,
			timeMinutes: Math.min(endMin, l.timeMinutes + 60),
			status: "alert"
		} : l);
		feasibleCount++;
		const epistemic = cand.derogation > 0 ? "negociation" : "calculable";
		const totalCut = cand.cocktailCut + cand.photoCut + cand.dinnerCut + cand.partyCut;
		const score = Math.max(1, Math.min(100, Math.round(98 - cand.dinnerCut * .45 - cand.photoCut * .4 - cand.cocktailCut * .25 - cand.partyCut * .3 - (cand.derogation > 0 ? 18 : 0))));
		feasible.push({
			cand,
			twin,
			endMin,
			limitMin,
			totalCut,
			epistemic,
			score,
			shuttleShift
		});
	}
	const svDuration = roundMs(sStart);
	phases.push({
		phase: "Simuler",
		summary: `${candidates.length} plannings recalculés sur copie isolée.`,
		count: candidates.length,
		durationMs: Math.max(.01, Math.round(svDuration * .55 * 100) / 100)
	});
	phases.push({
		phase: "Vérifier",
		summary: `${feasibleCount} plannings valides · ${eliminatedCount} éliminés (durées min ou couvre-feu).`,
		count: feasibleCount,
		durationMs: Math.max(.01, Math.round(svDuration * .45 * 100) / 100)
	});
	const p6 = nowMs();
	const working = [...feasible].sort((a, b) => b.score - a.score || a.endMin - b.endMin);
	const selected = [];
	const seen = /* @__PURE__ */ new Set();
	const addPick = (profile, predicate) => {
		const found = working.find((x) => {
			const k = `${x.cand.cocktailCut}-${x.cand.photoCut}-${x.cand.dinnerCut}-${x.cand.partyCut}-${x.cand.derogation}`;
			return !seen.has(k) && predicate(x);
		});
		if (found) {
			const k = `${found.cand.cocktailCut}-${found.cand.photoCut}-${found.cand.dinnerCut}-${found.cand.partyCut}-${found.cand.derogation}`;
			seen.add(k);
			selected.push({
				profile,
				item: found
			});
		}
	};
	addPick("Strict 02h30 (sans dérogation)", (x) => x.cand.derogation === 0 && x.cand.dinnerCut === 0);
	addPick("Soirée préservée (cocktail/photo courts)", (x) => x.cand.derogation === 0 && x.cand.partyCut === 0);
	addPick("Équilibré (compression légère)", (x) => x.cand.derogation === 0 && x.cand.cocktailCut > 0 && x.cand.partyCut > 0);
	addPick("Option dérogation sonore (03h30)", (x) => x.cand.derogation > 0 && x.totalCut === 0);
	phases.push({
		phase: "Améliorer",
		summary: `2 passes d’élagage → ${selected.length} plannings distincts respectant les durées minimales.`,
		count: selected.length,
		durationMs: roundMs(p6)
	});
	const p7 = nowMs();
	const solutions = selected.map(({ profile, item }, idx) => {
		const levers = [];
		if (item.cand.cocktailCut > 0) levers.push({
			agentId: "musique",
			capabilityId: "musique.adapt_set",
			label: `Cocktail ramené à ${120 - item.cand.cocktailCut} min (−${item.cand.cocktailCut} min)`,
			detail: "Compression du set acoustique cocktail pour rattraper le retard.",
			epistemic: "calculable",
			deltaEur: 0,
			deltaMinutes: -item.cand.cocktailCut,
			requiresHumanValidation: true
		});
		if (item.cand.photoCut > 0) levers.push({
			agentId: "souvenirs",
			capabilityId: "souvenirs.log_event",
			label: `Séance photo ramenée à ${40 - item.cand.photoCut} min (−${item.cand.photoCut} min)`,
			detail: "Focus sur les portraits prioritaires pendant la lumière dorée.",
			epistemic: "calculable",
			deltaEur: 0,
			deltaMinutes: -item.cand.photoCut,
			requiresHumanValidation: true
		});
		if (item.cand.dinnerCut > 0) levers.push({
			agentId: "planning",
			capabilityId: "planning.shift_timeline",
			label: `Dîner ramené à ${150 - item.cand.dinnerCut} min (−${item.cand.dinnerCut} min)`,
			detail: "Coordination service rapide à valider avec Maison Verrier.",
			epistemic: "negociation",
			deltaEur: 0,
			deltaMinutes: -item.cand.dinnerCut,
			requiresHumanValidation: true
		});
		if (item.cand.partyCut > 0) levers.push({
			agentId: "musique",
			capabilityId: "musique.adapt_set",
			label: `Soirée dansante ramenée à ${210 - item.cand.partyCut} min (−${item.cand.partyCut} min)`,
			detail: "Respect strict du couvre-feu sans frais de prolongation.",
			epistemic: "calculable",
			deltaEur: 0,
			deltaMinutes: -item.cand.partyCut,
			requiresHumanValidation: true
		});
		if (item.cand.derogation > 0) levers.push({
			agentId: "contrats",
			capabilityId: "contrats.check_deadlines",
			label: "Demander une dérogation sonore jusqu’à 03h30",
			detail: "Nécessite l’accord écrit du Domaine du Mont Noir (coût éventuel inconnu, non inventé).",
			epistemic: "negociation",
			deltaEur: 0,
			requiresHumanValidation: true
		});
		if (item.shuttleShift > 0) levers.push({
			agentId: "logistique",
			capabilityId: "logistique.check_dependencies",
			label: `Adapter les navettes retour (fin ${formatClock(item.endMin)})`,
			detail: `Décalage de rotation de +${item.shuttleShift} min à confirmer avec Monts Mobilité.`,
			epistemic: "negociation",
			deltaEur: 0,
			requiresHumanValidation: true
		});
		return {
			id: `conv-delay-${idx + 1}`,
			profileLabel: profile,
			title: `Fin de soirée ${formatClock(item.endMin)} (−${item.totalCut} min rattrapées)`,
			epistemic: item.epistemic,
			feasible: true,
			score: item.score,
			levers,
			constraintsVerified: [
				`Fin ${formatClock(item.endMin)} ≤ limite ${formatClock(item.limitMin)}`,
				`Cocktail ≥ 60 min · Dîner ≥ 120 min · Soirée ≥ 120 min · Photo ≥ 20 min`,
				"Brouillon d’information invités soumis à validation humaine"
			],
			residualRisks: [...item.cand.derogation > 0 ? ["Dérogation sonore non garantie avant accord du lieu."] : [], ...item.shuttleShift > 0 ? ["Tarif éventuel d’heures supplémentaires navettes non renseigné."] : []],
			metrics: {
				soundEndMinutes: item.endMin,
				soundLimitMinutes: item.limitMin
			},
			twinWedding: item.twin
		};
	});
	const impossibilities = [{
		id: "imp-delay-zero-cut",
		kind: "impossibilite_demontree",
		statement: "Retard +120 min + aucune compression + limite stricte 02h30",
		proof: `Sans compression horaire, la soirée se termine mathématiquement à ${formatClock(rawPartyEnd)} (${rawPartyEnd} min > ${SOUND_CURFEW_MINUTES} min), soit +${overrunMin} min hors limite.`,
		agents: [
			"planning",
			"musique",
			"contrats"
		]
	}];
	phases.push({
		phase: "Converger",
		summary: `${solutions.length} plannings convergents retenus + ${impossibilities.length} impossibilité démontrée.`,
		count: solutions.length,
		durationMs: roundMs(p7)
	});
	const elapsedMs = roundMs(t0);
	const top = solutions[0];
	return {
		problemId: "ceremony_delay_120",
		title: "Retard cérémonie +2h & limite sonore 02h30",
		subtitle: `${candidates.length} combinaisons explorées · ${solutions.length} compromis · ${elapsedMs} ms`,
		businessRuleNote: null,
		mobilizedAgents,
		mobilizedCapabilities,
		reusedFormulaIds,
		agentConstraints,
		phases,
		stats: {
			combinationsExplored: candidates.length,
			combinationsEliminated: eliminatedCount,
			combinationsFeasible: feasibleCount,
			refinementRounds: 2,
			maxCombinationsCap: MAX_COMBINATIONS_CAP,
			maxRoundsCap: MAX_ROUNDS_CAP,
			elapsedMs,
			aiCallsCount: 0
		},
		baselineSummary: `Glissement +120 min : fin brute à ${formatClock(rawPartyEnd)} (+${overrunMin} min après le couvre-feu de 02h30).`,
		solutions,
		impossibilities,
		eliminationReasons: Array.from(eliminationMap.entries()).map(([reason, count]) => ({
			reason,
			count
		})).sort((a, b) => b.count - a.count).slice(0, 5),
		rosaceSummary: {
			badgeLabel: "AIME CONVERGENCE",
			headline: "Convergence · Retard +2h",
			primaryValue: top ? formatClock(top.metrics.soundEndMinutes ?? 1590) : "Conflit",
			subtitle: `${solutions.length} plannings · limite 02h30`,
			positiveAgents: [
				"planning",
				"musique",
				"souvenirs"
			],
			negativeAgents: ["contrats"],
			decisionAgents: [
				"logistique",
				"communication",
				"prestataires"
			],
			affectedAgents: mobilizedAgents,
			conflictCount: impossibilities.length
		},
		honestyNote: "Boucle locale déterministe bornée (0 appel Gemini). Aucun message envoyé automatiquement et aucune dérogation sonore supposée acquise."
	};
}
/**
* Scenario 3: Simultaneous unavailability of two vendors (default: DJ v4 + Florist v5).
* Never invents replacement vendor prices; preserves deposits & flags unsigned contract flexibility.
*/
function solveTwoVendorsUnavailable(realWedding, formulas) {
	const t0 = nowMs();
	const phases = [];
	const eliminationMap = /* @__PURE__ */ new Map();
	const p1 = nowMs();
	const baseline = cloneWeddingState(realWedding);
	const vDj = baseline.vendors.find((v) => /dj|musique/i.test(v.specialty));
	const vFl = baseline.vendors.find((v) => /fleur/i.test(v.specialty));
	const kDj = baseline.contracts.find((c) => /dj|sono/i.test(c.title));
	const kFl = baseline.contracts.find((c) => /flor/i.test(c.title));
	const bDj = baseline.budget.find((l) => l.vendor === vDj?.name);
	const bFl = baseline.budget.find((l) => l.vendor === vFl?.name);
	if (vDj) {
		vDj.status = "delayed";
		vDj.delayMinutes = 999;
	}
	if (vFl) {
		vFl.status = "delayed";
		vFl.delayMinutes = 999;
	}
	const depositsAtRisk = (bDj?.paid ?? 0) + (bFl?.paid ?? 0);
	const unpaidBalance = Math.max(0, (bDj?.actual ?? 0) - (bDj?.paid ?? 0)) + Math.max(0, (bFl?.actual ?? 0) - (bFl?.paid ?? 0));
	const bothUnsigned = kDj?.status !== "signed" && kFl?.status !== "signed";
	phases.push({
		phase: "Détecter",
		summary: `Double indisponibilité : ${vDj?.name ?? "DJ"} et ${vFl?.name ?? "Fleuriste"} (${formatEur(depositsAtRisk)} d’acomptes versés, ${formatEur(unpaidBalance)} de soldes non payés).`,
		count: 2,
		durationMs: roundMs(p1)
	});
	const p2 = nowMs();
	const mobilizedAgents = [
		"prestataires",
		"musique",
		"logistique",
		"planning",
		"contrats",
		"budget",
		"communication",
		"souvenirs",
		"securite"
	];
	const mobilizedCapabilities = resolveCaps([
		"prestataires.prepare_update",
		"musique.adapt_set",
		"logistique.check_dependencies",
		"planning.shift_timeline",
		"contrats.check_deadlines",
		"communication.draft_notice",
		"securite.audit_gates"
	]);
	const reusedFormulaIds = matchFormulaIds(formulas, mobilizedAgents);
	const agentConstraints = [
		{
			agentId: "contrats",
			constraint: `Contrats ${bothUnsigned ? "tous deux non signés (flexibilité accrue)" : "partiellement signés — clauses à vérifier"}.`
		},
		{
			agentId: "budget",
			constraint: "Aucun tarif de prestataire remplaçant inventé — devis réel obligatoire."
		},
		{
			agentId: "musique",
			constraint: "Continuité sonore minimale requise (cérémonie + dîner)."
		},
		{
			agentId: "communication",
			constraint: "Aucun message envoyé aux prestataires ou témoins sans validation humaine."
		},
		{
			agentId: "securite",
			constraint: "Acomptes déjà payés traçables : jamais effacés automatiquement."
		}
	];
	phases.push({
		phase: "Mobiliser",
		summary: `${mobilizedAgents.length} agents et ${mobilizedCapabilities.length} capacités mobilisés pour la double défaillance.`,
		count: mobilizedAgents.length,
		durationMs: roundMs(p2)
	});
	const p3 = nowMs();
	const musicPlans = [
		{
			id: "none",
			label: "Aucun repli musical",
			coverage: 0,
			epistemic: "calculable",
			unpriced: false
		},
		{
			id: "playlist",
			label: "Playlist AIME locale (ambiance continue)",
			coverage: 65,
			epistemic: "calculable",
			unpriced: false
		},
		{
			id: "trio_ext",
			label: "Prolonger Trio Horizon (devis à négocier)",
			coverage: 85,
			epistemic: "negociation",
			unpriced: true
		},
		{
			id: "new_dj",
			label: "Recruter un DJ remplaçant (devis réel requis)",
			coverage: 100,
			epistemic: "negociation",
			unpriced: true
		}
	];
	const floralPlans = [
		{
			id: "none",
			label: "Aucune décoration de repli",
			coverage: 0,
			epistemic: "calculable",
			unpriced: false
		},
		{
			id: "reuse",
			label: "Réutiliser compositions existantes / bougies",
			coverage: 60,
			epistemic: "hypothese",
			unpriced: false
		},
		{
			id: "witnesses",
			label: "Décoration minimaliste coordonnée par les témoins",
			coverage: 75,
			epistemic: "hypothese",
			unpriced: false
		},
		{
			id: "new_florist",
			label: "Fleuriste de secours (devis réel requis)",
			coverage: 100,
			epistemic: "negociation",
			unpriced: true
		}
	];
	const planningPlans = [{
		id: "unchanged",
		label: "Planning inchangé",
		bonus: 0
	}, {
		id: "realloc",
		label: "Réallouer 30 min du montage floral au calage son",
		bonus: 6
	}];
	const candidates = [];
	for (const music of musicPlans) for (const floral of floralPlans) for (const planning of planningPlans) candidates.push({
		music,
		floral,
		planning
	});
	phases.push({
		phase: "Explorer",
		summary: `${candidates.length} combinaisons de replis (4 musique × 4 scénographie × 2 planning).`,
		count: candidates.length,
		durationMs: roundMs(p3)
	});
	const sv0 = nowMs();
	let feasibleCount = 0;
	let eliminatedCount = 0;
	const feasible = [];
	for (const cand of candidates) {
		const twin = cloneWeddingState(baseline);
		if (cand.music.id === "none") {
			eliminatedCount++;
			addReason(eliminationMap, "Rupture totale de continuité sonore");
			continue;
		}
		if (cand.floral.id === "none") {
			eliminatedCount++;
			addReason(eliminationMap, "Absence totale de scénographie de repli");
			continue;
		}
		if (cand.planning.id === "realloc") twin.timeline = twin.timeline.map((e) => e.id === "e1" ? {
			...e,
			durationMinutes: Math.max(90, e.durationMinutes - 30),
			status: "shifted"
		} : e);
		feasibleCount++;
		const avgCoverage = Math.round((cand.music.coverage + cand.floral.coverage) / 2);
		const unpricedCount = (cand.music.unpriced ? 1 : 0) + (cand.floral.unpriced ? 1 : 0);
		const epistemic = cand.music.epistemic === "negociation" || cand.floral.epistemic === "negociation" ? "negociation" : cand.floral.epistemic === "hypothese" ? "hypothese" : "calculable";
		const score = Math.max(1, Math.min(100, Math.round(avgCoverage * .72 + cand.planning.bonus + (unpricedCount === 0 ? 18 : 10 - unpricedCount * 4))));
		feasible.push({
			cand,
			twin,
			avgCoverage,
			epistemic,
			unpricedCount,
			score
		});
	}
	const svDuration = roundMs(sv0);
	phases.push({
		phase: "Simuler",
		summary: `${candidates.length} scénarios de continuité simulés sans inventer de devis.`,
		count: candidates.length,
		durationMs: Math.max(.01, Math.round(svDuration * .55 * 100) / 100)
	});
	phases.push({
		phase: "Vérifier",
		summary: `${feasibleCount} replis complets · ${eliminatedCount} éliminés (rupture son ou décor).`,
		count: feasibleCount,
		durationMs: Math.max(.01, Math.round(svDuration * .45 * 100) / 100)
	});
	const p6 = nowMs();
	const working = [...feasible].sort((a, b) => b.score - a.score);
	const selected = [];
	const used = /* @__PURE__ */ new Set();
	const pick = (profile, predicate) => {
		const found = working.find((x) => {
			const k = `${x.cand.music.id}-${x.cand.floral.id}-${x.cand.planning.id}`;
			return !used.has(k) && predicate(x);
		});
		if (found) {
			used.add(`${found.cand.music.id}-${found.cand.floral.id}-${found.cand.planning.id}`);
			selected.push({
				profile,
				item: found
			});
		}
	};
	pick("Repli immédiat (0 devis externe)", (x) => x.unpricedCount === 0);
	pick("Hybride maîtrisé (1 devis ciblé)", (x) => x.unpricedCount === 1);
	pick("Qualité intégrale (2 devis urgence)", (x) => x.cand.music.id === "new_dj" && x.cand.floral.id === "new_florist");
	phases.push({
		phase: "Améliorer",
		summary: `Priorisation par continuité et maîtrise budgétaire → ${selected.length} plans distincts.`,
		count: selected.length,
		durationMs: roundMs(p6)
	});
	const p7 = nowMs();
	const solutions = selected.map(({ profile, item }, idx) => {
		const levers = [
			{
				agentId: "musique",
				capabilityId: "musique.adapt_set",
				label: item.cand.music.label,
				detail: item.cand.music.unpriced ? "Tarif réel à obtenir auprès du prestataire (aucun montant estimé inventé)." : "Ressource locale immédiatement disponible (0 € supplémentaire calculable).",
				epistemic: item.cand.music.epistemic,
				deltaEur: 0,
				requiresHumanValidation: true
			},
			{
				agentId: "logistique",
				capabilityId: "logistique.check_dependencies",
				label: item.cand.floral.label,
				detail: item.cand.floral.unpriced ? "Devis urgence requis — le solde non payé ne couvre pas automatiquement un remplacement." : "Solution sobre sans achat externe non chiffré.",
				epistemic: item.cand.floral.epistemic,
				deltaEur: 0,
				requiresHumanValidation: true
			},
			{
				agentId: "contrats",
				capabilityId: "contrats.check_deadlines",
				label: `Audit des contrats (${bothUnsigned ? "non signés" : "à vérifier"})`,
				detail: `Acomptes déjà payés : ${formatEur(depositsAtRisk)} ; soldes non payés : ${formatEur(unpaidBalance)}.`,
				epistemic: "calculable",
				deltaEur: 0,
				requiresHumanValidation: true
			},
			{
				agentId: "communication",
				capabilityId: "communication.draft_notice",
				label: "Préparer les brouillons (témoins & prestataires)",
				detail: "Validation humaine obligatoire avant tout envoi externe.",
				epistemic: "calculable",
				deltaEur: 0,
				requiresHumanValidation: true
			}
		];
		if (item.cand.planning.id === "realloc") levers.push({
			agentId: "planning",
			capabilityId: "planning.shift_timeline",
			label: item.cand.planning.label,
			detail: "Sécurise le temps de test audio sans décaler la cérémonie.",
			epistemic: "calculable",
			deltaEur: 0,
			deltaMinutes: -30,
			requiresHumanValidation: true
		});
		return {
			id: `conv-2v-${idx + 1}`,
			profileLabel: profile,
			title: `Continuité estimée ${item.avgCoverage}% (${item.unpricedCount} devis requis)`,
			epistemic: item.epistemic,
			feasible: true,
			score: item.score,
			levers,
			constraintsVerified: [
				"Continuité sonore assurée (cérémonie + dîner)",
				"Scénographie de repli définie",
				"Aucun tarif fictif inventé ni acompte effacé"
			],
			residualRisks: [`Sort juridique des ${formatEur(depositsAtRisk)} d’acomptes versés à confirmer par écrit.`, ...item.unpricedCount > 0 ? [`${item.unpricedCount} devis de remplacement à obtenir en réel.`] : []],
			metrics: {
				vendorCoveragePct: item.avgCoverage,
				unpricedItemsCount: item.unpricedCount
			},
			twinWedding: item.twin
		};
	});
	const impossibilities = [{
		id: "imp-2v-cost",
		kind: "impossibilite_demontree",
		statement: "Garantir un remplacement immédiat à prix garanti sans devis",
		proof: `Aucun tarif fournisseur de secours n’est présent dans la mémoire collective : chiffrer un coût exact de remplacement sans devis réel est impossible sans inventer des données.`,
		agents: [
			"budget",
			"prestataires",
			"securite"
		]
	}];
	phases.push({
		phase: "Converger",
		summary: `${solutions.length} plans de continuité classés + ${impossibilities.length} impossibilité démontrée.`,
		count: solutions.length,
		durationMs: roundMs(p7)
	});
	const elapsedMs = roundMs(t0);
	const top = solutions[0];
	return {
		problemId: "two_vendors_unavailable",
		title: "Double indisponibilité : DJ + Fleuriste",
		subtitle: `${candidates.length} combinaisons explorées · ${solutions.length} compromis · ${elapsedMs} ms`,
		businessRuleNote: null,
		mobilizedAgents,
		mobilizedCapabilities,
		reusedFormulaIds,
		agentConstraints,
		phases,
		stats: {
			combinationsExplored: candidates.length,
			combinationsEliminated: eliminatedCount,
			combinationsFeasible: feasibleCount,
			refinementRounds: 2,
			maxCombinationsCap: MAX_COMBINATIONS_CAP,
			maxRoundsCap: MAX_ROUNDS_CAP,
			elapsedMs,
			aiCallsCount: 0
		},
		baselineSummary: `${vDj?.name ?? "DJ"} et ${vFl?.name ?? "Fleuriste"} indisponibles (${formatEur(depositsAtRisk)} payés, ${formatEur(unpaidBalance)} non payés).`,
		solutions,
		impossibilities,
		eliminationReasons: Array.from(eliminationMap.entries()).map(([reason, count]) => ({
			reason,
			count
		})).sort((a, b) => b.count - a.count).slice(0, 5),
		rosaceSummary: {
			badgeLabel: "AIME CONVERGENCE",
			headline: "Convergence · 2 prestataires",
			primaryValue: top ? `${top.metrics.vendorCoveragePct ?? 65}%` : "Conflit",
			subtitle: `${solutions.length} plans · 0 tarif inventé`,
			positiveAgents: [
				"planning",
				"souvenirs",
				"contrats"
			],
			negativeAgents: ["prestataires", "musique"],
			decisionAgents: [
				"logistique",
				"budget",
				"communication"
			],
			affectedAgents: mobilizedAgents,
			conflictCount: impossibilities.length
		},
		honestyNote: "Boucle locale déterministe bornée (0 appel Gemini). Aucun tarif de prestataire remplaçant n’est inventé et aucun message n’est envoyé."
	};
}
/**
* Main entry point for AIME CONVERGENCE.
* Bounded deterministic multi-agent constraint-solving loop (0 Gemini calls).
*/
function runAimeConvergence(realWedding, problemId = "deficit_3040", formulas) {
	if (problemId === "ceremony_delay_120") return solveCeremonyDelay120(realWedding, formulas);
	if (problemId === "two_vendors_unavailable") return solveTwoVendorsUnavailable(realWedding, formulas);
	if (problemId === "live_auto") {
		if (realWedding.vendors.filter((v) => v.status === "delayed").length >= 2) return solveTwoVendorsUnavailable(realWedding, formulas);
		if (computeEconomicBreakdown(realWedding).overBudget) return solveDeficit3040(realWedding, formulas);
		return solveDeficit3040(realWedding, formulas);
	}
	return solveDeficit3040(realWedding, formulas);
}
var AUTOPILOT_LIMITS = {
	MAX_ACTIONS_PER_CYCLE: 3,
	MAX_RETRIES: 2,
	MAX_HISTORY: 24,
	MAX_PROCESSED_KEYS: 120
};
var AUTOPILOT_AUTH_LABEL = {
	interne_reversible: "Interne réversible",
	proposition: "Proposition",
	decision_humaine: "Décision humaine",
	action_externe_bloquee: "Externe bloqué"
};
/**
* Honest foreground-only browser adapter: NEVER pretends to run when the browser is closed.
*/
function createBrowserForegroundScheduler() {
	return {
		id: "browser-foreground-only",
		backgroundSupported: false,
		description: "Actif uniquement lorsque l’onglet est ouvert (aucune exécution revendiquée navigateur fermé). Interface prête pour un planificateur serveur ultérieur.",
		start(onTick, intervalMs = 6e4) {
			if (typeof window === "undefined") return () => void 0;
			const timer = window.setInterval(onTick, intervalMs);
			return () => window.clearInterval(timer);
		}
	};
}
function createInitialAutopilotState() {
	return {
		paused: false,
		lastRunAt: null,
		totalCycles: 0,
		goals: [],
		missions: [],
		history: [],
		processedKeys: [],
		pendingTriggers: [],
		blockedExternalCount: 0
	};
}
/**
* Computes measurable persistent goals from the live project state.
*/
function computeAutopilotGoals(wedding) {
	const econ = computeEconomicBreakdown(wedding);
	const gStats = computeGuestStats(wedding);
	const vStats = computeVendorSummary(wedding);
	const kStats = computeContractTotals(wedding);
	const party = wedding.timeline.find((e) => e.id === "e8");
	const partyEnd = party ? party.startMinutes + party.durationMinutes : 1530;
	const curfewOk = partyEnd <= 1590;
	const budgetPct = econ.cap > 0 ? Math.max(0, Math.min(100, Math.round((1 - Math.max(0, econ.committed - econ.cap) / econ.cap) * 100))) : 0;
	const seatPct = gStats.confirmed > 0 ? Math.round(gStats.seated / gStats.confirmed * 100) : gStats.total > 0 ? 100 : 0;
	const vendorPct = vStats.total > 0 ? Math.round(vStats.confirmed / vStats.total * 100) : 0;
	const contractPct = kStats.total > 0 ? Math.round(kStats.signed / kStats.total * 100) : 0;
	const schedulePct = curfewOk ? 100 : Math.max(0, Math.round(100 - (partyEnd - 1590) / 120 * 60));
	return [
		{
			id: "goal-budget",
			agentId: "budget",
			label: "Tenir le plafond budgétaire",
			metricLabel: `${formatEur(econ.committed)} / ${formatEur(econ.cap)}`,
			progressPct: budgetPct,
			status: econ.overBudget ? "critical" : econ.available < 1500 ? "attention" : "ok",
			targetNote: econ.overBudget ? `Dépassement de ${formatEur(Math.abs(econ.available))}` : `Marge disponible ${formatEur(econ.available)}`
		},
		{
			id: "goal-guests",
			agentId: "placement",
			label: "Placer tous les confirmés",
			metricLabel: `${gStats.seated} / ${gStats.confirmed} placés`,
			progressPct: seatPct,
			status: gStats.unseated > 0 ? "attention" : gStats.total === 0 ? "attention" : "ok",
			targetNote: gStats.total === 0 ? "Liste invités vide" : `${gStats.pending} en attente · ${gStats.unseated} sans table`
		},
		{
			id: "goal-vendors",
			agentId: "prestataires",
			label: "Sécuriser les prestataires",
			metricLabel: `${vStats.confirmed} / ${vStats.total} confirmés`,
			progressPct: vendorPct,
			status: vStats.delayed > 0 ? "critical" : vStats.confirmed < vStats.total ? "attention" : "ok",
			targetNote: vStats.total === 0 ? "Aucun prestataire renseigné" : vStats.delayed > 0 ? `${vStats.delayed} retard/indisponibilité` : `${vStats.pending} en attente`
		},
		{
			id: "goal-contracts",
			agentId: "contrats",
			label: "Clôturer les contrats",
			metricLabel: `${kStats.signed} / ${kStats.total} signés`,
			progressPct: contractPct,
			status: kStats.dueSoon > 0 ? "attention" : kStats.total === 0 ? "attention" : "ok",
			targetNote: kStats.total === 0 ? "Aucun contrat enregistré" : `${formatEur(kStats.amountDue)} restant à signer / régler`
		},
		{
			id: "goal-schedule",
			agentId: "planning",
			label: "Respecter la limite horaire (02h30)",
			metricLabel: curfewOk ? "Conforme" : `+${partyEnd - 1590} min`,
			progressPct: schedulePct,
			status: curfewOk ? "ok" : "critical",
			targetNote: curfewOk ? "Aucune collision ni dépassement sonore" : "Dérogation ou compression requise"
		}
	];
}
/**
* Post-execution invariant verifier. Never lets an internal auto-action corrupt signed contracts,
* paid deposits, negative lines, or seat overbooking.
*/
function verifyInvariants(before, after) {
	const signedVendors = new Set(before.contracts.filter((c) => c.status === "signed").map((c) => c.vendorName));
	for (const bLine of before.budget) {
		const aLine = after.budget.find((l) => l.id === bLine.id);
		if (!aLine) return {
			ok: false,
			reason: `Ligne budgétaire supprimée (${bLine.category})`
		};
		if (aLine.actual < 0) return {
			ok: false,
			reason: `Montant négatif détecté (${bLine.category})`
		};
		if (signedVendors.has(bLine.vendor) && aLine.actual < bLine.actual) return {
			ok: false,
			reason: `Obligation signée modifiée (${bLine.vendor})`
		};
		if (bLine.paid > 0 && aLine.actual < bLine.paid) return {
			ok: false,
			reason: `Acompte payé non couvert (${bLine.vendor})`
		};
	}
	const overbooked = computeTableStats(after).filter((t) => t.overbooked);
	if (overbooked.length > 0) return {
		ok: false,
		reason: `Surcharge table détectée (${overbooked[0].name})`
	};
	return { ok: true };
}
/**
* AIME AUTOPILOT — Bounded supervised autonomous loop (0 Gemini calls).
* Phases: Observer → Comprendre → Anticiper → Simuler → Converger → Agir → Vérifier
*/
function runAutopilotCycle(snapshot, options) {
	const t0 = nowMs();
	const prevState = snapshot.autopilot ?? createInitialAutopilotState();
	const phases = [];
	const mobilizedSet = /* @__PURE__ */ new Set();
	const timeLabel = nowHHMM();
	const eventKey = options.eventKey ?? `ap-${options.triggerLabel.toLowerCase().replace(/\s+/g, "-")}-${snapshot.wedding.guests.filter((g) => g.rsvp === "confirmed").length}-${computeEconomicBreakdown(snapshot.wedding).committed}-${snapshot.wedding.vendors.filter((v) => v.status === "delayed").length}`;
	const pObs = nowMs();
	const origWedding = snapshot.wedding;
	const goals = computeAutopilotGoals(origWedding);
	const gStats = computeGuestStats(origWedding);
	const econ = computeEconomicBreakdown(origWedding);
	const kStats = computeContractTotals(origWedding);
	const vStats = computeVendorSummary(origWedding);
	const missingIssues = buildCollectiveMemoryReport(snapshot).issues.filter((i) => i.kind === "missing");
	const blockedMessages = origWedding.messages.filter((m) => m.status === "awaiting_approval");
	const party = origWedding.timeline.find((e) => e.id === "e8");
	const partyEnd = party ? party.startMinutes + party.durationMinutes : 1530;
	const scheduleOverrun = Math.max(0, partyEnd - 1590);
	phases.push({
		phase: "Observer",
		note: `${goals.filter((g) => g.status !== "ok").length} objectif(s) en tension · ${missingIssues.length} info(s) manquante(s) · ${blockedMessages.length} envoi(s) externe(s) bloqué(s).`,
		durationMs: roundMs(pObs)
	});
	if (prevState.paused) {
		const entry = {
			id: `ap-log-${Date.now()}-paused`,
			at: timeLabel,
			trigger: options.triggerLabel,
			phases: [...phases, {
				phase: "Agir",
				note: "Autonomie suspendue par l’utilisateur — aucune action exécutée, déclencheur mis en attente.",
				durationMs: .01
			}],
			authClass: "decision_humaine",
			outcome: "paused_skipped",
			summary: "Cycle interrompu (pause active) — événement conservé pour reprise.",
			agentsMobilized: ["securite"],
			reversible: false,
			aiCallsCount: 0,
			totalDurationMs: roundMs(t0)
		};
		const nextAutopilot = {
			...prevState,
			goals,
			pendingTriggers: Array.from(/* @__PURE__ */ new Set([...prevState.pendingTriggers, options.triggerLabel])).slice(-10),
			history: [entry, ...prevState.history].slice(0, AUTOPILOT_LIMITS.MAX_HISTORY),
			blockedExternalCount: blockedMessages.length
		};
		return {
			snapshot: {
				...snapshot,
				autopilot: nextAutopilot
			},
			autopilot: nextAutopilot,
			entry,
			actionsExecuted: 0,
			mobilizedAgents: ["securite"],
			changedWedding: false
		};
	}
	if (prevState.processedKeys.includes(eventKey) && !options.simulateInternalFailure) {
		const entry = {
			id: `ap-log-${Date.now()}-dup`,
			at: timeLabel,
			trigger: options.triggerLabel,
			phases: [...phases, {
				phase: "Comprendre",
				note: `Clé déjà traitée (${eventKey}) — action dupliquée bloquée par garde-fou.`,
				durationMs: .01
			}],
			authClass: "interne_reversible",
			outcome: "deduplicated",
			summary: "Événement déjà traité : aucune action répétée.",
			agentsMobilized: ["securite"],
			reversible: false,
			aiCallsCount: 0,
			totalDurationMs: roundMs(t0)
		};
		const nextAutopilot = {
			...prevState,
			goals,
			history: [entry, ...prevState.history].slice(0, AUTOPILOT_LIMITS.MAX_HISTORY)
		};
		return {
			snapshot: {
				...snapshot,
				autopilot: nextAutopilot
			},
			autopilot: nextAutopilot,
			entry,
			actionsExecuted: 0,
			mobilizedAgents: ["securite"],
			changedWedding: false
		};
	}
	const pComp = nowMs();
	const missions = [];
	const prevMissionMap = new Map(prevState.missions.map((m) => [m.id, m]));
	if (missingIssues.length > 0 || origWedding.profile.cateringPerGuest <= 0 || origWedding.guests.length === 0) {
		mobilizedSet.add("securite");
		mobilizedSet.add("invites");
		mobilizedSet.add("budget");
		missions.push({
			id: "m-missing-data",
			goalId: "goal-guests",
			title: "Compléter les informations critiques manquantes",
			detail: `${Math.max(missingIssues.length, 1)} donnée(s) manquante(s) bloquent l’automatisation sûre (aucun tarif inventé).`,
			agentId: "securite",
			dependsOnAgents: ["invites", "budget"],
			authClass: "decision_humaine",
			status: "awaiting_human",
			retryCount: 0,
			maxRetries: AUTOPILOT_LIMITS.MAX_RETRIES,
			idempotencyKey: `miss-${missingIssues.length}`
		});
	}
	if (gStats.unseated > 0) {
		const freeSeats = computeTableStats(origWedding).reduce((s, t) => s + t.free, 0);
		mobilizedSet.add("invites");
		mobilizedSet.add("placement");
		missions.push({
			id: "m-seat-guests",
			goalId: "goal-guests",
			title: `Placer ${gStats.unseated} invité(s) confirmé(s)`,
			detail: freeSeats >= gStats.unseated ? `${freeSeats} place(s) libre(s) disponible(s) — équilibrage interne réversible.` : `Places insuffisantes (${freeSeats} libre(s) pour ${gStats.unseated}) — décision requise.`,
			agentId: "placement",
			dependsOnAgents: ["invites"],
			authClass: freeSeats >= gStats.unseated ? "interne_reversible" : "decision_humaine",
			status: freeSeats >= gStats.unseated ? "queued" : "awaiting_human",
			retryCount: prevMissionMap.get("m-seat-guests")?.retryCount ?? 0,
			maxRetries: AUTOPILOT_LIMITS.MAX_RETRIES,
			idempotencyKey: `seat-${gStats.confirmed}-${gStats.unseated}`
		});
	}
	const cateringCheck = recalculateCateringLine(origWedding);
	const hasCateringInputs = origWedding.profile.cateringPerGuest > 0 && origWedding.guests.length > 0;
	if (cateringCheck.changed && hasCateringInputs || options.simulateInternalFailure) {
		mobilizedSet.add("budget");
		mobilizedSet.add("invites");
		missions.push({
			id: "m-sync-catering",
			goalId: "goal-budget",
			title: "Synchroniser le traiteur sur les confirmés",
			detail: `Écart détecté (${formatEur(cateringCheck.previousActual)} → ${formatEur(cateringCheck.expectedActual)}).`,
			agentId: "budget",
			dependsOnAgents: ["invites", "prestataires"],
			authClass: "interne_reversible",
			status: "queued",
			retryCount: prevMissionMap.get("m-sync-catering")?.retryCount ?? 0,
			maxRetries: AUTOPILOT_LIMITS.MAX_RETRIES,
			idempotencyKey: `cat-${cateringCheck.expectedActual}`
		});
	}
	if (econ.overBudget) {
		mobilizedSet.add("budget");
		mobilizedSet.add("cagnotte");
		mobilizedSet.add("contrats");
		missions.push({
			id: "m-budget-overrun",
			goalId: "goal-budget",
			title: `Résorber le dépassement de ${formatEur(Math.abs(econ.available))}`,
			detail: "Recherche de compromis via AIME CONVERGENCE sans altérer les contrats signés.",
			agentId: "budget",
			dependsOnAgents: [
				"invites",
				"placement",
				"cagnotte",
				"contrats"
			],
			authClass: "proposition",
			status: "awaiting_human",
			retryCount: 0,
			maxRetries: AUTOPILOT_LIMITS.MAX_RETRIES,
			idempotencyKey: `over-${econ.committed}`
		});
	}
	if (scheduleOverrun > 0) {
		mobilizedSet.add("planning");
		mobilizedSet.add("musique");
		mobilizedSet.add("logistique");
		missions.push({
			id: "m-schedule-conflict",
			goalId: "goal-schedule",
			title: `Corriger le dépassement sonore (+${scheduleOverrun} min)`,
			detail: "Compression horaire ou demande de dérogation soumise à arbitrage humain.",
			agentId: "planning",
			dependsOnAgents: [
				"musique",
				"logistique",
				"contrats"
			],
			authClass: "proposition",
			status: "awaiting_human",
			retryCount: 0,
			maxRetries: AUTOPILOT_LIMITS.MAX_RETRIES,
			idempotencyKey: `sched-${partyEnd}`
		});
	}
	if (vStats.delayed > 0) {
		mobilizedSet.add("prestataires");
		mobilizedSet.add("planning");
		mobilizedSet.add("communication");
		missions.push({
			id: "m-vendor-delayed",
			goalId: "goal-vendors",
			title: `Traiter ${vStats.delayed} prestataire(s) en retard / indisponible(s)`,
			detail: "Aucun tarif de remplacement inventé ; choix humain requis.",
			agentId: "prestataires",
			dependsOnAgents: [
				"contrats",
				"musique",
				"logistique"
			],
			authClass: "decision_humaine",
			status: "awaiting_human",
			retryCount: 0,
			maxRetries: AUTOPILOT_LIMITS.MAX_RETRIES,
			idempotencyKey: `vend-del-${vStats.delayed}`
		});
	}
	if (kStats.pendingSignature > 0 || kStats.dueSoon > 0) {
		mobilizedSet.add("contrats");
		mobilizedSet.add("securite");
		missions.push({
			id: "m-contracts-external",
			goalId: "goal-contracts",
			title: `${kStats.pendingSignature + kStats.dueSoon} contrat(s) à signer / régler`,
			detail: "Signature électronique et paiement strictement bloqués sans accord humain.",
			agentId: "contrats",
			dependsOnAgents: ["budget", "securite"],
			authClass: "action_externe_bloquee",
			status: "blocked_external",
			deadlineLabel: origWedding.contracts.find((c) => c.status !== "signed")?.dueDate,
			retryCount: 0,
			maxRetries: 0,
			idempotencyKey: `k-ext-${kStats.pendingSignature}-${kStats.dueSoon}`
		});
	}
	if (blockedMessages.length > 0) {
		mobilizedSet.add("communication");
		mobilizedSet.add("securite");
		missions.push({
			id: "m-comms-external",
			goalId: "goal-vendors",
			title: `${blockedMessages.length} envoi(s) externe(s) en attente`,
			detail: "Envoi Email/SMS bloqué sans validation humaine explicite.",
			agentId: "communication",
			dependsOnAgents: ["securite"],
			authClass: "action_externe_bloquee",
			status: "blocked_external",
			retryCount: 0,
			maxRetries: 0,
			idempotencyKey: `msg-ext-${blockedMessages.length}`
		});
	}
	phases.push({
		phase: "Comprendre",
		note: `${missions.length} mission(s) structurée(s) selon les dépendances inter-agents.`,
		durationMs: roundMs(pComp)
	});
	const pAnt = nowMs();
	const anticipations = [];
	if (econ.forecastOverBudget && !econ.overBudget) anticipations.push(`Risque budgétaire si les ${gStats.pending} RSVP en attente confirment (${formatEur(econ.forecast)}).`);
	if (kStats.dueSoon > 0) anticipations.push(`${kStats.dueSoon} échéance(s) contractuelle(s) proche(s).`);
	if (missingIssues.length > 0) anticipations.push("Automatisation limitée tant que les données critiques restent manquantes.");
	phases.push({
		phase: "Anticiper",
		note: anticipations.length > 0 ? anticipations.join(" ") : "Aucun risque émergent immédiat détecté.",
		durationMs: roundMs(pAnt)
	});
	const pSim = nowMs();
	let convergenceHint = null;
	if (econ.overBudget || scheduleOverrun > 0 || vStats.delayed >= 2) {
		const convRes = runAimeConvergence(origWedding, vStats.delayed >= 2 ? "two_vendors_unavailable" : scheduleOverrun > 0 ? "ceremony_delay_120" : "deficit_3040", options.formulas);
		convRes.mobilizedAgents.forEach((a) => mobilizedSet.add(a));
		if (convRes.solutions[0]) {
			convergenceHint = `${convRes.solutions[0].profileLabel} (${convRes.stats.combinationsExplored} explorées, ${convRes.stats.elapsedMs} ms)`;
			const targetMission = missions.find((m) => m.id === "m-budget-overrun" || m.id === "m-schedule-conflict" || m.id === "m-vendor-delayed");
			if (targetMission) targetMission.resolutionHint = convergenceHint;
		}
		phases.push({
			phase: "Simuler",
			note: `${convRes.stats.combinationsExplored} combinaisons évaluées sur copie isolée.`,
			durationMs: roundMs(pSim)
		});
		phases.push({
			phase: "Converger",
			note: convergenceHint ? `Compromis prêt pour décision : ${convergenceHint}.` : "Aucune solution sans compromis trouvée — arbitrage humain requis.",
			durationMs: .01
		});
	} else {
		phases.push({
			phase: "Simuler",
			note: "Aucune crise combinatoire : copie isolée vérifiée pour les actions internes uniquement.",
			durationMs: roundMs(pSim)
		});
		phases.push({
			phase: "Converger",
			note: "Objectifs compatibles sous contraintes actuelles.",
			durationMs: .01
		});
	}
	const pAct = nowMs();
	const level = snapshot.automationLevel ?? 2;
	const candidateWedding = cloneWeddingState(origWedding);
	let actionsExecuted = 0;
	let changedWedding = false;
	let primaryAuth = missions.some((m) => m.authClass === "decision_humaine") ? "decision_humaine" : missions.some((m) => m.authClass === "proposition") ? "proposition" : missions.some((m) => m.authClass === "action_externe_bloquee") ? "action_externe_bloquee" : "interne_reversible";
	let retryFailed = false;
	const actNotes = [];
	const nextValidations = [...snapshot.validations];
	for (const mission of missions) {
		if (actionsExecuted >= AUTOPILOT_LIMITS.MAX_ACTIONS_PER_CYCLE) break;
		if (mission.authClass !== "interne_reversible" || mission.status !== "queued") continue;
		if (level < 3) {
			mission.status = "awaiting_human";
			actNotes.push(`Niveau ${level} : « ${mission.title} » préparé (validation requise).`);
			continue;
		}
		if (mission.id === "m-seat-guests") {
			const freeTables = computeTableStats(candidateWedding).filter((t) => t.free > 0);
			const seatLeft = new Map(freeTables.map((t) => [t.id, t.free]));
			let idx = 0;
			let seated = 0;
			candidateWedding.guests = candidateWedding.guests.map((g) => {
				if (g.rsvp === "confirmed" && g.tableId === null) while (idx < freeTables.length) {
					const tid = freeTables[idx].id;
					const rem = seatLeft.get(tid) ?? 0;
					if (rem > 0) {
						seatLeft.set(tid, rem - 1);
						seated++;
						return {
							...g,
							tableId: tid
						};
					}
					idx++;
				}
				return g;
			});
			if (seated > 0) {
				actionsExecuted++;
				changedWedding = true;
				mission.status = "auto_done";
				primaryAuth = "interne_reversible";
				actNotes.push(`${seated} invité(s) confirmé(s) placé(s) automatiquement (réversible).`);
			}
		}
		if (mission.id === "m-sync-catering") {
			if (options.simulateInternalFailure) {
				retryFailed = true;
				let attempts = mission.retryCount;
				while (attempts < mission.maxRetries) attempts++;
				mission.retryCount = attempts;
				mission.status = "failed_escalated";
				actNotes.push(`Échec simulé sur « ${mission.title} » après ${attempts}/${mission.maxRetries} tentative(s) bornée(s) — escalade humaine.`);
				const escKey = `val-ap-fail-${mission.id}`;
				if (!nextValidations.some((v) => v.id === escKey && v.status === "pending")) nextValidations.unshift({
					id: escKey,
					agentId: mission.agentId,
					title: `Reprise manuelle : ${mission.title}`,
					description: `Échec après ${attempts} tentatives bornées. Vérifiez les données avant relance.`,
					impact: "Aucune donnée modifiée (rollback de sécurité appliqué).",
					severity: "conflict",
					status: "pending",
					createdAt: timeLabel,
					simulated: true,
					actionType: "allocate_funds"
				});
			} else {
				const sync = recalculateCateringLine(candidateWedding);
				if (sync.changed) {
					candidateWedding.budget = sync.budget;
					actionsExecuted++;
					changedWedding = true;
					mission.status = "auto_done";
					primaryAuth = "interne_reversible";
					actNotes.push(`Traiteur synchronisé à ${formatEur(sync.expectedActual)} (réversible).`);
				}
			}
		}
	}
	phases.push({
		phase: "Agir",
		note: actNotes.length > 0 ? actNotes.join(" ") : level < 3 ? `Mode supervisé (Niveau ${level}) : aucune modification automatique exécutée.` : "Aucune action interne éligible (actions externes strictement bloquées).",
		durationMs: roundMs(pAct)
	});
	const pVer = nowMs();
	let finalWedding = origWedding;
	let verifNote = "Invariants vérifiés (contrats signés, acomptes et capacité intacts).";
	if (changedWedding) {
		const check = verifyInvariants(origWedding, candidateWedding);
		if (check.ok) finalWedding = candidateWedding;
		else {
			changedWedding = false;
			actionsExecuted = 0;
			retryFailed = true;
			verifNote = `Annulation automatique (rollback) : ${check.reason}.`;
		}
	}
	phases.push({
		phase: "Vérifier",
		note: verifNote,
		durationMs: roundMs(pVer)
	});
	const mobilizedAgents = Array.from(mobilizedSet);
	const outcome = retryFailed ? "retry_failed" : actionsExecuted > 0 ? "auto_executed" : missions.some((m) => m.authClass === "decision_humaine") ? "escalated_human" : missions.some((m) => m.authClass === "proposition") ? "proposed" : "blocked_external";
	const entry = {
		id: `ap-log-${Date.now()}-${prevState.totalCycles + 1}`,
		at: timeLabel,
		trigger: options.triggerLabel,
		phases,
		authClass: primaryAuth,
		outcome,
		summary: retryFailed ? "Échec borné — escaladé sans corrompre la mémoire." : actionsExecuted > 0 ? `${actionsExecuted} action(s) interne(s) exécutée(s) et vérifiée(s).` : convergenceHint ? `Proposition prête : ${convergenceHint}` : `${missions.length} mission(s) suivie(s) · 0 action externe automatique.`,
		agentsMobilized: mobilizedAgents.length > 0 ? mobilizedAgents : ["securite"],
		reversible: changedWedding,
		aiCallsCount: 0,
		totalDurationMs: roundMs(t0)
	};
	const nextProcessedKeys = Array.from(/* @__PURE__ */ new Set([...prevState.processedKeys, eventKey])).slice(-AUTOPILOT_LIMITS.MAX_PROCESSED_KEYS);
	const nextGoals = computeAutopilotGoals(finalWedding);
	const nextAutopilot = {
		paused: prevState.paused,
		lastRunAt: timeLabel,
		totalCycles: prevState.totalCycles + 1,
		goals: nextGoals,
		missions,
		history: [entry, ...prevState.history].slice(0, AUTOPILOT_LIMITS.MAX_HISTORY),
		processedKeys: nextProcessedKeys,
		pendingTriggers: [],
		blockedExternalCount: blockedMessages.length + kStats.pendingSignature + kStats.dueSoon
	};
	return {
		snapshot: {
			...snapshot,
			wedding: finalWedding,
			validations: nextValidations,
			autopilot: nextAutopilot
		},
		autopilot: nextAutopilot,
		entry,
		actionsExecuted,
		mobilizedAgents: entry.agentsMobilized,
		changedWedding
	};
}
export { runAutopilotCycle as C, traceImpacts as D, simulateChange as E, runAimeConvergence as S, shortestAngleDelta as T, generateWovenRosace as _, applyMemoryOverride as a, pointerAngleDeg as b, computeAutopilotGoals as c, createInitialAutopilotState as d, describeAnnularSector as f, generateCrownTicks as g, formatMinutes as h, agentIndexToAngle as i, computePredictiveAlerts as l, describeNeuralCurve as m, DEFAULT_OPTIMIZATION_WEIGHTS as n, applySimulationPreset as o, describeArc as p, DIGITAL_TWIN_SCENARIOS as r, buildCollectiveMemoryReport as s, AUTOPILOT_AUTH_LABEL as t, createBrowserForegroundScheduler as u, minutesToAngle as v, runDigitalTwinSimulation as w, polarToCartesian as x, optimizeMultiCriteria as y };
