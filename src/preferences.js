export function readPreference(name) {
  try {
    return JSON.parse(localStorage.getItem('flute-' + name));
  } catch {
    return null;
  }
}

export function savePreference(name, value) {
  try {
    localStorage.setItem('flute-' + name, JSON.stringify(value));
  } catch { /* Controls still work for the current session. */ }
}
