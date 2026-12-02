/* ===== GitHub API layer: fetch + 10-minute cache + friendly errors ===== */
const GH = (() => {
  const BASE = 'https://api.github.com';
  const TTL = 10 * 60 * 1000;

  const cacheGet = k => { try { const o = JSON.parse(localStorage.getItem('dl:' + k)); return o && Date.now() - o.t < TTL ? o.d : null; } catch (e) { return null; } };
  const cacheSet = (k, d) => { try { localStorage.setItem('dl:' + k, JSON.stringify({ t: Date.now(), d })); } catch (e) { /* storage full or blocked */ } };

  async function get(path) {
    const hit = cacheGet(path);
    if (hit) return hit;
    let res;
    try { res = await fetch(BASE + path, { headers: { Accept: 'application/vnd.github+json' } }); }
    catch (e) { throw { code: 'offline', message: 'Could not reach GitHub. Check your internet connection.' }; }

    if (res.status === 404) throw { code: 'notfound', message: 'No GitHub user found with that name.' };
    if (res.status === 403 || res.status === 429) {
      const reset = +res.headers.get('x-ratelimit-reset');
      const mins = reset ? Math.max(1, Math.ceil((reset * 1000 - Date.now()) / 60000)) : null;
      throw { code: 'ratelimit', message: 'GitHub\'s free request limit was reached.' + (mins ? ' Try again in about ' + mins + ' minute' + (mins > 1 ? 's' : '') + '.' : ' Please try again later.') };
    }
    if (!res.ok) throw { code: 'error', message: 'GitHub returned an error (' + res.status + '). Please try again.' };
    const data = await res.json();
    cacheSet(path, data);
    return data;
  }

  /** Fetch up to 300 public repos (3 pages × 100). */
  async function repos(user) {
    let all = [];
    for (let page = 1; page <= 3; page++) {
      const chunk = await get('/users/' + encodeURIComponent(user) + '/repos?per_page=100&sort=pushed&page=' + page);
      all = all.concat(chunk);
      if (chunk.length < 100) break;
    }
    return all;
  }

  const user = u => get('/users/' + encodeURIComponent(u));
  return { user, repos };
})();
