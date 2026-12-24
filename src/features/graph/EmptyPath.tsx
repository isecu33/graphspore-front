import { Alert } from '@mantine/core';
import type { Identification } from '@/api';
import { resultState } from '@/features/results';
import { useTranslation } from '@/i18n';

/** Says why the path ends without candidates. */
export function EmptyPath({ identification }: { identification: Identification }) {
  const { t } = useTranslation('graph');
  const state = resultState(identification);
  if (state === 'some') return null;
  return <Alert title={t(`empty.${state}.title`)}>{t(`empty.${state}.text`)}</Alert>;
}
