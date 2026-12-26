import { Link } from "@tanstack/react-router";
import { CONTEXTS, contextById } from "@/os/universal/contexts";
import { useAimeStore } from "./store";

export function SpacesView() {
  const { data } = useAimeStore();
  const openIds = new Set(data.spaces.map((s) => s.contextId));
  return (
    <div className="aime-canvas-bg px-4 py-8 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-medium">Mes espaces</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
          {data.person.displayName} participe à plusieurs espaces. L’identité reste une. Les fiches ci-dessous ne contiennent pas de copie des documents personnels.
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {data.spaces.map((space) => {
            const ctx = contextById(space.contextId);
            return (
              <li key={space.id} className="aime-surface rounded-2xl p-4">
                <p className="text-xs tracking-[0.14em] text-[var(--text-muted)] uppercase">{ctx.name}</p>
                <h2 className="mt-1 text-xl font-medium">{space.name}</h2>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{ctx.summary}</p>
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  {space.simulated ? "Démonstration" : "Espace"} · membre {space.members.map((m) => m.role).join(", ")} · référence {space.members.map((m) => m.personId).join(", ")}
                </p>
                <Link to="/espaces/$spaceId" params={{ spaceId: space.id }} className="mt-3 inline-flex min-h-11 items-center text-sm underline">
                  Entrer
                </Link>
              </li>
            );
          })}
        </ul>
        <h2 className="mt-10 text-lg font-medium">Configurations préparées</h2>
        <p className="mt-1 max-w-2xl text-sm text-[var(--text-secondary)]">
          Même moteur, pas une autre application. Elles restent identifiées tant qu’une expertise ou une intégration manque. Aucune conformité n’est simulée.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CONTEXTS.filter((c) => !openIds.has(c.id) || c.readiness === "prepare").map((c) => (
            <li key={c.id} className="rounded-2xl border border-dashed border-[var(--border-strong)] p-4">
              <h3 className="text-sm font-medium">{c.name}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">{c.compliance ?? c.summary}</p>
              <p className="mt-2 text-xs">Instruments prévus : {c.instruments.join(", ")}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
