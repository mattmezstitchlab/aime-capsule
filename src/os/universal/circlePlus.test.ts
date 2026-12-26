import assert from "node:assert/strict";
import test from "node:test";
import { createInitialSnapshot } from "../data/demoWedding.ts";
import { executeFormula } from "../engine/formulaEngine.ts";
import { createInitialFormulas } from "../data/initialFormulas.ts";
import { runCirclePlus } from "./circlePlus.ts";
import { buildUniversalRegistry } from "./registry.ts";
import { quoteFromRequest } from "./journeys.ts";
import { seedPerson, seedSpaces } from "./seed.ts";
import { listExampleTitles, runExample } from "./examples.ts";

test("une identité, des références d’espaces", () => {
  const person = seedPerson();
  const spaces = seedSpaces();
  for (const space of spaces) {
    assert.equal(JSON.stringify(space).includes(person.documents[1].text), false);
    assert.ok(space.members.some((m) => m.personId === person.id));
  }
  const shared = person.documents.find((d) => d.shareWithSpaceIds.includes("space-independant"));
  assert.ok(shared);
  assert.equal(shared?.shareWithSpaceIds.includes("space-mariage"), false);
});

test("le registre ne présente pas un paiement comme disponible", () => {
  const pay = buildUniversalRegistry().find((c) => c.id === "universal.payment");
  const sign = buildUniversalRegistry().find((c) => c.id === "universal.signature");
  assert.equal(pay?.status, "indisponible");
  assert.equal(sign?.status, "indisponible");
  const gen = buildUniversalRegistry().find((c) => c.id === "universal.generative");
  assert.equal(gen?.status, "integration");
});

test("CIRCLE + simule un désistement sans inventer un gain de temps", () => {
  const snap = createInitialSnapshot();
  const result = runCirclePlus({
    objective: "Un invité se désiste",
    contextId: "mariage",
    mode: "simulate",
    snapshot: snap,
  });
  assert.equal(result.formulaId, "f-guest-cancel");
  assert.equal(result.applied, false);
  assert.equal(result.measure.timeSavedMinutes, null);
  assert.ok(result.phases.some((p) => p.familyId === "simuler"));
  assert.ok(result.measure.durationMs >= 0);
  assert.equal(snap.wedding.guests.length, createInitialSnapshot().wedding.guests.length);
});

test("une seconde passe identique est refusée", () => {
  const first = runCirclePlus({
    objective: "Un invité se désiste",
    contextId: "mariage",
    mode: "apply_reversible",
  });
  const second = runCirclePlus({
    objective: "Un invité se désiste",
    contextId: "mariage",
    mode: "apply_reversible",
    seenKeys: [first.idempotencyKey],
  });
  assert.match(second.stoppedReason, /Doublon/);
});

test("devis bloqué si le tarif manque, sans montant inventé", () => {
  const out = quoteFromRequest({ client: "Nord", need: "prestation", hours: 2, rateEur: null });
  assert.equal(out.draft, null);
  assert.ok(out.missing.includes("Tarif horaire"));
  assert.equal(out.numbers.length, 0);
});

test("les vingt exemples s’exécutent et restent sourcés", () => {
  const titles = listExampleTitles();
  assert.equal(titles.length, 20);
  for (const title of titles) {
    const run = runExample(title.id);
    assert.equal(run.measure.timeSavedMinutes, null);
    assert.ok(run.lines.length > 0);
    assert.ok(run.lines.some((l) => l.length > 0));
  }
});

test("une formule simulée ne déplace pas le budget source", () => {
  const snap = createInitialSnapshot();
  const before = snap.wedding.budget.map((l) => l.actual).join(",");
  const formula = createInitialFormulas().find((f) => f.id === "f-guest-cancel");
  assert.ok(formula);
  executeFormula(snap, formula, "simulate");
  assert.equal(snap.wedding.budget.map((l) => l.actual).join(","), before);
});
