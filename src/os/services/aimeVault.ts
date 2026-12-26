/**
 * AIME — Mémoire portable chiffrée (.aime)
 * =======================================
 * Format versionné (1.0.0) — un projet = un .aime.
 * - Dérivation de clé PBKDF2-SHA256 (600 000 itérations)
 * - Chiffrement AES-GCM-256 (nonce aléatoire par export)
 * - Payload JSON décrypté puis validé avant restauration
 * - Migration entre versions et isolation stricte par projet
 * - Aucune donnée privée n'est exportée (pas de secrets techniques)
 */
import { WeddingProjectRecord } from '../engine/projectFactory';

export const VAULT_FORMAT = 'aime-vault';
export const VAULT_VERSION = 1;
export const VAULT_ITERATIONS = 600_000;
export const VAULT_SALT_BYTES = 16;
export const VAULT_IV_BYTES = 12;
export const VAULT_KEY_BITS = 256;

export interface AimeVaultHeader {
  format: typeof VAULT_FORMAT;
  version: number;
  createdAt: string;
  kdf: { name: 'PBKDF2'; hash: 'SHA-256'; iterations: number; saltHex: string };
  cipher: { name: 'AES-GCM'; ivHex: string };
  projectId: string;
  projectName: string;
}

export interface AimeVaultEnvelope {
  format: typeof VAULT_FORMAT;
  version: number;
  createdAt: string;
  kdf: { name: 'PBKDF2'; hash: 'SHA-256'; iterations: number; saltHex: string };
  cipher: { name: 'AES-GCM'; ivHex: string };
  projectId: string;
  projectName: string;
  payload: string; // base64 de la note chiffrée JSON
}

export interface VaultInspection {
  format: string;
  version: number;
  createdAt: string;
  projectId: string;
  projectName: string;
  kdfIterations: number;
  payloadBytes: number;
}

export interface AimeVaultMigration {
  from: number;
  to: number;
  apply: (payload: any) => any;
}

/* =====================================================================
 * Utilitaires hex.
 * ===================================================================== */
