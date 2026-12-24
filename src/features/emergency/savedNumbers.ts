import type { Content } from '@/api';
import type { EmergencyNumbers } from './EmergencyContacts';

const STORAGE_KEY = 'graphspore.emergency';

/** Kept from every visit, so that the numbers are there without a connection and without a downloaded guide. */
export function saveEmergencyNumbers({ emergency, regions }: Content): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ emergency, regions }));
  } catch {
    // Full or blocked storage only costs the saved copy.
  }
}

export function savedEmergencyNumbers(): EmergencyNumbers | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<EmergencyNumbers> | null;
    if (!Array.isArray(saved?.emergency) || !Array.isArray(saved.regions)) return null;
    return { emergency: saved.emergency, regions: saved.regions };
  } catch {
    return null;
  }
}
