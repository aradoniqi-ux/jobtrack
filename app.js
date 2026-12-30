/* JobTrack: jobs in, jobs out. Data lives in Google Drive (through google/Kodi.gs), with a copy on each device. */
{
/* ===== basics ===== */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const LS = {
  get(k, d) { try { const v = localStorage.getItem('jt2_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('jt2_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const DAY = 864e5, HOUR = 36e5, p2 = n => String(n).padStart(2, '0');
const sod = (t = Date.now(), add = 0) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + add); return d.getTime(); };
const at = (days, h, m = 0) => { const d = new Date(sod(Date.now(), days)); d.setHours(h, m); return d.getTime(); };
const mon = (t = Date.now()) => sod(t, -((new Date(t).getDay() + 6) % 7));
const dayN = (a, b) => Math.round((sod(a) - sod(b)) / DAY);
const hm = t => { const d = new Date(t); return p2(d.getHours()) + ':' + p2(d.getMinutes()); };
const ymd = t => { const d = new Date(t); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
const toIn = t => t ? ymd(t) + 'T' + hm(t) : '', fromIn = v => v ? new Date(v).getTime() || null : null;
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const isPhone = () => innerWidth <= 700, calm = matchMedia('(prefers-reduced-motion:reduce)');
let lang = LS.get('lang', 'sq');
const t = (sq, en) => lang === 'sq' ? sq : en;
const MON = { sq: ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
const WD = { sq: ['e diel', 'e hënë', 'e martë', 'e mërkurë', 'e enjte', 'e premte', 'e shtunë'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] };
const WS = { sq: ['D', 'H', 'M', 'M', 'E', 'P', 'S'], en: ['S', 'M', 'T', 'W', 'T', 'F', 'S'] };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const longDate = x => { const d = new Date(x); return cap(WD[lang][d.getDay()]) + ', ' + d.getDate() + ' ' + MON[lang][d.getMonth()]; };
const shortDate = x => { const d = new Date(x); return d.getDate() + ' ' + MON[lang][d.getMonth()].slice(0, 3); };
const dayName = x => { const n = dayN(x, Date.now()); return n === 0 ? t('Sot', 'Today') : n === 1 ? t('Nesër', 'Tomorrow') : n === -1 ? t('Dje', 'Yesterday') : n > 1 && n < 7 ? cap(WD[lang][new Date(x).getDay()]) : shortDate(x); };
const IC = { sort: 'M8 4v16M8 4L4.500 7.500M8 4l3.500 3.500M16 20V4M16 20l-3.500-3.500M16 20l3.500-3.500', up: 'M6 15l6-6 6 6', dn: 'M6 9l6 6 6-6', bolt: 'M13 3L5 14h6l-1 7 8-11h-6z', mail: 'M4 6h16v13H4zM4 7l8 6 8-6', home: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z', jobs: 'M9 3h6v3H9zM7 4.5H5V21h14V4.5h-2M8.5 11h7M8.5 15h5', cal: 'M4 6h16v15H4zM4 10.5h16M8 3v5M16 3v5', cl: 'M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.5 3.5-7 8-7s8 2.5 8 7', bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4', set: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', paste: 'M9 3h6v4H9zM7 5H5v16h14V5h-2M9 12h6M9 16h4', plus: 'M12 5v14M5 12h14', xl: 'M12 4v11M7.500 11l4.500 4.500 4.500-4.500M4 20h16', ok: 'M5 12.500l4.500 4.500L19 7.500', cloud: 'M7 18a4.500 4.500 0 0 1-.5-9A6 6 0 0 1 18 10a4 4 0 0 1 0 8z', srch: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4', l: 'M14 6l-6 6 6 6', r: 'M10 6l6 6-6 6', inn: 'M12 3v11M7.500 10l4.500 4.500 4.500-4.500M4 15v5h16v-5', out: 'M12 14.500V3.500M7.500 8 12 3.500 16.500 8M4 15v5h16v-5', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', box: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8', x: 'M6 6l12 12M18 6 6 18', clip: 'M20 11l-8.500 8.500a5 5 0 0 1-7-7L13 4a3.300 3.300 0 0 1 4.700 4.700l-8.500 8.500a1.700 1.700 0 0 1-2.400-2.400L14 7.500' };
const ic = n => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="' + IC[n] + '"/></svg>';
const tile = (n, c) => '<span class="tile ' + c + '">' + ic(n) + '</span>';
const PAL = ['orange', 'blue', 'green', 'teal', 'purple', 'pink'];
const hue = s => PAL[[...norm(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 6];
const ini = s => (String(s).match(/[\p{L}\p{N}]+/gu) || ['?']).slice(0, 2).map(w => w[0]).join('').toUpperCase();

const ST = { wait: ['Në pritje', 'Waiting', 'bell'], work: ['Në punë', 'In work', 'jobs'], ready: ['Gati', 'Ready', 'box'], out: ['Dalë', 'Out', 'ok'] };
const STK = Object.keys(ST), NEXT = { wait: 'work', work: 'ready', ready: 'out' }, stn = k => t(ST[k][0], ST[k][1]);
const TC = { wait: 'purple', work: 'orange', ready: 'green', out: 'teal' };
const SRC = { whatsapp: ['WhatsApp', 'WhatsApp'], viber: ['Viber', 'Viber'], email: ['Email', 'Email'], facebook: ['Facebook', 'Facebook'], instagram: ['Instagram', 'Instagram'], phone: ['Telefon', 'Phone call'], shop: ['Në dyqan', 'In the shop'], other: ['Tjetër', 'Other'] };

/* ===== data ===== */
const COL = ['jobs', 'clients', 'todos'];
const DEF = { remEvery: 2, remBefore: 60, workStart: '08:00', workEnd: '18:00', morning: '08:00', calendar: true, sound: true, emailOn: false, emailTo: '', emailTimes: ['09:00', '13:00', '16:00'], lang: 'sq', updatedAt: 0 };
const S = { set: { ...DEF, ...LS.get('set', {}) } };
for (const c of COL) S[c] = new Map(LS.get(c, []).map(r => [r.id, r]));
const live = c => [...S[c].values()].filter(r => !r.deleted);
let api = LS.get('api', null), rev = LS.get('rev', 0), dirty = LS.get('dirty', {}), sync = 'local', syncErr = '';
let saveT;
function persist() { clearTimeout(saveT); saveT = setTimeout(flush, 120); }
function flush() {
  clearTimeout(saveT); let ok = LS.set('set', S.set) && LS.set('dirty', dirty) && LS.set('rev', rev);
  for (const c of COL) ok = LS.set(c, [...S[c].values()]) && ok;
  return ok;
}
addEventListener('pagehide', flush);
function put(c, r) {
  if (c === 'jobs' && r.deadline && S.jobs.get(r.id)?.deadline !== r.deadline) r = { ...r, dlAt: Date.now() };
  r = { ...r, updatedAt: Math.max(Date.now(), (S[c].get(r.id)?.updatedAt || 0) + 1) }; S[c].set(r.id, r);
  if (api) { (dirty[c] ||= {})[r.id] = 1; queueSync(); }
  persist(); draw(); return r;
}
const del = (c, r) => put(c, { ...r, deleted: true });
function saveSet(o) {
  Object.assign(S.set, o, { updatedAt: Date.now(), lang, app: location.origin + location.pathname, tz: Intl.DateTimeFormat().resolvedOptions().timeZone });
  if (api) { dirty.set = 1; queueSync(); }
  persist();
}
/* --- Google Drive --- */
async function call(body, conn = api) {
  let r;
  // a string body keeps this a simple request, the only kind Apps Script accepts from another site
  try { r = await fetch(conn.url, { method: 'POST', body: JSON.stringify({ key: conn.key, ...body }), redirect: 'follow' }); } catch (e) { throw Error(navigator.onLine ? 'net' : 'offline'); }
  let j; try { j = await r.json(); } catch (e) { throw Error('net'); }
  if (!j.ok) throw Error(j.error || 'net');
  return j;
}
let syT, syBusy = false, syAgain = false;
function queueSync(ms = 900) { sync = 'busy'; showSync(); clearTimeout(syT); syT = setTimeout(doSync, ms); }
async function doSync() {
  if (!api) return; if (syBusy) { syAgain = true; return; }
  syBusy = true; const sent = {}, ch = {};
  for (const c of COL) { const ids = Object.keys(dirty[c] || {}); if (ids.length) { ch[c] = ids.map(i => S[c].get(i)).filter(Boolean); sent[c] = Object.fromEntries(ch[c].map(r => [r.id, r.updatedAt])); } }
  const setAt = S.set.updatedAt; if (dirty.set) ch.set = { ...S.set };
  try {
    const conn = api, was = LS.get('store', ''), r = await call({ action: 'sync', since: rev, store: was, changes: ch });
    if (conn !== api) return;
    for (const c in sent) for (const i in sent[c]) if (S[c].get(i)?.updatedAt === sent[c][i]) delete dirty[c][i];
    if (ch.set && S.set.updatedAt === setAt) delete dirty.set;
    if (was && r.store !== was) markAll();       // the Drive file was replaced: send everything we have
    { const o = LS.get('srv', null), v = r.ready >= 6 && r.v >= 6 ? 6 : r.v >= 6 ? 5 : 1; if (o !== v) { LS.set('srv', v); mailUI(); } }
    LS.set('store', r.store); rev = r.rev; let n = 0;
    for (const c of COL) for (const x of r[c] || []) { const o = S[c].get(x.id); if (!o || (x.updatedAt || 0) > (o.updatedAt || 0)) { S[c].set(x.id, x); n++; } }
    if (r.set && (r.set.updatedAt || 0) > (S.set.updatedAt || 0)) { S.set = { ...DEF, ...r.set }; n++; }
    sync = 'ok'; syncErr = r.warn ? t('Drive punon, por Kalendari jo: ', 'Drive works, but the calendar does not: ') + r.warn : ''; persist(); if (n) draw();
    if (COL.some(c => Object.keys(dirty[c] || {}).length) || dirty.set) syAgain = true;
  } catch (e) { sync = e.message === 'offline' ? 'off' : 'err'; syncErr = e.message === 'offline' ? '' : e.message === 'key' ? t('Çelësi nuk është i saktë.', 'The key is wrong.') : e.message === 'net' ? t('Google nuk u përgjigj.', 'Google did not answer.') : e.message; }
  finally { syBusy = false; showSync(); if (syAgain) { syAgain = false; if (sync === 'ok') queueSync(300); } }
}
function markAll() { for (const c of COL) for (const id of S[c].keys()) (dirty[c] ||= {})[id] = 1; if (S.set.updatedAt) dirty.set = 1; }
async function connect(url, key) {
  url = url.trim(); key = key.trim();
  if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(url) && !/^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(url)) throw Error(t('Adresa duhet të fillojë me https://script.google.com dhe të mbarojë me /exec', 'The address must start with https://script.google.com and end with /exec'));
  if (!key) throw Error(t('Mungon çelësi.', 'The key is missing.'));
  try { await call({ action: 'sync', since: 1e9, store: 'test', changes: {} }, { url, key }); } catch (e) { throw Error(e.message === 'key' ? t('Çelësi nuk është i saktë.', 'The key is wrong.') : e.message === 'net' ? t('Google nuk u përgjigj. Kontrollo që "Who has access" është "Anyone".', 'Google did not answer. Check that "Who has access" is "Anyone".') : e.message); }
  api = { url, key }; rev = 0; dirty = {}; LS.set('store', ''); LS.set('api', api); markAll(); flush(); await doSync();
}
const pairLink = () => location.origin + location.pathname + '#lidh=' + btoa(JSON.stringify([api.url, api.key])).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function showSync() {
  const b = $('#syncBox'); b.className = 'drive ' + ({ ok: 'ok', err: 'bad', off: 'bad' }[sync] || '');
  $('#syncName').textContent = 'Google Drive';
  $('#syncTxt').textContent = { ok: syncErr ? t('Kalendari: shiko', 'Calendar: check') : t('Sinkronizuar', 'Synced'), busy: t('Duke ruajtur…', 'Saving…'), off: t('Pa internet', 'Offline'), err: t('Nuk lidhet', 'Not connected'), local: t('Ende pa u lidhur', 'Not connected yet') }[sync];
  if ($('#connMsg')) $('#connMsg').textContent = syncErr;
}

/* ===== questions we ask the data ===== */
const open = () => live('jobs').filter(j => j.status !== 'out');
const late = j => j.status !== 'out' && j.deadline && j.deadline < Date.now();
const todayJ = () => open().filter(j => j.deadline && dayN(j.deadline, Date.now()) === 0).sort((a, b) => a.deadline - b.deadline);
const bySoon = (a, b) => (late(b) ? 1 : 0) - (late(a) ? 1 : 0) || (a.deadline || 9e15) - (b.deadline || 9e15) || (b.priority === 'urgent') - (a.priority === 'urgent') || (b.createdAt || 0) - (a.createdAt || 0);
const nice = j => j.title + (j.client ? ', ' + j.client : '');
function ranks(from = 0) {
  const m = new Map();
  for (const j of live('jobs')) { if (!j.client || (j.createdAt || 0) < from) continue; const k = norm(j.client), o = m.get(k) || { name: j.client, n: 0, open: 0, last: null }; o.n++; if (j.status !== 'out') o.open++; if (!o.last || j.createdAt > o.last.createdAt) { o.last = j; o.name = j.client; } m.set(k, o); }
  return [...m.values()].sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
}
const findC = n => norm(n) ? live('clients').find(c => norm(c.name) === norm(n)) : null;

/* ===== views ===== */
const ui = { v: 'home', q: '', f: 'open', mode: LS.get('mode', 'list'), per: LS.get('per', 'year'), cal: sod(), week: false, pick: sod(), anim: true };
const VT = { home: ['Paneli', 'Dashboard'], jobs: ['Punët', 'Jobs'], calendar: ['Kalendari', 'Calendar'], clients: ['Klientët', 'Clients'], todo: ['Kujtesat', 'Reminders'], prefs: ['Cilësimet', 'Settings'] };
const badge = j => late(j) ? '<span class="st latec">' + t('Vonesë', 'Late') + '</span>' : '<span class="st ' + j.status + '">' + stn(j.status) + '</span>';
const when = j => !j.deadline ? '<span class="when"><small>' + t('Pa afat', 'No deadline') + '</small></span>' : '<span class="when' + (late(j) ? ' bad' : '') + '">' + dayName(j.deadline) + '<small>' + hm(j.deadline) + '</small></span>';
const urgent = j => j.priority === 'urgent' && j.status !== 'out', urB = () => '<span class="urb">' + ic('bolt') + t('Urgjent', 'Urgent') + '</span>';
// where the job came from: own simple signs, nothing when not chosen
const SI = { whatsapp: 'M4.5 19.5l1.2-4A8 8 0 1 1 8.700 18.400zM8.500 11.800h.01M12 11.800h.01M15.500 11.800h.01', viber: 'M7 4.500l2.500 4-1.800 1.800c1 2.300 2.700 4 5 5l1.800-1.800 4 2.500c0 2.200-1.500 3.500-3.500 3.500C9.500 19.500 4.500 14.500 4.500 9c0-2.500 1-4.500 2.500-4.500zM14 4.500a5.500 5.500 0 0 1 5.500 5.500', email: 'M4 6h16v12H4zM4 7.500l8 5.500 8-5.500', facebook: 'M8 11v8H4.500v-8zM8 11l3.500-6.500c1.700 0 2.500 1.200 2.200 2.800L13.200 10h5.300c1 0 1.600.9 1.400 1.800l-1.400 5.700c-.2.900-.9 1.500-1.800 1.500H8', instagram: 'M4 8h4l1.500-2.500h5L16 8h4v11H4zM12 16.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400z', phone: 'M8 3h8v18H8zM11 17.500h2', shop: 'M5 10v10h14V10M3.500 10l2-5.500h13l2 5.500zM10 20v-5h4v5' };
const jT = j => { const n = SI[j.source] && t(...SRC[j.source]); return '<div class="jt"><b>' + esc(j.title) + '</b>' + (n ? '<span class="sr ' + j.source + '" title="' + esc(n) + '" role="img" aria-label="' + esc(n) + '"><svg viewBox="0 0 24 24"><path d="' + SI[j.source] + '"/></svg></span><small class="srn" aria-hidden="true">' + n + '</small>' : '') + '</div>'; };
const jobRow = (j, drag) => '<div class="job card' + (j.status === 'out' ? ' isout' : urgent(j) ? ' ur' : '') + '" data-job="' + esc(j.id) + '" tabindex="0" role="button"' + (drag ? ' draggable="true"' : '') + '>' + tile(ST[j.status][2], late(j) ? 'redg' : TC[j.status]) + '<div class="tx">' + jT(j) + '<p>' + (urgent(j) ? urB() : '') + esc([j.client, j.qty].filter(Boolean).join(' · ')) + '</p></div>' + badge(j) + (j.status === 'out' ? '<span class="when">' + dayName(j.outAt || j.updatedAt) + '<small>' + t('doli', 'went out') + '</small></span>' : when(j)) + (NEXT[j.status] ? '<button class="nx" data-next="' + esc(j.id) + '" title="' + t('Kaloje te', 'Move to') + ' ' + stn(NEXT[j.status]) + '">' + stn(NEXT[j.status]) + ' →</button>' : '') + '</div>';
const empty = (msg, btn = '') => '<div class="empty">' + msg + (btn ? '<br>' + btn : '') + '</div>';
const newB = () => '<button class="btn cta" data-a="new">' + ic('plus') + t('Punë e re', 'New job') + '</button>';

/* the main list: every open job, with or without a deadline, by the day it was added */
const hRow = j => {
  const o = j.status === 'out', lt = late(j), a = j.createdAt || 0, days = dayN(Date.now(), a), sub = [[j.client, j.qty].filter(Boolean).join(', '), !o && (days > 1 || (lt && days)) ? t('Shtuar ', 'Added ') + dm(a) + (isPhone() ? '' : t(', hapur ' + days + (days === 1 ? ' ditë' : ' ditë'), ', open ' + days + (days === 1 ? ' day' : ' days'))) : ''].filter(Boolean).join('. ');
  return '<div class="hr' + (o ? ' dn' : lt ? ' lt' : '') + (urgent(j) ? ' ur' : '') + '" data-job="' + esc(j.id) + '" tabindex="0" role="button"><button class="hc" data-done="' + esc(j.id) + '" aria-label="' + esc((o ? t('Ktheje te të hapurat: ', 'Reopen: ') : t('Shëno si të kryer: ', 'Mark as done: ')) + j.title) + '"><i>' + ic('ok') + '</i></button><div class="tx">' + jT(j) + '<p>' + (urgent(j) ? urB() : '') + esc(sub) + '</p></div>' + (o || j.status === 'work' ? '' : '<span class="st ' + j.status + '">' + stn(j.status) + '</span>') + (o ? '<span class="when"><small>' + hm(j.outAt || j.updatedAt) + '</small></span>' : when(j)) + (ui.sort && !o ? '<button class="gr" data-gr="' + esc(j.id) + '" aria-label="' + esc(t('Lëviz me shigjetat lart e poshtë: ', 'Move with the up and down arrows: ') + j.title) + '"><i></i></button>' : '') + '</div>';
};
/* arranging the main list by hand: j.ord is the place inside a day (higher is first), j.pin keeps a job on top */
let drag = null;
const inDay = j => j.pin ? 'pin' : late(j) ? 'late' : String(Math.min(2, Math.max(0, dayN(Date.now(), j.createdAt || 0))));
const allowed = (j, g) => g === 'pin' || (late(j) ? g === 'late' : g === '0' || g === '1' || g === '2');
/* ids is the new order of group g, with job id already in it */
function place(id, g, ids) {
  const j = S.jobs.get(id), now = Date.now(); if (!j || j.deleted || !allowed(j, g)) return draw(); ui.flip ||= snap();
  const was = inDay(j), i = ids.indexOf(id), P = S.jobs.get(ids[i - 1]), X = S.jobs.get(ids[i + 1]), n = { ...j, pin: g === 'pin' }, olds = [j]; let days = null;
  if (g === '0' || g === '1') { if (was !== g) days = +g; }
  else if (g === '2' && ![P, X].some(q => q && dayN(q.createdAt || 0, j.createdAt || 0) === 0)) { const q = P || X; if (q) days = dayN(now, q.createdAt || 0); }
  if (days != null) { const h = new Date(j.createdAt || now), d = new Date(sod(now, -days)); d.setHours(h.getHours(), h.getMinutes(), h.getSeconds()); n.createdAt = Math.min(now, d.getTime()); }
  if (g === 'late') n.ord = null;
  else {
    const R = ids.filter(k => k !== id).map(k => S.jobs.get(k)).filter(Boolean), fine = R.every((r, k) => r.ord != null && (!k || r.ord < R[k - 1].ord));
    if (fine && R.length) n.ord = P && X ? (P.ord + X.ord) / 2 : P ? P.ord - 1000 : Math.max(now, X.ord + 1000);
    else if (!R.length) n.ord = now;
    if ((!fine && R.length) || (P && X && (n.ord >= P.ord || n.ord <= X.ord))) ids.forEach((k, z) => { const o = now - z * 1000; if (k === id) n.ord = o; else { const r = S.jobs.get(k); if (r) { olds.push(r); put('jobs', { ...r, ord: o }); } } });
  }
  put('jobs', n);
  if (was !== g || days != null) toast(j.title + ': ' + (g === 'pin' ? t('në krye', 'on top') : g === 'late' ? t('te “Me vonesë”', 'under “Overdue”') : longDate(n.createdAt)), () => { ui.flip = snap(); olds.forEach(o => put('jobs', { ...S.jobs.get(o.id), pin: !!o.pin, ord: o.ord ?? null, createdAt: o.createdAt })); });
}
/* movement: remember where everything stood, change the list, then let everything slide from the old place to the new one */
let slides = [];
const EZ = 'cubic-bezier(.22,1.18,.36,1)', secY = () => [...$$('#hList section[data-g]'), ...(isPhone() && $('#hSide') ? [$('#hSide')] : [])], secK = s => 's' + (s.dataset.g || 'side');
function snap(anchor) {
  if (calm.matches || ui.v !== 'home' || !$('#hList')) return null; const m = new Map(); m.anchor = anchor;
  for (const s of secY()) { m.set(secK(s), { y: s.getBoundingClientRect().top, h: $('.hl', s)?.getBoundingClientRect().height }); for (const r of $$('.hr', s)) m.set('r' + r.dataset.job, { y: r.getBoundingClientRect().top, g: s.dataset.g }); }
  return m;
}
function slide(m) {
  slides.forEach(x => x.cancel()); slides = []; if (!m) return; const go = [], o = { duration: 280, easing: EZ };
  if (m.anchor) { const r = $('#hList [data-job="' + CSS.escape(m.anchor) + '"]'), w = m.get('r' + m.anchor); if (r && w) $('#main').scrollTop += r.getBoundingClientRect().top - w.y; }
  for (const s of secY()) {
    const w = m.get(secK(s)), y = s.getBoundingClientRect().top, d = w ? w.y - y : 0, c = $('.hl', s);
    if (!w) { go.push([s, [{ opacity: 0 }, { opacity: 1 }]]); continue; } if (Math.abs(d) > .5) go.push([s, [{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }]]);
    if (c && w.h) { const h = c.offsetHeight; if (Math.abs(w.h - h) > 1) go.push([c, [{ height: w.h + 'px', marginBottom: h - w.h + 'px' }, { height: h + 'px', marginBottom: 0 }], { duration: 240, easing: 'cubic-bezier(.3,.7,.3,1)' }]); }
    for (const r of $$('.hr:not(.hole)', s)) { const q = m.get('r' + r.dataset.job); if (!q) continue; if (q.g !== s.dataset.g) { go.push([r, [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }]]); continue; } const e = q.y - r.getBoundingClientRect().top - d; if (Math.abs(e) > .5) go.push([r, [{ transform: 'translateY(' + e + 'px)' }, { transform: 'none' }]]); }
  }
  slides = go.map(([el, k, p]) => el.animate(k, p || o));
}
// where a thing will stand once it stops sliding, so a moving job never confuses the choice of place
const offY = el => { let y = 0; for (; el; el = el.offsetParent) y += el.offsetTop; return y; }, restY = el => $('#hList').getBoundingClientRect().top + offY(el) - offY($('#hList'));
function dragStart(row, e) {
  const id = row.dataset.job, y0 = row.getBoundingClientRect().top, dy = drag.y - y0, M = $('#main'); drag.on = true; drag.id = id; document.body.classList.add('dragall');
  const F = snap(); if (!ui.sort) { $('#hList').outerHTML = homeList(); row = $('#hList [data-job="' + CSS.escape(id) + '"]'); M.scrollTop += row.getBoundingClientRect().top - y0; }
  const b = row.getBoundingClientRect(), c = row.cloneNode(true); c.classList.add('lift'); c.style.cssText = 'left:' + b.left + 'px;width:' + b.width + 'px;height:' + b.height + 'px;top:' + (e.clientY - dy) + 'px'; document.body.append(c); if (!calm.matches) c.animate([{ rotate: '0deg', scale: 1 }, { rotate: '-1deg', scale: 1.02 }], { duration: 180, easing: 'ease-out' });
  drag.box0 = row.parentNode; drag.next0 = row.nextElementSibling; row.classList.add('hole'); row.style.height = b.height + 'px'; Object.assign(drag, { row, c, dy, from: row.closest('section').dataset.g, was: rowIds(row.closest('section')).join() }); if (!ui.sort) slide(F); dragMove(e.clientY); loop();
}
const rowIds = s => $$('.hr', s).map(r => r.dataset.job);
function dragMove(y) {
  const d = drag, j = S.jobs.get(d.id), m = y - d.dy + d.row.offsetHeight / 2; d.y = y; d.c.style.top = y - d.dy + 'px'; if (!j) return;
  let best = null, bd = 1e9; for (const s of $$('#hList section[data-g]')) { if (!allowed(j, s.dataset.g)) continue; const y0 = restY(s), y1 = y0 + s.offsetHeight, q = m < y0 ? y0 - m : m > y1 ? m - y1 : 0; if (q < bd) { bd = q; best = s; } }
  if (!best) return; const box = $('.hl', best), R = $$('.hr:not(.hole)', box), nx = R.find(r => m < restY(r) + r.offsetHeight / 2) || null;
  if (d.row.parentNode !== box || (d.row.nextElementSibling !== nx && !(nx === null && d.row === $$('.hr', box).at(-1)))) { const old = d.row.parentNode, F = snap(); box.insertBefore(d.row, nx); if (!$('.hr', old) && !$('.hz', old)) old.insertAdjacentHTML('beforeend', '<p class="hz">' + t('Lëshoje këtu', 'Drop it here') + '</p>'); $$('#hList .hl').forEach(h => h.classList.toggle('hot', h === box)); slide(F); }
  else if (!box.classList.contains('hot')) box.classList.add('hot');
}
function loop() {
  if (!drag?.on || drag.end) return; const M = $('#main'), r = M.getBoundingClientRect(), lo = r.top + 115, hi = Math.min(r.bottom, innerHeight) - (isPhone() ? 130 : 60), v = drag.y < lo ? (drag.y - lo) / 6 : drag.y > hi ? (drag.y - hi) / 6 : 0;
  if (v) { M.scrollTop += Math.max(-16, Math.min(16, v)); dragMove(drag.y); } requestAnimationFrame(loop);
}
function dragEnd(ok) {
  const d = drag; if (!d?.on) { drag = null; return; } if (d.end) return; d.end = true; dragSkip = true; setTimeout(() => { dragSkip = false; }, 60); document.body.classList.remove('dragall');
  if (!ok) { const F = snap(); d.box0.insertBefore(d.row, d.next0); slide(F); }
  const fin = () => {
    const s = d.row.closest('section'), ids = s && rowIds(s); ui.flip = snap(d.id); drag = null; d.c.remove();
    if (ok && s && (s.dataset.g !== d.from || ids.join() !== d.was)) place(d.id, s.dataset.g, ids); draw();
  };
  if (calm.matches || !d.row.isConnected) return fin();
  // the job glides from the hand into its place
  const x = d.c.animate([{ top: d.c.style.top }, { top: restY(d.row) + 'px', rotate: '0deg', scale: 1, boxShadow: '0 0 0 #0000' }], { duration: 170, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }); let once = false; const f = () => { if (!once) { once = true; fin(); } }; x.onfinish = f; setTimeout(f, 260);
}
let dragSkip = false;
const dm = x => { const d = new Date(x); return d.getDate() + ' ' + MON[lang][d.getMonth()]; };
function homeList() {
  const now = Date.now(), O = open(), own = (a, b) => (a.ord == null ? 0 : 1) - (b.ord == null ? 0 : 1) || (b.ord || 0) - (a.ord || 0), byNew = (a, b) => own(a, b) || (b.priority === 'urgent') - (a.priority === 'urgent') || (b.createdAt || 0) - (a.createdAt || 0), day = n => O.filter(j => !j.pin && !late(j) && (n < 2 ? Math.max(0, dayN(now, j.createdAt || 0)) === n : dayN(now, j.createdAt || 0) > 1)).sort(byNew);
  const old = day(2), od = old.map(j => j.createdAt || now), lo = Math.min(...od), hi = Math.max(...od), dn = live('jobs').filter(j => j.status === 'out' && j.outAt && dayN(j.outAt, now) === 0).sort((a, b) => b.outAt - a.outAt);
  const zones = ui.sort || drag?.on, G = [[t('Në krye', 'On top'), t('Qëndron lart derisa ta kryesh', 'Stays here until it is done'), O.filter(j => j.pin).sort(own), '', 'pin'], [t('Me vonesë', 'Overdue'), '', O.filter(j => !j.pin && late(j)).sort((a, b) => a.deadline - b.deadline), 'bad', 'late'], [t('Shtuar sot', 'Added today'), longDate(now), day(0), '', '0'], [t('Shtuar dje', 'Added yesterday'), longDate(sod(now, -1)), day(1), '', '1'], [t('Më herët', 'Earlier'), !old.length ? '' : dayN(lo, hi) === 0 ? dm(lo) : (new Date(lo).getMonth() === new Date(hi).getMonth() ? new Date(lo).getDate() : dm(lo)) + t(' deri ', ' to ') + dm(hi), old, '', '2'], [t('Kryer sot', 'Done today'), longDate(now), dn, 'okc', 'out']];
  return '<div id="hList"' + (ui.sort ? ' class="sorting"' : '') + '><div class="hh"><h2>' + (ui.sort ? t('Rendit punët', 'Arrange jobs') : O.length ? O.length + t(O.length === 1 ? ' punë e hapur' : ' punë të hapura', O.length === 1 ? ' open job' : ' open jobs') : t('Asnjë punë e hapur', 'No open jobs')) + '</h2>' + (dn.length && !ui.sort ? '<span class="okc">' + dn.length + t(' kryer sot', ' done today') + '</span>' : '') + (ui.sort ? '<button class="btn cta" data-a="sort">' + t('U krye', 'Finished') + '</button>' : O.length ? '<button class="btn" data-a="sort">' + ic('sort') + t('Rendit', 'Arrange') + '</button>' : '') + '</div>' +
    G.map(([n, d, J, c, g]) => J.length || (zones && (g === 'pin' || g === '0' || g === '1')) ? '<section data-g="' + g + '"><h3 class="' + (c || '') + '">' + n + (d ? '<span>' + d + '</span>' : '') + '<em>' + (J.length || '') + '</em></h3><div class="card hl">' + (J.length ? J.map(hRow).join('') : '<p class="hz">' + t('Lëshoje këtu', 'Drop it here') + '</p>') + '</div></section>' : '').join('') +
    (O.length || dn.length ? '' : '<div class="card">' + empty(t('Shkruaj punën e parë lart, ose ngjit një mesazh.', 'Write the first job above, or paste a message.')) + '</div>') + '</div>';
}
function homeSide() {
  const now = Date.now(), all = live('jobs'), w0 = mon(), w1 = sod(w0, 7), inW = x => x >= w0 && x < w1, isT = x => x && dayN(x, now) === 0;
  const outW = all.filter(j => j.status === 'out' && inW(j.outAt)).length, op = open().length, tot = outW + op, C = 2 * Math.PI * 54;
  const up = open().filter(j => j.deadline >= now).sort((a, b) => a.deadline - b.deadline).slice(0, 4), y = new Date(), from = { month: new Date(y.getFullYear(), y.getMonth(), 1).getTime(), year: new Date(y.getFullYear(), 0, 1).getTime(), all: 0 }[ui.per], R = ranks(from).slice(0, 6);
  const W = [['inn', 'blue', all.filter(j => inW(j.createdAt)).length, t('Hyrë këtë javë', 'In this week'), all.filter(j => isT(j.createdAt)).length, 'all'], ['out', 'teal', outW, t('Dalë këtë javë', 'Out this week'), all.filter(j => j.status === 'out' && isT(j.outAt)).length, 'out']];
  return '<div id="hSide"><svg width="0" height="0" style="position:absolute"><defs><linearGradient id="gr" x2="1" y2="1"><stop stop-color="#ff9a3d"/><stop offset="1" stop-color="#f7531a"/></linearGradient><linearGradient id="ga" x2="0" y2="1"><stop stop-color="#2f8bff" stop-opacity=".42"/><stop offset="1" stop-color="#2f8bff" stop-opacity="0"/></linearGradient></defs></svg>' +
  '<div class="card wk"><div class="ring"><svg viewBox="0 0 132 132"><circle cx="66" cy="66" r="54" fill="none" stroke="var(--fill)" stroke-width="15"/><circle cx="66" cy="66" r="54" fill="none" stroke="url(#gr)" stroke-width="15" stroke-linecap="round" transform="rotate(-90 66 66)" stroke-dasharray="' + (outW ? Math.max(1, C * outW / tot) : 0) + ' ' + C + '"' + (outW ? '' : ' opacity="0"') + '/></svg><div><b>' + outW + '</b>' + t('nga ', 'of ') + tot + '</div></div><div><h2>' + t('Kjo javë', 'This week') + '</h2><p>' + outW + t(outW === 1 ? ' punë doli, ' : ' punë dolën, ', outW === 1 ? ' job went out, ' : ' jobs went out, ') + op + t(op === 1 ? ' mbetet' : ' mbeten', ' left') + '</p></div></div>' +
  '<div class="g2">' + W.map(w => '<button class="w glass" data-filter="' + w[5] + '"><div>' + tile(w[0], w[1]) + '<b>' + w[2] + '</b></div><div><span>' + w[3] + '</span><small>' + w[4] + t(' sot', ' today') + '</small></div></button>').join('') + '</div>' +
  '<div class="card"><h2>' + t('Afatet që vijnë', 'Coming deadlines') + '</h2>' + (up.map((j, i) => '<button class="ud" data-job="' + esc(j.id) + '">' + tile('clock', ['orange', 'purple', 'blue', 'teal'][i]) + '<span><b>' + esc(j.title) + '</b><small>' + dayName(j.deadline) + ' ' + hm(j.deadline) + (j.client ? ', ' + esc(j.client) : '') + '</small></span></button>').join('') || empty(t('Asnjë afat përpara.', 'No deadlines ahead.'))) + '</div>' +
  '<div class="card"><h2>' + t('Klientët kryesorë', 'Top clients') + '<span class="mini">' + [['month', t('Muaji', 'Month')], ['year', t('Viti', 'Year')], ['all', t('Gjithë', 'All')]].map(([k, l]) => '<button data-per="' + k + '" class="' + (ui.per === k ? 'on' : '') + '">' + l + '</button>').join('') + '</span></h2>' + (R.length ? R.map((r, i) => '<button class="cr" data-client="' + esc(r.name) + '"><div><p><b>' + esc(r.name) + '</b><strong>' + r.n + t(' punë', r.n === 1 ? ' job' : ' jobs') + '</strong></p><div class="br"><i class="' + PAL[i] + '" style="width:' + r.n / R[0].n * 100 + '%"></i></div></div></button>').join('') : empty(t('Klientët dalin këtu sapo të shtosh punë.', 'Clients show here once you add jobs.'))) + '</div>' +
  '<div class="card"><h2>' + t('Hyrje dhe dalje', 'In and out') + '</h2>' + inOut(all) + '</div>' +
  '<div class="card"><h2>' + t('Mos i harro', "Don't forget") + '</h2>' + follow(now) + '</div></div>';
}
function home() {
  $('#sub').textContent = longDate(Date.now());
  return '<div class="hm"><div><form class="qa glass" id="qForm" autocomplete="off"><button class="qi" aria-label="' + t('Shto punën', 'Add the job') + '">' + ic('plus') + '</button><input id="qTxt" enterkeyhint="done" value="' + esc(ui.qt || '') + '" aria-label="' + t('Punë e re', 'New job') + '" placeholder="' + (isPhone() ? t('Shkruaj një punë të re…', 'Write a new job…') : t('Shkruaj një punë të re dhe shtyp Enter…', 'Write a new job and press Enter…')) + '"><label class="sw pc"><input type="checkbox" id="qDl"' + (ui.qd ? ' checked' : '') + '>' + t('Ka afat', 'Deadline') + '</label><button type="button" class="qp ph" data-a="paste" aria-label="' + t('Ngjit një mesazh', 'Paste a message') + '">' + ic('paste') + '</button></form>' + homeList() + '</div>' + homeSide() + '</div>';
}
function quickAdd() {
  const x = $('#qTxt').value.trim(); if (!x) return $('#qTxt').focus();
  const p = parse(x), g = { title: cap(x), client: p.client || '', phone: p.phone || '' }; $('#qTxt').value = ui.qt = '';
  if (ui.qd) { ui.qd = false; $('#qDl').checked = false; return edit(null, { ...g, deadline: p.deadline > Date.now() ? p.deadline : at(1, 17) }); }
  put('jobs', { id: uid(), qty: '', notes: '', message: '', deadline: null, status: 'work', priority: p.priority || 'normal', source: '', files: [], ...g, nr: Math.max(0, ...[...S.jobs.values()].map(j => j.nr || 0)) + 1, createdAt: Date.now() });
  toast(t('Puna u shtua', 'Job added'));
}
function inOut(all) {
  const d = new Date(), ms = Array.from({ length: 6 }, (_, i) => new Date(d.getFullYear(), d.getMonth() - 5 + i, 1)), n = k => ms.map(m => { const a = m.getTime(), b = new Date(m.getFullYear(), m.getMonth() + 1, 1).getTime(); return all.filter(j => (k === 'createdAt' || j.status === 'out') && j[k] >= a && j[k] < b).length; });
  const I = n('createdAt'), O = n('outAt'), mx = Math.max(4, ...I, ...O), X = i => 20 + i * 52, Y = v => 168 - v / mx * 128, line = a => 'M' + X(0) + ' ' + Y(a[0]) + a.slice(1).map((v, i) => 'C' + (X(i) + 26) + ' ' + Y(a[i]) + ' ' + (X(i + 1) - 26) + ' ' + Y(v) + ' ' + X(i + 1) + ' ' + Y(v)).join('');
  const lab = (v, dy, c) => '<text class="now" style="fill:' + c + '" x="' + X(5) + '" y="' + (Y(v) + dy) + '">' + v + '</text>', up = I[5] >= O[5];
  return '<div class="io"><div><b>' + I[5] + '</b><span>' + t('hyrë në ', 'in, ') + MON[lang][d.getMonth()] + '</span></div><div><b>' + O[5] + '</b><span>' + t('dalë në ', 'out, ') + MON[lang][d.getMonth()] + '</span></div></div><svg class="chart" viewBox="0 0 300 208" role="img" aria-label="' + esc(ms.map((m, i) => MON[lang][m.getMonth()] + ': ' + I[i] + '/' + O[i]).join(', ')) + '"><path d="' + line(I) + 'V178H20Z" fill="url(#ga)"/><path class="ln" d="' + line(O) + '" fill="none" stroke="#12a37a" stroke-width="3.500" stroke-linecap="round"/><path class="ln" d="' + line(I) + '" fill="none" stroke="#2f8bff" stroke-width="4" stroke-linecap="round"/>' + [[O, '#12a37a'], [I, '#2f8bff']].map(([a, c]) => a.map((v, i) => '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="' + (i === 5 ? 6 : 3.5) + '" fill="#fff" stroke="' + c + '" stroke-width="3"/>').join('')).join('') + lab(I[5], up ? -13 : 22, 'var(--ink)') + (I[5] !== O[5] ? lab(O[5], up ? 22 : -13, 'var(--mut)') : '') + ms.map((m, i) => '<text x="' + X(i) + '" y="203"' + (i === 5 ? ' class="now"' : '') + '>' + cap(MON[lang][m.getMonth()].slice(0, 3)) + '</text>').join('') + '</svg>';
}
function follow(now) {
  const L = [];
  for (const j of open()) {
    if (j.snooze > now) continue;
    const rd = j.status === 'ready' && j.readyAt ? dayN(now, j.readyAt) : 0, wd = j.status === 'wait' ? dayN(now, j.waitAt || j.createdAt) : 0;
    if (rd >= 1) L.push([1, 'box', 'green', rd > 1 ? t('Gati prej ' + rd + ' ditësh', 'Ready for ' + rd + ' days') : t('Gati që dje', 'Ready since yesterday'), j, t('Njofto', 'Tell them'), 0]);
    else if (late(j)) L.push([0, 'clock', 'redg', t('Vonesë, ', 'Late, ') + dayName(j.deadline).toLowerCase() + ' ' + hm(j.deadline), j, t('Hape', 'Open'), 1]);
    else if (wd >= 3) L.push([2, 'bell', 'purple', t('Në pritje prej ' + wd + ' ditësh', 'Waiting for ' + wd + ' days'), j, t('Shkruaj', 'Write'), 0]);
  }
  L.sort((a, b) => a[0] - b[0] || (a[4].deadline || 9e15) - (b[4].deadline || 9e15));
  return (L.slice(0, 3).map(x => '<div class="fu">' + tile(x[1], x[2]) + '<div><b>' + esc(x[3]) + '</b><p>' + esc(nice(x[4])) + '</p><div><button class="sb ' + x[2] + '" data-fu="' + (x[6] ? 'open' : 'msg') + '" data-id="' + esc(x[4].id) + '">' + x[5] + '</button><button class="sb q" data-snooze="' + esc(x[4].id) + '">' + t('Më vonë', 'Later') + '</button></div></div></div>').join('') || empty(t('Asgjë e harruar.', 'Nothing forgotten.'))) + (L.length > 3 ? '<p style="color:var(--mut);margin-top:10px;font-size:14px">+' + (L.length - 3) + t(' të tjera te Punët', ' more in Jobs') + '</p>' : '');
}
function jobsV() {
  const F = [['open', t('Të hapura', 'Open'), j => j.status !== 'out'], ['today', t('Sot', 'Today'), j => j.status !== 'out' && j.deadline && j.deadline < sod(Date.now(), 1)], ['late', t('Me vonesë', 'Overdue'), late], ['urgent', t('Urgjente', 'Urgent'), j => j.status !== 'out' && j.priority === 'urgent'], ['wait', stn('wait'), j => j.status === 'wait'], ['work', stn('work'), j => j.status === 'work'], ['ready', stn('ready'), j => j.status === 'ready'], ['out', stn('out'), j => j.status === 'out'], ['all', t('Të gjitha', 'All'), () => 1]];
  const q = norm(ui.q), hit = j => !q || norm([j.title, j.client, j.phone, j.qty, j.notes, j.message, '#' + j.nr].join(' ')).includes(q);
  const all = live('jobs').filter(hit), L = q ? all : all.filter(F.find(f => f[0] === ui.f)[2]);
  L.sort(ui.f === 'out' ? (a, b) => (b.outAt || 0) - (a.outAt || 0) : ui.f === 'all' ? (a, b) => (a.status === 'out') - (b.status === 'out') || bySoon(a, b) : bySoon);
  $('#sub').textContent = q ? L.length + t(' rezultate për “', ' results for “') + ui.q + '”' : open().length + t(' të hapura', ' open');
  const head = '<div class="bar"><div class="chips">' + (ui.mode === 'list' && !q ? F.map(f => '<button class="chip' + (ui.f === f[0] ? ' on' : '') + '" data-f="' + f[0] + '">' + f[1] + '</button>').join('') : '') + '</div><span class="mini">' + [['list', t('Listë', 'List')], ['board', t('Tabelë', 'Board')]].map(([k, l]) => '<button data-jm="' + k + '" class="' + (ui.mode === k ? 'on' : '') + '">' + l + '</button>').join('') + '</span></div>';
  const xl = '<button class="btn ph" style="margin-bottom:12px" data-a="xl">Excel A4</button>';
  if (ui.mode === 'board') return head + '<div class="board">' + STK.map(s => { const c = all.filter(j => j.status === s && (s !== 'out' || j.outAt > Date.now() - 7 * DAY)).sort(s === 'out' ? (a, b) => b.outAt - a.outAt : bySoon); return '<div class="col" data-col="' + s + '"><h3><span class="st ' + s + '" style="display:block">' + stn(s) + '</span><small>' + c.length + (s === 'out' ? t(' në 7 ditë', ' in 7 days') : '') + '</small></h3>' + c.slice(0, 100).map(j => jobRow(j, 1)).join('') + '</div>'; }).join('') + '</div>';
  return head + xl + '<div class="list" id="jobList">' + (L.slice(0, 200).map(j => jobRow(j)).join('') || '<div class="card">' + empty(q ? t('Asgjë nuk u gjet.', 'Nothing found.') : t('Asnjë punë këtu.', 'No jobs here.'), newB()) + '</div>') + (L.length > 200 ? empty(t('Shfaqen 200 të parat. Kërko për të tjerat.', 'Showing the first 200. Search for the rest.')) : '') + '</div>';
}

const evC = j => late(j) ? 'latec' : j.status;
const onDay = d => live('jobs').filter(j => { const x = j.status === 'out' ? j.outAt : j.deadline; return x && dayN(x, d) === 0; }).sort((a, b) => (a.status === 'out') - (b.status === 'out') || a.deadline - b.deadline);
function calV() {
  const c = new Date(ui.cal), wk = ui.week, ph = isPhone(), first = wk ? mon(ui.cal) : mon(new Date(c.getFullYear(), c.getMonth(), 1).getTime());
  const last = new Date(c.getFullYear(), c.getMonth() + 1, 0).getTime(), rows = wk ? 1 : Math.ceil((dayN(last, first) + 1) / 7), max = wk ? 99 : ph ? 6 : innerHeight > 1000 ? 4 : 3;
  const lbl = wk ? shortDate(first) + ' – ' + shortDate(sod(first, 6)) : cap(MON[lang][c.getMonth()]) + ' ' + c.getFullYear(), und = open().filter(j => !j.deadline).length;
  $('#sub').textContent = und ? und + t(' punë pa afat nuk dalin këtu', ' jobs without a deadline are not shown') : ph ? '' : t('Tërhiq një punë te një ditë tjetër për ta ndryshuar afatin', 'Drag a job to another day to change its deadline');
  let h = '<div class="calh"><h2>' + lbl + '</h2><button class="round" data-cal="-1" aria-label="' + t('Prapa', 'Back') + '">' + ic('l') + '</button><button class="round" data-cal="1" aria-label="' + t('Para', 'Forward') + '">' + ic('r') + '</button><button class="btn" data-cal="0">' + t('Sot', 'Today') + '</button><span class="mini">' + [[0, t('Muaji', 'Month')], [1, t('Java', 'Week')]].map(([k, l]) => '<button data-week="' + k + '" class="' + (!!k === wk ? 'on' : '') + '">' + l + '</button>').join('') + '</span></div><div class="card calcard"><div class="cal" style="--rows:' + (wk ? 1.6 : rows) + '">';
  for (let i = 0; i < 7; i++) h += '<div class="dn">' + (ph ? WS[lang][(i + 1) % 7] : cap(WD[lang][(i + 1) % 7])) + '</div>';
  for (let i = 0; i < rows * 7; i++) {
    const d = sod(first, i), J = onDay(d), T = dayN(d, Date.now()) === 0;
    h += '<div class="day' + (T ? ' now' : '') + (!wk && new Date(d).getMonth() !== c.getMonth() ? ' off' : '') + (ph && dayN(d, ui.pick) === 0 ? ' pick' : '') + '" data-day="' + d + '" tabindex="0" role="button" aria-label="' + esc(longDate(d) + ', ' + J.length + t(' punë', ' jobs')) + '"><header><span>' + new Date(d).getDate() + '</span>' + (J.length > max ? '<small>+' + (J.length - max) + '</small>' : '') + '</header><div class="evs">' + J.slice(0, max).map(j => '<span class="ev ' + evC(j) + '"' + (ph ? '' : ' data-job="' + esc(j.id) + '" draggable="' + (j.status !== 'out') + '"') + ' title="' + esc((j.status === 'out' ? '' : hm(j.deadline) + ' ') + nice(j)) + '">' + (j.status === 'out' ? '✓ ' : wk ? hm(j.deadline) + ' ' : '') + esc(j.title) + '</span>').join('') + '</div></div>';
  }
  h += '</div><div class="leg">' + [...STK.slice(0, 3).map(k => [k, stn(k)]), ['latec', t('Vonesë', 'Late')], ['out', stn('out')]].map(([k, l]) => '<span><i class="' + k + '"></i>' + l + '</span>').join('') + '</div></div>';
  if (ph) { const J = onDay(ui.pick); h += '<div class="sel"><h3>' + longDate(ui.pick) + '</h3><div class="list">' + J.map(j => jobRow(j)).join('') + '<div class="card" style="text-align:center;padding:12px">' + (J.length ? '' : '<p style="color:var(--mut);margin-bottom:10px">' + t('Asnjë punë këtë ditë.', 'No jobs this day.') + '</p>') + '<button class="btn" data-newday="' + ui.pick + '">' + ic('plus') + t('Shto punë', 'Add a job') + '</button></div></div></div>'; }
  return h;
}
function clientsV() {
  const R = new Map(ranks().map(r => [norm(r.name), r])), q = norm(ui.q);
  const L = live('clients').filter(c => !q || norm(c.name + ' ' + c.phone).includes(q)).sort((a, b) => (R.get(norm(b.name))?.n || 0) - (R.get(norm(a.name))?.n || 0) || a.name.localeCompare(b.name));
  $('#sub').textContent = live('clients').length + t(' klientë të ruajtur', ' saved clients');
  return '<div class="bar"><button class="btn cta" data-a="newclient">' + ic('plus') + t('Klient i ri', 'New client') + '</button></div>' + (L.length ? '<div class="cgrid">' + L.map(c => { const r = R.get(norm(c.name)); return '<button class="cc glass" data-client="' + esc(c.name) + '"><span class="av ' + hue(c.name) + '">' + esc(ini(c.name)) + '</span><span class="grow"><b>' + esc(c.name) + '</b><small>' + (r ? r.n + t(' punë', r.n === 1 ? ' job' : ' jobs') + (r.open ? ', ' + r.open + t(' hapur', ' open') : '') : t('ende pa punë', 'no jobs yet')) + '</small></span></button>'; }).join('') + '</div>' : '<div class="card">' + empty(q ? t('Asnjë klient me këtë emër.', 'No client with that name.') : t('Kur shkruan një klient të ri te një punë, JobTrack të pyet nëse do ta ruash. Pastaj del këtu.', 'When you type a new client on a job, JobTrack asks if you want to save it. Then it shows here.')) + '</div>');
}
const TQ = () => [[t('Pas 1 ore', 'In 1 hour'), Date.now() + HOUR], [t('Sot 16:00', 'Today 16:00'), at(0, 16)], [t('Nesër 09:00', 'Tomorrow 09:00'), at(1, 9)], [t('Pa orë', 'No time'), 0]].filter(x => !x[1] || x[1] > Date.now());
const quick = (a, k) => a.map(([l, v]) => '<button type="button" class="chip" data-' + k + '="' + v + '">' + l + '</button>').join('');
function todoV() {
  const L = live('todos'), op = L.filter(x => !x.done).sort((a, b) => (a.at || 9e15) - (b.at || 9e15)), n = Date.now(), e = sod(n, 1);
  const G = [[t('Me vonesë', 'Overdue'), op.filter(x => x.at && x.at < n)], [t('Sot', 'Today'), op.filter(x => x.at >= n && x.at < e)], [t('Më vonë', 'Later'), op.filter(x => x.at >= e)], [t('Pa orë', 'No time'), op.filter(x => !x.at)], [t('Të kryera', 'Done'), L.filter(x => x.done && x.doneAt > n - 2 * DAY)]];
  $('#sub').textContent = op.length + t(' të hapura', ' open');
  return '<div id="tSlot"></div><div id="tList">' + (G.filter(g => g[1].length).map(g => '<p class="gt">' + g[0] + '</p><div class="list">' + g[1].map(x => '<div class="todo glass' + (x.done ? ' done' : '') + '"><button class="ck" data-tick="' + esc(x.id) + '" aria-label="' + t('Kryer', 'Done') + '">' + ic('ok') + '</button><div class="tx">' + esc(x.text) + (x.at ? '<small class="' + (!x.done && x.at < n ? 'bad' : '') + '">' + dayName(x.at) + ' ' + hm(x.at) + '</small>' : '') + '</div>' + (!x.done && x.at && x.at < n ? '<button class="btn" data-later="' + esc(x.id) + '">+1 ' + t('orë', 'h') + '</button>' : '') + '<button class="round" style="background:none" data-tdel="' + esc(x.id) + '" aria-label="' + t('Fshij', 'Delete') + '">' + ic('x') + '</button></div>').join('') + '</div>').join('') || '<div class="card" style="margin-top:14px">' + empty(t('Asnjë kujtesë.', 'No reminders.')) + '</div>') + '</div>';
}
const sel = (id, opts, v) => '<select class="in" id="' + id + '">' + opts.map(([k, l]) => '<option value="' + k + '"' + (String(k) === String(v) ? ' selected' : '') + '>' + l + '</option>').join('') + '</select>';
const sw = (id, l, v) => '<label class="sw"><input type="checkbox" id="' + id + '"' + (v ? ' checked' : '') + '>' + l + '</label>';
/* the email card: on or off, how many a day, and at what time */
function mailCard() {
  const s = S.set, T = s.emailTimes || [], v = LS.get('srv', 1), old = api && v < 6;
  return '<h2>' + tile('mail', 'orange') + t('Kujtesa me email', 'Email reminder') + '</h2><p>' + t('Merr një email me të gjitha punët e hapura, edhe kur JobTrack është i mbyllur.', 'Get an email with all open jobs, even when JobTrack is closed.') + '</p>' +
    (!api ? '<p class="bad">' + t('Së pari lidhe Google Drive.', 'Connect Google Drive first.') + '</p>' : old ? '<p class="bad">' + (v === 5 ? t('Edhe një hap: te script.google.com zgjidh “fillo”, shtyp Run dhe prano lejet.', 'One more step: at script.google.com choose “fillo”, click Run and accept the permissions.') : t('Së pari përditëso skriptin e Google (Kodi.gs).', 'Update the Google script (Kodi.gs) first.')) + '</p>' : '') +
    sw('sMail', t('Dërgo email', 'Send emails'), s.emailOn) +
    (s.emailOn ? '<label class="f"><span>' + t('Sa herë në ditë', 'Times a day') + '</span>' + sel('sMailN', Array.from({ length: 8 }, (_, i) => [i + 1, i + 1]), T.length) + '</label><div class="mt">' + T.map((x, i) => '<label class="f"><span>' + t('Ora ', 'Time ') + (i + 1) + '</span><input class="in" type="time" data-mt="' + i + '" value="' + esc(x) + '"></label>').join('') + '</div><label class="f"><span>' + t('Emaili', 'Email address') + '</span><input class="in" id="sMailTo" type="email" autocomplete="email" value="' + esc(s.emailTo) + '" placeholder="' + t('Bosh: emaili i llogarisë Google', 'Empty: your Google account’s email') + '"></label>' + (api && !old ? '<div class="row"><button class="btn" data-a="mail">' + t('Dërgo një provë', 'Send a test') + '</button></div>' : '') : '');
}
function mailUI() { const c = $('#mailCard'); if (c && !c.contains(document.activeElement)) c.innerHTML = mailCard(); }
function prefsV() {
  $('#sub').textContent = '';
  const s = S.set, seg = (id, o, v) => '<div class="seg" id="' + id + '" style="margin-bottom:12px">' + o.map(([k, l]) => '<button data-k="' + k + '" class="' + (k === v ? 'on' : '') + '">' + l + '</button>').join('') + '</div>';
  const drive = api ? '<p>' + (sync === 'err' ? '' : t('E lidhur. Të dhënat janë te dosja “JobTrack” në Google Drive.', 'Connected. Your data is in the “JobTrack” folder in Google Drive.')) + ' <span id="connMsg" class="bad">' + esc(syncErr) + '</span></p><b>' + t('Lidhe telefonin', 'Connect your phone') + '</b><p style="margin:4px 0 0">' + t('Skanoje me kamerën e telefonit. Kodi hap punët e tua, mos ia trego askujt.', 'Scan it with the phone camera. The code opens your jobs, so show it to nobody.') + '</p><div id="qr"></div><div class="row" style="margin-top:12px"><button class="btn" data-a="qr">' + t('Shfaq kodin', 'Show the code') + '</button><button class="btn" data-a="sync">' + t('Sinkronizo tani', 'Sync now') + '</button><button class="btn red" data-a="unlink">' + t('Shkëpute', 'Disconnect') + '</button></div>'
    : '<p>' + t('Ngjit dy gjërat që të jep Google. Hapat janë te udhëzimi.', 'Paste the two things Google gives you. The steps are in the guide.') + '</p><label class="f"><span>' + t('Adresa (Web app URL)', 'Address (Web app URL)') + '</span><input class="in" id="cUrl" autocomplete="off" placeholder="https://script.google.com/…/exec"></label><label class="f"><span>' + t('Çelësi', 'Key') + '</span><input class="in" id="cKey" type="password" autocomplete="off"></label><div class="row"><button class="btn cta" data-a="link">' + t('Lidhe', 'Connect') + '</button><span class="bad" id="connMsg"></span></div>';
  return '<div class="pf"><div class="card"><h2>' + tile('cloud', 'green') + 'Google Drive</h2>' + drive + '</div>' +
  '<div class="card"><h2>' + tile('bell', 'redg') + t('Njoftimet', 'Notifications') + '</h2><div class="two"><label class="f"><span>' + t('Para afatit', 'Before the deadline') + '</span>' + sel('sBefore', [[0, t('Jo', 'No')], [30, '30 min'], [60, t('1 orë', '1 hour')], [120, t('2 orë', '2 hours')], [1440, t('1 ditë', '1 day')]], s.remBefore) + '</label><label class="f"><span>' + t('Kujtoji të hapurat', 'Remind of open jobs') + '</span>' + sel('sEvery', [[0, t('Jo', 'No')], [1, t('Çdo 1 orë', 'Every hour')], [2, t('Çdo 2 orë', 'Every 2 hours')], [4, t('Çdo 4 orë', 'Every 4 hours')]], s.remEvery) + '</label></div><div class="two"><label class="f"><span>' + t('Puna fillon', 'Work starts') + '</span><input class="in" type="time" id="sStart" value="' + esc(s.workStart) + '"></label><label class="f"><span>' + t('Puna mbaron', 'Work ends') + '</span><input class="in" type="time" id="sEnd" value="' + esc(s.workEnd) + '"></label></div>' +
  '<label class="f"><span>' + t('Përmbledhja e parë në telefon', 'First summary on the phone') + '</span><input class="in" type="time" id="sMorning" min="06:30" value="' + esc(s.morning) + '"></label>' + sw('sCal', t('Në telefon përmes Google Calendar', 'On the phone through Google Calendar'), s.calendar !== false) + sw('sSound', t('Me zë', 'With sound'), s.sound) + '<div class="row"><button class="btn" data-a="testrem">' + t('Provo', 'Test') + '</button><button class="btn" id="permBtn" data-a="perm" hidden></button></div></div>' +
  '<div class="card" id="mailCard">' + mailCard() + '</div>' +
  '<div class="card"><h2>' + tile('set', 'purple') + t('Pamja', 'Look') + '</h2>' + seg('sMode', [['auto', 'Auto'], ['light', t('E çelët', 'Light')], ['dark', t('E errët', 'Dark')]], mode) + seg('sLang', [['sq', 'Shqip'], ['en', 'English']], lang) + sw('sLite', t('Pa xham dhe lëvizje (për PC të ngadalta)', 'No glass or motion (for slow PCs)'), LS.get('lite', false)) + '</div>' +
  '<div class="card"><h2>' + tile('box', 'blue') + t('Kopje rezervë', 'Backup') + '</h2><p>' + live('jobs').length + t(' punë, ', ' jobs, ') + live('clients').length + t(' klientë.', ' clients.') + (api ? t(' Çdo mëngjes ruhet edhe një kopje në Drive, për 30 ditë.', ' A copy is also kept in Drive every morning, for 30 days.') : '') + '</p><div class="row"><button class="btn" data-a="backup">' + t('Shkarko', 'Download') + '</button><label class="btn">' + t('Ktheje nga skedari', 'Restore from file') + '<input type="file" id="restore" accept=".json" hidden></label></div>' + (live('jobs').some(j => j.demo) ? '<div class="row" style="margin-top:10px"><button class="btn red" data-a="undemo">' + t('Hiq shembujt', 'Remove the examples') + '</button></div>' : live('jobs').length ? '' : '<div class="row" style="margin-top:10px"><button class="btn" data-a="demo">' + t('Provo me shembuj', 'Try with examples') + '</button></div>') + '</div></div>';
}

const VIEW = { home, jobs: jobsV, calendar: calV, clients: clientsV, todo: todoV, prefs: prefsV };
let dq;
function draw() { if (dq) return; dq = requestAnimationFrame(() => { dq = 0; render(); }); }
function render() {
  if (drag?.on) return;
  const td = live('todos').filter(x => !x.done).length, op = open().length, box = $('#view'), A = document.activeElement;
  $('#nJobs').textContent = op || ''; $('#nTodo').textContent = td || ''; document.title = 'JobTrack' + (op ? ' (' + op + ')' : '');
  // while something is being typed or dragged in the view, wait
  if (box.contains(A) && /INPUT|TEXTAREA|SELECT/.test(A.tagName) && !ui.anim) { if (ui.v === 'todo') { const d = document.createElement('div'); d.innerHTML = todoV(); $('#tList').replaceWith($('#tList', d)); } if (ui.v === 'home') { const d = document.createElement('div'); d.innerHTML = homeList() + homeSide(); $('#hList').replaceWith($('#hList', d)); $('#hSide').replaceWith($('#hSide', d)); if (ui.flip) { slide(ui.flip); ui.flip = null; } } return; }
  if ($('.dragging')) return;
  if (ui.v === 'prefs' && !ui.anim) return;
  const keep = ['.board'].map(s => [s, $(s, box)?.scrollLeft || 0]), fk = box.contains(A) ? ['gr', 'done', 'next', 'job', 'day', 'client', 'filter', 'per', 'cal', 'week', 'f', 'jm', 'tick', 'a'].find(k => A.dataset[k] != null) : null, foc = fk ? '[data-' + fk + '="' + CSS.escape(A.dataset[fk]) + '"]' : '';
  box.className = ui.anim ? 'enter' : ''; ui.anim = false; box.innerHTML = VIEW[ui.v]();
  if (ui.v === 'prefs') permUI(); if (ui.v === 'todo') tMount(A);
  for (const [s, x] of keep) if (x && $(s, box)) $(s, box).scrollLeft = x;
  if (foc) $(foc, box)?.focus({ preventScroll: true });
  if (ui.flip) { if (ui.v === 'home') slide(ui.flip); ui.flip = null; }
}
function route() {
  const h = location.hash.slice(1);
  if (h.startsWith('lidh=')) return pair(h.slice(5));
  if (h === 'new') { history.replaceState(null, '', '#home'); setTimeout(() => edit(null), 300); return route(); }
  if (h === 'share') { history.replaceState(null, '', '#home'); shared(); return route(); }
  ui.v = VIEW[h] ? h : 'home'; ui.anim = true; ui.sort = false;
  if (ui.v !== 'jobs' && ui.v !== 'clients' && ui.q) { ui.q = ''; $('#q').value = ''; }
  $$('[data-v]').forEach(a => { const o = a.dataset.v === ui.v; a.classList.toggle('on', o); o ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  document.body.dataset.v = ui.v; $('#title').textContent = ui.v === 'home' && isPhone() ? t('Sot', 'Today') : t(...VT[ui.v]);
  $('#main').scrollTop = 0; render();
}

/* ===== layers ===== */
let layer = null, back = null, onMod = null;
function openL(el) { if (!layer) back = document.activeElement; if (layer && layer !== el) layer.classList.remove('on'); layer = el; el.classList.add('on'); $('#scrim').classList.add('on'); if (!history.state?.l) history.pushState({ l: 1 }, ''); }
function closeL() { if (!layer) return; layer.classList.remove('on'); $('#scrim').classList.remove('on'); layer = null; onMod = null; $('#acl').hidden = true; back?.focus?.({ preventScroll: true }); }
function modal(html, fn) { const m = $('#modal'); m.innerHTML = html; onMod = fn || null; openL(m); m.scrollTop = 0; setTimeout(() => (m.querySelector('[autofocus]') || m.querySelector('.cta') || m.querySelector('button'))?.focus({ preventScroll: true }), 60); }
function toast(msg, undo) {
  const e = document.createElement('div'); e.className = 'toast'; e.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button>' + t('Ktheje', 'Undo') + '</button>' : '');
  if (undo) $('button', e).onclick = () => { e.remove(); undo(); };
  $('#toasts').append(e); while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove(); setTimeout(() => e.remove(), undo ? 6000 : 2800);
}

/* ===== jobs: moving and editing ===== */
function move(id, st) {
  const o = S.jobs.get(id); if (!o || o.status === st) return; const n = Date.now();
  put('jobs', { ...o, status: st, outAt: st === 'out' ? n : null, readyAt: st === 'ready' ? n : o.readyAt || null, waitAt: st === 'wait' ? n : o.waitAt || null, snooze: 0 }); toast(o.title + ': ' + stn(st), () => put('jobs', o));
}
// ticked: done. Unticked: back to where it was.
function done(id, row) {
  const o = S.jobs.get(id); if (!o) return;
  if (o.status === 'out') return void put('jobs', { ...o, status: o.wasSt || 'work', outAt: null });
  const go = () => { const j = S.jobs.get(id); if (!j || j.status === 'out') return; put('jobs', { ...j, status: 'out', wasSt: j.status, outAt: Date.now(), snooze: 0 }); toast(j.title + ': ' + t('u krye', 'done'), () => put('jobs', { ...S.jobs.get(id), status: j.status, outAt: null })); };
  if (!row || calm.matches) return go(); row.classList.add('dn'); setTimeout(go, 420);
}
let ed = null;
const setSeg = (id, v) => $$('#' + id + ' button').forEach(b => { b.classList.toggle('on', b.dataset.k === v); b.setAttribute('aria-pressed', b.dataset.k === v); });
const segV = id => $('#' + id + ' .on')?.dataset.k;
function edit(job, pre = {}) {
  ed = { j: job ? { ...job } : { id: uid(), title: '', client: '', phone: '', qty: '', notes: '', message: '', deadline: null, status: 'work', priority: 'normal', source: '', files: [], createdAt: Date.now(), ...pre }, isNew: !job, touched: {}, cr: null }; jDt.close(); jEn.close();
  const j = ed.j; $('#dTitle').textContent = job ? t('Puna nr. ', 'Job no. ') + (j.nr || '') : t('Punë e re', 'New job'); $('#dDel').hidden = !job;
  fill(j); $('#aiBar').hidden = !j.message || !!job; $('#aiBar').textContent = t('U plotësua nga mesazhi yt. Kontrolloje.', 'Filled in from your message. Please check it.');
  $('#origBox').hidden = !j.message; $('#orig').textContent = j.message || ''; $('#filesBox').hidden = !api && !(j.files || []).length; showFiles();
  $('#dq').innerHTML = quick([[t('Sot 17:00', 'Today 17:00'), at(0, 17)], [t('Nesër 10:00', 'Tomorrow 10:00'), at(1, 10)], [t('Nesër 17:00', 'Tomorrow 17:00'), at(1, 17)], [t('+3 ditë', '+3 days'), at(3, 12)]].filter(x => x[1] > Date.now()), 'dq'); dlUI(); enUI();
  openL($('#drawer')); $('#form').scrollTop = 0; if (!isPhone()) setTimeout(() => $(j.title && !job ? '#jClient' : '#jTitle').focus({ preventScroll: true }), 80);
}
function fill(j) {
  $('#jClient').value = j.client || ''; $('#jPhone').value = j.phone || ''; $('#jTitle').value = j.title || ''; $('#jQty').value = j.qty || ''; $('#jDeadline').value = toIn(j.deadline); $('#jHas').checked = !!j.deadline; dlUI(); $('#jNotes').value = j.notes || ''; $('#jSource').value = SRC[j.source] ? j.source : '';
  setSeg('jStatus', j.status); setSeg('jPrio', j.priority || 'normal'); links(); again();
}
function dlUI() {
  const on = $('#jHas').checked; $('#dlBox').classList.toggle('on', on); $('#dlIn').hidden = !on; $('#dlTile').className = 'tile ' + (on ? 'orange' : 'teal');
  const x = on ? fromIn($('#jDeadline').value) : null;
  $('#dlHint').textContent = !on ? t('Mbetet në listë derisa ta kryesh', 'Stays in the list until you finish it') : !x ? t('Të kujton para afatit', 'Reminds you before the deadline') : whenTxt(x);
  $('#dlHint').classList.toggle('bad', !!x && x < Date.now()); if (on) jDt.show(); else jDt.close();
  $$('#dq [data-dq]').forEach(b => b.classList.toggle('on', toIn(+b.dataset.dq) === $('#jDeadline').value));
}
/* date and time on the PC: type, scroll, arrows or one click. p is the id prefix, get and set hold the value, area is what scrolls */
const whenTxt = x => { const n = dayN(x, Date.now()); return (n === 0 ? t('Sot', 'Today') : n === 1 ? t('Nesër', 'Tomorrow') : n === -1 ? t('Dje', 'Yesterday') : longDate(x)) + t(' në ', ' at ') + hm(x) + (x < Date.now() ? t('. Kjo orë ka kaluar.', '. This time has passed.') : ''); };
function dtMake(box, p, get, set, area, day) { // day: a past date without a time, for when the job came in
  let mon = null, typing = null, whl = 0, acc = 0;
  const E = k => $('#' + p + k, box), tn = (u, k) => '<div class="tn" data-u="' + u + '"><input id="' + p + k + '" type="text" inputmode="numeric" autocomplete="off">' + [1, -1].map(s => '<button type="button" tabindex="-1" aria-hidden="true" data-st="' + s + '">' + ic(s > 0 ? 'up' : 'dn') + '</button>').join('') + '</div>';
  box.innerHTML = day ? '<span class="dtl"></span><div class="enr"><button type="button" class="dtb" id="' + p + 'D">' + ic('cal') + '<b></b></button><div class="chips" id="' + p + 'Q"></div></div><p class="enh" id="' + p + 'N"></p><div class="dtc" id="' + p + 'C" hidden></div>' : '<div class="dtr"><div class="dtd"><span class="dtl"></span><button type="button" class="dtb" id="' + p + 'D">' + ic('cal') + '<b></b></button></div><div><span class="dtl"></span><div class="dtt">' + tn('h', 'H') + '<span>:</span>' + tn('m', 'M') + '</div></div></div><div class="dtc" id="' + p + 'C" hidden></div><div class="chips" id="' + p + 'Q"></div><div class="chips" id="' + p + 'T"></div>';
  const put2 = (day, h, m) => { const o = new Date(get()), d = new Date(day ?? o); d.setHours(h ?? o.getHours(), m ?? o.getMinutes(), 0, 0); set(d.getTime()); };
  const step = (u, n) => { const d = new Date(get()); if (u === 'h') put2(null, (d.getHours() + n + 24) % 24); else { const m = d.getMinutes(); put2(null, null, ((n > 0 ? Math.floor(m / 5) + 1 : Math.ceil(m / 5) - 1) * 5 + 60) % 60); } };
  function show() {
    const x = get(), d = new Date(x), n = Date.now(), sel = ymd(x), L = $$('.dtl', box); L[0].textContent = day ? t('Data e hyrjes', 'Date it came in') : t('Data', 'Date'); if (!day) L[1].textContent = t('Ora', 'Time');
    $('b', E('D')).textContent = longDate(x) + (d.getFullYear() !== new Date(n).getFullYear() ? ' ' + d.getFullYear() : ''); E('D').setAttribute('aria-expanded', !!mon);
    if (!day) for (const [e, v, l] of [[E('H'), d.getHours(), t('Ora', 'Hour')], [E('M'), d.getMinutes(), t('Minutat', 'Minutes')]]) { e.setAttribute('aria-label', l); if (typing !== e) e.value = p2(v); }
    const Q = [[t('Sot', 'Today'), 0], day ? [t('Dje', 'Yesterday'), -1] : [t('Nesër', 'Tomorrow'), 1]], mo = (8 - new Date(n).getDay()) % 7 || 7; if (day) ; else if (mo > 1) Q.push([cap(WD[lang][1]), mo]); if (!day && mo !== 3) Q.push([t('+3 ditë', '+3 days'), 3]);
    E('Q').innerHTML = Q.map(([l, k]) => '<button type="button" class="chip' + (ymd(sod(n, k)) === sel ? ' on' : '') + '" data-dd="' + sod(n, k) + '">' + l + '</button>').join('');
    if (!day) E('T').innerHTML = [9, 10, 12, 14, 16, 17].map(h => '<button type="button" class="chip' + (hm(x) === p2(h) + ':00' ? ' on' : '') + '" data-dh="' + h + '">' + p2(h) + ':00</button>').join('');
    const c = E('C'); c.hidden = !mon; if (!mon) return;
    const f = new Date(mon), y = f.getFullYear(), m = f.getMonth(), s = -((f.getDay() + 6) % 7), N = Math.ceil((new Date(y, m + 1, 0).getDate() - s) / 7) * 7; let o = '';
    for (let i = 0; i < 7; i++) o += '<span>' + cap(WD[lang][(i + 1) % 7].replace(/^e /, '')).slice(0, 3) + '</span>';
    for (let i = 0; i < N; i++) { const q = new Date(y, m, 1 + s + i), k = ymd(q.getTime()); o += '<button type="button" class="' + (k === sel ? 'on' : k === ymd(n) ? 'now' : (day ? q > n : q < sod(n)) || q.getMonth() !== m ? 'dim' : '') + '"' + (day && q > n ? ' disabled' : '') + ' data-dd="' + q.getTime() + '" aria-label="' + esc(longDate(q.getTime())) + '">' + q.getDate() + '</button>'; }
    c.innerHTML = '<div class="dch"><b>' + cap(MON[lang][m]) + ' ' + y + '</b><button type="button" class="round" data-mv="-1" aria-label="' + t('Muaji i kaluar', 'Previous month') + '">' + ic('up') + '</button><button type="button" class="round" data-mv="1" aria-label="' + t('Muaji tjetër', 'Next month') + '">' + ic('up') + '</button></div><div class="dcg">' + o + '</div>';
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('button'), D = b?.dataset; if (e.target.matches('.tn input')) e.target.select(); if (!b) return;
    if (b === E('D')) { const d = new Date(get()); mon = mon ? null : new Date(d.getFullYear(), d.getMonth(), 1).getTime(); show(); if (mon) E('C').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    else if (D.st) step(b.parentNode.dataset.u, +D.st);
    else if (D.mv) { const d = new Date(mon); mon = new Date(d.getFullYear(), d.getMonth() + +D.mv, 1).getTime(); show(); }
    else if (D.dd) { mon = null; put2(+D.dd); }
    else if (D.dh) put2(null, +D.dh, 0);
  });
  // two digits finish the hour and move on to the minutes, so 1430 becomes 14:30 and 930 becomes 09:30
  box.addEventListener('input', e => {
    const el = e.target, H = el === E('H'), whole = el.value.match(/^\s*(\d{1,2})\D(\d{1,2})\s*$/) || el.value.match(/^\s*(\d{2})(\d{2})\s*$/);
    if (whole) { typing = null; return put2(null, Math.min(23, +whole[1]), Math.min(59, +whole[2])); }
    const colon = /\D/.test(el.value), s = el.value.replace(/\D/g, '').slice(0, 2), mx = H ? 23 : 59; typing = el; el.value = s;
    if (!s) return; if (+s > mx) shake(el.parentNode); put2(null, H ? Math.min(mx, +s) : null, H ? null : Math.min(mx, +s));
    if (s.length === 2 || +s > (H ? 2 : 5) || colon) { typing = null; show(); if (H) E('M').focus(); else el.select(); }
  });
  box.addEventListener('focusin', e => { if (e.target.matches('.tn input')) e.target.select(); });
  box.addEventListener('focusout', () => { if (typing) { typing = null; show(); } });
  box.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mon) { e.stopPropagation(); mon = null; show(); E('D').focus(); }
    const u = e.target.closest('.tn')?.dataset.u; if (u && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); typing = null; step(u, e.key === 'ArrowUp' ? 1 : -1); e.target.select(); }
  });
  // the wheel changes the time only when it starts there, not when the page scrolls past
  area.addEventListener('wheel', e => {
    const n = Date.now(), w = e.target.closest?.('.tn'), run = n - whl < 350; if (!w || !box.contains(w)) { whl = n; acc = 0; return; } if (run) { whl = n; return; }
    e.preventDefault(); typing = null; if (Math.sign(e.deltaY) !== Math.sign(acc)) acc = 0; acc += e.deltaMode ? e.deltaY * 40 : e.deltaY; if (Math.abs(acc) >= 40) { step(w.dataset.u, acc < 0 ? 1 : -1); acc = 0; }
  }, { passive: false });
  return { show, close() { mon = null; } };
}
const jDt = dtMake($('#dt'), 'dt', () => fromIn($('#jDeadline').value) || at(1, 17), x => { $('#jDeadline').value = toIn(x); if (ed) ed.touched.jDeadline = 1; dlUI(); }, $('#form'));

/* the reminder form is made once and kept, so a redraw never loses what is being set */
let tBox = null, tDt = null, tLang = '';
function tMount(A) {
  if (!tBox || tLang !== lang) {
    const old = tBox ? [$('#tTxt', tBox).value, $('#tAt', tBox).value] : ['', '']; tLang = lang; tBox = document.createElement('div'); tBox.className = 'card'; tBox.style.marginBottom = '6px';
    tBox.innerHTML = '<form id="tForm"><div class="add"><input class="in" id="tTxt" autocomplete="off" aria-label="' + t('Kujtesë', 'Reminder') + '" placeholder="' + t('Çfarë të mos harrosh?', 'What should you not forget?') + '"><input class="in ph" id="tAt" type="datetime-local" aria-label="' + t('Kur', 'When') + '"><button class="btn cta" style="justify-content:center">' + ic('plus') + t('Shto', 'Add') + '</button></div><div class="chips" id="tQ"></div><div class="pc" id="tPick" hidden><p id="tHint"></p><div id="tt"></div></div></form>';
    $('#tTxt', tBox).value = old[0]; $('#tAt', tBox).value = old[1]; $('#tAt', tBox).addEventListener('input', tUI);
    tDt = dtMake($('#tt', tBox), 'tt', () => fromIn($('#tAt', tBox).value) || sod(Date.now()) + (new Date().getHours() + 1) * HOUR, x => { $('#tAt', tBox).value = toIn(x); tUI(); }, $('#main'));
  }
  $('#tSlot').replaceWith(tBox); tUI(); if (A && A !== document.activeElement && tBox.contains(A)) A.focus({ preventScroll: true });
}
function tUI() {
  const v = $('#tAt', tBox).value, x = fromIn(v), Q = TQ();
  $('#tQ', tBox).innerHTML = Q.map(([l, k]) => '<button type="button" class="chip' + ((k ? toIn(k) === v : !v) ? ' on' : '') + '" data-tq="' + k + '">' + l + '</button>').join('') + '<button type="button" class="chip pc' + (v && !Q.some(q => q[1] && toIn(q[1]) === v) ? ' on' : '') + '" data-tq="pick">' + t('Zgjidh datën dhe orën', 'Choose date and time') + '</button>';
  $('#tPick', tBox).hidden = !v; if (!v) return tDt.close();
  $('#tHint', tBox).textContent = whenTxt(x); $('#tHint', tBox).className = x < Date.now() ? 'bad' : ''; tDt.show();
}
// the day a job came in decides where it stands on the main list; today puts it on top
const cameIn = () => ed?.cr ?? ed?.j.createdAt ?? Date.now();
function enUI() {
  jEn.show(); const c = ed && ed.cr != null, n = dayN(cameIn(), Date.now());
  $('#enD').classList.toggle('ch', !!c); $('#enN').textContent = !c || $('#jStatus .on')?.dataset.k === 'out' || ($('#jHas').checked && fromIn($('#jDeadline').value) < Date.now()) ? '' : t('Pas ruajtjes del te “', 'After saving it is under “') + (n === 0 ? t('Shtuar sot', 'Added today') : n === -1 ? t('Shtuar dje', 'Added yesterday') : t('Më herët', 'Earlier')) + '”';
}
const jEn = dtMake($('#en'), 'en', cameIn, x => {
  const o = ed.j.createdAt || Date.now(), s = ymd(x) === ymd(Date.now()); ed.cr = !ed.isNew && ymd(x) === ymd(o) ? null : ed.isNew && s ? null : s ? Date.now() : x; enUI();
}, $('#form'), true);
const read = () => ({ ...ed.j, client: $('#jClient').value.trim().replace(/\s+/g, ' '), phone: $('#jPhone').value.trim(), title: $('#jTitle').value.trim(), qty: $('#jQty').value.trim(), deadline: $('#jHas').checked ? fromIn($('#jDeadline').value) : null, notes: $('#jNotes').value.trim(), source: $('#jSource').value, status: segV('jStatus'), priority: segV('jPrio') });
function intl(p) { let d = String(p || '').replace(/[^\d+]/g, ''); if (d.startsWith('00')) d = '+' + d.slice(2); else if (d.startsWith('0')) d = '+383' + d.slice(1); else if (d && !d.startsWith('+')) d = '+' + d; return d.length > 8 ? d.slice(1) : ''; }
const phoneL = n => '<a href="https://wa.me/' + n + '" target="_blank" rel="noopener">WhatsApp</a><a href="viber://chat?number=%2B' + n + '">Viber</a><a href="tel:+' + n + '">' + t('Thirr', 'Call') + '</a>';
function links() { const n = intl($('#jPhone').value); $('#jLinks').innerHTML = n ? phoneL(n) : ''; }
function again() {
  const c = norm($('#jClient').value), L = c && ed.isNew ? live('jobs').filter(j => norm(j.client) === c && j.id !== ed.j.id).sort((a, b) => b.createdAt - a.createdAt)[0] : null, el = $('#again');
  el.hidden = !L || !!$('#jTitle').value; if (L) { el.innerHTML = '<div><b>' + t('Përsërit punën e fundit', 'Repeat the last job') + '</b><small>' + esc([L.title, L.qty].filter(Boolean).join(', ')) + '</small></div><button type="button" class="btn">' + t('Përsërit', 'Repeat') + '</button>'; $('button', el).onclick = () => { $('#jTitle').value = L.title; $('#jQty').value = L.qty || ''; $('#jNotes').value = L.notes || ''; el.hidden = true; $('#jQty').focus(); }; }
}
/* client suggestions from the first letter */
let acI = 0, acL = [];
function suggest() {
  const q = norm($('#jClient').value), box = $('#acl'); if (!q) { box.hidden = true; return; }
  const R = new Map(ranks().map(r => [norm(r.name), r]));
  acL = live('clients').map(c => { const n = norm(c.name), k = n.startsWith(q) ? 0 : n.split(/[^\p{L}\p{N}]+/u).some(w => w.startsWith(q)) ? 1 : q.length > 1 && n.includes(q) ? 2 : 9; return { c, k, r: R.get(n) }; }).filter(x => x.k < 9).sort((a, b) => a.k - b.k || (b.r?.n || 0) - (a.r?.n || 0)).slice(0, 6);
  if (!acL.length || (acL.length === 1 && norm(acL[0].c.name) === q)) { box.hidden = true; return; }
  acI = 0; box.hidden = false; box.innerHTML = acL.map((x, i) => '<button type="button" data-ac="' + i + '" class="' + (i ? '' : 'on') + '"><span class="av ' + hue(x.c.name) + '">' + esc(ini(x.c.name)) + '</span><span><b>' + esc(x.c.name) + '</b><small>' + (x.r ? x.r.n + t(' punë, e fundit: ', x.r.n === 1 ? ' job, last: ' : ' jobs, last: ') + esc(x.r.last.title) : t('ende pa punë', 'no jobs yet')) + '</small></span></button>').join('');
}
function pickC(i) { const c = acL[i]?.c; if (!c) return; $('#jClient').value = c.name; if (c.phone && !$('#jPhone').value) $('#jPhone').value = c.phone; $('#acl').hidden = true; links(); again(); $('#jTitle').focus(); }
function shake(el) { el.focus(); if (!calm.matches) el.animate([{ transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'none' }], 240); }
function save() {
  const j = read(); if (!j.title) { shake($('#jTitle')); toast(t('Shkruaj çfarë duhet bërë', 'Write what needs to be done')); return; }
  if ($('#jHas').checked && !j.deadline) { shake($('#dlIn')); toast(t('Zgjidh afatin, ose fike “Ka afat”', 'Choose the deadline, or turn “Has a deadline” off')); return; }
  const c = findC(j.client); if (c) { j.client = c.name; if (j.phone && !c.phone) put('clients', { ...c, phone: j.phone }); }
  const nw = ed.isNew, old = S.jobs.get(j.id), n = Date.now();
  if (nw) { j.nr = Math.max(0, ...[...S.jobs.values()].map(x => x.nr || 0)) + 1; j.createdAt = n; }
  if (ed.cr != null) { j.createdAt = ed.cr; j.ord = null; }
  if (old?.status !== j.status) { j.outAt = j.status === 'out' ? n : null; if (j.status === 'ready') j.readyAt = n; if (j.status === 'wait') j.waitAt = n; }
  if (old?.deadline !== j.deadline) j.snooze = 0;
  put('jobs', j); closeL(); toast(nw ? t('Puna u ruajt', 'Job saved') : t('U ruajt', 'Saved'));
  if (j.client && !c && norm(old?.client) !== norm(j.client)) setTimeout(() => askClient(j), 150);
}
function askClient(j) {
  modal('<h2>' + t('Ta ruaj “', 'Save “') + esc(j.client) + t('” si klient?', '” as a client?') + '</h2><p>' + t('Herën tjetër del sapo ta shkruash shkronjën e parë.', 'Next time it shows as soon as you type the first letter.') + '</p>' + (j.phone ? '<p style="margin-top:-8px">' + esc(j.phone) + '</p>' : '') + '<div class="mf"><button class="btn" data-m="no">' + t('Jo këtë herë', 'Not this time') + '</button><button class="btn cta" data-m="yes">' + t('Po, ruaje', 'Yes, save') + '</button></div>',
    k => { closeL(); if (k === 'yes') { put('clients', { id: uid(), name: j.client, phone: j.phone || '', notes: '', createdAt: Date.now() }); toast(j.client + t(' u ruajt', ' saved')); } });
}
/* files go to Drive, next to the job data */
function showFiles() { $('#files').innerHTML = (ed.j.files || []).map(f => '<a href="' + esc(/^https:/.test(f.url) ? f.url : '#') + '" target="_blank" rel="noopener">' + esc(f.name) + '</a>').join(''); }
async function addFiles(list) {
  if (!api) return; const my = ed, lb = $('#fileLbl span');
  for (const f of list) {
    if (f.size > 20e6) { toast(f.name + ': ' + t('mbi 20 MB', 'over 20 MB')); continue; }
    lb.textContent = t('Duke ngarkuar ', 'Uploading ') + f.name;
    try {
      const b = await new Promise((r, x) => { const q = new FileReader(); q.onload = () => r(q.result.split(',')[1]); q.onerror = x; q.readAsDataURL(f); });
      const r = await call({ action: 'upload', name: f.name, type: f.type, data: b, folder: [$('#jClient').value.trim(), $('#jTitle').value.trim() || t('Punë', 'Job')].filter(Boolean).join(' - ') });
      my.j.files = [...(my.j.files || []), r.file];
      if (ed === my) showFiles(); if (S.jobs.has(my.j.id)) put('jobs', { ...S.jobs.get(my.j.id), files: my.j.files });
    } catch (e) { toast(t('Skedari nuk u ngarkua', 'The file was not uploaded')); }
  }
  lb.textContent = t('Shto skedar', 'Add a file');
}

/* ===== reading a pasted message ===== */
function parse(text) {
  const r = {}, n = norm(text);
  const ph = (text.match(/\+?\d[\d\s\-()/]{6,}\d/g) || []).find(x => { const d = x.replace(/\D/g, ''); return d.length >= 8 && d.length <= 14 && /^(\+|0)/.test(x.trim()); }); if (ph) r.phone = ph.trim();
  const sz = text.match(/\d+(?:[.,]\d+)?\s*(?:cm|mm|m)?\s*[x×*]\s*\d+(?:[.,]\d+)?\s*(?:cm|mm|m2|m²|m\b)?/i), q = text.match(/\b\d+\s*(?:cop[eëa]\p{L}*|pcs|pieces|kart[eë]?vizit\p{L}*|stiker\p{L}*|fletushk\p{L}*|flyer\p{L}*|etiket\p{L}*|banner\p{L}*)/iu);
  r.qty = [q?.[0], sz?.[0]].filter(Boolean).map(s => s.trim()).join(', ');
  const D = ['diel(?:en?)?|sunday', 'henen?|monday', 'marten?|tuesday', 'merkuren?|wednesday', 'enjten?|thursday', 'premten?|friday', 'shtunen?|saturday']; let d = null;
  if (/\bpasneser/.test(n)) d = 2; else if (/\bneser|\btomorrow/.test(n)) d = 1; else if (/\b(sot|sonte|today|tonight)\b/.test(n)) d = 0; else D.forEach((w, i) => { if (d == null && new RegExp('\\b(?:' + w + ')\\b').test(n)) d = (i - new Date().getDay() + 7) % 7 || 7; });
  let base = d == null ? null : sod(Date.now(), d); const m = n.match(/(?:^|\s)(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?(?=\s|$|[,.!?])/);
  if (base == null && m && +m[1] <= 31 && +m[2] <= 12 && +m[1] && +m[2]) { const y = m[3] ? (+m[3] < 100 ? 2000 : 0) + +m[3] : new Date().getFullYear(); let x = new Date(y, m[2] - 1, +m[1]).getTime(); if (!m[3] && x < sod()) x = new Date(y + 1, m[2] - 1, +m[1]).getTime(); base = x; }
  if (base != null) { const h = n.match(/(?:\bora|\bores|\bat)\s*(\d{1,2})(?:[:.](\d{2}))?/) || n.match(/\b(\d{1,2}):(\d{2})\b/), x = new Date(base); let H = 17, M = 0; if (h && +h[1] < 24) { H = +h[1]; M = +(h[2] || 0); if (H && H < 7) H += 12; } x.setHours(H, M); r.deadline = x.getTime(); }
  if (/urgj|urgent|asap|emergj|sa me shpejt/.test(n)) r.priority = 'urgent';
  let f = text.replace(/^\s*(?:(?:p[eë]rsh[eë]ndetje|tung|mir[eë]\s?dita|mir[eë]\s?mbr[eë]ma|mir[eë]\s?m[eë]ngjes|hello|hi|hey|good (?:morning|afternoon))[\s,!.]*)+/i, '');
  const P = f.split(/[\n!?]|\.(?!\d)/).map(x => x.trim()).filter(x => x.length > 3), need = /duhe[nt]\b|nevoj|\bdua\b|duam|porosi|need|want|order|kushton|\d/i;
  f = P.find(x => need.test(x)) || P[0] || text.trim();
  for (let i = 0; i < 4; i++) f = f.replace(/^(?:ju lutem|ju lutemi|a mund(?:eni)? t[eë] (?:m[eë]|na)|(?:m[eë]|na|po m[eë]|po na) duhe[nt]|(?:kam|kemi) nevoj[eë] p[eë]r|dua|duam|do t[eë] (?:doja|donim)|kisha dashur|sa (?:m[eë] |na )?(?:kushton|kushtojn[eë]|del|b[eë]n)|i need|we need|how much (?:is|are|for)|can you(?: make)?|please|nj[eë]|an?)[\s,]+/i, '');
  f = f.replace(/[\s,]+(?:(?:p[eë]r|deri|n[eë]|by|for|until|on)\s+)?(?:(?:t[eë]|m[eë]|n[eë])\s+)?(?:pasnes[eë]r|nes[eë]r|sot|sonte|tomorrow|today|tonight|h[eë]n[eë]n?|mart[eë]n?|m[eë]rkur[eë]n?|enjten?|premten?|shtun[eë]n?|diel[eë]n|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d{1,2}[./]\d{1,2}(?:[./]\d{2,4})?)(?=[\s,.]|$).*$/i, '').replace(/[\s,]+(?:urgjent|urgent|sa kushton)\S*$/i, '').trim() || f;
  { let g = sz ? f.replace(sz[0].trim(), ' ') : f; g = g.replace(/^\s*\d+\s*(?:cop[eëa]\p{L}*|pcs|pieces)\s+/iu, '').replace(/^\s*\d+\s+(?=\p{L}{4})/u, '').replace(/\s+/g, ' ').replace(/[\s,]+$/, '').trim(); if (g.length > 2) f = g; }
  r.title = cap(f.length > 70 ? f.slice(0, 68).replace(/\s\S*$/, '') + '…' : f);
  // a saved client named in the message, or writing from a saved number
  const cl = live('clients').filter(c => norm(c.name).length > 2 && n.includes(norm(c.name))).sort((a, b) => b.name.length - a.name.length)[0] || (r.phone && live('clients').find(c => intl(c.phone) && intl(c.phone) === intl(r.phone)));
  if (cl) { r.client = cl.name; r.phone ||= cl.phone; }
  return r;
}
const sendFiles = F => { if (!F?.length) return; if (api) addFiles(F); else toast(t('Skedarët ruhen pasi të lidhësh Drive', 'Files are saved once Drive is connected')); };
function fromText(text, src, F) { edit(null, { ...parse(text), message: text, source: src }); sendFiles(F); }
function pasteBox(text = '') {
  let src = '';
  modal('<h2>' + t('Ngjit mesazhin', 'Paste the message') + '</h2><p>' + t('Nga emaili, Viber, WhatsApp ose Facebook. JobTrack e kthen në punë.', 'From email, Viber, WhatsApp or Facebook. JobTrack turns it into a job.') + '</p><textarea class="in" id="pTxt" rows="6" autofocus placeholder="' + t('Përshëndetje, na duhen 500 kartëvizita për të premten…', 'Hi, we need 500 business cards for Friday…') + '"></textarea><div class="chips" id="pSrc" style="margin-top:12px">' + Object.entries(SRC).slice(0, 5).map(([k, l]) => '<button class="chip' + (k === src ? ' on' : '') + '" data-src="' + k + '">' + t(...l) + '</button>').join('') + '</div><div class="mf"><button class="btn" data-m="x">' + t('Anulo', 'Cancel') + '</button><button class="btn cta" data-m="go">' + t('Bëje punë', 'Make it a job') + '</button></div>',
    k => { if (k !== 'go') return closeL(); const v = $('#pTxt').value.trim(); if (!v) return shake($('#pTxt')); fromText(v, src); });
  $('#pTxt').value = text; $('#pSrc').onclick = e => { const b = e.target.closest('[data-src]'); if (b) { src = src === b.dataset.src ? '' : b.dataset.src; $$('#pSrc .chip').forEach(c => c.classList.toggle('on', c.dataset.src === src)); } };
}
async function shared() {
  try {
    const c = await caches.open('jt-share'), r = await c.match('share-text'); if (!r) return;
    const s = await r.json(), F = []; for (let i = 0; i < s.files.length; i++) { const x = await c.match('share-file-' + i); if (x) F.push(new File([await x.blob()], s.files[i].name, { type: s.files[i].type })); }
    for (const k of await c.keys()) await c.delete(k);
    if (s.text) fromText(s.text, '', F); else { edit(null); sendFiles(F); }
  } catch (e) {}
}

/* ===== sheets: day, client, Excel ===== */
function daySheet(d) { const J = onDay(d); modal('<h2>' + longDate(d) + '</h2><p>' + (J.length ? J.length + t(' punë', J.length === 1 ? ' job' : ' jobs') : t('Asnjë punë këtë ditë.', 'No jobs this day.')) + '</p><div class="list">' + J.map(j => jobRow(j)).join('') + '</div><div class="mf"><button class="btn" data-m="x">' + t('Mbyll', 'Close') + '</button><button class="btn cta" data-newday="' + d + '">' + ic('plus') + t('Shto punë', 'Add a job') + '</button></div>', closeL); }
function clientSheet(name, isNew) {
  const c = isNew ? { id: uid(), name: '', phone: '', notes: '', createdAt: Date.now() } : findC(name), v = c || { name }, J = isNew ? [] : live('jobs').filter(j => norm(j.client) === norm(name)).sort((a, b) => (a.status === 'out') - (b.status === 'out') || bySoon(a, b)), n = intl(v.phone);
  modal('<h2>' + esc(isNew ? t('Klient i ri', 'New client') : v.name) + '</h2>' + (isNew ? '' : '<p>' + J.length + t(' punë, ', ' jobs, ') + J.filter(j => j.status !== 'out').length + t(' të hapura', ' open') + '</p>') +
    (c ? '<div class="two"><label class="f"><span>' + t('Emri', 'Name') + '</span><input class="in" id="kN" value="' + esc(c.name) + '"' + (isNew ? ' autofocus' : '') + '></label><label class="f"><span>' + t('Telefoni', 'Phone') + '</span><input class="in" id="kP" type="tel" value="' + esc(c.phone) + '"></label></div><label class="f"><span>' + t('Shënime', 'Notes') + '</span><input class="in" id="kO" value="' + esc(c.notes) + '"></label>' : '<div class="row" style="margin-bottom:14px"><button class="btn cta" data-m="add">' + t('Ruaje si klient', 'Save as a client') + '</button></div>') +
    (n ? '<div class="links">' + phoneL(n) + '</div>' : '') +
    '<div class="list">' + J.slice(0, 30).map(j => jobRow(j)).join('') + '</div><div class="mf">' + (c && !isNew ? '<button class="btn red" data-m="del">' + t('Fshij', 'Delete') + '</button><span class="grow"></span>' : '') + (isNew ? '<button class="btn" data-m="x">' + t('Anulo', 'Cancel') + '</button>' : '<button class="btn" data-m="job">' + ic('plus') + t('Punë e re', 'New job') + '</button>') + (c ? '<button class="btn cta" data-m="save">' + t('Ruaj', 'Save') + '</button>' : '') + '</div>',
    k => {
      if (k === 'job') return edit(null, { client: v.name, phone: v.phone || '' });
      if (k === 'add') { put('clients', { id: uid(), name, phone: J.find(j => j.phone)?.phone || '', notes: '', createdAt: Date.now() }); toast(t('U ruajt', 'Saved')); }
      if (k === 'del') { del('clients', c); toast(t('Klienti u fshi, punët mbeten', 'Client deleted, the jobs stay'), () => put('clients', { ...c, deleted: false })); }
      if (k === 'save') {
        const nn = $('#kN').value.trim().replace(/\s+/g, ' '), dup = findC(nn); if (!nn) return shake($('#kN')); if (dup && dup.id !== c.id) { toast(t('Ky klient ekziston', 'This client already exists')); return shake($('#kN')); }
        put('clients', { ...c, name: nn, phone: $('#kP').value.trim(), notes: $('#kO').value.trim() });
        if (!isNew && nn !== c.name) live('jobs').filter(j => norm(j.client) === norm(c.name)).forEach(j => put('jobs', { ...j, client: nn }));
        toast(t('U ruajt', 'Saved'));
      }
      closeL();
    });
}
function xlSheet() {
  const o = open().sort(bySoon), w1 = sod(mon(), 7), G = [['a', t('Të gjitha punët e hapura', 'All open jobs'), o], ['t', t('Sot dhe me vonesë', 'Today and overdue'), o.filter(j => j.deadline && j.deadline < sod(Date.now(), 1))], ['w', t('Deri në fund të javës', 'Until the end of the week'), o.filter(j => j.deadline && j.deadline < w1)]];
  modal('<h2>' + t('Excel për printim', 'Excel for printing') + '</h2><p>' + t('Në format A4, gati për printim.', 'In A4 format, ready to print.') + '</p>' + G.map(g => '<button class="choice" data-m="' + g[0] + '"><b>' + g[1] + '</b><small>' + g[2].length + t(' punë', ' jobs') + '</small></button>').join('') + '<div class="mf"><button class="btn" data-m="x">' + t('Anulo', 'Cancel') + '</button></div>',
    k => { const g = G.find(x => x[0] === k); closeL(); if (g) { if (!g[2].length) return toast(t('Asnjë punë për listën', 'No jobs for the list')); excel(g[1], g[2]).catch(e => { console.error(e); toast(t('Excel nuk u krijua', 'The Excel file was not made')); }); } });
}
const script = src => new Promise((r, x) => { const s = document.createElement('script'); s.src = src; s.onload = r; s.onerror = x; document.head.append(s); });
async function excel(name, L) {
  if (!window.ExcelJS) { toast(t('Duke e bërë Excel-in…', 'Making the Excel file…')); await script('exceljs.min.js'); }
  const wb = new ExcelJS.Workbook(); wb.creator = 'JobTrack'; const ws = wb.addWorksheet(t('Punët', 'Jobs'), { views: [{ state: 'frozen', ySplit: 5, showGridLines: false }] }), now = new Date();
  ws.pageSetup = { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, horizontalCentered: true, margins: { left: .4, right: .4, top: .45, bottom: .55, header: .2, footer: .25 }, printTitlesRow: '5:5' };
  ws.headerFooter.oddFooter = '&L&9JobTrack&R&9' + t('Faqja', 'Page') + ' &P / &N';
  const H = ['', t('Nr.', 'No.'), t('Afati', 'Deadline'), t('Klienti', 'Client'), t('Puna', 'Job'), t('Sasia / masat', 'Quantity / sizes'), t('Statusi', 'Status'), t('Shënim', 'Notes')], Wd = [4.5, 7, 19, 25, 38, 22, 13, 32], INK = 'FF15171C', MUT = 'FF5C6370', RED = 'FFC4202E', solid = c => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: c } });
  ws.columns = Wd.map(width => ({ width })); const font = (o = {}) => ({ name: 'Calibri', size: 11, color: { argb: INK }, ...o });
  ws.mergeCells('A1:E1'); ws.mergeCells('A2:E2'); ws.getCell('A1').value = name; ws.getCell('A1').font = font({ size: 24, bold: true }); ws.getCell('A2').value = longDate(now) + ' ' + now.getFullYear() + ', ' + hm(now); ws.getCell('A2').font = font({ color: { argb: MUT } }); ws.getRow(1).height = 34;
  [['F', L.length, t('punë', 'jobs'), INK], ['G', L.filter(j => j.status === 'ready').length, t('gati', 'ready'), INK], ['H', L.filter(late).length, t('me vonesë', 'overdue'), L.some(late) ? RED : INK]].forEach(([c, v, l, k]) => { const a = ws.getCell(c + 1), b = ws.getCell(c + 2); a.value = v; a.font = font({ size: 22, bold: true, color: { argb: k } }); b.value = l; b.font = font({ color: { argb: MUT } }); a.alignment = b.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 }; });
  ws.getRow(3).height = 6; ws.getRow(4).height = 4; for (let c = 1; c <= 8; c++) ws.getCell(4, c).fill = solid('FFF7631F');
  const hr = ws.getRow(5); hr.height = 25; H.forEach((h, i) => { const c = hr.getCell(i + 1); c.value = h; c.font = font({ bold: true, color: { argb: 'FFFFFFFF' } }); c.fill = solid('FF22262F'); c.alignment = { vertical: 'middle', horizontal: 'left', indent: i > 1 ? 1 : 0 }; });
  const SC = { wait: ['FF5B2BD0', 'FFEFE8FF'], work: ['FFB23A00', 'FFFFEADC'], ready: ['FF0E7A3A', 'FFE0F6E8'] };
  L.forEach((j, i) => {
    const lt = late(j), d = j.deadline ? new Date(j.deadline) : null, note = [lt ? t('ME VONESË', 'OVERDUE') : '', j.priority === 'urgent' ? t('URGJENT', 'URGENT') : '', j.notes].filter(Boolean).join('. '), r = ws.getRow(i + 6);
    const V = ['☐', j.nr || '', d ? p2(d.getDate()) + '.' + p2(d.getMonth() + 1) + '.' + d.getFullYear() + '  ' + hm(d) : t('Pa afat', 'No deadline'), j.client || '', j.title, j.qty || '', stn(j.status), note];
    r.height = Math.max(27, 15.5 * Math.max(...V.map((v, k) => k < 3 ? 1 : String(v).split('\n').reduce((a, s) => a + Math.max(1, Math.ceil(s.length * 1.12 / (Wd[k] - 2))), 0))) + 11);
    V.forEach((v, k) => { const c = r.getCell(k + 1); c.value = v; c.font = font(k === 0 ? { size: 15 } : k === 1 ? { color: { argb: MUT } } : k === 2 ? { bold: true, color: { argb: lt ? RED : INK } } : k === 3 ? { bold: true } : k === 6 ? { bold: true, color: { argb: SC[j.status][0] } } : k === 7 && (lt || j.priority === 'urgent') ? { bold: true, color: { argb: RED } } : {}); c.alignment = { vertical: 'middle', wrapText: k > 2, horizontal: k === 0 ? 'center' : 'left', indent: k > 1 ? 1 : 0 }; if (k === 6) c.fill = solid(SC[j.status][1]); else if (i % 2) c.fill = solid('FFF5F7FA'); c.border = { bottom: { style: 'thin', color: { argb: 'FFDDE1E8' } } }; });
  });
  ws.pageSetup.printArea = 'A1:H' + (L.length + 5);
  await saveFile('JobTrack ' + ymd(now) + '.xlsx', new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
}
async function saveFile(filename, data) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); toast(filename + t(' u shkarkua', ' downloaded'));
}

