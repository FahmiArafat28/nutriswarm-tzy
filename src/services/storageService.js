const PREFIX = 'nutriswarm:v2:'; // v2: kandidat menu demo bertambah jadi 30
export const KEYS = { foods: 'foods', profiles: 'profiles', menus: 'menus', history: 'history', settings: 'settings' };

export function load(key, fallback = []) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
export function save(key, value) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
  catch { return false; }
}
// Ambil data; bila belum ada, isi dengan data demo (hanya sekali).
export function loadOrSeed(key, demo) {
  if (localStorage.getItem(PREFIX + key) === null) save(key, demo);
  return load(key, demo);
}
export function clearAll() {
  Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k));
}
