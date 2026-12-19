(() => {
  if (location.origin !== 'https://xiao-tian-wu.github.io') return;
  const api = 'https://xiaotian-paper-downloads.paper-downloads.workers.dev';
  const options = { credentials: 'omit', referrerPolicy: 'no-referrer' };
  function displayViews() {
    const nav = performance.getEntriesByType('navigation')[0];
    const method = (nav ? nav.type === 'navigate' : performance.navigation?.type === 0) ? 'POST' : 'GET';
    fetch(api + '/views', { ...options, method }).then(async response => {
      if (!response.ok) return;
      const { total, today } = await response.json();
      if (![total, today].every(Number.isSafeInteger)) return;
      const footer = document.getElementById('site-views');
      footer.textContent = total.toLocaleString('en-US') + ' total views · ' +
        today.toLocaleString('en-US') + ' views today';
      footer.hidden = false;
    }).catch(() => {});
  }
  if (document.prerendering) {
    document.addEventListener('prerenderingchange', displayViews, { once: true });
  } else {
    displayViews();
  }
  const counters = new Map();
  const recent = new Map();
  function show(id, total) {
    const label = counters.get(id);
    if (!label || !Number.isSafeInteger(total) || total < 0 || total < Number(label.dataset.total)) return;
    label.dataset.total = total;
    label.textContent = ' Downloads: ' + total.toLocaleString('en-US');
  }
  for (const link of document.querySelectorAll('.publication-list li > a[href$=".pdf"]')) {
    const id = new URL(link.href).pathname.split('/').pop().slice(0,-4);
    const label = document.createElement('small');
    label.className = 'download-count';
    link.nextElementSibling.append(label);
    counters.set(id,label);
    async function count(event) {
      if (event.defaultPrevented || event.button > 1) return;
      const key = 'paper-open:' + id;
      const now = Date.now();
      let previous = recent.get(id) || 0;
      try { previous = Math.max(previous, Number(localStorage.getItem(key)) || 0); } catch {}
      if (now - previous < 30 * 60 * 1000) return;
      recent.set(id,now);
      try { localStorage.setItem(key, String(now)); } catch {}
      try {
        const response = await fetch(api + '/' + id, {...options, method:'POST', keepalive:true});
        if (!response.ok) throw Error();
        show(id,(await response.json()).total);
      } catch {
        recent.delete(id);
        try { if (localStorage.getItem(key) === String(now)) localStorage.removeItem(key); } catch {}
      }
    }
    link.addEventListener('click',count);
    link.addEventListener('auxclick',count);
  }
  fetch(api + '/counts',options).then(r => r.ok ? r.json() : {})
    .then(data => Object.entries(data).forEach(([id,total]) => show(id,total)))
    .catch(() => {});
})();