/* ===== reminders on this device ===== */
let actx;
function chime() { if (!S.set.sound) return; try { actx ||= new (window.AudioContext || window.webkitAudioContext)(); const n = actx.currentTime; [784, 1175].forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f; o.connect(g); g.connect(actx.destination); g.gain.setValueAtTime(0, n + i * .13); g.gain.linearRampToValueAtTime(.16, n + i * .13 + .02); g.gain.exponentialRampToValueAtTime(.001, n + i * .13 + .6); o.start(n + i * .13); o.stop(n + i * .13 + .65); }); } catch (e) {} }
function os(title, body, tag) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  // on the phone Google Calendar already sends these
  if (api && S.set.calendar !== false && /Android|iPhone/i.test(navigator.userAgent) && tag !== 'test') return;
  const o = { body, tag, icon: 'icon-192.png', requireInteraction: true }, plain = () => new Notification(title, o);
  if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(r => r ? r.showNotification(title, o) : plain()).catch(() => {}); else plain();
}
function alertC(title, body, i, c, acts, tag) {
  const e = document.createElement('div'); e.className = 'al'; e.innerHTML = tile(i, c) + '<div><b>' + esc(title) + '</b><p>' + esc(body) + '</p><div class="row"></div></div>';
  const all = [...acts, [t('Mbyll', 'Close'), 0]]; all.forEach(([l, f], k) => { const b = document.createElement('button'); b.className = 'sb ' + (k || all.length === 1 ? 'q' : c); b.textContent = l; b.onclick = () => { e.remove(); if (f) f(); }; $('.row', e).append(b); });
  $('#alerts').prepend(e); while ($('#alerts').children.length > 4) $('#alerts').lastChild.remove(); chime(); os(title, body, tag);
}
function tick() {
  const n = Date.now(), F = LS.get('fired', {}), once = k => F[k] ? 0 : (F[k] = n), bf = (+S.set.remBefore || 0) * 6e4;
  for (const j of open()) {
    if (!j.deadline || n - j.deadline > 12 * HOUR) continue; const o = () => edit(S.jobs.get(j.id));
    const set = j.dlAt || 0, m5 = j.deadline - 3e5; // nothing for a moment that had already passed when the deadline was set
    if (n >= j.deadline) { if (j.status !== 'ready' && j.deadline > set && once(j.id + 'd' + j.deadline)) alertC(t('Afati kaloi: ', 'Deadline passed: ') + hm(j.deadline), nice(j), 'clock', 'redg', [[t('Hape', 'Open'), o]], j.id); }
    else if (bf && (j.deadline - bf > set ? n >= j.deadline - bf : m5 > set && n >= m5) && once(j.id + 's' + j.deadline)) alertC(dayName(j.deadline) + ' ' + hm(j.deadline), nice(j), 'clock', 'orange', [[t('Hape', 'Open'), o]], j.id);
  }
  for (const x of live('todos')) if (!x.done && x.at && x.at <= n && n - x.at < 12 * HOUR && once(x.id + 't' + x.at)) alertC(t('Kujtesë', 'Reminder'), x.text, 'bell', 'purple', [[t('Kryer', 'Done'), () => put('todos', { ...S.todos.get(x.id), done: true, doneAt: Date.now() })], [t('+1 orë', '+1 hour'), () => put('todos', { ...S.todos.get(x.id), at: Date.now() + HOUR })]], x.id);
  const h = hm(n), O = open().sort(bySoon), L = O.filter(late).length;
  if (+S.set.remEvery && O.some(j => n - (j.createdAt || 0) > HOUR) && h >= S.set.workStart && h < S.set.workEnd && n - LS.get('sum', 0) >= S.set.remEvery * HOUR) { LS.set('sum', n); alertC(O.length + t(' punë të hapura', ' open jobs') + (L ? ', ' + L + t(' me vonesë', ' overdue') : ''), O.slice(0, 6).map(j => '• ' + nice(j)).join('\n') + (O.length > 6 ? '\n+' + (O.length - 6) : ''), 'jobs', L ? 'redg' : 'orange', [[t('Shiko', 'See'), () => { location.hash === '#home' ? route() : location.hash = 'home'; }]], 'sum'); }
  for (const k in F) if (n - F[k] > 40 * DAY) delete F[k]; LS.set('fired', F);
}
function permUI() {
  const b = $('#permBtn'); if (!b) return; const can = 'Notification' in window && Notification.permission !== 'granted';
  b.hidden = !can; b.textContent = window.Notification?.permission === 'denied' ? t('Njoftimet janë bllokuar te shfletuesi', 'Notifications are blocked in the browser') : t('Lejo njoftimet', 'Allow notifications');
}
async function perm() { if (window.Notification) await Notification.requestPermission(); permUI(); }

