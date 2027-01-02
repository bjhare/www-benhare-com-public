/*!
 * @file Theme management (light/dark/auto)
 * @author Benjamin Hare (https://www.benhare.com/)
 * @copyright 2026 Benjamin Hare
 */

const THEME_KEY = 'theme'; // 'light' | 'dark' | 'auto'
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function resolveTheme() {
  const saved = localStorage.getItem(THEME_KEY) || 'auto';

  if (saved === 'light' || saved === 'dark') {
    return saved;
  }

  // saved === 'auto'
  return systemDark.matches ? 'dark' : 'light';
}

function updateToggleIcon() {
  const icon = document.getElementById('theme-icon');
  if (!icon) return;

  const theme = localStorage.getItem(THEME_KEY) || 'auto';

  if (theme === 'auto') {
    icon.textContent = '⟳'; // Auto icon (or 'A' / '◐')
  } else if (theme === 'light') {
    icon.textContent = '☀️'; // Light icon
  } else {
    icon.textContent = '🌙'; // Dark icon
  }
}

function applyTheme() {
  const theme = resolveTheme();
  document.documentElement.setAttribute('data-theme', theme);

  updateToggleIcon();
}

// Sequence: Auto ➔ Light ➔ Dark ➔ Auto
function toggleTheme() {
  const current = localStorage.getItem(THEME_KEY) || 'auto';
  let theme;

  if (current === 'auto') theme = 'light';
  else if (current === 'light') theme = 'dark';
  else theme = 'auto'; // current is dark

  // save theme state
  localStorage.setItem(THEME_KEY, theme);

  // Update the UI immediately
  applyTheme();
}

// Real-Time System Listener: Runs if OS changes environment variables
// while theme is "auto".
systemDark.addEventListener('change', () => {
  const theme = localStorage.getItem(THEME_KEY) || 'auto';
  if (theme === 'auto') {
    applyTheme(); // Re-triggers CSS block evaluation
  }
});

// sync duplicate tabs/windows
window.addEventListener('storage', (event) => {
  if (event.key === THEME_KEY) {
    applyTheme(); // Syncs the theme if changed in another tab
  }
});

// Re-apply theme when the tab/window becomes visible again
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    applyTheme();
  }
});

applyTheme();

// configure and activate button
const btn = document.getElementById('btn-theme-toggle');
if (btn) {
  btn.addEventListener('click', toggleTheme);
  btn.removeAttribute('disabled');
}

// enable transtions post initial page load
document.body.classList.remove('preload');
