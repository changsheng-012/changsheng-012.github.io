// Registration is optional. The page remains usable when storage is blocked.
if ('serviceWorker' in navigator && ['https:', 'http:'].includes(location.protocol)) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }, {once:true});

  // A browser can send native downloads straight to the network, skipping
  // its service worker. Fetch a Blob first so saved copies work offline too.
  for (const link of document.querySelectorAll('a[download]')) {
    link.addEventListener('click', async event => {
      if (!navigator.serviceWorker.controller || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      if (link.hasAttribute('aria-busy')) return;
      link.setAttribute('aria-busy', 'true');
      const filename = link.download || link.pathname.split('/').pop();
      const download = document.createElement('a');
      download.download = filename;
      try {
        const response = await fetch(link.href, {signal:AbortSignal.timeout(8000)});
        if (!response.ok) throw new Error('Unavailable');
        download.href = URL.createObjectURL(await response.blob());
        setTimeout(() => URL.revokeObjectURL(download.href), 60000);
      } catch {
        download.href = 'https://github.com/changsheng-012/changsheng-012.github.io/raw/refs/heads/main/' + filename;
      } finally {
        link.removeAttribute('aria-busy');
      }
      download.click();
    });
  }
}