/* ===== look and language ===== */
let mode = LS.get('look', 'auto');
function look() { const r = document.documentElement; mode === 'auto' ? delete r.dataset.mode : r.dataset.mode = mode; LS.get('lite', false) ? r.dataset.lite = 1 : delete r.dataset.lite; }
function setLook(m, el) {
  const go = () => { mode = m; LS.set('look', m); look(); setSeg('sMode', m); };
  if (!document.startViewTransition || calm.matches || LS.get('lite', false)) return go();
  const b = el.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, v = document.startViewTransition(go);
  v.ready.then(() => document.documentElement.animate({ clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px at ' + x + 'px ' + y + 'px)'] }, { duration: 500, easing: 'ease-out', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
}
function words() {
  document.documentElement.lang = lang;
  $$('[data-en]').forEach(e => { e.dataset.sq ??= e.textContent; e.textContent = lang === 'sq' ? e.dataset.sq : e.dataset.en; });
  $$('[data-enp]').forEach(e => { e.dataset.sqp ??= e.placeholder; e.placeholder = lang === 'sq' ? e.dataset.sqp : e.dataset.enp; });
  $('#jStatus').innerHTML = STK.map(k => '<button type="button" data-k="' + k + '">' + stn(k) + '</button>').join(''); $('#jSource').innerHTML = '<option value="">' + t('Pa zgjedhur', 'Not chosen') + '</option>' + Object.entries(SRC).map(([k, l]) => '<option value="' + k + '">' + t(...l) + '</option>').join(''); showSync();
}

/* ===== examples ===== */
function demo() {
  const n = Date.now(), c = ['Kafe Dielli', 'Autosallon Drini', 'Market Besa', 'Farmacia Shëndeti', 'Dental Vita', 'Arta Hoxha'], J = [], add = (title, client, qty, status, deadline, o = {}) => J.push({ id: 'ex' + J.length + uid(), demo: true, nr: J.length + 1, title, client: c[client], phone: '', qty, status, deadline, priority: 'normal', source: 'whatsapp', notes: '', createdAt: n - 2 * DAY, files: [], outAt: null, ...o });
  const T = ['Banner', 'Kartëvizita', 'Stikera', 'Fletushka A5', 'Tabelë PVC', 'Roll-up', 'Menu', 'Vula'], N = [9, 7, 10, 12, 13, 8], D = new Date();
  for (let m = 5, k = 0; m >= 0; m--) for (let i = 0; i < N[5 - m]; i++) { const x = Math.min(new Date(D.getFullYear(), D.getMonth() - m, m ? 1 + (i * 3) % 27 : 1 + (i * 3) % D.getDate(), 10).getTime(), n - HOUR); add(T[k % 8], [0, 1, 0, 2, 1, 3, 0, 4, 2, 5][k++ % 10], '', 'out', x, { createdAt: x - 2 * DAY, outAt: x }); }
  add('Stikera 10×10', 5, '20 copë', 'work', at(-1, 17), { priority: 'urgent' }); add('Banner 3×1 m', 2, '1 copë', 'ready', at(0, 11), { readyAt: n - DAY }); add('Kartëvizita', 0, '500 copë', 'work', at(0, 14)); add('Roll-up 85×200', 1, '2 copë', 'work', at(0, 16, 30)); add('Tabelë alubond', 4, '200×80 cm', 'work', at(1, 10)); add('Fletushka A5', 0, '1000 copë', 'wait', at(1, 15)); add('Shkronja LED', 3, '250 cm', 'work', at(2, 12), { notes: 'Montim te klienti' }); add('Ngjitje veture', 1, '3 vetura', 'wait', at(6, 12), { createdAt: n - 4 * DAY });
  c.forEach((name, i) => put('clients', { id: 'ex' + i + uid(), name, phone: '', notes: '', demo: true, createdAt: n })); J.forEach(j => put('jobs', j)); location.hash = 'home';
}

/* ===== connecting a phone ===== */
function pair(code) {
  history.replaceState(null, '', location.pathname + '#home'); route(); let a; try { a = JSON.parse(atob(code.replace(/-/g, '+').replace(/_/g, '/'))); } catch (e) { return toast(t('Kodi nuk lexohet', 'The code cannot be read')); }
  modal('<h2>' + t('Ta lidh këtë pajisje?', 'Connect this device?') + '</h2><p>' + t('Punët nga Google Drive do të dalin këtu, dhe punët e kësaj pajisjeje shkojnë në Drive. Vazhdo vetëm nëse e skanove kodin nga JobTrack yti.', 'Jobs from Google Drive will show here, and the jobs on this device go to Drive. Go on only if you scanned the code from your own JobTrack.') + '</p><div class="mf"><button class="btn" data-m="x">' + t('Jo', 'No') + '</button><button class="btn cta" data-m="ok">' + t('Po, lidhe', 'Yes, connect') + '</button></div>',
    async k => { closeL(); if (k === 'ok') try { await connect(String(a[0]), String(a[1])); toast(t('U lidh me Google Drive', 'Connected to Google Drive')); route(); } catch (e) { toast(e.message); } });
}
async function qr() { if (!window.qrcode) await script('qrcode.js'); const q = qrcode(0, 'M'); q.addData(pairLink()); q.make(); $('#qr').innerHTML = '<div class="qr">' + q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }) + '</div>'; }

