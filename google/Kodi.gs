/**
 * JobTrack – lidhja me Google Drive dhe Google Calendar.
 *
 * 1. Zgjidh funksionin "fillo" lart dhe shtyp Run. Prano lejet.
 * 2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 * 3. Kopjo Web app URL dhe çelësin (del te Execution log) te JobTrack > Cilësimet.
 *
 * Kushdo që ka edhe URL-në edhe çelësin i sheh punët. Mos ia jep askujt.
 */
var FOLDER = 'JobTrack', DATA = 'jobtrack-data.json', CAL = 'JobTrack';
var LISTS = ['jobs', 'clients', 'todos'];

function fillo() {
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('key')) p.setProperty('key', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 40));
  file_(); calendar_();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'mengjesi') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('mengjesi').timeBased().everyDays(1).atHour(5).create();
  Logger.log('ÇELËSI / KEY:  ' + p.getProperty('key'));
}

/** Nëse çelësi i ka rënë dikujt në dorë: Run këtë, pastaj vendose çelësin e ri te JobTrack. */
function celesIRi() { PropertiesService.getScriptProperties().deleteProperty('key'); fillo(); }

function doGet() { return ContentService.createTextOutput('JobTrack: lidhja punon. Kopjo këtë adresë te JobTrack > Cilësimet.'); }

