/**
 * AIME — Démonstration interactive (LANDING)
 * ==========================================
 * Composants concrets et honnêtes :
 *  - une intention affichée,
 *  - la composition affichée,
 *  - une modification de l'hypothèse (budget),
 *  - un récapitulatif : ce que vous avez demandé / AIME a proposé / vous avez choisi / ce qui a changé.
 *
 * Données 100% fictives et clairement qualifiées de SIMULATION.
 */
import { useMemo, useState } from 'react';
import { Sparkles, Check, X, ArrowRight } from 'lucide-react';

const DEMONSTRATION_INTENTION = 'Équiper 60 invités pour un repas à thème Laïque — sous 18 000 €';

interface DemoResult {
  asked: string;
  proposed: string;
  chosen: string;
  changed: string;
  simulated: boolean;
}

export function DemoSimulationSection() {
  const [budgetCap, setBudgetCap] = useState(18000);
  const [decided, setDecided] = useState<'tight' | 'confort' | null>(null);

  const result = useMemo<DemoResult>(() => {
    const cateringPerGuest = 120;
    const guests = 60;
    const foodCost = cateringPerGuest * guests;
    const venues = 3500;
    const florals = 1800;
    const total = foodCost + venues + florals;
    const overBudget = total > budgetCap;
    return {
      asked: DEMONSTRATION_INTENTION,
      proposed: overBudget
        ? `Réviser le traiteur à ${(cateringPerGuest - 10)} €/invité → économiser 600 €`
        : `Allouer ${budgetCap - total} € de marge`,
      chosen: overBudget
        ? 'Optimiser le traiteur (économie 600 €)'
        : 'Ajuster la marge et confirmer les places',
      changed: overBudget
        ? 'Cuisine modifiée simulément — rien n’est enregistré'
        : 'Plan jugé réalisable — vous restez maître',
      simulated: true,
    };
  }, [budgetCap]);

  return (
    <div className="mt-10 grid gap-5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-6 sm:p-8 lg:grid-cols-[1fr_1fr]">
      <div>
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#61E9C8]">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Ce que vous avez demandé
        </p>
        <p className="mt-3 text-lg font-semibold text-[var(--text-primary)]">
          « {DEMONSTRATION_INTENTION} »
        </p>
        <p className="mt-2 text-sm text-[var(--text-muted)]">Données fictives — démonstration, aucune donnée réelle.</p>

        <div className="mt-6">
          <label htmlFor="demo-budget" className="block text-sm font-medium text-[var(--text-secondary)]">
            Hypothèse budgétaire (fictive) : <span className="font-mono font-semibold text-[var(--text-primary)]">{budgetCap.toLocaleString('fr-FR')} €</span>
          </label>
          <input
            id="demo-budget"
            type="range"
            min={12000}
            max={25000}
            step={500}
            value={budgetCap}
            onChange={(e) => setBudgetCap(Number(e.target.value))}
            className="mt-3 w-full accent-[#50BFFF]"
            aria-label="Hypothèse budgétaire en euros"
          />
          <div className="mt-1 flex justify-between text-xs text-[var(--text-muted)]">
            <span>12 000 €</span><span>18 000 €</span><span>25 000 €</span>
          </div>
        </div>

        {decided === null ? (
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setDecided('tight')}
              className="aime-focus-ring inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[var(--border-strong)] px-5 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--surface-muted)]"
            >
              <Check className="h-4 w-4" aria-hidden="true" /> Optimiser
            </button>
            <button
              type="button"
              onClick={() => setDecided('confort')}
              className="aime-focus-ring inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[var(--border-strong)] px-5 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--surface-muted)]"
            >
              <X className="h-4 w-4" aria-hidden="true" /> Conserver
            </button>
          </div>
        ) : (
          <p className="mt-6 rounded-xl border border-[#61E9C8]/40 bg-[#61E9C8]/10 px-4 py-3 text-sm font-medium text-[#0E7C6B] dark:text-[#61E9C8]">
            {decided === 'tight'
              ? 'Choix retenu : optimiser le traiteur. Aucune donnée réelle n’est modifiée — c’est une simulation.'
              : 'Choix retenu : conserver le plan. Aucune donnée réelle n’est modifiée — c’est une simulation.'}
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--canvas)] p-5 sm:p-6">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#50BFFF]">
          Récapitulatif — ce que vous avez choisi
        </p>
        <dl className="mt-4 space-y-3 text-sm">
          <div>
            <dt className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Ce que vous avez demandé</dt>
            <dd className="mt-1 font-medium text-[var(--text-primary)]">{result.asked}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-[var(--text-muted)]">AIME a proposé</dt>
            <dd className="mt-1 text-[var(--text-secondary)]">{result.proposed}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Vous avez choisi</dt>
            <dd className="mt-1 text-[var(--text-primary)]">
              {decided === null ? 'En attente — choisissez ci-contre' : result.chosen}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Ce qui a changé</dt>
            <dd className="mt-1 text-[var(--text-secondary)]">
              {decided === null ? 'Aucun changement — pas encore choisi' : result.changed}
            </dd>
          </div>
        </dl>
        <p className="mt-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 py-2 text-xs font-medium text-[var(--text-muted)]">
          ⚠️ Simulation — aucune donnée réelle, aucune persistance.
        </p>
        <button
          type="button"
          onClick={() => {
            window.location.href = '/application';
          }}
          className="aime-focus-ring mt-5 inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[var(--text-primary)] px-5 text-sm font-semibold text-[var(--surface-solid)] transition hover:opacity-90"
        >
          Ouvrir dans l'application
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default DemoSimulationSection;
