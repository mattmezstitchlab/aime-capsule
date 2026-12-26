import { FAMILIES } from "@/os/universal/families";
import type { FamilyId } from "@/os/universal/types";

const MARK: Record<FamilyId, string> = {
  observer: "M12 5 v3 M12 16 v3 M5 12 H8 M16 12 h3 M12 9 a3 3 0 1 0 0.01 0",
  comprendre: "M8 14 c0-4 8-4 8 0 c0 2-1.5 3-4 3 s-4-1-4-3z M12 8 V6",
  rechercher: "M10 10 a3 3 0 1 0 .1 0 M13 13 l3 3",
  connecter: "M8 10 h3 M13 10 h3 M12 8 v8",
  organiser: "M7 8 h10 M7 12 h10 M7 16 h6",
  calculer: "M8 16 l3-8 h2 l3 8 M9.2 13 h5.6",
  anticiper: "M6 16 c2-6 10-6 12 0 M12 8 V6",
  simuler: "M7 12 h4 l2-4 2 8 2-4 h2",
  verifier: "M8 12 l3 3 5-6",
  executer: "M8 12 h8 M13 8 l4 4-4 4",
  creer: "M8 16 l8-8 M12 8 h4 v4",
  memoriser: "M8 7 h8 v10 H8 z M8 10 h8",
};

export function FleetRing({
  mobilized,
  active,
  onPick,
}: {
  mobilized: FamilyId[];
  active: FamilyId | null;
  onPick: (id: FamilyId) => void;
}) {
  const cx = 200;
  const cy = 200;
  const r = 148;
  return (
    <svg viewBox="0 0 400 400" className="mx-auto w-full max-w-[440px]" role="img" aria-label="Flotte reliée au plus">
      <circle cx={cx} cy={cy} r="168" fill="none" stroke="var(--border-strong)" strokeWidth="1" />
      {FAMILIES.map((f) => {
        const a = ((-90 + f.index * 30) * Math.PI) / 180;
        const x = cx + r * Math.cos(a);
        const y = cy + r * Math.sin(a);
        const on = mobilized.includes(f.id);
        if (!on) return null;
        return (
          <line
            key={`l-${f.id}`}
            x1={cx}
            y1={cy}
            x2={x}
            y2={y}
            stroke="var(--aime-oxide)"
            strokeWidth="1.4"
            strokeDasharray="3 4"
          />
        );
      })}
      <circle cx={cx} cy={cy} r="28" fill="var(--icon-bg)" stroke="var(--icon-stroke)" />
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize="16" fill="var(--text-primary)" fontFamily="Outfit, sans-serif">
        +
      </text>
      {FAMILIES.map((f) => {
        const a = ((-90 + f.index * 30) * Math.PI) / 180;
        const x = cx + r * Math.cos(a);
        const y = cy + r * Math.sin(a);
        const on = mobilized.includes(f.id);
        const picked = active === f.id;
        return (
          <g key={f.id} transform={`translate(${x} ${y})`} className="cursor-pointer" onClick={() => onPick(f.id)}>
            <circle r="22" fill="var(--icon-bg)" stroke={picked ? "var(--aime-oxide)" : on ? "var(--text-primary)" : "var(--border-strong)"} strokeWidth={picked ? 2.4 : 1.2} />
            <path d={MARK[f.id]} fill="none" stroke="var(--icon-stroke)" strokeWidth="1.4" strokeLinecap="round" transform="translate(-12 -12)" />
            <text y="36" textAnchor="middle" fontSize="9" fill="var(--text-secondary)" fontFamily="Outfit, sans-serif">
              {f.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
