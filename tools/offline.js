// Demo documents are data until a visitor opens one. The browser owns the
// resulting URLs and releases them when the portfolio tab is closed.
(() => {
  const pack = JSON.parse(document.querySelector('#portfolio-data').textContent);
  for (const link of document.querySelectorAll('a[data-demo]')) {
    const html = pack.demos[link.dataset.demo];
    link.href = URL.createObjectURL(new Blob([html], {type:'text/html;charset=utf-8'}));
  }
  const bytes = Uint8Array.from(atob(pack.pdf), c => c.charCodeAt(0));
  const cv = URL.createObjectURL(new Blob([bytes], {type:'application/pdf'}));
  for (const link of document.querySelectorAll('[download="Raj_Patel_CV.pdf"]')) link.href = cv;
})();
