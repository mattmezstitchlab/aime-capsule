/**
 * AIME — Modèle documentaire partagé
 * =================================
 * Charte commune des documents AIME :
 *   A4 portrait/paysage · identité officielle · typographie & couleurs communes
 *   Grille et marges · titres · schémas vectoriels · repères et légendes
 *   Tableaux et indicateurs · en-tête / pied de page · pagination · date · version
 *   Distinction réel / estimation / simulation
 *
 * L'export PDF s'appuie sur la boîte de dialogue d'impression navigateur
 * (« Imprimer / Enregistrer en PDF »). Aucune génération de fichier côté serveur.
 */
import { ReactNode } from 'react';
import { FileDown, Printer } from 'lucide-react';

export interface DocMeta {
  /** Titre éditorial du document */
  title: string;
  /** Sous-titre éditorial ou descriptif */
  subtitle?: string;
  /** Références au Design System / version du socle */
  version: string;
  /** ISO date — date de rédaction */
  issuedAt: string;
  /** Auteur du document */
  author?: string;
}

export interface DocumentShellProps {
  meta: DocMeta;
  children: ReactNode;
  /** Portrait ou paysage — uniquement pour l'impression (le rendu écran reste autonome) */
  orientation?: 'portrait' | 'landscape';
}

/** Document AIME — en-tête / pied de page / pagination pour tous les documents. */
export function DocumentShell({ meta, children, orientation = 'portrait' }: DocumentShellProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="aime-document-shell min-h-[60vh] w-full bg-[var(--canvas)]">
      <div className="mx-auto flex max-w-5xl flex-col px-4 py-6 sm:px-6">
        {/* Barre d'action imprimable — uniquement sur écran */}
        <div className="mb-4 flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4 print:hidden">
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
            {meta.title} · v{meta.version}
          </p>
          <button
            type="button"
            onClick={handlePrint}
            className="aime-focus-ring inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-strong)] px-4 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--surface-muted)]"
            aria-label="Imprimer ou enregistrer ce document en PDF"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Imprimer / Enregistrer en PDF
          </button>
        </div>

        {/* Corps documentaire */}
        <article
          className={`aime-document mx-auto w-full ${orientation === 'landscape' ? 'aime-document--landscape' : ''}`}
          data-doc-orientation={orientation}
        >
          {/* En-tête documentaire */}
          <header className="border-b border-[var(--border-subtle)] pb-6">
            {/* Barre identité AIME */}
            <div aria-hidden="true" className="mb-4 h-[3px] w-24 rounded-full bg-gradient-to-r from-[#61E9C8] via-[#50BFFF] to-[#B5A2FF]" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--text-muted)]">
              AIME® — Document officiel
            </p>
            <h1 className="mt-3 text-3xl font-bold leading-tight text-[var(--text-primary)] sm:text-4xl">
              {meta.title}
            </h1>
            {meta.subtitle && (
              <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">{meta.subtitle}</p>
            )}
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2 text-xs sm:grid-cols-4">
              <div>
                <dt className="uppercase tracking-widest text-[var(--text-muted)]">Version</dt>
                <dd className="mt-0.5 font-medium text-[var(--text-primary)]">v{meta.version}</dd>
              </div>
              <div>
                <dt className="uppercase tracking-widest text-[var(--text-muted)]">Édité le</dt>
                <dd className="mt-0.5 font-medium text-[var(--text-primary)]">{meta.issuedAt}</dd>
              </div>
              <div>
                <dt className="uppercase tracking-widest text-[var(--text-muted)]">Auteur</dt>
                <dd className="mt-0.5 font-medium text-[var(--text-primary)]">{meta.author ?? 'AIME®'}</dd>
              </div>
              <div>
                <dt className="uppercase tracking-widest text-[var(--text-muted)]">Orientation</dt>
                <dd className="mt-0.5 font-medium text-[var(--text-primary)]">{orientation === 'landscape' ? 'Paysage' : 'Portrait'}</dd>
              </div>
            </dl>
          </header>

          {/* Corps */}
          <div className="py-6">{children}</div>

          {/* Pied de page documentaire */}
          <footer className="border-t border-[var(--border-subtle)] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
              <span>AIME® — Document officiel · Distinction réel / estimation / simulation</span>
              <span>Page 1</span>
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
}

/** Conteneur de figure documentaire — légende + schéma + repère. */
export function DocFigure({
  id,
  title,
  caption,
  children,
}: {
  id?: string;
  title: string;
  caption?: string;
  children: ReactNode;
}) {
  return (
    <figure id={id} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-4">
      <figcaption className="mb-3 flex items-baseline justify-between gap-3">
        <span className="text-sm font-semibold text-[var(--text-primary)]">{title}</span>
        {id && <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">{id}</span>}
      </figcaption>
      <div className="flex justify-center">{children}</div>
      {caption && (
        <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">{caption}</p>
      )}
    </figure>
  );
}

/** Bouton d'export imprimable pour notice. */
export function PrintButton({ label = 'Imprimer / Enregistrer en PDF' }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="aime-focus-ring inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-solid)] px-4 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--surface-muted)]"
    >
      <FileDown className="h-4 w-4" aria-hidden="true" />
      {label}
    </button>
  );
}
