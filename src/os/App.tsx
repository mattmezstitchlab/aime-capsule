import { lazy, Suspense } from 'react';
import { usePathname } from './router';
import { SiteHeader } from './components/SiteHeader';
import Landing from './pages/Landing';

const Application = lazy(() => import('./application/Application'));

export default function App() {
  const path = usePathname();
  // The immersive product has its own controls and scroll container.
  // Keep the existing application on its original path and origin.
  if (path !== '/application') return <Landing />;
  return (
    <div className="flex h-dvh overflow-hidden flex-col bg-[var(--canvas)] text-[var(--text-primary)] aime-application-shell">
      <SiteHeader currentRoute={path} />
      <Suspense fallback={<div className="flex flex-1 items-center justify-center">Chargement…</div>}>
        <main className="flex min-h-0 flex-1"><Application /></main>
      </Suspense>
    </div>
  );
}
