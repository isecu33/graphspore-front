import { Select, Stack, Switch, Text } from '@mantine/core';
import { useCatalog } from '@/api';
import { EmergencyButton } from '@/features/emergency';
import { MediaCreditsButton } from '@/features/media';
import { OfflineCard } from '@/features/offline';
import { useSession } from '@/features/session';
import { LANGUAGES, useTranslation } from '@/i18n';
import { Sheet } from '@/ui';

export interface SettingsDrawerProps {
  opened: boolean;
  onClose: () => void;
}

const UNITS = ['cm', 'in'] as const;
const SWITCHES = ['latinFirst', 'askEverything', 'noKnife', 'noOvernight'] as const;

export function SettingsDrawer({ opened, onClose }: SettingsDrawerProps) {
  const { t } = useTranslation(['settings', 'common']);
  const { content } = useCatalog();
  const { settings, updateSettings, atHome, setAtHome, currentStep } = useSession();
  const hasStarted = currentStep?.kind !== 'start';
  return (
    <Sheet opened={opened} onClose={onClose} title={t('common:header.settings')} closeLabel={t('common:close')}>
      <Stack>
        <Select
          label={t('language')}
          value={settings.language}
          data={LANGUAGES.map((value) => ({ value, label: t(`languages.${value}`) }))}
          onChange={(language) => {
            if (language) updateSettings({ language });
          }}
        />
        <Select
          label={t('region')}
          value={settings.region}
          data={content.regions.map(({ id, name }) => ({ value: id, label: name }))}
          onChange={(region) => {
            if (region) updateSettings({ region });
          }}
        />
        <Select
          label={t('units')}
          value={settings.units}
          data={UNITS.map((value) => ({ value, label: t(`unit.${value}`) }))}
          onChange={(units) => {
            if (units) updateSettings({ units });
          }}
        />
        <div>
          {SWITCHES.map((name) => (
            <Switch
              key={name}
              label={t(`switch.${name}`)}
              description={name === 'noOvernight' ? t('noOvernightHelp') : undefined}
              checked={settings[name]}
              onChange={(event) => {
                updateSettings({ [name]: event.currentTarget.checked });
              }}
            />
          ))}
          {hasStarted && (
            <Switch
              label={t('atHome')}
              description={t('atHomeHelp')}
              checked={atHome}
              disabled={settings.noOvernight}
              onChange={(event) => {
                setAtHome(event.currentTarget.checked);
              }}
            />
          )}
        </div>
        {hasStarted && (
          <Text size="sm" c="dimmed">
            {t('keepsStep')}
          </Text>
        )}
        <OfflineCard variant="full" />
        <EmergencyButton fullWidth />
        <MediaCreditsButton fullWidth />
      </Stack>
    </Sheet>
  );
}
