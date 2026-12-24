import type { OfflineState } from '@/api';
import { useTranslation } from '@/i18n';

const BYTES_PER_MB = 1_000_000;
const SMALL_MB = 10;

export function useSizes() {
  const { i18n } = useTranslation();
  const size = (bytes: number) => {
    const megabytes = bytes / BYTES_PER_MB;
    return new Intl.NumberFormat(i18n.language, {
      style: 'unit',
      unit: 'megabyte',
      maximumFractionDigits: megabytes < SMALL_MB ? 1 : 0,
    }).format(megabytes);
  };
  const date = (iso: string) => new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long' }).format(new Date(iso));
  return { size, date };
}

/** What a whole download weighs. */
export const weightOf = ({ data, thumbs, photos }: NonNullable<OfflineState['offer']>['bytes'], withLarge: boolean) =>
  data + thumbs + (withLarge ? photos : 0);
