// Виконується до малювання сторінки, щоб темна тема не блимала світлим.
window.applyTheme = function (theme) {
  if (theme) localStorage.setItem('dmp:theme', theme);
  const saved = theme || localStorage.getItem('dmp:theme') || 'system';
  const dark = saved === 'dark' || (saved === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const meta = document.querySelector('meta[name=theme-color]');
  if (meta) meta.content = dark ? '#2C3570' : '#D6DEFA';
};
window.applyTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => window.applyTheme());