function bytesToHex(bytes: Uint8Array<ArrayBufferLike>): string {
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  if (hex.length % 2 !== 0 || /[^0-9a-fA-F]/.test(hex)) {
    throw new Error('Hex invalide.');
  }
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function utf8ToString(bytes: Uint8Array<ArrayBufferLike>): string {
  return new TextDecoder().decode(bytes);
}

function stringToBytes(s: string): Uint8Array<ArrayBuffer> {
  return new TextEncoder().encode(s);
}

function bytesToBase64(bytes: Uint8Array<ArrayBufferLike>): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

/* =====================================================================
 * Crypto (WebCrypto — navigateur et Node 19+)
 * ===================================================================== */

function getCrypto(): Crypto {
  const c = globalThis.crypto;
  if (!c?.subtle) throw new Error('WebCrypto indisponible dans cet environnement.');
  return c;
}

async function deriveKey(password: string, saltHex: string, iterations: number): Promise<CryptoKey> {
  const c = getCrypto();
  const saltBytes = hexToBytes(saltHex);
  // WebCrypto accepts any ArrayBuffer-backed view
  const passwordKey = await c.subtle.importKey('raw', stringToBytes(password), 'PBKDF2', false, ['deriveKey']);
  return c.subtle.deriveKey(
    { name: 'PBKDF2', salt: saltBytes as BufferSource, iterations, hash: 'SHA-256' },
    passwordKey,
    { name: 'AES-GCM', length: VAULT_KEY_BITS },
    false,
    ['encrypt', 'decrypt']
  );
}

/* =====================================================================
 * Sérialisation interne (payload de projet)
 * ===================================================================== */

interface VaultProjectPayload {
  schema: 'aime-vault-payload';
  version: number;
  project: WeddingProjectRecord;
}

function stripSecrets(project: WeddingProjectRecord): WeddingProjectRecord {
  // Ne jamais exporter de secrets techniques dans une mémoire portable.
  return JSON.parse(
    JSON.stringify(project, (key, value) => {
      if (/key|token|secret|password|credential/i.test(String(key))) return undefined;
      return value;
    })
  ) as WeddingProjectRecord;
}

function validateProjectRecord(p: any): void {
  if (typeof p !== 'object' || p === null) throw new Error('Projet illisible dans la mémoire portable.');
  if (typeof p.id !== 'string' || p.id.length === 0) throw new Error('Projet sans identifiant valide.');
  if (typeof p.name !== 'string' || p.name.length === 0) throw new Error('Projet sans nom valide.');
  if (!p.snapshot || typeof p.snapshot !== 'object') throw new Error('Projet sans snapshot valide.');
  const w = p.snapshot.wedding;
  if (!w || typeof w !== 'object') throw new Error('Snapshot sans données de mariage valide.');
  if (!w.profile || typeof w.profile !== 'object') throw new Error('Profil de mariage manquant.');
  if (!Array.isArray(w.timeline) || !Array.isArray(w.guests) || !Array.isArray(w.tables) || !Array.isArray(w.budget)) {
    throw new Error('Snapshot incohérent (tableaux manquants).');
  }
  if (!Array.isArray(w.vendors) || !Array.isArray(w.contracts) || !Array.isArray(w.contributions)) {
    throw new Error('Snapshot incohérent (prestataires/contrats/contributions manquants).');
  }
}

/* =====================================================================
 * Migrations (de version précédente à VAULT_VERSION)
 * ===================================================================== */

const MIGRATIONS: Record<number, (payload: any) => any> = {
  // Aucune migration v0 -> v1 officielle n'existe à ce jour.
  // L'ancrage du mécanisme de migration est testé sur un scénario synthétique.
  0: (payload) => ({
    ...payload,
    schema: 'aime-vault-payload',
    version: 1,
    project: payload.project ?? {
      id: 'migrated',
      name: 'Projet migré',
      isDemo: false,
      createdAt: new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString().slice(0, 10),
      missingFields: [],
      preferences: '',
      snapshot: payload.snapshot,
      formulas: payload.formulas ?? [],
    },
  }),
};

function migratePayload(payload: any): VaultProjectPayload {
  if (!payload || typeof payload !== 'object') throw new Error('Payload illisible.');
  let current = payload;
  const version = Number(current.version ?? 0);
  if (version === VAULT_VERSION) {
    return current as VaultProjectPayload;
  }
  const migrate = MIGRATIONS[version];
  if (!migrate) {
    throw new Error(`Version de mémoire ${version} non supportée (attendu ${VAULT_VERSION}).`);
  }
  const next = migrate(current);
  if (Number(next.version) !== VAULT_VERSION) {
    throw new Error(`Migration interrompue : version incohérente ${next.version}.`);
  }
  return next as VaultProjectPayload;
}

/* =====================================================================
 * API publique
 * ===================================================================== */

export async function exportProjectVault(
  project: WeddingProjectRecord,
  password: string
): Promise<string> {
  if (typeof password !== 'string' || password.length < 8) {
    throw new Error('Mot de passe trop faible (8 caractères minimum).');
  }
  const safe = stripSecrets(project);
  validateProjectRecord(safe);

  const c = getCrypto();
  const saltBytes = c.getRandomValues(new Uint8Array(VAULT_SALT_BYTES));
  const ivBytes = c.getRandomValues(new Uint8Array(VAULT_IV_BYTES));
  const saltHex = bytesToHex(saltBytes);
  const ivHex = bytesToHex(ivBytes);

  const payload: VaultProjectPayload = {
    schema: 'aime-vault-payload',
    version: VAULT_VERSION,
    project: safe,
  };
  const payloadBytes = stringToBytes(JSON.stringify(payload));

  const key = await deriveKey(password, saltHex, VAULT_ITERATIONS);
  const ciphertext = await c.subtle.encrypt({ name: 'AES-GCM', iv: ivBytes as BufferSource }, key, payloadBytes as BufferSource);

  const envelope: AimeVaultEnvelope = {
    format: VAULT_FORMAT,
    version: VAULT_VERSION,
    createdAt: new Date().toISOString(),
    kdf: { name: 'PBKDF2', hash: 'SHA-256', iterations: VAULT_ITERATIONS, saltHex },
    cipher: { name: 'AES-GCM', ivHex },
    projectId: safe.id,
    projectName: safe.name,
    payload: bytesToBase64(new Uint8Array(ciphertext)),
  };
  return JSON.stringify(envelope, null, 2);
}

export function inspectVault(raw: string): VaultInspection {
  let parsed: any;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Archive .aime illisible (JSON invalide).');
  }
  if (parsed === null || typeof parsed !== 'object') throw new Error('Archive .aime invalide.');
  if (parsed.format !== VAULT_FORMAT) throw new Error('Archive .aime : format inconnu.');
  if (typeof parsed.version !== 'number') throw new Error('Archive .aime : version manquante.');
  if (!parsed.kdf || parsed.kdf.name !== 'PBKDF2' || parsed.kdf.hash !== 'SHA-256') {
    throw new Error('Archive .aime : KDF inconnu.');
  }
  if (!parsed.cipher || parsed.cipher.name !== 'AES-GCM') throw new Error('Archive .aime : chiffrement inconnu.');
  if (typeof parsed.projectId !== 'string' || !parsed.projectId) throw new Error('Archive .aime : projectId manquant.');
  let payloadBytes = 0;
  try {
    payloadBytes = base64ToBytes(String(parsed.payload ?? '')).length;
  } catch {
    throw new Error('Archive .aime : payload illisible.');
  }
  return {
    format: String(parsed.format),
    version: Number(parsed.version),
    createdAt: String(parsed.createdAt ?? ''),
    projectId: parsed.projectId,
    projectName: String(parsed.projectName ?? ''),
    kdfIterations: Number(parsed.kdf.iterations ?? 0),
    payloadBytes,
  };
}

