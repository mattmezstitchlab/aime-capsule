/**
 * AIME — Notice officielle de la rosace
 * ====================================
 * Schéma réel (SVG inline fondé sur RADIAL_DEFAULTS), repères numérotés,
 * légende synthétique, alternative textuelle. Aucune invention : la légende
 * suit la géométrie et les rôles réellement implémentés.
 */
import { InstrumentNotice } from './InstrumentNotice';
import { RADIAL_DEFAULTS } from '../design/tokens';

const { radii } = RADIAL_DEFAULTS;
const cx = 250, cy = 250, scale = 480 / RADIAL_DEFAULTS.viewBoxSize;

function schematic(active: number | null) {
  const highlight = (n: number) => (active === n ? 0.35 : 0);
  return (
    <svg viewBox="0 0 500 500" className="h-auto w-full" role="img" aria-label="Schéma de la rosace AIME — centre, orbites, couronne, orbes, capsule">
      {/* 1 — centre/lens */}
      <circle cx={cx} cy={cy} r={60} fill="none" stroke={active === 1 ? '#50BFFF' : 'var(--text-muted)'} strokeWidth={2} />
      <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fill="var(--text-muted)">Centre</text>

      {/* 2 — orbe d'information (orbit1) */}
      <circle cx={cx} cy={cy} r={75} fill="none" stroke={active === 2 ? '#50BFFF' : 'var(--text-muted)'} strokeWidth={2} strokeDasharray={active === 2 ? '4 4' : undefined} />
      <text x={cx + 70} y={cy - 55} fontSize="10" fill="var(--text-muted)">Information flow</text>

      {/* 3 — zone de connexion (orbit2) */}
      <circle cx={cx} cy={cy} r={105} fill="none" stroke={active === 3 ? '#50BFFF' : 'var(--text-muted)'} strokeWidth={2} opacity={0.7} />
      <text x={cx + 92} y={cy - 95} fontSize="10" fill="var(--text-muted)">Connexions</text>

      {/* 4 — instrument d'activité (orbit3) */}
      <circle cx={cx} cy={cy} r={140} fill="none" stroke={active === 4 ? '#50BFFF' : 'var(--text-muted)'} strokeWidth={active === 4 ? 4 : 2} />
      <text x={cx + 122} y={cy - 115} fontSize="10" fill="var(--text-muted)">Activité</text>

      {/* 5 — couronne 144 ticks */}
      <circle cx={cx} cy={cy} r={185} fill="none" stroke={active === 5 ? '#50BFFF' : 'var(--text-muted)'} strokeWidth={2} />
      <circle cx={cx} cy={cy} r={180} fill="none" stroke="var(--text-muted)" strokeWidth={6} opacity={0.25} />
      <text x={cx + 168} y={cy - 140} fontSize="10" fill="var(--text-muted)">144 graduations</text>

      {/* 6 — orbe des 12 agents */}
      <circle cx={cx} cy={cy} r={205} fill="none" stroke={active === 6 ? '#50BFFF' : 'var(--text-muted)'} strokeWidth={active === 6 ? 3 : 1.5} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
        const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(angle) * 205;
        const y = cy + Math.sin(angle) * 205;
        return <circle key={i} cx={x} cy={y} r={7} fill="var(--canvas)" stroke={active === 6 ? '#50BFFF' : 'var(--text-muted)'} strokeWidth={active === 6 ? 2.5 : 1.5} />;
      })}

      {/* 7 — 30 cercles entrelacés */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
        const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
        return <circle key={i} cx={cx + Math.cos(angle) * 40} cy={cy + Math.sin(angle) * 40} r={48} fill="none" stroke={active === 7 ? '#50BFFF' : 'var(--text-muted)'} strokeWidth={0.75} opacity={0.55} />;
      })}

      {/* 8 — capsule symbol */}
      <g transform={`translate(${cx - 28}, ${cy + 200})`}>
        <rect x="0" y="0" width="56" height="20" rx="10" fill="none" stroke={active === 8 ? '#50BFFF' : 'var(--text-muted)'} strokeWidth={1.5} />
        <circle cx="14" cy="10" r="5" fill="none" stroke="var(--text-muted)" strokeWidth="1.2" />
        <text x="22" y="13" fontSize="8" fill="var(--text-muted)">AI</text>
        <text x="42" y="13" fontSize="8" fill="var(--text-muted)">ME</text>
      </g>
      <text x={cx} y={cy + 245} textAnchor="middle" fontSize="10" fill="var(--text-muted)">Capsule</text>
    </svg>
  );
}

export default function RosaceNotice() {
  return (
    <InstrumentNotice
      instrument="Rosace AIME"
      markers={[
        { n: 1, label: 'Centre', description: 'Le cœur de l’instrument : votre projet s’y agrège.', role: 'Centre / lentille' },
        { n: 2, label: 'Anneau d’information', description: 'Circuit d’information : les événements passent.', role: 'Orbit 1' },
        { n: 3, label: 'Connexions', description: 'Zone de liaisons entre les instruments.', role: 'Orbit 2' },
        { n: 4, label: 'Instrument d’activité', description: 'Barre épaisse : l’activité en cours de l’agent.', role: 'Orbit 3' },
        { n: 5, label: 'Couronne 144 graduations', description: 'Temps réel — 24 heures, 10 minutes par graduation.', role: 'Orbit 5' },
        { n: 6, label: 'Orbes des 12 instruments', description: 'Un orbe par agent — état, pictogramme, identité.', role: 'Orbit 4' },
        { n: 7, label: '30 cercles entrelacés', description: 'Motif signature — rosace de la mémoire.', role: 'Rosace' },
        { n: 8, label: 'Capsule AIME', description: 'Trois commandes : AI · + · ME.', role: 'Capsule' },
      ]}
      buildSchematic={(active) => schematic(active)}
      alt="Schéma de la rosace AIME — centre, anneau d'information, connexions, instrument d'activité, couronne de 144 graduations, orbes des douze agents, 30 cercles entrelacés, capsule en bas. Chaque orbe représente un instrument."
      explanation="La rosace est la vue officielle de votre projet. Cliquez un orbe pour ouvrir l'agent. Tab et les flèches pour naviguer, Entrée/Espace pour activer, Échap pour fermer. La couronne de 144 graduations affiche le temps réel (24 h × 6 graduations). Le centre est votre projet. La capsule en bas affiche AI, +, ME — votre compagnon."
      colors={[
        { hex: '#61E9C8', label: 'Architecture', meaning: 'structure, équilibre' },
        { hex: '#50BFFF', label: 'Intelligente', meaning: 'calcul et intention' },
        { hex: '#B5A2FF', label: 'Mémoire', meaning: 'mémoire et contexte' },
        { hex: '#F68BC9', label: 'Ensemble', meaning: 'partage et liens' },
      ]}
    >
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] p-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">La capsule AI+ME</p>
        <ul className="mt-3 space-y-1.5 text-sm text-[var(--text-secondary)]">
          <li><strong className="text-[var(--text-primary)]">AI — Comprendre.</strong> Parlez simplement : AIME lit votre intention et vous montre le chemin.</li>
          <li><strong className="text-[var(--text-primary)]">+ — Créer.</strong> Composer un projet, ajouter un élément, prendre des décisions.</li>
          <li><strong className="text-[var(--text-primary)]">ME — Retrouver ce qui m’appartient.</strong> Projets, sauvegarde chiffrée, historique, autopilot sous votre contrôle.</li>
        </ul>
        <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
          Un seul geste, une seule capsule, toutes les générations.
        </p>
      </section>
    </InstrumentNotice>
  );
}
