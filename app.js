(() => {
  'use strict';
  const STORAGE_KEY = 'flowswitch.accounts.v1';
  const $ = (id) => document.getElementById(id);
  let accounts = readAccounts();
  let favoritesOnly = false;
  let toastTimer;
  function readAccounts() {
    try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); return Array.isArray(value) ? value.filter(validAccount) : []; }
    catch (_) { return []; }
  }
  function validAccount(a) { return a && typeof a.id === 'string' && typeof a.label === 'string' && typeof a.email === 'string'; }
  function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts)); render(); }
  function notify(message) { const el = $('toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2400); }
  function initials(label) { return label.trim().split(/\s+/).slice(0,2).map(x => x[0] || '').join('').toUpperCase() || 'G'; }
  function render() {
    const query = $('searchInput').value.trim().toLowerCase();
    const filtered = accounts.filter(a => (!favoritesOnly || a.favorite) && (a.label.toLowerCase().includes(query) || a.email.toLowerCase().includes(query)));
    $('accountCount').textContent = accounts.length;
    $('favoriteCount').textContent = accounts.filter(a => a.favorite).length;
    $('favoritesFilter').setAttribute('aria-pressed', String(favoritesOnly));
    $('favoritesFilter').textContent = favoritesOnly ? '★ Favorites' : '☆ Favorites';
    $('accountList').innerHTML = '';
    $('emptyState').classList.toggle('hidden', filtered.length > 0 || accounts.length === 0);
    if (accounts.length === 0) $('emptyState').classList.remove('hidden');
    filtered.forEach(account => {
      const card = document.createElement('article'); card.className = 'account-card';
      const avatar = document.createElement('div'); avatar.className = 'avatar'; avatar.textContent = initials(account.label);
      const info = document.createElement('div'); info.className = 'account-info';
      const title = document.createElement('strong'); title.textContent = account.label;
      const email = document.createElement('span'); email.textContent = account.email;
      info.append(title,email);
      const actions = document.createElement('div'); actions.className = 'card-actions';
      actions.append(makeButton(account.favorite ? '★' : '☆', account.favorite ? 'Remove favorite' : 'Add favorite', () => { account.favorite = !account.favorite; save(); } , account.favorite ? 'favorite' : ''));
      actions.append(makeButton('↗','Open Google account chooser', () => { window.open('https://accounts.google.com/AccountChooser?Email=' + encodeURIComponent(account.email), '_blank', 'noopener'); }));
      actions.append(makeButton('×','Remove account', () => { if (confirm('Remove ' + account.label + ' from this device?')) { accounts = accounts.filter(x => x.id !== account.id); save(); notify('Account removed'); } }, 'danger'));
      card.append(avatar,info,actions); $('accountList').append(card);
    });
    if (accounts.length && !filtered.length) { $('emptyState').classList.remove('hidden'); $('emptyState').querySelector('h3').textContent = 'No matches'; $('emptyState').querySelector('p').textContent = 'Try another search or turn off Favorites.'; $('emptyState').querySelector('button').classList.add('hidden'); }
    else { $('emptyState').querySelector('h3').textContent = 'Your list starts here'; $('emptyState').querySelector('p').textContent = 'Add an account label and email to keep your workspace tidy.'; $('emptyState').querySelector('button').classList.remove('hidden'); }
  }
  function makeButton(text, label, callback, extra) { const b = document.createElement('button'); b.type = 'button'; b.className = 'icon-button ' + (extra || ''); b.textContent = text; b.setAttribute('aria-label',label); b.title = label; b.addEventListener('click',callback); return b; }
  function toggleForm(show) { $('addForm').classList.toggle('hidden', !show); if(show) $('accountLabel').focus(); }
  $('addToggle').addEventListener('click', () => toggleForm($('addForm').classList.contains('hidden')));
  $('emptyAdd').addEventListener('click', () => toggleForm(true));
  $('cancelAdd').addEventListener('click', () => toggleForm(false));
  $('saveAccount').addEventListener('click', () => {
    const label = $('accountLabel').value.trim(), email = $('accountEmail').value.trim().toLowerCase();
    if (!label || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { notify('Enter a label and valid email'); return; }
    if (accounts.some(a => a.email.toLowerCase() === email)) { notify('That email is already saved'); return; }
    accounts.unshift({id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()), label, email, favorite:false, addedAt:new Date().toISOString()});
    $('accountLabel').value=''; $('accountEmail').value=''; toggleForm(false); save(); notify('Account saved on this device');
  });
  $('searchInput').addEventListener('input', render);
  $('favoritesFilter').addEventListener('click', () => { favoritesOnly = !favoritesOnly; render(); });
  $('exportBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({app:'FlowSwitch',version:1,accounts},null,2)],{type:'application/json'});
    const url = URL.createObjectURL(blob), link = document.createElement('a'); link.href=url; link.download='flowswitch-backup.json'; link.click(); URL.revokeObjectURL(url); notify('Backup exported');
  });
  $('importFile').addEventListener('change', async (event) => {
    const file = event.target.files && event.target.files[0]; if(!file) return;
    try { const parsed = JSON.parse(await file.text()); const incoming = Array.isArray(parsed) ? parsed : parsed.accounts; if(!Array.isArray(incoming)) throw new Error();
      let added=0; incoming.forEach(a => { if(a && typeof a.label==='string' && typeof a.email==='string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email) && !accounts.some(x=>x.email.toLowerCase()===a.email.toLowerCase())) { accounts.push({id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())+Math.random()),label:a.label.slice(0,50),email:a.email.toLowerCase(),favorite:Boolean(a.favorite),addedAt:new Date().toISOString()}); added++; } }); save(); notify(added+' account(s) imported');
    } catch(_) { notify('Could not read that backup file'); } event.target.value='';
  });
  $('clearBtn').addEventListener('click', () => { if(accounts.length && confirm('Clear all saved account labels and emails from this browser?')) { accounts=[]; save(); notify('Local list cleared'); } });
  render();
})();
