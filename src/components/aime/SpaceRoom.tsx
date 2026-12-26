import { lazy, Suspense, useState } from "react";
import { Link } from "@tanstack/react-router";
import { contextById } from "@/os/universal/contexts";
import { classifyDocument, matchSkills, quoteFromRequest, shiftBlocks } from "@/os/universal/journeys";
import type { JourneyOutcome } from "@/os/universal/journeys";
import { useAimeStore } from "./store";

const Application = lazy(() => import("@/os/application/Application"));

export function SpaceRoom({ spaceId }: { spaceId: string }) {
  const store = useAimeStore();
  const space = store.data.spaces.find((s) => s.id === spaceId);
  if (!store.ready) {
    return <p className="p-6 text-sm">Ouverture de l’espace…</p>;
  }
  if (!space) {
    return (
      <div className="p-6">
        <p>Cet espace n’est pas dans la capsule.</p>
        <Link to="/espaces" className="underline">Retour</Link>
      </div>
    );
  }
  if (space.contextId === "mariage") {
    return (
      <Suspense fallback={<p className="p-6 text-sm">Rosace mariage…</p>}>
        <div className="h-full min-h-0">
          <Application />
        </div>
      </Suspense>
    );
  }
  return <GenericSpace spaceId={space.id} />;
}

