import { Navigate, Outlet, Route, Routes } from 'react-router';
import { CandidatesScreen } from '@/features/candidates';
import { GraphScreen } from '@/features/graph';
import { GuideScreen } from '@/features/guide';
import { SessionProvider, useSession } from '@/features/session';
import { StartScreen } from '@/features/start';
import { AppShell } from './AppShell';
import { CatalogGate } from './CatalogGate';
import { LoadingScreen } from './LoadingScreen';

/** The start screen is only for people without a mushroom in hand. Anyone else goes on where they were. */
function StartRoute() {
  return useSession().currentStep?.kind === 'start' ? <StartScreen /> : <Navigate to="/guide" replace />;
}

/** Before the first step there is nothing to show in the other screens. */
function StartedOnly() {
  return useSession().currentStep?.kind === 'start' ? <Navigate to="/" replace /> : <Outlet />;
}

/** After the last step the guide has nothing left to ask, and the candidates are the result. */
function GuideRoute() {
  const { currentStep, error } = useSession();
  if (currentStep?.kind === 'end') return <Navigate to="/candidates" replace />;
  // With an error the banner above says what to do.
  if (!currentStep) return error ? null : <LoadingScreen />;
  return <GuideScreen />;
}

export function AppRoutes() {
  return (
    <CatalogGate>
      <SessionProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<StartRoute />} />
            <Route element={<StartedOnly />}>
              <Route path="guide" element={<GuideRoute />} />
              <Route path="graph" element={<GraphScreen />} />
              <Route path="candidates" element={<CandidatesScreen />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </SessionProvider>
    </CatalogGate>
  );
}
