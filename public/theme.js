const savedTheme = (() => {
  try {
    return JSON.parse(localStorage.getItem('traktio.theme'));
  } catch {
    return null;
  }
})();
if (savedTheme === 'light' || savedTheme === 'dark') document.documentElement.dataset.theme = savedTheme;
