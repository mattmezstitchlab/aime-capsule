/**
 * Contrat de persistance de mission — adaptateurs
 * ===================================================
 * `BrowserLocalMissionPersistence` : localStorage (toujours disponible).
 * `D1MissionPersistence`          : adaptateur Cloudflare D1 (scaffolding).
 *
 * L'application fonctionne honnêtement avec le localStorage, même si aucun
 * Cloudflare n'est activé — c'est volontaire.
 */
import { MissionSpec } from './types';

export interface MissionPersistenceAdapter {
  readonly kind: string;
  readonly description: string;
  readonly available: boolean;
  loadMission(id: string): Promise<MissionSpec | null>;
  saveMission(spec: MissionSpec): Promise<void>;
  listMissions(projectId: string): Promise<MissionSpec[]>;
  appendEvent(missionId: string, eventId: string, payload: Record<string, unknown>): Promise<void>;
}

/* =====================================================================
 * Adaptateur localStorage — fonctionne sans Cloudflare.
 * ===================================================================== */

const STORAGE_PREFIX = 'aime-missions:';
const LOCAL_DELAY_MS = 0;

export class BrowserLocalMissionPersistence implements MissionPersistenceAdapter {
  readonly kind = 'browser-localstorage';
  readonly description =
    "Persistance locale (localStorage) — 100% hors-ligne, jamais envoyée à un serveur.";
  readonly available = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

  private readAll(): Record<string, MissionSpec> {
    if (!this.available) return {};
    try {
      const all: Record<string, MissionSpec> = {};
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (!key || !key.startsWith(STORAGE_PREFIX)) continue;
        const raw = window.localStorage.getItem(key);
        if (!raw) continue;
        try {
          all[key.slice(STORAGE_PREFIX.length)] = JSON.parse(raw) as MissionSpec;
        } catch {
          // ignore
        }
      }
      return all;
    } catch {
      return {};
    }
  }

  async loadMission(id: string): Promise<MissionSpec | null> {
    await this.wait();
    return this.readAll()[id] ?? null;
  }

  async saveMission(spec: MissionSpec): Promise<void> {
    await this.wait();
    if (!this.available) return;
    try {
      window.localStorage.setItem(`${STORAGE_PREFIX}${spec.id}`, JSON.stringify(spec));
    } catch {
      // Ignore quota errors — localStorage partagé avec projet.
    }
  }

  async listMissions(projectId: string): Promise<MissionSpec[]> {
    await this.wait();
    return Object.values(this.readAll()).filter((s) => s.projectId === projectId);
  }

  async appendEvent(missionId: string, eventId: string, payload: Record<string, unknown>): Promise<void> {
    await this.wait();
    const existing = await this.loadMission(missionId);
    if (!existing) return;
    // MissionSpec.events est de type string[] — on enregistre l'id de l'événement
    // et on conserve l'information utile pour l'adaptateur cloud via history.
    existing.events = [...(existing.events ?? []), eventId].slice(-50);
    const eventSummary =
      typeof payload?.message === 'string' && payload.message.length > 0
        ? payload.message.slice(0, 200)
        : `Événement ${eventId}`;
    existing.history = [
      {
        id: eventId,
        at: new Date().toISOString(),
        kind: 'updated' as const,
        note: eventSummary,
        origin: 'system' as const,
      },
      ...(existing.history ?? []),
    ].slice(0, 50);
    existing.updatedAt = new Date().toISOString();
    await this.saveMission(existing);
  }

  private wait(): Promise<void> {
    return LOCAL_DELAY_MS > 0 ? new Promise((r) => setTimeout(r, LOCAL_DELAY_MS)) : Promise.resolve();
  }
}

/* =====================================================================
 * Adaptateur D1 — scaffolding (non activé, aucune ressource créée).
 * ===================================================================== */

export interface D1MissionPersistenceEnv {
  AIMEv_DB?: {
    prepare(query: string): {
      bind(...values: unknown[]): {
        run<T = unknown>(): Promise<T>;
        all<T = unknown>(): Promise<{ results: T[] }>;
        first<T = unknown>(): Promise<T | null>;
      };
    };
  };
}

export class D1MissionPersistence implements MissionPersistenceAdapter {
  readonly kind = 'cloudflare-d1';
  readonly description = 'Adaptateur D1 (futur — aucune ressource créée tant que Cloudflare n’est pas activé).';
  readonly available = false;

  constructor(private readonly env: D1MissionPersistenceEnv = {}) {}

  private get db(): NonNullable<D1MissionPersistenceEnv['AIMEv_DB']> {
    const db = this.env.AIMEv_DB;
    if (!db) throw new Error('Adaptateur D1 non disponible — Cloudflare non activé.');
    return db;
  }

  async loadMission(id: string): Promise<MissionSpec | null> {
    const row = await this.db
      .prepare('SELECT spec_json FROM missions WHERE id = ?')
      .bind(id)
      .first<{ spec_json: string }>();
    if (!row?.spec_json) return null;
    return JSON.parse(row.spec_json) as MissionSpec;
  }

  async saveMission(spec: MissionSpec): Promise<void> {
    await this.db
      .prepare(
        `INSERT INTO missions (id, project_id, schema_version, status, spec_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET status = excluded.status, spec_json = excluded.spec_json, updated_at = excluded.updated_at`
      )
      .bind(
        spec.id,
        spec.projectId,
        spec.schemaVersion,
        spec.status,
        JSON.stringify(spec),
        spec.createdAt,
        new Date().toISOString()
      )
      .run();
  }

  async listMissions(projectId: string): Promise<MissionSpec[]> {
    const rows = await this.db
      .prepare('SELECT spec_json FROM missions WHERE project_id = ?')
      .bind(projectId)
      .all<{ spec_json: string }>();
    return (rows.results ?? []).map((r) => JSON.parse(r.spec_json) as MissionSpec);
  }

  async appendEvent(missionId: string, eventId: string, payload: Record<string, unknown>): Promise<void> {
    await this.db
      .prepare(
        `INSERT INTO mission_events (id, mission_id, idempotency_key, phase, message, simulated, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(idempotency_key) DO NOTHING`
      )
      .bind(
        String(eventId),
        missionId,
        String(payload.idempotencyKey ?? eventId),
        String(payload.phase ?? 'OBSERVER'),
        String(payload.message ?? ''),
        Boolean(payload.simulated ?? false) ? 1 : 0,
        new Date().toISOString()
      )
      .run();
  }
}

/* =====================================================================
 * Sélecteur d'adaptateur — n'importe quel ordre sans Cloudflare.
 * ===================================================================== */

export function createLocalPersistenceAdapter(): BrowserLocalMissionPersistence {
  return new BrowserLocalMissionPersistence();
}

export function createD1PersistenceAdapter(env: D1MissionPersistenceEnv = {}): D1MissionPersistence {
  return new D1MissionPersistence(env);
}
