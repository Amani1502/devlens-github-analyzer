/* ===== DevLens – UI logic ===== */
const $ = (s, p = document) => p.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'k' : Number(n).toLocaleString('en-IN');
const COLORS = { JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5', Java: '#b07219', 'C++': '#f34b7d', C: '#8a8a8a', 'C#': '#178600', PHP: '#4F5D95', HTML: '#e34c26', CSS: '#563d7c', Go: '#00ADD8', Rust: '#dea584', Ruby: '#701516', Swift: '#F05138', Kotlin: '#A97BFF', Shell: '#89e051', Dart: '#00B4AB', Vue: '#41b883', Jupyter: '#DA5B0B', 'Jupyter Notebook': '#DA5B0B', SCSS: '#c6538c', Lua: '#000080', Vim: '#199f4b', 'Vim Script': '#199f4b' };
const PALETTE = ['#7c5cff', '#22d3ee', '#34d399', '#fbbf24', '#f87171', '#f472b6', '#60a5fa', '#a3e635'];
function langColor(l) { if (COLORS[l]) return COLORS[l]; let h = 0; for (const ch of l) h = (h * 31 + ch.charCodeAt(0)) % 360; return `hsl(${h},60%,55%)`; }

const state = { user: null, repos: [], shown: 30 };
const PAGE = 30;

/* ---------- small UI helpers ---------- */
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2400); }
function setView(v) { $('#welcome').hidden = v !== 'welcome'; $('#loading').hidden = v !== 'loading'; $('#result').hidden = v !== 'result'; if (v !== 'error') $('#message').hidden = true; }
function showError(msg) { $('#message').textContent = '⚠️ ' + msg; $('#message').hidden = false; }

/* ---------- theme ---------- */
(function theme() {
  let saved = null; try { saved = localStorage.getItem('dl:theme'); } catch (e) {}
  const pref = saved || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  document.documentElement.dataset.theme = pref;
  $('#themeBtn').onclick = () => {
    const n = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = n; try { localStorage.setItem('dl:theme', n); } catch (e) {}
    if (state.user) drawCharts();
  };
})();

/* ---------- recent searches ---------- */
function recent() { try { return JSON.parse(localStorage.getItem('dl:recent')) || []; } catch (e) { return []; } }
function addRecent(u) { const r = [u, ...recent().filter(x => x.toLowerCase() !== u.toLowerCase())].slice(0, 6); try { localStorage.setItem('dl:recent', JSON.stringify(r)); } catch (e) {} renderRecent(); }
function renderRecent() {
  const r = recent(); $('#recent').hidden = !r.length;
  $('#recentList').innerHTML = r.map(u => `<button data-ex="${esc(u)}">${esc(u)}</button>`).join('');
}

/* ---------- analysis ---------- */
function analyze(repos) {
  const own = repos.filter(r => !r.fork);
  const stars = repos.reduce((s, r) => s + r.stargazers_count, 0), forks = repos.reduce((s, r) => s + r.forks_count, 0);
  const langs = {}; own.forEach(r => { if (r.language) langs[r.language] = (langs[r.language] || 0) + 1; });
  const langList = Object.entries(langs).sort((a, b) => b[1] - a[1]);
  const years = {}; own.forEach(r => { const y = new Date(r.created_at).getFullYear(); years[y] = (years[y] || 0) + 1; });
  return { stars, forks, langList, years, topLang: langList[0]?.[0] || '—' };
}
const ageYears = u => ((Date.now() - new Date(u.created_at)) / (365.25 * 864e5));

async function load(username, push = true) {
  username = username.trim().replace(/^@/, '');
  if (!/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(username)) { setView('welcome'); showError('That doesn\'t look like a valid GitHub username.'); return; }
  setView('loading');
  try {
    const [user, repos] = await Promise.all([GH.user(username), GH.repos(username)]);
    state.user = user; state.repos = repos; state.shown = PAGE; state.stats = analyze(repos);
    $('#userInput').value = user.login; addRecent(user.login);
    if (push) history.replaceState(null, '', '?u=' + encodeURIComponent(user.login));
    document.title = user.login + ' · DevLens';
    render(); setView('result'); drawCharts();
    $('#cmpOut').innerHTML = '';
  } catch (err) { setView('welcome'); showError(err.message || 'Something went wrong.'); }
}