export async function importProjectVault(raw: string, password: string): Promise<WeddingProjectRecord> {
  if (typeof password !== 'string' || password.length === 0) {
    throw new Error('Mot de passe manquant.');
  }
  let envelope: any;
  try {
    envelope = JSON.parse(raw);
  } catch {
    throw new Error('Archive .aime illisible (JSON invalide).');
  }
  if (envelope === null || typeof envelope !== 'object') throw new Error('Archive .aime invalide.');
  if (envelope.format !== VAULT_FORMAT) throw new Error('Archive .aime : format inconnu.');
  if (typeof envelope.version !== 'number') throw new Error('Archive .aime : version manquante.');
  if (!envelope.kdf || envelope.kdf.name !== 'PBKDF2' || envelope.kdf.hash !== 'SHA-256') {
    throw new Error('Archive .aime : KDF inconnu.');
  }
  if (!envelope.cipher || envelope.cipher.name !== 'AES-GCM') {
    throw new Error('Archive .aime : chiffrement inconnu.');
  }

  const iter = Number(envelope.kdf.iterations ?? 0);
  if (!Number.isFinite(iter) || iter < 100_000) {
    throw new Error('Archive .aime : force de dérivation trop faible.');
  }

  const saltHex = String(envelope.kdf.saltHex ?? '');
  const ivHex = String(envelope.cipher.ivHex ?? '');
  if (saltHex.length < 32) throw new Error('Archive .aime : sel invalide.');
  if (ivHex.length !== VAULT_IV_BYTES * 2) throw new Error('Archive .aime : nonce invalide.');

  const c = getCrypto();
  const key = await deriveKey(password, saltHex, iter);

  const payloadRaw = String(envelope.payload ?? '');
  if (payloadRaw.length === 0) {
    throw new Error('Archive .aime : payload manquant (archive corrompue).');
  }
  let ciphertext: Uint8Array<ArrayBuffer>;
  try {
    ciphertext = base64ToBytes(payloadRaw);
  } catch {
    throw new Error('Archive .aime : payload illisible.');
  }
  if (ciphertext.length < 1) {
    throw new Error('Archive .aime : payload illisible.');
  }

  let plaintextBytes: Uint8Array;
  try {
    const plain = await c.subtle.decrypt(
      { name: 'AES-GCM', iv: hexToBytes(ivHex) as BufferSource },
      key,
      ciphertext as BufferSource
    );
    plaintextBytes = new Uint8Array(plain);
  } catch {
    // Tag d'authentification invalide = mot de passe faux OU archive corrompue.
    throw new Error('Archive .aime illisible : mot de passe incorrect ou archive corrompue.');
  }

  let payload: any;
  try {
    payload = JSON.parse(utf8ToString(plaintextBytes));
  } catch {
    throw new Error('Archive .aime : contenu déchiffré illisible.');
  }

  const migrated = migratePayload(payload);
  if (migrated.schema !== 'aime-vault-payload') throw new Error('Payload .aime inconnu.');
  validateProjectRecord(migrated.project);
  if (migrated.project.id !== envelope.projectId) {
    throw new Error('Archive .aime : incohérence d’identifiant de projet.');
  }
  return migrated.project;
}
