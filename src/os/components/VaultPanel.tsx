import { useRef, useState } from 'react';
import { FileLock2, FileUp, FileDown, ShieldCheck } from 'lucide-react';
import { exportProjectVault, importProjectVault } from '../services/aimeVault';
import { WeddingProjectRecord } from '../engine/projectFactory';

interface VaultPanelProps {
  project: WeddingProjectRecord | null;
  onExport: (vaultJson: string, projectName: string) => void;
  onImport: (imported: WeddingProjectRecord) => void;
  onFeedback: (message: string | null) => void;
}

/**
 * AIME — Mémoire portable (.aime).
 * Export : projet actuel chiffré en AES-GCM (PBKDF2) avec mot de passe.
 * Import : fichier .aime lu puis déchiffré et validé. Jamais déposé par défaut :
 * l'utilisateur contrôle le nom et le contenu du fichier.
 */
export function VaultPanel({ project, onExport, onImport, onFeedback }: VaultPanelProps) {
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState<'export' | 'import' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExport = async () => {
    if (!project) return;
    setError(null);
    setPending('export');
    setTimeout(() => {
      Promise.resolve()
        .then(() => exportProjectVault(project, password))
        .then((vaultJson) => {
          onExport(vaultJson, project.name);
          onFeedback(`Archive chiffrée exportée — ${project.name}`);
          setPassword('');
        })
        .catch((err) => {
          setError(err instanceof Error ? err.message : 'Échec de l’export.');
          onFeedback(null);
        })
        .finally(() => setPending(null));
    }, 0);
  };

  const handleImportFile = async (file: File) => {
    setError(null);
    setPending('import');
    try {
      const raw = await file.text();
      const imported = await importProjectVault(raw, password);
      onImport(imported);
      onFeedback(`Archive restaurée : ${imported.name}`);
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec de l’import.');
      onFeedback(null);
    } finally {
      setPending(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <section
      aria-label="Ma sauvegarde .aime"
      className="border-t border-[var(--border-subtle)] pt-3 space-y-2"
    >
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-[#0E7C6B] dark:text-[#61E9C8]" aria-hidden="true" />
        <p className="text-[11px] font-semibold text-[var(--text-muted)]">Ma sauvegarde (.aime)</p>
      </div>
      <p className="text-[11px] leading-snug text-[var(--text-muted)]">
        Un seul projet = une archive chiffrée (PBKDF2 + AES-GCM). Aucun secret technique n’est jamais exporté.
      </p>
      <div className="space-y-2">
        <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
          Mot de passe (8 caractères minimum)
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="aime-focus-field mt-1 min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleExport}
            disabled={!project || password.length < 8 || pending !== null}
            className="aime-focus-ring inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[var(--text-primary)] px-3 text-xs font-semibold text-[var(--surface-solid)] transition hover:opacity-90 disabled:opacity-40"
          >
            <FileDown className="h-4 w-4" /> Exporter .aime
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={password.length < 8 || pending !== null}
            className="aime-focus-ring inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:opacity-90 disabled:opacity-40"
          >
            <FileUp className="h-4 w-4" /> Restaurer
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".aime,application/json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleImportFile(file);
          }}
        />

        {error && (
          <p role="alert" className="rounded-lg border border-[#DC3545]/40 bg-[#DC3545]/10 px-3 py-2 text-[11px] font-medium text-[#DC3545] dark:text-[#FB7185]">
            {error}
          </p>
        )}

        <p className="text-[10px] leading-snug text-[var(--text-muted)]">
          <FileLock2 className="mr-1 inline h-3 w-3 align-[-2px]" aria-hidden="true" />
          Chargement local uniquement — jamais envoyé à un serveur.
        </p>
      </div>
    </section>
  );
}
