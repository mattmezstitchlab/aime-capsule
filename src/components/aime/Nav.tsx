import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";

const THEME_KEY = "aime-theme";
const MOTION_KEY = "aime-reduced-motion";

const LINKS = [
  { to: "/", label: "Découvrir" },
  { to: "/capsule", label: "Ma capsule" },
  { to: "/espaces", label: "Mes espaces" },
] as const;

export function Nav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [reduced, setReduced] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const t = localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
      const m = localStorage.getItem(MOTION_KEY) === "true";
      setTheme(t);
      setReduced(m);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.dataset.reducedMotion = String(reduced);
    try {
      localStorage.setItem(THEME_KEY, theme);
      localStorage.setItem(MOTION_KEY, String(reduced));
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event("aime:preferences-change"));
  }, [theme, reduced]);

  return (
    <header className="relative z-40 shrink-0">
      <div className="aime-topbar">
        <Link to="/" className="brand" aria-label="AIME — accueil">
          <span className="logo">
            <span className="logo-dot" />
            AIME®
          </span>
          <span className="tagline">Une seule capsule</span>
        </Link>
        <nav aria-label="Navigation principale">
          {LINKS.map((l) => {
            const on = l.to === "/" ? path === "/" : path === l.to || path.startsWith(`${l.to}/`);
            return (
              <Link key={l.to} to={l.to} className="aime-nav-btn" aria-current={on ? "page" : undefined}>
                {l.label}
              </Link>
            );
          })}
          <button type="button" className="aime-nav-btn" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            Réglages
          </button>
        </nav>
      </div>
      {open && (
        <div className="aime-header-options" role="region" aria-label="Réglages">
          <button type="button" onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}>
            {theme === "dark" ? "Thème clair" : "Thème sombre"}
          </button>
          <button type="button" aria-pressed={reduced} onClick={() => setReduced((r) => !r)}>
            {reduced ? "Animations réduites" : "Réduire les animations"}
          </button>
        </div>
      )}
    </header>
  );
}

export function Shell({ children, lock }: { children: React.ReactNode; lock?: boolean }) {
  return (
    <div className={lock ? "flex h-dvh flex-col overflow-hidden" : "flex min-h-dvh flex-col"}>
      <Nav />
      <div className={lock ? "min-h-0 flex-1" : "flex-1"}>{children}</div>
    </div>
  );
}
