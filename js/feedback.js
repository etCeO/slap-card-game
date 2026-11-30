const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xppqglwr'; // <-- paste your Formspree endpoint here
const f = document.getElementById('fb'), out = document.getElementById('fbstatus');
f.addEventListener('submit', async e => {
  e.preventDefault(); out.className = '';
  if (!f.checkValidity()) { f.reportValidity(); return; }
  if (FORMSPREE_ENDPOINT.includes('YOUR_FORM_ID')) { out.textContent = 'The form is not connected yet: add your Formspree endpoint in js/feedback.js.'; out.className = 'err'; return; }
  const b = f.querySelector('button'); b.disabled = true;
  try {
    const r = await fetch(FORMSPREE_ENDPOINT, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(r.status);
    f.reset(); out.textContent = 'Thanks! Your feedback was sent.'; out.className = 'ok';
  } catch { out.textContent = 'Your feedback was not sent. Check your connection and try again.'; out.className = 'err'; }
  b.disabled = false;
});