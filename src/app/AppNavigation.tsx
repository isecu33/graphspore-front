import { IconBinaryTree2, IconListCheck, IconRoute } from '@tabler/icons-react';
import { useLocation } from 'react-router';
import { useSession, type Tab } from '@/features/session';
import { useTranslation } from '@/i18n';
import { BottomNav } from '@/ui';

const TABS = [
  { id: 'guide', Icon: IconRoute },
  { id: 'graph', Icon: IconBinaryTree2 },
  { id: 'candidates', Icon: IconListCheck },
] as const satisfies { id: Tab; Icon: typeof IconRoute }[];
const ICON_SIZE = 22;

export function AppNavigation() {
  const { t } = useTranslation();
  const { openTab } = useSession();
  const { pathname } = useLocation();
  return (
    <BottomNav
      aria-label={t('nav.label')}
      value={TABS.find(({ id }) => pathname === `/${id}`)?.id ?? null}
      onChange={(id) => {
        openTab(id as Tab);
      }}
      items={TABS.map(({ id, Icon }) => ({ id, label: t(`nav.${id}`), icon: <Icon size={ICON_SIZE} aria-hidden /> }))}
    />
  );
}
