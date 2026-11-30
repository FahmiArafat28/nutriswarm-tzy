import { useState, useCallback } from 'react';
import { loadOrSeed, save } from '../services/storageService.js';
// State array yang otomatis tersimpan di LocalStorage (diisi data demo saat pertama kali).
export function useStored(key, demo) {
  const [value, setValue] = useState(() => loadOrSeed(key, demo));
  const set = useCallback((next) => { setValue(next); save(key, next); }, [key]);
  return [value, set];
}
