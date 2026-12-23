/**
 * JobTrack – lidhja me Google Drive dhe Google Calendar.
 *
 * 1. Zgjidh funksionin "fillo" lart dhe shtyp Run. Prano lejet (të gjitha kutitë).
 *    Mund ta bësh sa herë të duash: çelësi mbetet i njëjti.
 * 2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 * 3. Kopjo Web app URL dhe çelësin (del te Execution log) te JobTrack > Cilësimet.
 *
 * Kushdo që ka edhe URL-në edhe çelësin i sheh punët. Mos ia jep askujt.
 */
var FOLDER = 'JobTrack', DATA = 'jobtrack-data.json', CAL = 'JobTrack';
var VERSION = 6;
var LISTS = ['jobs', 'clients', 'todos'];

function fillo() {
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('key')) p.setProperty('key', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 40));
  file_(); calendar_();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (['mengjesi', 'kontrollo'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('mengjesi').timeBased().everyDays(1).atHour(5).create();
  ScriptApp.newTrigger('kontrollo').timeBased().everyMinutes(5).create();
  Session.getEffectiveUser().getEmail(); MailApp.getRemainingDailyQuota(); // kërkon lejen për email
  plan_(read_().set); p.setProperty('ready', String(VERSION));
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
    else if (q.action === 'mail') { mail_(read_(), Date.now(), true); out = { ok: true }; }
    else out = { ok: false, error: 'action' };
    if (out.ok) { out.v = VERSION; out.ready = Number(PropertiesService.getScriptProperties().getProperty('ready') || 0); }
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
      var was = d.set || {};
      if (ch.set && (!d.set || (d.set.updatedAt || 0) <= (ch.set.updatedAt || 0))) { d.set = ch.set; d.set.r = d.rev; plan_(d.set); setChanged = ['calendar', 'remBefore', 'tz'].some(function (k) { return was[k] !== d.set[k]; }); }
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
  var hour = /^\d\d:\d\d$/.test(s.morning || '') ? s.morning : '08:00';
  phone_(d, Utilities.parseDate(day + ' ' + hour, tz, 'yyyy-MM-dd HH:mm').getTime());
}

/** Punët e hapura, me radhë: me vonesë, për sot, pastaj të tjerat (edhe pa afat). */
function open_(d, now) {
  var tz = (d.set || {}).tz || Session.getScriptTimeZone(), en = (d.set || {}).lang === 'en';
  var end = Utilities.parseDate(Utilities.formatDate(new Date(now), tz, 'yyyy-MM-dd') + ' 23:59', tz, 'yyyy-MM-dd HH:mm').getTime();
  var open = Object.keys(d.jobs).map(function (k) { return d.jobs[k]; }).filter(function (j) { return !j.deleted && j.status !== 'out'; });
  open.sort(function (a, b) { return (a.deadline || 9e15) - (b.deadline || 9e15) || (b.createdAt || 0) - (a.createdAt || 0); });
  var late = open.filter(function (j) { return j.deadline && j.deadline < now; }), today = open.filter(function (j) { return j.deadline >= now && j.deadline <= end; }), rest = open.filter(function (j) { return !j.deadline || j.deadline > end; });
  var title = (en ? open.length + (open.length === 1 ? ' open job' : ' open jobs') : open.length + (open.length === 1 ? ' punë e hapur' : ' punë të hapura')) + (late.length ? ', ' + late.length + (en ? ' overdue' : ' me vonesë') : '') + (today.length ? ', ' + today.length + (en ? ' due today' : ' për sot') : '');
  return { all: open, late: late, today: today, rest: rest, title: title, tz: tz, en: en, names: open.slice(0, 4).map(function (j) { return j.title; }).join(', ') + (open.length > 4 ? ' +' + (open.length - 4) : '') };
}

/** Një njoftim në telefon në orën "at". I vjetri fshihet, që kalendari të mos mbushet. */
function phone_(d, at) {
  var p = PropertiesService.getScriptProperties(), old = p.getProperty('sumEv'), o = open_(d, at), cal = calendar_();
  if (old) { try { var x = cal.getEventById(old); if (x) x.deleteEvent(); } catch (y) {} p.deleteProperty('sumEv'); }
  if (!o.all.length) return;
  // njoftimi del 5 minuta para ngjarjes, prandaj ngjarja vihet 5 minuta pas orës së zgjedhur
  var ev = cal.createEvent(o.title + ': ' + o.names, new Date(at + 3e5), new Date(at + 12e5), { description: o.all.map(function (j) { return '• ' + j.title + (j.client ? ', ' + j.client : ''); }).join('\n') });
  ev.removeAllReminders(); ev.addPopupReminder(5); p.setProperty('sumEv', ev.getId());
}

/** Oraret nga Cilësimet, të ruajtura shkurt që kontrolli çdo 5 minuta të jetë i lehtë. */
function plan_(set) {
  var s = set || {}, p = PropertiesService.getScriptProperties(), ok = function (h) { return /^\d\d:\d\d$/.test(h || ''); }, min = function (h) { return Number(h.slice(0, 2)) * 60 + Number(h.slice(3)); }, p2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var every = s.remEvery == null ? 2 : Number(s.remEvery), a = min(ok(s.workStart) ? s.workStart : '08:00'), b = min(ok(s.workEnd) ? s.workEnd : '18:00'), m = min(ok(s.morning) ? s.morning : '08:00'), phone = [];
  if (every > 0 && s.calendar !== false) for (var t = a; t <= b; t += every * 60) if (t > m + 45) phone.push(p2(Math.floor(t / 60)) + ':' + p2(t % 60));
  var mail = s.emailOn ? (s.emailTimes || []).filter(ok).filter(function (h, i, L) { return L.indexOf(h) === i; }).slice(0, 12) : [];
  var old = JSON.parse(p.getProperty('plan') || 'null'), pl = { tz: s.tz || '', phone: phone, mail: mail, since: old && String(old.mail) === String(mail) ? old.since : Date.now() };
  p.setProperty('plan', JSON.stringify(pl)); return pl;
}

/** Çdo 5 minuta: a ka ardhur ora për një kujtesë? */
function kontrollo() { kontrollo_(Date.now()); }
function kontrollo_(now) {
  var p = PropertiesService.getScriptProperties(), pl = JSON.parse(p.getProperty('plan') || 'null') || plan_(read_().set);
  var tz = pl.tz || Session.getScriptTimeZone(), day = Utilities.formatDate(new Date(now), tz, 'yyyy-MM-dd'), sent = JSON.parse(p.getProperty('sent') || '{}'), d = null;
  if (sent.day !== day) sent = { day: day };
  var at = function (h) { return Utilities.parseDate(day + ' ' + h, tz, 'yyyy-MM-dd HH:mm').getTime(); };
  var mark = function (k) { sent[k] = 1; p.setProperty('sent', JSON.stringify(sent)); };
  // telefoni: ngjarja vihet rreth 25 minuta përpara, që kalendari i telefonit të ketë kohë ta marrë
  var ph = pl.phone.filter(function (h) { var w = at(h) - now; return w > 5 * 6e4 && w <= 27 * 6e4 && !sent['t' + h]; })[0];
  // emaili: sapo vjen ora
  var due = pl.mail.filter(function (h) { var t = at(h); return now >= t && now - t < 18e5 && t > pl.since && !sent['e' + h]; });
  if (!ph && !due.length) return;
  d = read_();
  if (due.length) { mail_(d, now, false); due.forEach(function (h) { mark('e' + h); }); }
  if (ph) { phone_(d, at(ph)); mark('t' + ph); }
}

/** Emaili me punët e hapura. Pa punë të hapura nuk dërgohet asgjë (përveç provës). */
function mail_(d, now, test) {
  var s = d.set || {}, o = open_(d, now), en = o.en, h = function (x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  if (!o.all.length && !test) return;
  var to = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(s.emailTo || '') ? s.emailTo : Session.getEffectiveUser().getEmail();
  var f = function (t, p) { return Utilities.formatDate(new Date(t), o.tz, p); }, G = [[en ? 'Overdue' : 'Me vonesë', o.late, '#c4202e'], [en ? 'Due today' : 'Për sot', o.today, '#c23c00'], [en ? 'Other open jobs' : 'Të tjera të hapura', o.rest, '#15171c']].filter(function (g) { return g[1].length; });
  var row = function (j) {
    var dl = j.deadline ? (f(j.deadline, 'dd.MM') + ' ' + f(j.deadline, 'HH:mm')) : (en ? 'No deadline' : 'Pa afat');
    return '<tr><td style="padding:11px 0;border-top:1px solid #e3e6ee"><b style="font-size:16px">' + h(j.title) + '</b>' + (j.priority === 'urgent' ? ' <b style="color:#c4202e;font-size:13px">' + (en ? 'Urgent' : 'Urgjent') + '</b>' : '') + '<br><span style="color:#525866;font-size:14px">' + h([j.client, j.qty, (en ? 'added ' : 'shtuar ') + f(j.createdAt || now, 'dd.MM')].filter(String).filter(Boolean).join(', ')) + '</span></td><td align="right" valign="top" style="padding:12px 0 0 12px;border-top:1px solid #e3e6ee;white-space:nowrap;font-size:14px;color:' + (j.deadline && j.deadline < now ? '#c4202e;font-weight:bold' : '#525866') + '">' + dl + '</td></tr>';
  };
  var html = '<div style="font-family:Segoe UI,Roboto,Arial,sans-serif;color:#15171c;max-width:560px"><h2 style="margin:0 0 4px;font-size:21px">' + h(o.title) + '</h2>' + G.map(function (g) { return '<p style="margin:20px 0 6px;font-weight:bold;color:' + g[2] + '">' + g[0] + ' (' + g[1].length + ')</p><table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">' + g[1].map(row).join('') + '</table>'; }).join('') +
    (/^https:\/\/[^\s"<>]+$/.test(s.app || '') ? '<p style="margin:24px 0"><a href="' + h(s.app) + '" style="background:#e8500f;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:22px;display:inline-block">' + (en ? 'Open JobTrack' : 'Hap JobTrack') + '</a></p>' : '') + '<p style="color:#525866;font-size:12.5px">' + (en ? 'Change the times in JobTrack, Settings.' : 'Oraret ndryshohen te JobTrack, Cilësimet.') + '</p></div>';
  var text = o.title + '\n\n' + o.all.map(function (j) { return '- ' + j.title + (j.client ? ', ' + j.client : ''); }).join('\n');
  MailApp.sendEmail({ to: to, name: 'JobTrack', subject: (test ? (en ? 'Test: ' : 'Provë: ') : '') + o.title + ' (' + f(now, 'dd.MM') + ' ' + f(now, 'HH:mm') + ')', body: text, htmlBody: html });
}
