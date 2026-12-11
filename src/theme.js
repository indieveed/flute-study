import { readPreference, savePreference } from './preferences.js';

// Apply the saved scheme before the stylesheet paints the page.
const saved = readPreference('theme');
const initial = saved === 'light' || saved === 'dark' ? saved : 'system';
const themeColors = document.querySelectorAll('meta[name="theme-color"]');
const systemMedia = Array.from(themeColors, meta => meta.media);

function applyTheme(theme) {
  document.documentElement.style.colorScheme = theme === 'system' ? '' : theme;
  themeColors.forEach((meta, index) => {
    const media = systemMedia[index];
    meta.media = theme === 'system' ? media : media.includes(theme) ? 'all' : 'not all';
  });
}

applyTheme(initial);
document.addEventListener('DOMContentLoaded', () => {
  const group = document.getElementById('theme');
  group.querySelector(`input[value="${initial}"]`).checked = true;
  group.hidden = false;
  group.addEventListener('change', event => {
    applyTheme(event.target.value);
    savePreference('theme', event.target.value);
  });
});
