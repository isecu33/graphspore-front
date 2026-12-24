import { useState } from 'react';
import { EmergencyContacts } from './EmergencyContacts';
import { savedEmergencyNumbers } from './savedNumbers';

/** The numbers of the last visit, for when the guide itself cannot be loaded. */
export function SavedEmergencyContacts() {
  const [numbers] = useState(savedEmergencyNumbers);
  return numbers && <EmergencyContacts numbers={numbers} />;
}
