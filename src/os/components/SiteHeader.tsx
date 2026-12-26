/**
 * AIME — Header commun
 * ======================
 * Identité AIME, navigation contextuelle, aide et accessibilité.
 * Identique sur tous les écrans ; le thème et la taille du texte
 * sont stockés localement (sans compte) et partagés avec l'application.
 */
import { useEffect, useState } from 'react';
import '../shared-navigation.css';
import { AppRoute, navigate } from '../router';

const THEME_KEY = 'aime-theme';
const FONT_SCALE_KEY = 'aime-font-scale';
const REDUCED_MOTION_KEY = 'aime-reduced-motion';
const FONT_SCALE_STEPS = [1, 1.125, 1.25, 1.4] as const;
const FONT_SCALE_LABELS = ['Normal', 'Agrandi', 'Grand', 'Très grand'] as const;

function getStored(key: string, fallback: string): string {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function SiteHeader({ currentRoute }: { currentRoute: AppRoute }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    getStored(THEME_KEY, 'light') === 'dark' ? 'dark' : 'light'
  );
  const [fontScaleIdx, setFontScaleIdx] = useState<number>(() => {
    const raw = getStored(FONT_SCALE_KEY, '1');
    const n = Number(raw);
    return Number.isFinite(n) && n >= 1 && n <= FONT_SCALE_STEPS.length ? n - 1 : 0;
  });
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => getStored(REDUCED_MOTION_KEY, 'false') === 'true');
  const [settings, setSettings] = useState(false);

  // Sync body class + data attribute — shared with the application's own toggle.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
    root.setAttribute('data-font-scale', String(fontScaleIdx + 1));
    root.setAttribute('data-reduced-motion', String(reducedMotion));
    try {
      localStorage.setItem(FONT_SCALE_KEY, String(fontScaleIdx + 1));
      localStorage.setItem(REDUCED_MOTION_KEY, String(reducedMotion));
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event('aime:preferences-change'));
  }, [theme, fontScaleIdx, reducedMotion]);

  const nextFontScale = () => setFontScaleIdx((i) => (i + 1) % FONT_SCALE_STEPS.length);

  return (
    <header className="relative z-40 shrink-0">
      <div className="aime-topbar">
        <a className="brand" href="/" aria-label="AIME — accueil">
          <span className="logo"><span className="logo-dot" />AIME®</span>
          <span className="tagline">L’intelligence et vous. Ensemble.</span>
        </a>
        <nav aria-label="Navigation principale">
          <button type="button" className="aime-nav-btn" onClick={() => navigate('/')} aria-current={currentRoute === '/' ? 'page' : undefined}>Découvrir</button>
          <a className="aime-nav-btn" href="/?studio=1">Studio</a>
          <button type="button" className="aime-nav-btn" onClick={() => navigate('/application')} aria-current={currentRoute === '/application' ? 'page' : undefined}>Mon mariage</button>
          <button type="button" className="aime-nav-btn" aria-expanded={settings} onClick={() => setSettings(v => !v)}>Réglages</button>
        </nav>
      </div>
      {settings && <div className="aime-header-options" role="region" aria-label="Réglages">
        <button type="button" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'}</button>
        <button type="button" onClick={nextFontScale}>Taille du texte : {FONT_SCALE_LABELS[fontScaleIdx]}</button>
        <button type="button" aria-pressed={reducedMotion} onClick={() => setReducedMotion(r => !r)}>{reducedMotion ? 'Réduction des animations : oui' : 'Réduire les animations'}</button>
      </div>}
    </header>
  );
}
