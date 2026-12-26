/**
 * AIME — Routage client minimal, sans dépendance externe
 * ================================================
 * Routes :
 *   /            — Landing publique (éditoriale)
 *   /application — L'application AIME 1.0
 *   *            — redirection vers /
 *
 * - Navigation par history.pushState (sans rechargement complet).
 * - Les clés localStorage de projets/formules/thème sont inchangées :
 *   la navigation ne compromet pas les données existantes.
 */
import { useEffect, useState, useCallback } from 'react';

export type AppRoute = '/' | '/application';

const ROUTES: readonly AppRoute[] = ['/', '/application'];

function normalizePath(pathname: string): AppRoute {
  const p = pathname.replace(/\/+$/, '') || '/';
  for (const r of ROUTES) {
    if (p === r) return r;
  }
  return '/';
}

export function getCurrentPath(): AppRoute {
  if (typeof window === 'undefined') return '/';
  return normalizePath(window.location.pathname);
}

export function usePathname(): AppRoute {
  const [path, setPath] = useState<AppRoute>(() => getCurrentPath());

  useEffect(() => {
    const sync = () => setPath(getCurrentPath());
    window.addEventListener('popstate', sync);
    window.addEventListener('aime:navigate', sync);
    // Legacy public paths resolve to the new unified experience.
    if (window.location.pathname !== '/' && getCurrentPath() === '/') {
      window.history.replaceState({}, '', '/');
    }
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('aime:navigate', sync);
    };
  }, []);

  return path;
}

export function navigate(to: AppRoute): void {
  if (typeof window === 'undefined') return;
  const target = ROUTES.includes(to) ? to : '/';
  if (window.location.pathname === target) return;
  window.history.pushState({}, '', target);
  window.dispatchEvent(new Event('aime:navigate'));
  // Scroll to top on navigation.
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
}
