import { load, save, KEYS } from './storageService.js';
import { DEFAULT_WEIGHTS, DEFAULT_RULES } from './fitnessService.js';

export const DEFAULT_SETTINGS = { hari: 5, bobot: { ...DEFAULT_WEIGHTS }, aturan: { ...DEFAULT_RULES } };
export function getSettings() {
  const s = load(KEYS.settings, {}) || {};
  return { hari: s.hari ?? 5, bobot: { ...DEFAULT_WEIGHTS, ...s.bobot }, aturan: { ...DEFAULT_RULES, ...s.aturan } };
}
export const saveSettings = (s) => save(KEYS.settings, s);