/* ===== events ===== */
const ACT = {
  sort: () => { ui.sort = !ui.sort; draw(); },
  async mail() { const b = $('[data-a=mail]'); b.disabled = true; try { await doSync(); await call({ action: 'mail' }); toast(t('Emaili u dërgua', 'Email sent')); } catch (e) { toast(t('Emaili nuk u dërgua', 'The email was not sent') + (['net', 'offline'].includes(e.message) ? '' : ': ' + e.message)); } b.disabled = false; },
  xl: () => xlSheet(), paste: () => pasteBox(), find: () => { location.hash = 'jobs'; setTimeout(() => $('#q').focus(), 60); }, new: () => edit(null), newclient: () => clientSheet('', true), sync: () => queueSync(0), qr: () => qr().catch(() => toast(t('Kodi nuk u shfaq', 'The code did not show'))), testrem: () => alertC('JobTrack', t('Kujtesat punojnë.', 'Reminders work.'), 'bell', 'green', [], 'test'), perm, demo,
  undemo: () => { for (const c of COL) live(c).filter(x => x.demo).forEach(x => del(c, x)); toast(t('Shembujt u hoqën', 'Examples removed')); route(); },
  async link() { $('#connMsg').textContent = t('Duke u lidhur…', 'Connecting…'); try { await connect($('#cUrl').value, $('#cKey').value); toast(t('U lidh me Google Drive', 'Connected to Google Drive')); route(); } catch (e) { if ($('#connMsg')) $('#connMsg').textContent = e.message; } },
  unlink: () => modal('<h2>' + t('Ta shkëpus nga Drive?', 'Disconnect from Drive?') + '</h2><p>' + t('Punët mbeten edhe në Drive edhe në këtë pajisje, por nuk sinkronizohen më këtu.', 'Jobs stay in Drive and on this device, but no longer sync here.') + '</p><div class="mf"><button class="btn" data-m="x">' + t('Anulo', 'Cancel') + '</button><button class="btn red" data-m="ok">' + t('Shkëpute', 'Disconnect') + '</button></div>', k => { closeL(); if (k === 'ok') { api = null; LS.set('api', null); dirty = {}; sync = 'local'; syncErr = ''; persist(); showSync(); route(); } }),
  backup: () => saveFile('JobTrack ' + ymd(Date.now()) + '.json', new Blob([JSON.stringify({ app: 'JobTrack', jobs: live('jobs'), clients: live('clients'), todos: live('todos'), set: S.set })], { type: 'application/json' }))
};
document.addEventListener('click', e => {
  if (dragSkip) return; const x = e.target, g = k => { const b = x.closest('[data-' + k + ']'); return b ? b.dataset[k] : null; }; let v;
  if (ui.sort && x.closest('#hList .hr')) return;
  if ((v = g('m')) != null && onMod) return onMod(v);
  if ((v = g('next'))) {
    const r = x.closest('.job'), s = NEXT[S.jobs.get(v)?.status], inM = !!r?.closest('#modal'); if (!s) return;
    const go = () => { move(v, s); if (inM) closeL(); };
    if (s === 'out' && !calm.matches) { r.classList.add('go'); setTimeout(go, 260); } else go(); return;
  }
  if ((v = g('done'))) return done(v, x.closest('.hr'));
  if ((v = g('newday'))) { const d = +v; return edit(null, { deadline: new Date(d).setHours(dayN(d, Date.now()) === 0 && new Date().getHours() >= 16 ? 20 : 17) }); }
  if ((v = g('job'))) return edit(S.jobs.get(v));
  if ((v = g('fu'))) { const j = S.jobs.get(g('id')); return v === 'open' ? edit(j) : message(j); }
  if ((v = g('snooze'))) { const j = S.jobs.get(v); put('jobs', { ...j, snooze: at(1, 7) }); return toast(t('Ta kujtoj nesër', 'I will remind you tomorrow'), () => put('jobs', j)); }
  if ((v = g('client')) != null) return clientSheet(v);
  if ((v = g('filter'))) { ui.f = v; ui.mode = 'list'; location.hash = 'jobs'; return; }
  if ((v = g('per'))) { ui.per = v; LS.set('per', v); return draw(); }
  if ((v = g('f'))) { ui.f = v; ui.anim = true; return draw(); }
  if ((v = g('jm'))) { ui.mode = v; LS.set('mode', v); ui.anim = true; return draw(); }
  if ((v = g('cal'))) { const d = new Date(ui.cal); ui.cal = +v ? (ui.week ? sod(ui.cal, 7 * v) : new Date(d.getFullYear(), d.getMonth() + +v, 1).getTime()) : sod(); if (!+v) ui.pick = sod(); ui.anim = true; return draw(); }
  if ((v = g('week'))) { ui.week = v === '1'; ui.anim = true; return draw(); }
  if ((v = g('day'))) { if (isPhone()) { ui.pick = +v; return draw(); } return daySheet(+v); }
  if ((v = g('tick'))) { const o = S.todos.get(v); put('todos', { ...o, done: !o.done, doneAt: Date.now() }); if (!o.done) toast(t('U krye', 'Done'), () => put('todos', o)); return; }
  if ((v = g('later'))) return put('todos', { ...S.todos.get(v), at: Date.now() + HOUR });
  if ((v = g('tdel'))) { const o = S.todos.get(v); del('todos', o); return toast(t('U fshi', 'Deleted'), () => put('todos', { ...o, deleted: false })); }
  if ((v = g('tq')) != null) { if (v === 'pick') { if (!$('#tAt').value) $('#tAt').value = toIn(sod(Date.now()) + (new Date().getHours() + 1) * HOUR); tUI(); return $('#ttH').focus(); } $('#tAt').value = toIn(+v); tUI(); return $('#tTxt').focus(); }
  if ((v = g('dq')) != null) { $('#jDeadline').value = toIn(+v); if (ed) ed.touched.jDeadline = 1; return dlUI(); }
  if ((v = g('ac')) != null) { e.preventDefault(); return pickC(+v); }
  if ((v = g('a'))) return ACT[v]?.();
  if (!x.closest('.ac')) $('#acl').hidden = true;
});
function message(j) {
  const n = intl(j.phone || findC(j.client)?.phone), tx = j.status === 'ready' ? t('Përshëndetje! Puna juaj “' + j.title + '” është gati. Mund ta merrni kur të keni kohë.', 'Hello! Your job “' + j.title + '” is ready. You can pick it up any time.') : t('Përshëndetje! Ju shkruaj për punën “' + j.title + '”. A vazhdojmë?', 'Hello! I am writing about the job “' + j.title + '”. Shall we go ahead?');
  modal('<h2>' + t('Shkruaji klientit', 'Write to the client') + '</h2><p>' + esc(j.client || '') + '</p><textarea class="in" id="mTx" rows="4" aria-label="' + t('Mesazhi', 'Message') + '"></textarea>' + (n ? '' : '<p style="margin-top:12px;color:var(--mut)">' + t('Shto telefonin e klientit për ta hapur direkt në WhatsApp ose Viber.', 'Add the client’s phone to open WhatsApp or Viber directly.') + '</p>') + '<div class="mf"><button class="btn" data-m="x">' + t('Mbyll', 'Close') + '</button><button class="btn" data-m="copy">' + t('Kopjo tekstin', 'Copy the text') + '</button>' + (n ? '<a class="btn purple" style="color:#fff" href="viber://chat?number=%2B' + n + '">Viber</a><a class="btn green" style="color:#fff" id="mWa" target="_blank" rel="noopener">WhatsApp</a>' : '') + '</div>',
    k => { if (k === 'copy') return navigator.clipboard.writeText($('#mTx').value).then(() => toast(t('U kopjua', 'Copied')), () => $('#mTx').select()); closeL(); });
  $('#mTx').value = tx; const u = () => { if ($('#mWa')) $('#mWa').href = 'https://wa.me/' + n + '?text=' + encodeURIComponent($('#mTx').value); }; u(); $('#mTx').oninput = u;
}
document.addEventListener('keydown', e => {
  const A = document.activeElement, typing = /INPUT|TEXTAREA|SELECT/.test(A?.tagName), k = e.key;
  if (A === $('#jClient') && !$('#acl').hidden) { if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); acI = (acI + (k === 'ArrowDown' ? 1 : -1) + acL.length) % acL.length; $$('#acl button').forEach((b, i) => b.classList.toggle('on', i === acI)); return; } if (k === 'Enter') { e.preventDefault(); return pickC(acI); } if (k === 'Tab' || k === 'Escape') { $('#acl').hidden = true; if (k === 'Escape') return; } }
  if (k === 'Escape' && layer) return closeL();
  if (k === 'Tab' && layer) { const F = $$('button,input,select,textarea,a[href]', layer).filter(x => x.offsetParent && !x.disabled); if (!F.length) return; if (e.shiftKey && (A === F[0] || !layer.contains(A))) { e.preventDefault(); F.at(-1).focus(); } else if (!e.shiftKey && (A === F.at(-1) || !layer.contains(A))) { e.preventDefault(); F[0].focus(); } return; }
  if ((e.ctrlKey || e.metaKey) && k === 'Enter' && layer === $('#drawer')) return save();
  if (k === 'Enter' && A?.matches?.('.job,.day')) return A.click();
  if (layer || typing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (k === '/') { e.preventDefault(); $('#q').focus(); } else if (k.toLowerCase() === 'n') { e.preventDefault(); edit(null); }
});
document.addEventListener('paste', e => { if (layer || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return; const x = e.clipboardData?.getData('text')?.trim(); if (x?.length > 3) { e.preventDefault(); pasteBox(x); } });
/* main list: the dots on the phone, the whole row with a mouse */
document.addEventListener('pointerdown', e => {
  if (drag || e.button || ui.v !== 'home') return; const row = e.target.closest?.('#hList .hr:not(.dn)'), gr = e.target.closest?.('.gr'); if (!row || e.target.closest('.hc') || (e.pointerType !== 'mouse' && !gr)) return;
  drag = { y: e.clientY, x: e.clientX, y0: e.clientY, pid: e.pointerId, src: row, on: false }; if (gr) e.preventDefault();
});
document.addEventListener('pointermove', e => {
  if (!drag || drag.end || e.pointerId !== drag.pid) return; if (!drag.on) { if (Math.abs(e.clientY - drag.y0) < 6) return; if (!drag.src.isConnected) { drag = null; return; } getSelection()?.removeAllRanges(); dragStart(drag.src, e); return; } e.preventDefault(); dragMove(e.clientY);
});
document.addEventListener('pointerup', e => { if (drag && e.pointerId === drag.pid) dragEnd(true); });
document.addEventListener('pointercancel', e => { if (drag && e.pointerId === drag.pid) dragEnd(false); }); addEventListener('blur', () => dragEnd(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && drag?.on) { e.stopImmediatePropagation(); return dragEnd(false); }
  const g = e.target.dataset?.gr; if (!g || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return; e.preventDefault();
  const j = S.jobs.get(g), up = e.key === 'ArrowUp', G = $$('#hList section[data-g]').filter(s => allowed(j, s.dataset.g)), k = G.findIndex(s => s.dataset.g === inDay(j)), ids = rowIds(G[k]), i = ids.indexOf(g), to = i + (up ? -1 : 1);
  if (to >= 0 && to < ids.length && G[k].dataset.g !== 'late') { ids.splice(i, 1); ids.splice(to, 0, g); place(g, G[k].dataset.g, ids); }
  else { const s = G[k + (up ? -1 : 1)]; if (!s) return; const n = rowIds(s); up ? n.push(g) : n.unshift(g); place(g, s.dataset.g, n); }
}, true);
/* drag to another day or column */
let dg = null;
document.addEventListener('dragstart', e => { const r = e.target.closest?.('[data-job]'); if (!r) return; dg = r.dataset.job; e.dataTransfer.setData('text/plain', dg); e.dataTransfer.effectAllowed = 'move'; setTimeout(() => r.classList.add('dragging')); });
document.addEventListener('dragover', e => { const c = dg && e.target.closest?.('.day,.col'); $$('.over').forEach(x => x !== c && x.classList.remove('over')); if (c) { e.preventDefault(); c.classList.add('over'); } });
document.addEventListener('drop', e => { const c = dg && e.target.closest?.('.day,.col'); if (!c) return; e.preventDefault(); const j = S.jobs.get(dg); if (c.dataset.col) move(dg, c.dataset.col); else { const d = new Date(+c.dataset.day), o = new Date(j.deadline); d.setHours(o.getHours(), o.getMinutes()); if (+d !== j.deadline) { put('jobs', { ...j, deadline: +d, snooze: 0 }); toast(j.title + ': ' + dayName(+d) + ' ' + hm(d), () => put('jobs', j)); } } });
document.addEventListener('dragend', () => { dg = null; $$('.dragging,.over').forEach(x => x.classList.remove('dragging', 'over')); draw(); });

$('#newBtn').onclick = $('#fab').onclick = () => edit(null); $('#pasteBtn').onclick = () => pasteBox(); $('#xlBtn').onclick = xlSheet; $('#syncBox').onclick = () => { if (api) queueSync(0); location.hash = 'prefs'; };
if (window.JT_EMAIL) { $('#mailBtn').hidden = false; $('#mailBtn').title = window.JT_EMAIL; $('#mailBtn').onclick = () => navigator.clipboard?.writeText(window.JT_EMAIL).then(() => toast(window.JT_EMAIL + ' ' + t('u kopjua', 'copied')), () => toast(window.JT_EMAIL)); }
$('#q').oninput = e => { ui.q = e.target.value; if (ui.q && ui.v !== 'jobs' && ui.v !== 'clients') { ui.mode = 'list'; location.hash = 'jobs'; } else draw(); };
$('#scrim').onclick = $('#dClose').onclick = closeL; $('#dSave').onclick = save; $('#form').onsubmit = e => { e.preventDefault(); save(); };
$('#dDel').onclick = () => { const j = S.jobs.get(ed.j.id); closeL(); del('jobs', j); toast(t('Puna u fshi', 'Job deleted'), () => put('jobs', { ...j, deleted: false })); };
$('#form').addEventListener('input', e => { if (ed && e.target.id) ed.touched[e.target.id] = 1; if (e.target.id === 'jClient') { suggest(); again(); } if (e.target.id === 'jPhone') links(); if (e.target.id === 'jTitle') again(); if (e.target.id === 'jHas' && e.target.checked && !$('#jDeadline').value) $('#jDeadline').value = toIn(at(1, 17)); if (e.target.id === 'jHas' || e.target.id === 'jDeadline') dlUI(); });
for (const i of ['jStatus', 'jPrio']) $('#' + i).onclick = e => { const b = e.target.closest('button'); if (b) { setSeg(i, b.dataset.k); ed.touched[i] = 1; } };
$('#fileIn').onchange = e => { const f = [...e.target.files]; e.target.value = ''; addFiles(f); };
$('#view').addEventListener('input', e => { if (e.target.id === 'qTxt') ui.qt = e.target.value; if (e.target.id === 'qDl') { ui.qd = e.target.checked; $('#qTxt').focus(); } });
$('#view').addEventListener('submit', e => { if (e.target.id === 'qForm') { e.preventDefault(); return quickAdd(); } if (e.target.id !== 'tForm') return; e.preventDefault(); const x = $('#tTxt').value.trim(); if (!x) return $('#tTxt').focus(); const a = fromIn($('#tAt').value); $('#tTxt').value = $('#tAt').value = ''; tUI(); $('#tTxt').focus(); put('todos', { id: uid(), text: x, at: a, done: false, createdAt: Date.now() }); });
$('#view').addEventListener('click', e => { const b = e.target.closest('#sMode button,#sLang button'); if (!b) return; if (b.parentElement.id === 'sMode') return setLook(b.dataset.k, b); lang = b.dataset.k; LS.set('lang', lang); saveSet({}); words(); route(); });
$('#view').addEventListener('change', async e => {
  const x = e.target, m = { sBefore: ['remBefore', +x.value], sEvery: ['remEvery', +x.value], sStart: ['workStart', x.value], sEnd: ['workEnd', x.value], sMorning: ['morning', x.value], sCal: ['calendar', x.checked], sSound: ['sound', x.checked] }[x.id];
  if (x.id === 'sMail') { saveSet({ emailOn: x.checked }); $('#mailCard').innerHTML = mailCard(); return $('#sMail').focus(); }
  if (x.id === 'sMailN') {
    const T = [...S.set.emailTimes], n = +x.value; while (T.length < n) { const h = T.length ? Math.max(...T.map(z => +z.slice(0, 2))) + 1 : 9; let k = h < 22 ? h : 7; while (T.includes(p2(k) + ':00')) k++; T.push(p2(k) + ':00'); }
    saveSet({ emailTimes: T.slice(0, n) }); $('#mailCard').innerHTML = mailCard(); return $('#sMailN').focus();
  }
  if (x.dataset.mt != null) { if (!x.value) return; const T = [...S.set.emailTimes]; T[+x.dataset.mt] = x.value; return saveSet({ emailTimes: T }); }
  if (x.id === 'sMailTo') { const v = x.value.trim(); if (v && !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(v)) { shake(x); return toast(t('Emaili nuk duket i saktë', 'That email does not look right')); } return saveSet({ emailTo: v }); }
  if (m) return m[1] === '' ? 0 : saveSet({ [m[0]]: m[1] }); if (x.id === 'sLite') { LS.set('lite', x.checked); return look(); }
  if (x.id === 'restore' && x.files[0]) { try { const d = JSON.parse(await x.files[0].text()); let n = 0; for (const c of COL) for (const r of Array.isArray(d[c]) ? d[c] : Object.values(d[c] || {})) if (r?.id && !r.deleted && !(c === 'jobs' && !ST[r.status])) { put(c, r); n++; } toast(n + t(' u kthyen', ' restored')); route(); } catch (z) { toast(t('Skedari nuk lexohet', 'The file cannot be read')); } }
});
addEventListener('hashchange', () => { if (layer) closeL(); route(); });
addEventListener('popstate', () => { if (layer && !history.state?.l) closeL(); });
addEventListener('resize', () => { if (ui.v === 'home' || ui.v === 'calendar') draw(); });
addEventListener('online', () => api && queueSync(300)); addEventListener('offline', () => { if (api) { sync = 'off'; showSync(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (api) doSync(); tick(); draw(); } });

/* ===== start ===== */
$$('[data-i]').forEach(e => { e.innerHTML = ic(e.dataset.i); });
look(); words(); if (api) { sync = 'busy'; showSync(); } route();
if (api) doSync(); if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {}); navigator.storage?.persist?.();
setInterval(() => { tick(); draw(); }, 30000); setInterval(() => { if (api && !document.hidden) doSync(); }, 45000); setTimeout(tick, 5000);
window.JT = { S, put, parse, doSync, tick, connect };
}
