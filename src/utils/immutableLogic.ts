import { Visit } from '../types';

export function appendImmutableRecord(existingHistory: Visit[], newVisit: Visit): Visit[] {
  // Returns a new array with the new visit appended
  // Ensuring no existing records are mutated or deleted
  if (newVisit.type === 'correction' && !newVisit.previous_entry_id) {
    throw new Error('Correction Visit must contain a previous_entry_id');
  }
  return [...existingHistory, newVisit];
}
