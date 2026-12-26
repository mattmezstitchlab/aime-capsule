import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { listExampleTitles, runExample, type ExampleRun } from "@/os/universal/examples";

const TITLES = listExampleTitles();

export function DiscoverView() {
  const [run, setRun] = useState<ExampleRun | null>(null);
  const [busy, setBusy] = useState(false);

  const play = (id: string) => {
    setBusy(true);
    window.setTimeout(() => {
      setRun(runExample(id));
      setBusy(false);
    }, 16);
  };

  return (
    <div className="aime-canvas-bg">
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
        <div>
          <p className="text-xs tracking-[0.22em] text-[var(--text-muted)] uppercase">AIME® · Architecture Intelligente de la Mémoire Ensemble</p>
          <h1 className="mt-3 max-w-xl text-4xl leading-[1.15] font-medium text-[var(--text-primary)] sm:text-5xl">
            Une seule capsule.
            <span className="block">Tous vos projets.</span>
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-[var(--text-secondary)]">
            ME garde l’identité. AI range les capacités. CIRCLE + coordonne la flotte. Les espaces ne recopient personne : ils relient.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/capsule" className="aime-nav-btn !bg-[var(--text-primary)] !text-[var(--canvas)]">
              Ouvrir ma capsule
            </Link>
            <Link to="/espaces" className="aime-nav-btn">
              Voir les espaces
            </Link>
            <a className="aime-nav-btn" href="/living-product.html">
              Récit 3D
            </a>
          </div>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-[var(--text-muted)]">
            Le récit 3D est le prototype visuel d’origine (coque, rosace, couches éclatées). Les compétences qu’il compose ne s’exécutent pas toutes seules. Les vingt exemples ci-contre, eux, passent par les moteurs.
          </p>
        </div>
        <CapsuleMark />
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 lg:px-8" aria-labelledby="exemples">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 id="exemples" className="text-2xl font-medium text-[var(--text-primary)]">
              Vingt exemples, mêmes moteurs
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Les neuf premières formules viennent de la bibliothèque mariage. Le reste appelle Autopilot, le jumeau, la mémoire ou un calcul local. Rien n’est un gain de temps inventé.
            </p>
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <ol className="aime-surface max-h-[540px] space-y-1 overflow-auto rounded-2xl p-2">
            {TITLES.map((ex) => (
              <li key={ex.id}>
                <button
                  type="button"
                  className="flex min-h-11 w-full items-baseline gap-3 rounded-xl px-3 py-2 text-left hover:bg-[var(--surface-muted)]"
                  onClick={() => play(ex.id)}
                >
                  <span className="w-6 font-mono text-xs text-[var(--text-muted)]">{String(ex.index).padStart(2, "0")}</span>
                  <span>
                    <span className="block text-sm text-[var(--text-primary)]">{ex.title}</span>
                    <span className="block text-xs text-[var(--text-muted)]">{ex.keptFrom}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <article className="aime-surface rounded-2xl p-5" aria-live="polite">
            {!run && <p className="text-sm text-[var(--text-secondary)]">{busy ? "Calcul…" : "Choisissez un exemple. Le résultat affiché est celui du moteur, pas un texte figé."}</p>}
            {run && (
              <>
                <p className="text-xs tracking-[0.16em] text-[var(--text-muted)] uppercase">{run.epistemic} · {run.keptFrom}</p>
                <h3 className="mt-1 text-xl font-medium">{run.title}</h3>
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {run.lines.map((line) => (
                    <li key={line} className="border-b border-[var(--border-subtle)] pb-2">{line}</li>
                  ))}
                </ul>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                  <Metric k="Tâches du cycle" v={String(run.measure.tasksAutomated)} />
                  <Metric k="Ressaisies évitées" v={String(run.measure.reentriesAvoided)} />
                  <Metric k="Écarts signalés" v={String(run.measure.errorsDetected)} />
                  <Metric k="Décisions préparées" v={String(run.measure.decisionsPrepared)} />
                  <Metric k="Durée mesurée" v={`${run.measure.durationMs} ms`} />
                  <Metric k="Temps économisé" v="non affirmé" />
                </dl>
                <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">{run.measure.timeSavedNote}</p>
              </>
            )}
          </article>
        </div>
      </section>
    </div>
  );
}

function Metric({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-xl bg-[var(--surface-muted)] px-3 py-2">
      <dt className="text-xs text-[var(--text-muted)]">{k}</dt>
      <dd className="font-medium text-[var(--text-primary)]">{v}</dd>
    </div>
  );
}

function CapsuleMark() {
  return (
    <svg viewBox="0 0 420 280" className="w-full" role="img" aria-label="Trois cercles AI, plus, ME">
      <rect width="420" height="280" fill="none" />
      <circle cx="120" cy="140" r="78" fill="none" stroke="var(--text-primary)" strokeWidth="1.2" />
      <circle cx="300" cy="140" r="78" fill="none" stroke="var(--text-primary)" strokeWidth="1.2" />
      <circle cx="210" cy="140" r="34" fill="var(--canvas)" stroke="var(--aime-oxide)" strokeWidth="1.6" />
      <text x="120" y="146" textAnchor="middle" fill="var(--text-primary)" fontSize="22" fontFamily="Outfit, sans-serif">AI</text>
      <text x="300" y="146" textAnchor="middle" fill="var(--text-primary)" fontSize="22" fontFamily="Outfit, sans-serif">ME</text>
      <text x="210" y="148" textAnchor="middle" fill="var(--text-primary)" fontSize="22" fontFamily="Outfit, sans-serif">+</text>
      <text x="120" y="248" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontFamily="Outfit, sans-serif">Capacités</text>
      <text x="210" y="248" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontFamily="Outfit, sans-serif">Coordination</text>
      <text x="300" y="248" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontFamily="Outfit, sans-serif">Mémoire</text>
    </svg>
  );
}
