import { useDisclosure } from '@mantine/hooks';
import { Outlet } from 'react-router';
import { DroppedAnswersNotice, UndoNotice, useSession } from '@/features/session';
import { SettingsDrawer } from '@/features/settings';
import { AppFrame } from '@/ui';
import { AppHeader } from './AppHeader';
import { AppNavigation } from './AppNavigation';
import { ConnectionBanner } from './ConnectionBanner';

/** Header, navigation and settings around every screen. */
export function AppShell() {
  const [settingsOpened, settings] = useDisclosure(false);
  const { currentStep } = useSession();
  return (
    <>
      <AppFrame
        header={<AppHeader onOpenSettings={settings.open} />}
        navigation={currentStep?.kind === 'start' ? undefined : <AppNavigation />}
      >
        <ConnectionBanner />
        <DroppedAnswersNotice />
        <Outlet />
      </AppFrame>
      <UndoNotice />
      <SettingsDrawer opened={settingsOpened} onClose={settings.close} />
    </>
  );
}