/* ---------- render ---------- */
function render() {
  const u = state.user, s = state.stats;
  $('#profile').innerHTML = `
    <img src="${esc(u.avatar_url)}&s=240" alt="${esc(u.login)} avatar">
    <div><h1>${esc(u.name || u.login)}</h1><div class="login">@${esc(u.login)}</div>
      ${u.bio ? `<p>${esc(u.bio)}</p>` : ''}
      <div class="meta">${u.location ? `<span>📍 ${esc(u.location)}</span>` : ''}${u.company ? `<span>🏢 ${esc(u.company)}</span>` : ''}
        ${u.blog ? `<a target="_blank" rel="noopener" href="${esc(/^https?:/.test(u.blog) ? u.blog : 'https://' + u.blog)}">🔗 ${esc(u.blog)}</a>` : ''}
        <span>📅 Joined ${new Date(u.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span></div></div>
    <a class="btn" target="_blank" rel="noopener" href="${esc(u.html_url)}">View on GitHub ↗</a>`;

  const stat = (label, val, sub = '') => `<div class="stat"><span>${label}</span><b>${val}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
  $('#stats').innerHTML = stat('Followers', fmt(u.followers), `following ${fmt(u.following)}`) + stat('Public repos', fmt(u.public_repos), `${state.repos.filter(r => r.fork).length} forks of others`)
    + stat('Total stars', fmt(s.stars), 'across repos') + stat('Total forks', fmt(s.forks), 'by others')
    + stat('Top language', esc(s.topLang), s.langList[0] ? s.langList[0][1] + ' repos' : '') + stat('Account age', ageYears(u).toFixed(1) + ' yrs', 'on GitHub');

  const top = [...state.repos].sort((a, b) => b.stargazers_count - a.stargazers_count).filter(r => r.stargazers_count > 0).slice(0, 6), max = top[0]?.stargazers_count || 1;
  $('#topRepos').innerHTML = top.length ? top.map(r => `<li><a target="_blank" rel="noopener" href="${esc(r.html_url)}">${esc(r.name)}</a><span>⭐ ${fmt(r.stargazers_count)}</span><div class="bar"><i style="width:${r.stargazers_count / max * 100}%"></i></div></li>`).join('')
    : '<li class="empty">No starred repositories yet.</li>';

  // profile strength
  const items = [['Photo', !/identicons/.test(u.avatar_url)], ['Name', !!u.name], ['Bio', !!u.bio], ['Location', !!u.location], ['Website', !!u.blog], ['Company', !!u.company], ['Repos', u.public_repos > 0], ['Followers', u.followers > 0]];
  const score = Math.round(items.filter(i => i[1]).length / items.length * 100), col = score >= 75 ? 'var(--good)' : score >= 50 ? 'var(--warn)' : 'var(--bad)';
  $('#strength').innerHTML = `<b style="font-size:1.4rem">${score}%</b> <span style="color:var(--muted)">complete</span><div class="meter"><i style="width:${score}%;background:${col}"></i></div>
    <ul class="checks">${items.map(([n, ok]) => `<li class="${ok ? 'y' : ''}">${ok ? '✔' : '○'} ${n}</li>`).join('')}</ul>`;

  // language filter options
  $('#langFilter').innerHTML = '<option value="">All languages</option>' + s.langList.map(([l]) => `<option>${esc(l)}</option>`).join('');
  renderRepos();
}

function drawCharts() {
  const s = state.stats, top = s.langList.slice(0, 7), rest = s.langList.slice(7).reduce((a, b) => a + b[1], 0);
  const items = top.map(([label, value]) => ({ label, value, color: langColor(label) })); if (rest) items.push({ label: 'Other', value: rest, color: '#6b7a99' });
  const total = items.reduce((a, b) => a + b.value, 0);
  const legend = $('#legend');
  if (!items.length) { $('#donut').getContext('2d').clearRect(0, 0, 9999, 9999); legend.innerHTML = '<li class="empty">No language data.</li>'; }
  else {
    legend.innerHTML = items.map(i => `<li><i style="background:${i.color}"></i>${esc(i.label)}<em>${Math.round(i.value / total * 100)}%</em></li>`).join('');
    Charts.donut($('#donut'), items, idx => [...legend.children].forEach((li, k) => li.classList.toggle('dim', idx >= 0 && k !== idx)));
  }
  const ys = Object.keys(s.years).map(Number).sort((a, b) => a - b);
  const data = ys.length ? Array.from({ length: ys[ys.length - 1] - ys[0] + 1 }, (_, i) => ({ label: String(ys[0] + i), value: s.years[ys[0] + i] || 0 })) : [];
  Charts.bars($('#bars'), data.slice(-10));
}
addEventListener('resize', () => { if (state.user && !$('#result').hidden) drawCharts(); });

/* ---------- repo list ---------- */
function filtered() {
  const q = $('#repoSearch').value.trim().toLowerCase(), lang = $('#langFilter').value, hide = $('#hideForks').checked, sort = $('#sortBy').value;
  let list = state.repos.filter(r => (!hide || !r.fork) && (!lang || r.language === lang) && (!q || (r.name + ' ' + (r.description || '')).toLowerCase().includes(q)));
  const by = { stars: (a, b) => b.stargazers_count - a.stargazers_count, forks: (a, b) => b.forks_count - a.forks_count, updated: (a, b) => new Date(b.pushed_at) - new Date(a.pushed_at), name: (a, b) => a.name.localeCompare(b.name) };
  return list.sort(by[sort]);
}
function renderRepos() {
  const list = filtered(), part = list.slice(0, state.shown);
  $('#repoCount').textContent = `(${list.length})`;
  $('#repoGrid').innerHTML = part.length ? part.map(r => `
    <article class="repo"><a class="name" target="_blank" rel="noopener" href="${esc(r.html_url)}">${esc(r.name)}</a>
      <p>${esc(r.description || 'No description.')}</p>
      <div class="row">${r.language ? `<span class="lang" style="--c:${langColor(r.language)}">${esc(r.language)}</span>` : ''}<span>⭐ ${fmt(r.stargazers_count)}</span><span>🍴 ${fmt(r.forks_count)}</span>
        ${r.fork ? '<span class="tag">fork</span>' : ''}${r.archived ? '<span class="tag">archived</span>' : ''}</div>
      <div class="row"><span>Updated ${new Date(r.pushed_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span></div></article>`).join('')
    : '<div class="empty" style="grid-column:1/-1">No repositories match your filters.</div>';
  $('#moreBtn').hidden = list.length <= state.shown;
}
['repoSearch', 'langFilter', 'sortBy', 'hideForks'].forEach(id => $('#' + id).addEventListener(id === 'repoSearch' ? 'input' : 'change', () => { state.shown = PAGE; renderRepos(); }));
$('#moreBtn').onclick = () => { state.shown += PAGE; renderRepos(); };

/* ---------- compare ---------- */
$('#cmpForm').addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('#cmpInput').value.trim().replace(/^@/, ''), out = $('#cmpOut');
  if (!name) return;
  out.innerHTML = '<p class="cmp-err" style="color:var(--muted)">Loading…</p>';
  try {
    const [u2, r2] = await Promise.all([GH.user(name), GH.repos(name)]), s2 = analyze(r2), u1 = state.user, s1 = state.stats;
    const rows = [['Followers', u1.followers, u2.followers], ['Public repos', u1.public_repos, u2.public_repos], ['Total stars', s1.stars, s2.stars], ['Total forks', s1.forks, s2.forks], ['Account age (yrs)', +ageYears(u1).toFixed(1), +ageYears(u2).toFixed(1)]];
    const cell = (v, o) => `<td class="${v > o ? 'win' : ''}">${fmt(v)}</td>`;
    out.innerHTML = `<table class="cmp"><thead><tr><th></th><th><div class="who"><img src="${esc(u1.avatar_url)}&s=48" alt="">${esc(u1.login)}</div></th><th><div class="who"><img src="${esc(u2.avatar_url)}&s=48" alt="">${esc(u2.login)}</div></th></tr></thead><tbody>
      ${rows.map(([l, a, b]) => `<tr><td>${l}</td>${cell(a, b)}${cell(b, a)}</tr>`).join('')}
      <tr><td>Top language</td><td>${esc(s1.topLang)}</td><td>${esc(s2.topLang)}</td></tr></tbody></table>`;
  } catch (err) { out.innerHTML = `<p class="cmp-err">⚠️ ${esc(err.message)}</p>`; }
});

/* ---------- wiring ---------- */
$('#searchForm').addEventListener('submit', e => { e.preventDefault(); load($('#userInput').value); });
document.addEventListener('click', e => { const b = e.target.closest('[data-ex]'); if (b) { $('#userInput').value = b.dataset.ex; load(b.dataset.ex); } });
$('#shareBtn').onclick = async () => {
  const url = location.origin + location.pathname + '?u=' + encodeURIComponent(state.user.login);
  try { await navigator.clipboard.writeText(url); toast('🔗 Link copied!'); } catch (e) { prompt('Copy this link:', url); }
};
renderRecent();
const initial = new URLSearchParams(location.search).get('u');
if (initial) load(initial, false);
