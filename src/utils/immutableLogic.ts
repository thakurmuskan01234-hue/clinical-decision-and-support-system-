import { Visit } from '../types';

export function appendImmutableRecord(existingHistory: Visit[], newVisit: Visit): Visit[] {
  // Returns a new array with the new visit appended
  // Ensuring no existing records are mutated or deleted
  return [...existingHistory, newVisit];
}