function GenericSpace({ spaceId }: { spaceId: string }) {
  const store = useAimeStore();
  const space = store.data.spaces.find((s) => s.id === spaceId)!;
  const ctx = contextById(space.contextId);
  const member = space.members.find((m) => m.personId === store.data.person.id);
  const person = store.data.person;
  const sharedDocs = person.documents.filter((d) => d.shareWithSpaceIds.includes(space.id));
  const [out, setOut] = useState<JourneyOutcome | null>(null);
  const [need, setNeed] = useState(space.requests[0]?.need ?? "");
  const [hours, setHours] = useState(String(space.requests[0]?.hours ?? ""));
  const [rate, setRate] = useState(String(space.requests[0]?.rateEur ?? ""));
  const [client, setClient] = useState(space.requests[0]?.client ?? "");
  const [doc, setDoc] = useState("");
  const [delta, setDelta] = useState("15");

  const allowedSkills = Boolean(member?.canRead.includes("competences"));

  return (
    <div className="aime-canvas-bg px-4 py-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs tracking-[0.16em] text-[var(--text-muted)] uppercase">{ctx.name} · {ctx.readiness}</p>
        <h1 className="mt-1 text-3xl font-medium">{space.name}</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">{ctx.summary}</p>
        {ctx.compliance && <p className="mt-2 text-sm">{ctx.compliance}</p>}
        <p className="mt-3 text-xs text-[var(--text-muted)]">
          Instruments de ce contexte : {ctx.instruments.join(" · ")}. La flotte complète reste dans la capsule, sur demande.
        </p>
        <p className="mt-2 text-xs text-[var(--text-muted)]">
          Membre {member?.role ?? "—"} ({member?.personId}). Lecture : {member?.canRead.join(", ") || "aucune"}.
        </p>

        <section className="aime-surface mt-5 rounded-2xl p-4">
          <h2 className="text-sm font-medium">Documents autorisés</h2>
          {sharedDocs.length === 0 && <p className="mt-2 text-sm text-[var(--text-muted)]">Aucun document personnel n’est partagé avec cet espace.</p>}
          <ul className="mt-2 space-y-2 text-sm">
            {sharedDocs.map((d) => (
              <li key={d.id}>{d.title} — {d.text}</li>
            ))}
          </ul>
          {!allowedSkills && <p className="mt-3 text-xs">Les compétences de la personne ne sont pas lisibles ici.</p>}
          {allowedSkills && (
            <p className="mt-3 text-xs text-[var(--text-secondary)]">Compétences visibles : {person.skills.map((s) => s.label).join(", ")}.</p>
          )}
        </section>

        {space.contextId === "independant" && (
          <section className="aime-surface mt-4 rounded-2xl p-4">
            <h2 className="text-sm font-medium">Demande → devis préparé</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <Field label="Client" value={client} onChange={setClient} />
              <Field label="Besoin" value={need} onChange={setNeed} />
              <Field label="Heures" value={hours} onChange={setHours} />
              <Field label="Tarif €/h" value={rate} onChange={setRate} />
            </div>
            <button
              type="button"
              className="mt-3 min-h-11 rounded-full bg-[var(--text-primary)] px-4 text-sm text-[var(--canvas)]"
              onClick={() => {
                const outcome = quoteFromRequest({
                  client,
                  need,
                  hours: hours.trim() ? Number(hours) : null,
                  rateEur: rate.trim() ? Number(rate) : null,
                });
                setOut(outcome);
                if (outcome.draft) {
                  store.updateSpace({
                    ...space,
                    requests: [
                      {
                        id: `req-${Date.now()}`,
                        client,
                        need,
                        hours: hours.trim() ? Number(hours) : null,
                        rateEur: rate.trim() ? Number(rate) : null,
                        status: outcome.missing.length ? "brouillon" : "devis_prepare",
                      },
                      ...space.requests,
                    ],
                    facts: [
                      {
                        id: `fact-${Date.now()}`,
                        kind: "proposition",
                        text: outcome.draft,
                        source: "universal.quote_draft",
                        at: new Date().toISOString().slice(0, 10),
                      },
                      ...space.facts,
                    ],
                  });
                }
              }}
            >
              Préparer
            </button>
          </section>
        )}

        <section className="aime-surface mt-4 rounded-2xl p-4">
          <h2 className="text-sm font-medium">Planning</h2>
          <ul className="mt-2 text-sm">
            {space.blocks.map((b) => (
              <li key={b.id}>{b.label} · {fmt(b.startMinutes)} · dépend de {b.dependsOn.join(", ") || "rien"}</li>
            ))}
          </ul>
          <label className="mt-3 block text-xs text-[var(--text-muted)]">
            Retard en minutes sur le premier bloc
            <input className="aime-focus-field mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] px-3" value={delta} onChange={(e) => setDelta(e.target.value)} />
          </label>
          <button
            type="button"
            className="mt-2 min-h-11 rounded-full border border-[var(--border-strong)] px-4 text-sm"
            onClick={() => setOut(shiftBlocks(space.blocks, space.blocks[0]?.id ?? "", Number(delta) || 0))}
          >
            Simuler l’impact
          </button>
        </section>

        <section className="aime-surface mt-4 rounded-2xl p-4">
          <h2 className="text-sm font-medium">Document</h2>
          <textarea
            className="aime-focus-field mt-2 min-h-24 w-full rounded-xl border border-[var(--border-subtle)] p-3 text-sm"
            placeholder="Collez un texte. Aucun fichier ne quitte cet appareil."
            value={doc}
            onChange={(e) => setDoc(e.target.value)}
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="min-h-11 rounded-full border border-[var(--border-strong)] px-4 text-sm" onClick={() => setOut(classifyDocument(doc))}>
              Classer
            </button>
            <button type="button" className="min-h-11 rounded-full border border-[var(--border-strong)] px-4 text-sm" onClick={() => setOut(matchSkills(need || doc, person, allowedSkills))}>
              Relier aux compétences
            </button>
          </div>
        </section>

        {out && <Outcome outcome={out} />}

        {space.facts.length > 0 && (
          <section className="mt-4">
            <h2 className="text-sm font-medium">Mémoire collective de l’espace</h2>
            <ul className="mt-2 space-y-2 text-sm">
              {space.facts.map((f) => (
                <li key={f.id} className="border-b border-[var(--border-subtle)] pb-2">
                  <span className="text-xs text-[var(--text-muted)]">{f.kind} · {f.source}</span>
                  <p>{f.text}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

function Outcome({ outcome }: { outcome: JourneyOutcome }) {
  return (
    <section className="mt-4 rounded-2xl border border-[var(--border-subtle)] p-4" aria-live="polite">
      <p className="text-xs tracking-[0.14em] text-[var(--text-muted)] uppercase">{outcome.epistemic}</p>
      <h2 className="text-lg font-medium">{outcome.title}</h2>
      <ul className="mt-2 space-y-1 text-sm text-[var(--text-secondary)]">
        {outcome.steps.map((s) => (
          <li key={s.id}>{s.label} — {s.detail} <span className="font-mono text-[11px]">({s.source})</span></li>
        ))}
      </ul>
      {outcome.numbers.map((n) => (
        <p key={n.label} className="mt-2 text-sm">{n.label} : {n.value} · {n.formula}</p>
      ))}
      {outcome.missing.length > 0 && <p className="mt-2 text-sm">Il manque seulement : {outcome.missing.join(", ")}.</p>}
      {outcome.draft && <pre className="mt-3 whitespace-pre-wrap font-mono text-xs leading-relaxed">{outcome.draft}</pre>}
      {outcome.conflicts.map((c) => (
        <p key={c} className="mt-2 text-sm">{c}</p>
      ))}
    </section>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="text-xs text-[var(--text-muted)]">
      {label}
      <input className="aime-focus-field mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)]" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function fmt(mins: number): string {
  const m = ((mins % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}