function doPost(e) {
  var out;
  try {
    var q = JSON.parse(e.postData.contents), key = PropertiesService.getScriptProperties().getProperty('key');
    if (!key || q.key !== key) out = { ok: false, error: 'key' };
    else if (q.action === 'sync') out = sync_(q);
    else if (q.action === 'upload') out = upload_(q);
    else out = { ok: false, error: 'action' };
  } catch (x) { out = { ok: false, error: String(x && x.message || x) }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function folder_(name, parent) {
  var it = parent ? parent.getFoldersByName(name) : DriveApp.getFoldersByName(name);
  while (it.hasNext()) { var f = it.next(); if (!f.isTrashed()) return f; }
  return parent ? parent.createFolder(name) : DriveApp.createFolder(name);
}
function file_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty('file');
  if (id) { var old = null; try { old = DriveApp.getFileById(id); } catch (x) {} if (old && !old.isTrashed()) return old; }
  var dir = folder_(FOLDER), it = dir.getFilesByName(DATA), f = null;
  while (it.hasNext() && !f) { var c = it.next(); if (!c.isTrashed()) f = c; }
  if (!f) f = dir.createFile(DATA, JSON.stringify(empty_()), 'application/json');
  p.setProperty('file', f.getId());
  return f;
}
function empty_() { return { id: Utilities.getUuid(), rev: 0, jobs: {}, clients: {}, todos: {}, set: null, ev: {} }; }
function read_() { return JSON.parse(file_().getBlob().getDataAsString('UTF-8')); }

function sync_(q) {
  // asgjë e re nga pajisja dhe asgjë e re në Drive: përgjigju shpejt
  var cache = CacheService.getScriptCache(), ch = q.changes || {}, dirty = !!ch.set, warn = '';
  LISTS.forEach(function (l) { if (ch[l] && ch[l].length) dirty = true; });
  if (!dirty && q.store && cache.get('rev') === q.store + ':' + q.since) return { ok: true, store: q.store, rev: q.since };
  var lock = LockService.getScriptLock(); lock.waitLock(25000);
  try {
    var d = read_(), touched = [], setChanged = false;
    if (dirty) {
      d.rev++;
      LISTS.forEach(function (l) {
        (ch[l] || []).forEach(function (r) {
          if (!r || !r.id) return;
          var o = d[l][r.id];
          if (o && (o.updatedAt || 0) > (r.updatedAt || 0)) return;      // ndryshimi më i ri fiton
          r.r = d.rev; d[l][r.id] = r; touched.push([l, r]);
        });
      });
      if (ch.set && (!d.set || (d.set.updatedAt || 0) <= (ch.set.updatedAt || 0))) { d.set = ch.set; d.set.r = d.rev; setChanged = true; }
      file_().setContent(JSON.stringify(d));
      try {
        var evs = setChanged ? all_(d) : touched.filter(function (x) { return x[0] !== 'clients'; });
        if (evs.length && events_(d, evs)) file_().setContent(JSON.stringify(d));
      } catch (x) { warn = String(x && x.message || x); }
    }
    cache.put('rev', d.id + ':' + d.rev, 21600);
    var since = q.store === d.id ? (q.since || 0) : 0, res = { ok: true, store: d.id, rev: d.rev, warn: warn };
    LISTS.forEach(function (l) { res[l] = Object.keys(d[l]).map(function (k) { return d[l][k]; }).filter(function (r) { return (r.r || 0) > since; }); });
    if (d.set && (d.set.r || 0) > since) res.set = d.set;
    return res;
  } finally { lock.releaseLock(); }
}

function upload_(q) {
  var dir = folder_(String(q.folder || 'Punë').replace(/[\\\/:*?"<>|]/g, ' ').slice(0, 80), folder_('Skedarët', folder_(FOLDER)));
  var f = dir.createFile(Utilities.newBlob(Utilities.base64Decode(q.data), q.type || 'application/octet-stream', String(q.name || 'skedar').slice(0, 120)));
  return { ok: true, file: { id: f.getId(), name: f.getName(), url: f.getUrl() } };
}

/* ---------- Google Calendar: njoftimet në telefon ---------- */
function calendar_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty('cal'), c = id ? CalendarApp.getCalendarById(id) : null;
  if (!c) { c = CalendarApp.getOwnedCalendarsByName(CAL)[0] || CalendarApp.createCalendar(CAL); p.setProperty('cal', c.getId()); }
  return c;
}
function all_(d) {
  var a = [];
  ['jobs', 'todos'].forEach(function (l) { Object.keys(d[l]).forEach(function (k) { a.push([l, d[l][k]]); }); });
  return a;
}
function events_(d, list) {
  var cal = null, changed = false, on = !d.set || d.set.calendar !== false, before = d.set && d.set.remBefore != null ? Number(d.set.remBefore) : 60;
  list.forEach(function (x) {
    var r = x[1], at = x[0] === 'jobs' ? r.deadline : r.at;
    var want = on && !r.deleted && at && at > Date.now() && !(x[0] === 'jobs' ? r.status === 'out' : r.done), had = d.ev[r.id];
    if (!want && !had) return;
    cal = cal || calendar_();
    var ev = null;
    if (had) { try { ev = cal.getEventById(had); } catch (y) {} }
    if (!want) {
      // një punë e kryer del nga kalendari, një afat i kaluar mbetet
      if (ev && (!on || r.deleted || r.status === 'out' || r.done || !at)) { try { ev.deleteEvent(); } catch (y) {} }
      delete d.ev[r.id]; changed = true; return;
    }
    var title = x[0] === 'jobs' ? r.title + (r.client ? ', ' + r.client : '') : r.text, s = new Date(at), e = new Date(at + 18e5);
    var desc = x[0] === 'jobs' ? [r.qty, r.phone, r.notes].filter(String).join('\n') : '';
    if (ev) { try { ev.setTitle(title); ev.setTime(s, e); ev.setDescription(desc); } catch (y) { ev = null; } }
    if (!ev) { ev = cal.createEvent(title, s, e, { description: desc }); d.ev[r.id] = ev.getId(); changed = true; }
    ev.removeAllReminders();
    if (before >= 5) ev.addPopupReminder(before);
    if (before !== 5) ev.addPopupReminder(5);
  });
  return changed;
}

/** Çdo mëngjes: një njoftim me punët e ditës, dhe një kopje rezervë në Drive. */
function mengjesi() {
  var d = read_(), s = d.set || {}, tz = s.tz || Session.getScriptTimeZone(), day = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  var bk = folder_('Kopje rezervë', folder_(FOLDER)), it = bk.getFilesByName(day + '.json');
  if (!it.hasNext()) bk.createFile(day + '.json', JSON.stringify(d), 'application/json');
  var old = bk.getFiles(), lim = Date.now() - 30 * 864e5;
  while (old.hasNext()) { var f = old.next(); if (f.getDateCreated().getTime() < lim) f.setTrashed(true); }
  if (s.calendar === false) return;
  var end = Utilities.parseDate(day + ' 23:59', tz, 'yyyy-MM-dd HH:mm').getTime(), start = Utilities.parseDate(day + ' 00:00', tz, 'yyyy-MM-dd HH:mm').getTime();
  var open = Object.keys(d.jobs).map(function (k) { return d.jobs[k]; }).filter(function (j) { return !j.deleted && j.status !== 'out'; });
  var late = open.filter(function (j) { return j.deadline && j.deadline < start; }), today = open.filter(function (j) { return j.deadline >= start && j.deadline <= end; });
  if (!open.length) return;
  var en = s.lang === 'en', hour = /^\d\d:\d\d$/.test(s.morning || '') ? s.morning : '08:00';
  var rest = open.filter(function (j) { return late.indexOf(j) < 0 && today.indexOf(j) < 0; }).sort(function (a, b) { return (a.deadline || 9e15) - (b.deadline || 9e15) || (b.createdAt || 0) - (a.createdAt || 0); });
  var all = late.concat(today, rest); // edhe punet pa afat
  var title = (en ? open.length + ' open jobs' : open.length + (open.length === 1 ? ' punë e hapur' : ' punë të hapura')) + (late.length ? ', ' + late.length + (en ? ' overdue' : ' me vonesë') : '') + (today.length ? ', ' + today.length + (en ? ' due today' : ' për sot') : '') + ': ' + all.slice(0, 4).map(function (j) { return j.title; }).join(', ') + (all.length > 4 ? ' +' + (all.length - 4) : '');
  var line = function (j) { return '• ' + j.title + (j.client ? ', ' + j.client : ''); };
  // njoftimi del 5 minuta para ngjarjes, prandaj ngjarja vihet 5 minuta pas orës së zgjedhur
  var t = new Date(Utilities.parseDate(day + ' ' + hour, tz, 'yyyy-MM-dd HH:mm').getTime() + 3e5);
  var ev = calendar_().createEvent(title, t, new Date(t.getTime() + 9e5), { description: all.map(line).join('\n') });
  ev.removeAllReminders(); ev.addPopupReminder(5);
}
