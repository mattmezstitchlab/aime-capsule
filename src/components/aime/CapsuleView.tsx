import { useEffect, useMemo, useState } from "react";
import { buildFormulaFromAgents, validateFormula, executeFormula } from "@/os/engine/formulaEngine";
import type { AgentId } from "@/os/engine/types";
import { createInitialSnapshot } from "@/os/data/demoWedding";
import { AGENT_ORDER } from "@/os/data/demoWedding";
import { runCirclePlus } from "@/os/universal/circlePlus";
import { FAMILIES, familyById } from "@/os/universal/families";
import { capabilitiesForContext, statusLabel } from "@/os/universal/registry";
import { CONTEXTS } from "@/os/universal/contexts";
import type { CircleResult, ContextId, FamilyId } from "@/os/universal/types";
import { useAimeStore } from "./store";
import { FleetRing } from "./FleetRing";

type Dial = "me" | "plus" | "ai";

export function CapsuleView() {
  const store = useAimeStore();
  const [dial, setDial] = useState<Dial>("plus");
  const [contextId, setContextId] = useState<ContextId>("mariage");
  const [objective, setObjective] = useState("Un invité se désiste");
  const [result, setResult] = useState<CircleResult | null>(null);
  const [inspect, setInspect] = useState(false);
  const [activeFamily, setActiveFamily] = useState<FamilyId | null>(null);
  const [pickedAgents, setPickedAgents] = useState<AgentId[]>(["invites", "placement", "budget"]);
  const [formulaName, setFormulaName] = useState("Nouvelle composition");
  const [formulaNote, setFormulaNote] = useState<string | null>(null);

  const caps = useMemo(() => capabilitiesForContext(contextId), [contextId]);
  const person = store.data.person;

  const run = (mode: "simulate" | "apply_reversible") => {
    const seen = store.data.traces.map((t) => `${t.contextId}|${t.formulaId ?? "aucune"}|${t.objective.trim().toLowerCase()}`);
    const next = runCirclePlus({
      objective,
      contextId,
      mode,
      seenKeys: seen,
      formulas: store.data.formulas,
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
      at: new Date().toISOString(),
    });
  };

  const saveFormula = () => {
    const built = buildFormulaFromAgents({
      name: formulaName,
      description: "Composition enregistrée dans la capsule, sans copie des données sources.",
      agents: pickedAgents,
      origin: "composee",
    });
    const report = validateFormula(built);
    if (!report.valid) {
      setFormulaNote(report.errors.join(" "));
      return;
    }
    store.setFormulas([built, ...store.data.formulas]);
    setFormulaNote(`Enregistrée. ${report.warnings.join(" ") || "Validation locale sans erreur."}`);
  };

  const tryFormula = (id: string) => {
    const formula = store.data.formulas.find((f) => f.id === id);
    if (!formula) return;
    const report = validateFormula(formula);
    const snap = createInitialSnapshot();
    const exec = executeFormula(snap, formula, "simulate");
    setFormulaNote(
      [report.valid ? "Valide." : report.errors.join(" "), ...report.warnings, ...exec.logs].filter(Boolean).join(" · ")
    );
  };

  return (
    <div className="aime-canvas-bg px-4 py-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <p className="text-xs tracking-[0.18em] text-[var(--text-muted)] uppercase">
          {person.simulated ? "Personne de démonstration" : "Personne"} · une identité
        </p>
        <h1 className="mt-1 text-3xl font-medium">{person.displayName}</h1>
        <div className="mt-5 grid grid-cols-3 gap-2" role="tablist" aria-label="Trois cercles">
          {(
            [
              ["ai", "AI", "Capacités"],
              ["plus", "+", "Coordination"],
              ["me", "ME", "Mémoire"],
            ] as const
          ).map(([id, mark, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={dial === id}
              className="min-h-16 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-2 text-center"
              style={dial === id ? { boxShadow: "inset 0 0 0 2px var(--aime-oxide)" } : undefined}
              onClick={() => setDial(id)}
            >
              <span className="block text-lg">{mark}</span>
              <span className="block text-xs text-[var(--text-muted)]">{label}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_280px]">
          <section className="aime-surface rounded-2xl p-4 sm:p-5">
            {dial === "me" && (
              <MePanel
                store={store}
              />
            )}
            {dial === "ai" && (
              <div>
                <label className="text-xs text-[var(--text-muted)]">
                  Contexte affiché
                  <select
                    className="aime-focus-field mt-1 block min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3"
                    value={contextId}
                    onChange={(e) => setContextId(e.target.value as ContextId)}
                  >
                    {CONTEXTS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} · {c.readiness === "prepare" ? "préparé" : c.readiness === "partiel" ? "partiel" : "opérationnel"}
                      </option>
                    ))}
                  </select>
                </label>
                <ul className="mt-4 space-y-2">
                  {caps.map((c) => (
                    <li key={c.id} className="border-b border-[var(--border-subtle)] pb-2">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="text-sm font-medium">{c.name}</p>
                        <span className="shrink-0 text-xs text-[var(--text-muted)]">{statusLabel(c.status)}</span>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{c.statusNote}</p>
                      <p className="font-mono text-[11px] text-[var(--text-muted)]">{c.source}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {dial === "plus" && (
              <div>
                <h2 className="text-lg font-medium">CIRCLE +</h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Un objectif est décomposé avec les moteurs déjà là. La passe est unique. Les paiements et signatures ne partent pas.
                </p>
                <label className="mt-4 block text-xs text-[var(--text-muted)]">
                  Contexte
                  <select
                    className="aime-focus-field mt-1 block min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3"
                    value={contextId}
                    onChange={(e) => setContextId(e.target.value as ContextId)}
                  >
                    {CONTEXTS.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </label>
                <label className="mt-3 block text-xs text-[var(--text-muted)]">
                  Objectif
                  <textarea
                    className="aime-focus-field mt-1 min-h-24 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-3 text-sm text-[var(--text-primary)]"
                    value={objective}
                    onChange={(e) => setObjective(e.target.value)}
                  />
                </label>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className="min-h-11 rounded-full bg-[var(--text-primary)] px-4 text-sm text-[var(--canvas)]" onClick={() => run("simulate")}>
                    Simuler
                  </button>
                  <button type="button" className="min-h-11 rounded-full border border-[var(--border-strong)] px-4 text-sm" onClick={() => run("apply_reversible")}>
                    Préparer les effets locaux
                  </button>
                  <button type="button" className="min-h-11 rounded-full border border-[var(--border-strong)] px-4 text-sm" onClick={() => setInspect((v) => !v)}>
                    {inspect ? "Fermer la flotte" : "Inspecter la flotte"}
                  </button>
                </div>
                {result && <ResultBlock result={result} />}
                <FormulaLab
                  agents={pickedAgents}
                  name={formulaName}
                  note={formulaNote}
                  formulas={store.data.formulas.map((f) => ({ id: f.id, name: f.name }))}
                  onName={setFormulaName}
                  onToggle={(id) =>
                    setPickedAgents((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id].slice(0, 8)))
                  }
                  onSave={saveFormula}
                  onTry={tryFormula}
                />
              </div>
            )}
          </section>
          <aside className="space-y-3">
            <div className="aime-surface rounded-2xl p-4">
              <h2 className="text-sm font-medium">Mesure de la session</h2>
              <SessionMeasure traces={store.data.traces} />
            </div>
            <div className="aime-surface rounded-2xl p-4">
              <h2 className="text-sm font-medium">Historique</h2>
              <ul className="mt-2 space-y-2">
                {store.data.traces.length === 0 && <li className="text-xs text-[var(--text-muted)]">Aucune passe encore.</li>}
                {store.data.traces.slice(0, 6).map((t) => (
                  <li key={t.id + t.at} className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    <span className="text-[var(--text-muted)]">{t.epistemic}</span> · {t.objective}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        {inspect && (
          <section className="mt-4 aime-surface rounded-2xl p-4" aria-label="Inspection de la flotte">
            <FleetRing mobilized={result?.mobilized ?? []} active={activeFamily} onPick={setActiveFamily} />
            {activeFamily && (
              <div className="mx-auto max-w-lg text-sm">
                <h3 className="font-medium">{familyById(activeFamily).name}</h3>
                <p className="mt-1 text-[var(--text-secondary)]">{familyById(activeFamily).mission}</p>
                <p className="mt-2 text-xs text-[var(--text-muted)]">Moteurs : {familyById(activeFamily).engines.join(", ")}</p>
                <p className="text-xs text-[var(--text-muted)]">{familyById(activeFamily).permissions}</p>
              </div>
            )}
            {!activeFamily && (
              <p className="text-center text-xs text-[var(--text-muted)]">
                Les filaments n’apparaissent que pour les familles réellement mobilisées par la dernière passe. Les douze familles : {FAMILIES.map((f) => f.name).join(", ")}.
              </p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

function MePanel({ store }: { store: ReturnType<typeof useAimeStore> }) {
  const person = store.data.person;
  const [name, setName] = useState(person.displayName);
  useEffect(() => setName(person.displayName), [person.displayName]);
  return (
    <div>
      <h2 className="text-lg font-medium">ME — identité unique</h2>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        Cette fiche n’est pas recopiée dans les espaces. Ils ne voient que ce que vous partagez.
      </p>
      <label className="mt-4 block text-xs text-[var(--text-muted)]">
        Nom affiché
        <input
          className="aime-focus-field mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <button
        type="button"
        className="mt-2 min-h-11 rounded-full border border-[var(--border-strong)] px-4 text-sm"
        onClick={() => store.updatePerson({ ...person, displayName: name.trim() || person.displayName })}
      >
        Enregistrer le nom
      </button>
      <h3 className="mt-5 text-sm font-medium">Compétences</h3>
      <ul className="mt-1 text-sm text-[var(--text-secondary)]">
        {person.skills.map((s) => (
          <li key={s.id}>{s.label} <span className="text-xs text-[var(--text-muted)]">· {s.source}</span></li>
        ))}
      </ul>
      <h3 className="mt-4 text-sm font-medium">Documents</h3>
      <ul className="mt-2 space-y-2">
        {person.documents.map((doc) => (
          <li key={doc.id} className="rounded-xl bg-[var(--surface-muted)] p-3 text-sm">
            <p className="font-medium">{doc.title}</p>
            <p className="text-xs text-[var(--text-muted)]">
              {doc.scope} · v{doc.version} · partagé : {doc.shareWithSpaceIds.join(", ") || "personne"}
            </p>
            <p className="mt-1 text-[var(--text-secondary)]">{doc.text}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {doc.shareWithSpaceIds.map((sid) => (
                <button key={sid} type="button" className="min-h-11 rounded-full border border-[var(--border-strong)] px-3 text-xs" onClick={() => store.revokeShare(doc.id, sid)}>
                  Révoquer {sid}
                </button>
              ))}
              <button type="button" className="min-h-11 rounded-full border border-[var(--border-strong)] px-3 text-xs" onClick={() => store.removeDocument(doc.id)}>
                Supprimer
              </button>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="min-h-11 rounded-full border border-[var(--border-strong)] px-4 text-sm"
          onClick={() => {
            const blob = new Blob([JSON.stringify({ person, note: "Export local. Aucun nuage." }, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "aime-identite.json";
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          Exporter
        </button>
        <button type="button" className="min-h-11 rounded-full border border-[var(--border-strong)] px-4 text-sm" onClick={store.resetDemo}>
          Restaurer la démonstration
        </button>
      </div>
    </div>
  );
}

function ResultBlock({ result }: { result: CircleResult }) {
  return (
    <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
      <p className="text-xs tracking-[0.14em] text-[var(--text-muted)] uppercase">{result.epistemic} · {result.stoppedReason}</p>
      <ol className="mt-3 space-y-2">
        {result.phases.map((p, i) => (
          <li key={`${p.familyId}-${i}`} className="text-sm">
            <span className="font-medium">{p.label}</span>
            <span className="text-[var(--text-muted)]"> · {p.status}</span>
            <p className="text-[var(--text-secondary)]">{p.detail}</p>
            <p className="font-mono text-[11px] text-[var(--text-muted)]">{p.source}</p>
          </li>
        ))}
      </ol>
      {result.missing.length > 0 && <p className="mt-3 text-sm">Manque : {result.missing.join(", ")}</p>}
      {result.decisions.length > 0 && (
        <ul className="mt-3 text-sm">
          {result.decisions.map((d) => (
            <li key={d.title}>{d.title} — {d.why}</li>
          ))}
        </ul>
      )}
      {result.commitNote && <p className="mt-3 text-sm text-[var(--text-secondary)]">{result.commitNote}</p>}
      <p className="mt-3 text-xs text-[var(--text-muted)]">
        Durée {result.measure.durationMs} ms · tâches {result.measure.tasksAutomated} · ressaisies évitées {result.measure.reentriesAvoided} · écarts {result.measure.errorsDetected} · décisions {result.measure.decisionsPrepared}. {result.measure.timeSavedNote}
      </p>
    </div>
  );
}

function FormulaLab(props: {
  agents: AgentId[];
  name: string;
  note: string | null;
  formulas: Array<{ id: string; name: string }>;
  onName: (v: string) => void;
  onToggle: (id: AgentId) => void;
  onSave: () => void;
  onTry: (id: string) => void;
}) {
  return (
    <div className="mt-6 border-t border-[var(--border-subtle)] pt-4">
      <h3 className="text-sm font-medium">Formules</h3>
      <p className="mt-1 text-xs text-[var(--text-muted)]">Créer, valider, simuler, enregistrer. Les données du mariage ne sont pas dupliquées dans la formule.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {AGENT_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={props.agents.includes(id)}
            className="min-h-11 rounded-full border border-[var(--border-subtle)] px-3 text-xs"
            style={props.agents.includes(id) ? { boxShadow: "inset 0 0 0 1.5px var(--aime-oxide)" } : undefined}
            onClick={() => props.onToggle(id)}
          >
            {id}
          </button>
        ))}
      </div>
      <input
        className="aime-focus-field mt-3 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm"
        value={props.name}
        onChange={(e) => props.onName(e.target.value)}
      />
      <button type="button" className="mt-2 min-h-11 rounded-full border border-[var(--border-strong)] px-4 text-sm" onClick={props.onSave}>
        Enregistrer la formule
      </button>
      <ul className="mt-3 space-y-1">
        {props.formulas.slice(0, 8).map((f) => (
          <li key={f.id} className="flex items-center justify-between gap-2 text-sm">
            <span>{f.name}</span>
            <button type="button" className="min-h-11 px-2 text-xs underline" onClick={() => props.onTry(f.id)}>
              Tester
            </button>
          </li>
        ))}
      </ul>
      {props.note && <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{props.note}</p>}
    </div>
  );
}

function SessionMeasure({ traces }: { traces: Array<{ measure: CircleResult["measure"] }> }) {
  const totals = traces.reduce(
    (a, t) => ({
      tasks: a.tasks + t.measure.tasksAutomated,
      re: a.re + t.measure.reentriesAvoided,
      err: a.err + t.measure.errorsDetected,
      dec: a.dec + t.measure.decisionsPrepared,
      ms: a.ms + t.measure.durationMs,
    }),
    { tasks: 0, re: 0, err: 0, dec: 0, ms: 0 }
  );
  return (
    <dl className="mt-2 space-y-1 text-sm">
      <div className="flex justify-between gap-3"><dt>Tâches des passes</dt><dd>{totals.tasks}</dd></div>
      <div className="flex justify-between gap-3"><dt>Ressaisies évitées</dt><dd>{totals.re}</dd></div>
      <div className="flex justify-between gap-3"><dt>Écarts signalés</dt><dd>{totals.err}</dd></div>
      <div className="flex justify-between gap-3"><dt>Décisions préparées</dt><dd>{totals.dec}</dd></div>
      <div className="flex justify-between gap-3"><dt>Durée cumulée</dt><dd>{Math.round(totals.ms)} ms</dd></div>
      <p className="pt-2 text-xs text-[var(--text-muted)]">Temps économisé : non affirmé.</p>
    </dl>
  );
}
