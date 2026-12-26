/**
 * SpeakWorld usage statistics (one sheet for every language; from the PhasaLAO one): receives the app's anonymous events and writes them to this Google Sheet.
 * Setup (once): paste this file into Extensions > Apps Script, run setup(), then Deploy > New deployment >
 * Web app (Execute as: Me, Who has access: Anyone). Put the web app URL into `stats` of every lang/<code>/config.js.
 *
 * Sheet "events": one row per event.
 *   received (server time) | device time | device id | event | lesson | value 1 | value 2 | device | OS | app version | language | installed | study language
 *   lesson = <study language>:<bundle>, e.g. th:1-01-01 (2026-11-28); language = the device's language, study language = lo, th, rw …
 *   events: open (value 1 = phone/tablet/computer, value 2 = installed/browser) · lesson (lesson opened)
 *           speak (value 1 = % match of a spoken sentence, v1.13)
 *           quiz (value 1 = right, value 2 = questions) · topik (same, TOPIK practice set) · play (value 1 = lesson/all)
 * Sheet "summary": totals and tables made with formulas from "events".
 * Survey v2 (app v1.93.0, RYU 2026-12-06): 9 questions; new columns after 'study language' (helped, 성별, 연령대, 목적, 관심 언어,
 *   comment (Korean) = automatic translation, 공개 (한마디) checkbox, survey version 2). Old rows stay as they are.
 * Sheet "survey" (v1.11): one row per answer of the in-app satisfaction survey.
 *   received | device id | stars (1-5) | most helpful menu | recommend (yes/maybe/no) | comment | app version | device | OS | language | study language
 * v4.14: lesson codes like 1-01-01 are written as text (leading ') because Sheets turned them into dates; old date cells are read back as yy-MM-dd.
 * Sheet "제안" (v1.4.0, RYU 2026-11-30): the public 제안·신청하기 board on the intro page (one row per post).
 *   번호 | 올린 때 | 종류 | 제목 | 내용 | 별명 | 운영자 답변 | 숨김 | 고친 때 | 공부 언어 | 앱 버전 | 기기 id | 비밀번호(암호)
 *   RYU: write an answer in "운영자 답변" and it shows under the post; tick "숨김" and the post disappears from the app.
 *   The password is never stored: only a salted SHA-256 hash ("비밀번호(암호)"), so nobody can read it back.
 * v1.210.0 (RYU 2026-12-18): 나의 순위 ranks only learners (learnerIds_), so its count matches the intro.
 * v1.241.0 (RYU 2026-12-26 "기존에 공부한 시간을 모두 누적해줘"): GET ?mytime=2 also returns this device's bundle openings (ev), so the app can share past time out per bundle.
 * v1.203.1 (RYU 2026-12-17): older "lesson" rows (10 s apps) re-counted as 1 minute from the device clock (lessonOk_).
 * v1.203.0 (RYU 2026-12-17): learners = devices that opened at least one bundle (1 minute) in the language; totals.visitors = every device.
 * v1.121.0 (RYU 2026-12-09): GET ?mytime=1 = one device's own past study time for the PC side panel (see myTime_).
 * v1.122.0 (RYU 2026-12-09): 기기 연결 — sheet "sync" (made by itself), GET ?sync=1 / POST {sync} (see syncGet_ / syncPut_).
 * v1.126.0 (RYU 2026-12-10): 나의 순위 week = the last 7 days (day map per learner, seed again with rankSeed=3).
 * v1.156.0 (RYU 2026-12-11): rank lists also return top (1·2·3 with nicknames) for the 사용 통계 page.
 * v1.125.3 (RYU 2026-12-10): rank learners = intro learners (no GHOST devices; seed runs again once, property rankSeed=2).
 * v1.125.2 (RYU 2026-12-10): 나의 순위 starts with everyone's past study time from "events" (rankSeed_, once).
 * v1.125.0 (RYU 2026-12-10, 시안 A): 나의 순위 — sheet "rank" (made by itself), GET ?rank=1 (see rank_).
 * After changing this file: Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy (the URL stays the same).
 */
var EVENTS = 'events', SUMMARY = 'summary';
var HEAD = ['received', 'device time', 'device id', 'event', 'lesson', 'value 1', 'value 2', 'device', 'OS', 'app version', 'language', 'installed', 'study language'];
var OK_EVENTS = {open: 1, lesson: 1, quiz: 1, topik: 1, play: 1, speak: 1, tr: 1};  // tr = 번역 page sentence (machine result kept 3 s, since v1.81.2) (lesson = <tl>:ko>sw, value 1 = chars, value 2 = engine), 2026-12-05
var SURVEY = 'survey', SHEAD = ['received', 'device id', 'stars', 'most helpful menu', 'recommend', 'comment', 'app version', 'device', 'OS', 'language', 'study language',
  'helped (1-5)', '성별', '연령대', '목적', '관심 언어', 'comment (Korean)', '공개 (한마디)', 'survey version'];
/* survey v2 (app v1.93.0, RYU 2026-12-06): the app sends codes, the sheet keeps Korean words. Same codes as app.js SV2BG.
   RYU: tick "공개 (한마디)" on a row and its comment shows, with no name, under 학습자 한마디 on 사용 통계 (within 1 minute). */
var SV2 = {
  g: {m: '남', f: '여', x: '응답 안 함'},
  a: {'10': '10대', '20': '20대', '30': '30대', '40': '40대', '50': '50대', '60': '60대 이상'},
  p: {vol: '봉사·선교', trip: '여행', work: '일·출장', live: '유학·거주', int: '관심·취미', ot: '기타'}
};
var SV2_ORDER = {g: ['m', 'f', 'x'], a: ['10', '20', '30', '40', '50', '60'], p: ['vol', 'trip', 'work', 'live', 'int', 'ot']};
var SV2_COL = {g: '성별', a: '연령대', p: '목적'}, SV2_MIN = 5;   // a question or a group with fewer answers than SV2_MIN is not shown in the app
var LKO = {lo: '라오스어', th: '태국어', km: '크메르어', vi: '베트남어', id: '인도네시아어', ne: '네팔어', bn: '벵골어', mn: '몽골어', sw: '스와힐리어', rw: '르완다어', en: '영어', es: '스페인어', el: '그리스어', zh: '중국어', ja: '일본어'};

function doPost(e) {
  var bd0 = null, sy0 = null; try { var p0 = JSON.parse(e.postData.contents); bd0 = p0.board; sy0 = p0.sync; } catch (err) {}
  if (sy0) { try { return json_(syncPut_(sy0)); } catch (err) { return json_({ok: false}); } }   // 기기 연결 (app v1.122.0): its own lock
  if (bd0) { try { return json_(board_(bd0)); } catch (err) { return json_({ok: false, err: 'bad'}); } }   // 제안 board: its own lock
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var d = JSON.parse(e.postData.contents);
    var id = clean_(d.id, 40), now = new Date(), rows = [], tl = clean_(d.tl, 6);
    (d.ev || []).slice(0, 200).forEach(function (x) {
      if (!x || !OK_EVENTS[x[1]]) return;
      rows.push([now, clean_(x[0], 30), id, x[1], (x[2] ? "'" : '') + clean_(x[2], 20), num_(x[3]), num_(x[4]),
        clean_(d.dev, 12), clean_(d.os, 12), clean_(d.v, 30), clean_(d.lang, 12), d.pwa ? 'yes' : '', tl]);
    });
    if (rows.length) {
      var sh = sheet_(EVENTS);
      sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEAD.length).setValues(rows);
    }
    var sv = d.survey;
    if (sv && sv.stars >= 1 && sv.stars <= 5) {
      var ss = sheet_(SURVEY);
      if (ss.getLastRow() === 0) ss.getRange(1, 1, 1, SHEAD.length).setValues([SHEAD]).setFontWeight('bold');
      var row = [now, id, Math.round(sv.stars), clean_(sv.menu, 10), clean_(sv.rec, 10), clean_(sv.text, 300), clean_(d.v, 30), clean_(d.dev, 12), clean_(d.os, 12), clean_(d.lang, 12), tl];
      if (sv.v === 2) {
        if (ss.getLastColumn() < SHEAD.length) ss.getRange(1, 1, 1, SHEAD.length).setValues([SHEAD]).setFontWeight('bold');
        var bg = sv.bg || {}, h = Math.round(Number(sv.h)), ls = (Array.isArray(bg.l) ? bg.l : []).filter(function (c) { return LKO[c]; }).slice(0, 13);
        row = row.concat([h >= 1 && h <= 5 ? h : '', SV2.g[String(bg.g)] || '', SV2.a[String(bg.a)] || '', SV2.p[String(bg.p)] || '',
          ls.map(function (c) { return LKO[c]; }).join(', '), koText_(String(sv.text || '').slice(0, 300)), false, 2]);
      }
      ss.appendRow(row);
      if (sv.v === 2) ss.getRange(ss.getLastRow(), SHEAD.indexOf('공개 (한마디)') + 1).insertCheckboxes();
      CacheService.getScriptCache().removeAll(['stats', 'stats:' + (tl || 'lo')]);
    }
    return ContentService.createTextOutput('ok ' + rows.length);
  } catch (err) {
    return ContentService.createTextOutput('error');
  } finally {
    lock.releaseLock();
  }
}

/** GET ?stats=1: totals only (no device ids, no single scores) for the app's public 학습 통계 page. Cached 1 minute (RYU 2026-12-06: was 10 minutes; a new number shows within a minute).
 *  v1.2.6 (RYU 2026-11-29): &tl=th gives only that study language's numbers (learners, graphs, top bundles, survey); without tl: all languages. */
function doGet(e) {
  if (e && e.parameter && e.parameter.board) return json_(boardList_());
  if (e && e.parameter && e.parameter.tr) {  // 번역 page counter (2026-12-05): every language, cached 5 minutes
    var c0 = CacheService.getScriptCache(), h0 = c0.get('trc'), j0 = h0 || JSON.stringify(trCount_());
    if (!h0) c0.put('trc', j0, 300);
    return ContentService.createTextOutput(j0).setMimeType(ContentService.MimeType.JSON);
  }
  if (e && e.parameter && e.parameter.sync) return json_(syncGet_(e.parameter));     // app v1.122.0: 기기 연결 records of one code
  if (e && e.parameter && e.parameter.rank) { try { return json_(rank_(e.parameter)); } catch (err) { return json_({ok: false}); } }   // app v1.125.0: 나의 순위
  if (e && e.parameter && e.parameter.mytime) return json_(myTime_(e.parameter));   // app v1.121.0: this device's past study time
  if (!e || !e.parameter || !e.parameter.stats) return ContentService.createTextOutput('SpeakWorld stats endpoint is working.');
  var tl = /^[a-z]{2,3}$/.test(e.parameter.tl || '') ? e.parameter.tl : '';
  var cache = CacheService.getScriptCache(), key = 'stats' + (tl ? ':' + tl : ''), hit = cache.get(key);
  var json = hit || JSON.stringify(stats_(tl));
  if (!hit) cache.put(key, json, 60);
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

/** GET ?mytime=1&id=<device id>&tl=<study language>&before=<ms> (app v1.121.0, RYU 2026-12-09): the study time of ONE device before the app
 *  started timing it itself, estimated from that device's own events (device time). Events less than 10 minutes apart are one sitting;
 *  a sitting lasts from its first to its last event plus 2 minutes. Only the device that knows its random id asks for it; no other numbers go out.
 *  Answer: {ok, sec, d: {day: seconds}, n: sittings}. Cached 10 minutes per device + language. */
function myTime_(p) {
  var id = clean_(p.id, 40), tl = /^[a-z]{2,3}$/.test(p.tl || '') ? p.tl : '', before = Number(p.before) || Date.now();
  if (!id || !tl) return {ok: false};
  /* v1.241.0: mytime=2 → + ev [[start (s), bundle | '' for another event, time of the event (s)]] up to now, b0 = first event sent by app v1.240.0 or later (s).
     A "lesson" is sent after the bundle was on screen 60 s (10 s before app v1.203.0), so start = event time minus that. */
  var full = p.mytime === '2', ev = [], b0 = 0;
  var cache = CacheService.getScriptCache(), key = (full ? 'mt2:' : 'mt:') + id + ':' + tl, hit = cache.get(key);
  if (hit) return JSON.parse(hit);
  var sh = sheet_(EVENTS), n = sh.getLastRow(), ts = [];
  if (n >= 2) sh.getRange(2, 1, n - 1, HEAD.length).getValues().forEach(function (r) {
    if (String(r[2]) !== id || String(r[12]) !== tl || r[3] === 'tr') return;
    var m = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)([+-])(\d\d):(\d\d)$/.exec(String(r[1])), t;
    if (m) { t = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) - (m[7] === '-' ? -1 : 1) * (+m[8] * 60 + +m[9]) * 60000; }
    else { t = (r[0] instanceof Date ? r[0] : new Date(r[0])).getTime(); }
    if (full && !isNaN(t)) {
      var vm = /v(\d+)\.(\d+)/.exec(String(r[9] || '')), vn = vm ? +vm[1] * 1000 + +vm[2] : 0, s = Math.round(t / 1000), L = r[3] === 'lesson' ? String(r[4]).replace(/^'/, '').replace(/^[a-z]{2,3}:/, '') : '';
      ev.push([L ? s - (vn >= 1203 ? 60 : 10) : s, L, s]);
      if (vn >= 1240 && (!b0 || s < b0)) b0 = s;
    }
    if (!isNaN(t) && t < before) ts.push([t, m ? m[1] + '-' + m[2] + '-' + m[3] : '']);
  });
  ts.sort(function (a, b) { return a[0] - b[0]; });
  var GAP = 10 * 60000, TAIL = 2 * 60000, sec = 0, d = {}, k = 0, s0 = null, prev = null, day0 = '';
  var close = function () { if (s0 === null) return; var add = Math.round((Math.min(prev + TAIL, before) - s0) / 1000); sec += add; d[day0] = (d[day0] || 0) + add; k++; };
  ts.forEach(function (x) {
    if (s0 === null || x[0] - prev > GAP) { close(); s0 = x[0]; day0 = x[1] || Utilities.formatDate(new Date(x[0]), 'Asia/Seoul', 'yyyy-MM-dd'); }
    prev = x[0];
  });
  close();
  var out = {ok: true, sec: sec, d: d, n: k};
  if (full) { out.ev = ev.sort(function (a, b) { return a[0] - b[0]; }); out.b0 = b0; }
  var js = JSON.stringify(out);
  if (js.length < 90000) cache.put(key, js, 600);   // cache limit: 100 KB a value
  return out;
}

/* ===== 기기 연결 (app v1.122.0, RYU 2026-12-09 시안 B: QR + 코드) =====
   One learner's devices share a record code (e.g. 사과-바다-123, made on the device). Each device keeps ONE row per study language
   in sheet "sync" with its own record (bundles seen/done, study days, stars, its own study time and visits) as JSON. No names or e-mails.
   GET  ?sync=1&code=&tl=  -> {ok, devs:[{id, dev, os, at}], recs:[{id, d}]}  (devs = every device on the code, recs = rows of this language)
   POST {sync:{code, id, tl, dev, os, d}}  -> upsert this device's row;  {sync:{code, id, del:1}} -> remove this device from the code.
   Only someone who knows the code can read its rows. */
var SYNC = 'sync', SYHEAD = ['code', 'device id', 'study language', 'device', 'OS', 'updated', 'record (json)'];
function syCode_(c) { c = String(c || '').replace(/\s+/g, '').slice(0, 30); return /^[가-힣]{1,4}-[가-힣]{1,4}-\d{3}$/.test(c) ? c : ''; }
function sySheet_() { var sh = sheet_(SYNC); if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, SYHEAD.length).setValues([SYHEAD]).setFontWeight('bold'); return sh; }
function syncGet_(p) {
  var code = syCode_(p.code), tl = /^[a-z]{2,3}$/.test(p.tl || '') ? p.tl : '';
  if (!code) return {ok: false, err: 'code'};
  var sh = sySheet_(), n = sh.getLastRow(), devs = {}, recs = [];
  if (n >= 2) sh.getRange(2, 1, n - 1, SYHEAD.length).getValues().forEach(function (r) {
    if (String(r[0]) !== code) return;
    var id = String(r[1]), at = r[5] instanceof Date ? r[5].getTime() : Number(r[5]) || 0;
    if (!devs[id] || devs[id].at < at) devs[id] = {id: id, dev: String(r[3]), os: String(r[4]), at: at};
    if (tl && String(r[2]) === tl) { try { recs.push({id: id, d: JSON.parse(String(r[6]))}); } catch (err) {} }
  });
  return {ok: true, devs: Object.keys(devs).map(function (k) { return devs[k]; }), recs: recs};
}
function syncPut_(b) {
  var code = syCode_(b.code), id = clean_(b.id, 40);
  if (!code || !id) return {ok: false, err: 'code'};
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var sh = sySheet_(), n = sh.getLastRow(), rows = n >= 2 ? sh.getRange(2, 1, n - 1, 3).getValues() : [];
    if (b.del) { for (var i = rows.length - 1; i >= 0; i--) if (String(rows[i][0]) === code && String(rows[i][1]) === id) sh.deleteRow(i + 2); return {ok: true}; }
    var tl = /^[a-z]{2,3}$/.test(b.tl || '') ? b.tl : '', d = JSON.stringify(b.d || {});
    if (!tl || d.length > 45000) return {ok: false, err: 'big'};
    var row = [code, id, tl, clean_(b.dev, 12), clean_(b.os, 12), new Date(), d];
    for (var j = 0; j < rows.length; j++) if (String(rows[j][0]) === code && String(rows[j][1]) === id && String(rows[j][2]) === tl) { sh.getRange(j + 2, 1, 1, SYHEAD.length).setValues([row]); return {ok: true}; }
    sh.appendRow(row); return {ok: true};
  } finally { lock.releaseLock(); }
}

/** 나의 순위 (app v1.125.0, RYU 2026-12-10 "내가 5등이면 4, 5, 6등 … 바로 위는 몇 시간", "등수는 매일 셀 수 없니"): study time ranking per study language.
   v1.126.0 (RYU 2026-12-10 "좌측은 이번주 우측은 최근 7일이라서 숫자가 다른 것이 바람직하지 않다" → 둘 다 최근 7일): the week ranking is now the last 7 days.
   GET ?rank=1&tl=<lang>&k=<record code, or this device's id>&id=<device id>&dk=<today yyyy-MM-dd>&dd=<json {day: seconds} of the last 7 days>&t=<seconds in all>
   -> keeps one row per learner (k) and language: linked devices send the record code, so they are ONE learner; a device that joins a code
   drops its own old row. Per day the bigger number stays (a device that has not seen the others' time yet cannot lower it); days older than 8 are dropped.
   Answers {ok, d, w, a} (today, the last 7 days up to today, all time), each {n, me, rows}; rows = [rank, nickname ('' = me), seconds, 1 if me] around me
   (me ±1; 1st → 1·2·3; last → the two above; not ranked yet → top 3). Only 1 minute or more counts. Days are the device's own calendar.
   Codes and ids never leave the sheet: others are shown by an animal nickname made from a hash. */
var RANK = 'rank', RKHEAD = ['learner (code or device id)', 'study language', 'last day', 'that day (s)', 'days (json)', '7 days (s)', 'total (s)', 'updated', 'device id'];
var RKAN = '고래 토끼 사슴 여우 참새 수달 펭귄 판다 거북 오리 나비 하마 기린 사자 곰 다람쥐 돌고래 부엉이 코끼리 고양이 강아지 햄스터 앵무새 두루미 반딧불 개구리 문어 해마 너구리 오소리 고슴도치 알파카'.split(' ');
function rkSheet_() { var sh = sheet_(RANK); if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, RKHEAD.length).setValues([RKHEAD]).setFontWeight('bold'); return sh; }
function rkNick_(k, tl) {
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, 'swrank|' + tl + '|' + k), a = ((b[0] & 255) << 8) | (b[1] & 255), c = ((b[2] & 255) << 8) | (b[3] & 255);
  return RKAN[a % RKAN.length] + ' ' + ('000' + (c % 10000)).slice(-4);
}
function rkDay_(v) { return v instanceof Date ? Utilities.formatDate(v, 'Asia/Seoul', 'yyyy-MM-dd') : String(v).replace(/^'/, ''); }
/* the 7 dates ending with dk, oldest first */
function rkWin_(dk) { var t = Date.UTC(+dk.slice(0, 4), +dk.slice(5, 7) - 1, +dk.slice(8, 10)), out = []; for (var i = 6; i >= 0; i--) out.push(new Date(t - i * 86400000).toISOString().slice(0, 10)); return out; }
function rkDays_(v) { var s = String(v || ''); if (s.charAt(0) !== '{') return {}; try { var o = JSON.parse(s); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
/* merge two {day: seconds} maps (bigger wins per day), keep only days from `from` on */
function rkMerge_(a, b, from) { var o = {}; [a, b].forEach(function (m) { for (var k in m) if (/^\d{4}-\d\d-\d\d$/.test(k) && k >= from) o[k] = Math.max(o[k] || 0, Math.max(0, Math.min(86400, Math.round(Number(m[k]) || 0)))); }); return o; }
function rkRow_(k, tl, days, t, id, dk) {
  var last = Object.keys(days).sort().pop() || dk, sum = 0, w = rkWin_(dk); w.forEach(function (d) { sum += days[d] || 0; });
  return [k, tl, "'" + last, days[last] || 0, JSON.stringify(days), sum, t, new Date(), id];
}
function rank_(p) {
  var re = /^\d{4}-\d\d-\d\d$/, tl = /^[a-z]{2,3}$/.test(p.tl || '') ? p.tl : '', k = syCode_(p.k) || clean_(p.k, 40), id = clean_(p.id, 40),
    dk = re.test(p.dk || '') ? p.dk : '';
  if (!tl || !k || !dk) return {ok: false, err: 'bad'};
  var dd = {}; try { dd = JSON.parse(String(p.dd || '{}').slice(0, 2000)) || {}; } catch (e) { dd = {}; }
  if (p.ds && !dd[dk]) dd[dk] = Number(p.ds) || 0;   // an app from before v1.126.0 sends only today's seconds
  var t = Math.max(0, Math.min(20000 * 3600, Math.round(Number(p.t) || 0))), win = rkWin_(dk), from = rkWin_(win[0])[0];
  var sh = rkSheet_(), lock = LockService.getScriptLock(), rows;
  lock.waitLock(25000);
  try {
    if (PropertiesService.getScriptProperties().getProperty('rankSeed') !== '3') { rankSeed_(sh); PropertiesService.getScriptProperties().setProperty('rankSeed', '3'); }
    var n = sh.getLastRow(); rows = n >= 2 ? sh.getRange(2, 1, n - 1, RKHEAD.length).getValues() : [];
    var mine = -1, drop = [];
    rows.forEach(function (r, i) { if (String(r[1]) !== tl) return; if (String(r[0]) === k) mine = i; else if (id && k !== id && String(r[0]) === id) drop.push(i); });
    var o = mine >= 0 ? rows[mine] : null, row = rkRow_(k, tl, rkMerge_(o ? rkDays_(o[4]) : {}, dd, from), Math.max(t, o ? Number(o[6]) || 0 : 0), id, dk);
    if (o) sh.getRange(mine + 2, 1, 1, RKHEAD.length).setValues([row]); else sh.appendRow(row);
    if (o) rows[mine] = row; else rows.push(row);
    for (var j = drop.length - 1; j >= 0; j--) { sh.deleteRow(drop[j] + 2); rows.splice(drop[j], 1); }
  } finally { lock.releaseLock(); }
  /* v1.210.0 (RYU 2026-12-18 "인트로에서는 라오스어 30명이라 했는데 순위는 78명"): only learners are ranked — the same rule as the intro /
     통계 count (a device that studied at least one bundle for 1 minute in this language, see learnerIds_). A record code counts when
     any of its devices is a learner. So 순위 "N명 중" can never be more than the intro's learners. */
  var lrn = learnerIds_(tl), cdev = null;
  var isL = function (r) {
    var k0 = String(r[0]); if (lrn[k0] || lrn[String(r[8] || '')]) return true;
    if (!syCode_(k0)) return false;
    if (!cdev) { cdev = {}; var sy = sheet_(SYNC), sn = sy.getLastRow();
      if (sn >= 2) sy.getRange(2, 1, sn - 1, 2).getValues().forEach(function (x) { var c = syCode_(x[0]); if (c) (cdev[c] || (cdev[c] = [])).push(String(x[1])); }); }
    return (cdev[k0] || []).some(function (d) { return lrn[d]; });
  };
  var okR = rows.map(function (r) { return String(r[1]) === tl && isL(r); });
  var list = function (val) {
    var L = [];
    rows.forEach(function (r, i) { if (!okR[i]) return; var v = val(r); if (v >= 60) L.push({k: String(r[0]), v: v, at: r[7] instanceof Date ? r[7].getTime() : 0}); });
    L.sort(function (a, b) { return b.v - a.v || a.at - b.at; });
    var me = -1; for (var i = 0; i < L.length; i++) if (L[i].k === k) { me = i; break; }
    var from = me < 0 ? 0 : Math.max(0, Math.min(me - 1, L.length - 3)), out = [];
    for (var x = from; x < Math.min(L.length, from + 3); x++) out.push([x + 1, L[x].k === k ? '' : rkNick_(L[x].k, tl), L[x].v, L[x].k === k ? 1 : 0]);
    /* v1.156.0 (RYU 2026-12-11): the 사용 통계 page shows the top 3 too (nicknames only) */
    var top = []; for (var y = 0; y < Math.min(3, L.length); y++) top.push([y + 1, L[y].k === k ? '' : rkNick_(L[y].k, tl), L[y].v, L[y].k === k ? 1 : 0]);
    return {n: L.length, me: me + 1, rows: out, top: top};
  };
  return {ok: true, d: list(function (r) { return rkDays_(r[4])[dk] || 0; }), w: list(function (r) { var m = rkDays_(r[4]), s = 0; win.forEach(function (d) { s += m[d] || 0; }); return s; }),
    a: list(function (r) { return Number(r[6]) || 0; }),
    /* v1.216.0 (RYU 2026-12-18 "일주일 통계가 위쪽과 아래쪽이 다르거든"): my own merged day map (bigger number per day from every linked device),
       so the app's 최근 7일 bars and today ring never show less than the ranking does */
    my: (function () { var m = rkDays_(row[4]), o = {}; win.forEach(function (d) { if (m[d]) o[d] = m[d]; }); return o; })()};
}

/* v1.126.0: the seed runs once more (rankSeed=3) and turns every row into a day map for the last-7-days ranking.
   v1.125.2 (RYU 2026-12-10 "기존에 접속한 기록을 가져올 수는 없니?"): once, on the first ranking request, every device's past study time
   is worked out from "events" (same rule as myTime_: sittings = events under 10 min apart + 2 min) and written into "rank".
   Devices linked by a record code (sheet "sync") become one learner under that code. A learner who already has a row keeps the bigger total
   and their own today / week numbers. To run it again: delete the script property rankSeed (Project Settings > Script properties). */
function rankSeed_(sh) {
  var ev = sheet_(EVENTS), n = ev.getLastRow(), by = {}, now = Date.now();
  var code = {}, sy = sheet_(SYNC), sn = sy.getLastRow();
  if (sn >= 2) sy.getRange(2, 1, sn - 1, 3).getValues().forEach(function (r) { var c = syCode_(r[0]); if (c) code[String(r[1])] = c; });
  /* v1.125.3 (RYU 2026-12-10 "전체 학습자가 101명 … 인트로의 74명과 계산식이 다른 것 같다"): same learners as the intro count (stats_):
     a row with no study language is Lao (PhasaLAO days), and GHOST devices (only "open" from the app versions that sent first visitors
     as km / lo) are left out — and their rows taken out of "rank" if an earlier seed put them in. */
  var GHOST = {km: 1088003, lo: 11002}, ghost = {}, ver_ = function (v) { var m = /v(\d+)\.(\d+)(?:\.(\d+))?/.exec(String(v || '')); return m ? (+m[1]) * 1e6 + (+m[2]) * 1e3 + (+(m[3] || 0)) : 0; };
  var all = n >= 2 ? ev.getRange(2, 1, n - 1, HEAD.length).getValues() : [];
  var tlOf = function (r) { var c = r[4] instanceof Date ? '' : String(r[4] || ''); return String(r[12] || (/^([a-z]{2,3}):/.exec(c) || [])[1] || 'lo'); };
  all.forEach(function (r) { var gl = tlOf(r); if (!GHOST[gl]) return; var k = String(r[2]) + '|' + gl, g = ghost[k] || (ghost[k] = {only: true});
    if (r[3] !== 'open' || ver_(r[9]) >= GHOST[gl]) g.only = false; });
  all.forEach(function (r) {
    var id = String(r[2]), tl = tlOf(r);
    if (!id || !/^[a-z]{2,3}$/.test(tl) || r[3] === 'tr') return;
    if (ghost[id + '|' + tl] && ghost[id + '|' + tl].only) return;
    var m = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)([+-])(\d\d):(\d\d)$/.exec(String(r[1])), t;
    if (m) t = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) - (m[7] === '-' ? -1 : 1) * (+m[8] * 60 + +m[9]) * 60000;
    else t = (r[0] instanceof Date ? r[0] : new Date(r[0])).getTime();
    if (isNaN(t) || t > now) return;
    (by[id + '|' + tl] || (by[id + '|' + tl] = [])).push([t, m ? m[1] + '-' + m[2] + '-' + m[3] : '']);
  });
  var today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'), from = rkWin_(rkWin_(today)[0])[0], L = {};
  Object.keys(by).forEach(function (key) {
    var id = key.split('|')[0], tl = key.split('|')[1], ts = by[key].sort(function (a, b) { return a[0] - b[0]; });
    var GAP = 10 * 60000, TAIL = 2 * 60000, sec = 0, d = {}, s0 = null, prev = null, day0 = '';
    var close = function () { if (s0 === null) return; var add = Math.round((Math.min(prev + TAIL, now) - s0) / 1000); sec += add; d[day0] = (d[day0] || 0) + add; };
    ts.forEach(function (x) { if (s0 === null || x[0] - prev > GAP) { close(); s0 = x[0]; day0 = x[1] || Utilities.formatDate(new Date(x[0]), 'Asia/Seoul', 'yyyy-MM-dd'); } prev = x[0]; });
    close();
    if (sec < 60) return;
    var k = (code[id] || id) + '|' + tl, o = L[k] || (L[k] = {k: code[id] || id, tl: tl, t: 0, days: {}, id: id});
    o.t += sec; for (var dd in d) if (dd >= from) o.days[dd] = (o.days[dd] || 0) + d[dd];
  });
  var sn2 = sh.getLastRow(), rows = sn2 >= 2 ? sh.getRange(2, 1, sn2 - 1, RKHEAD.length).getValues() : [], at = {};
  for (var gi = rows.length - 1; gi >= 0; gi--) { var gk = String(rows[gi][0]) + '|' + String(rows[gi][1]); if (ghost[gk] && ghost[gk].only) { sh.deleteRow(gi + 2); rows.splice(gi, 1); } }
  rows.forEach(function (r, i) { at[String(r[0]) + '|' + String(r[1])] = i; });
  /* v1.126.0: rows from before (week columns) become day maps: the events' days, merged with what the row already had (bigger wins) */
  var out = rows.map(function (r) { var k = String(r[0]) + '|' + String(r[1]), o = L[k], m = rkDays_(r[4]);
    if (!String(r[4] || '').match(/^\{/) && rkDay_(r[2]) >= from) m[rkDay_(r[2])] = Number(r[3]) || 0;
    return rkRow_(String(r[0]), String(r[1]), rkMerge_(m, o ? o.days : {}, from), Math.max(Number(r[6]) || 0, o ? o.t : 0), String(r[8] || ''), today); });
  Object.keys(L).forEach(function (k) { if (at[k] == null) { var o = L[k]; out.push(rkRow_(o.k, o.tl, rkMerge_({}, o.days, from), o.t, o.id, today)); } });
  if (out.length) sh.getRange(2, 1, out.length, RKHEAD.length).setValues(out);
  sh.getRange(1, 1, 1, RKHEAD.length).setValues([RKHEAD]);
}

/* v1.210.0: device ids that are learners of one study language (>= 1 bundle studied for 1 minute, same as stats_ totals.devices).
   Cached 2 minutes per language (the intro's stats copy is cached 1 minute). */
function learnerIds_(tl) {
  var c = CacheService.getScriptCache(), key = 'lrn:' + tl, hit = c.get(key);
  if (hit) { try { return JSON.parse(hit); } catch (e) {} }
  var sh = sheet_(EVENTS), n = sh.getLastRow() - 1, rows = n > 0 ? sh.getRange(2, 1, n, HEAD.length).getValues() : [], o = {};
  var tlOf = function (r) { var x = r[4] instanceof Date ? '' : String(r[4] || ''); return String(r[12] || (/^([a-z]{2,3}):/.exec(x) || [])[1] || 'lo'); };
  var ver = function (v) { var m = /v(\d+)\.(\d+)(?:\.(\d+))?/.exec(String(v || '')); return m ? (+m[1]) * 1e6 + (+m[2]) * 1e3 + (+(m[3] || 0)) : 0; };
  var ok = lessonOk_(rows, tlOf, ver);
  rows.forEach(function (r, i) { if (r[3] === 'lesson' && ok[i] && tlOf(r) === tl) o[String(r[2])] = 1; });
  var j = JSON.stringify(o); if (j.length < 90000) c.put(key, j, 120);
  return o;
}

/** translated sentences (event tr): total and this month (Korea time), all languages */
function trCount_() {
  var sh = sheet_(EVENTS), n = sh.getLastRow(), mon = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM'), t = 0, m = 0;
  if (n < 2) return {total: 0, month: 0, mon: mon};
  sh.getRange(2, 1, n - 1, 4).getValues().forEach(function (r) {
    if (r[3] !== 'tr') return; t++;
    var w = r[0] instanceof Date ? r[0] : new Date(r[0]);
    if (!isNaN(w) && Utilities.formatDate(w, 'Asia/Seoul', 'yyyy-MM') === mon) m++;
  });
  return {total: t, month: m, mon: mon};
}

/* v1.203.1 (RYU 2026-12-17 "그전의 것도 1분 이상으로 다시 카운트할 수는 없니?"): which "lesson" rows count as a bundle studied for 1 minute.
   App v1.203.0+ (rows with a study language) only send "lesson" after 1 minute: always kept. Older apps sent it after 10 s, so the time on the
   bundle is estimated from the device's own clock (device time; the received time is per batch): a lesson is written at the 10 s mark, so the
   gap to the same device's next "lesson" (same language) = the time spent on that bundle. Kept when that gap is 60 s or more. When no next
   lesson comes within 30 minutes, it is kept only if another event of that bundle sitting (quiz, play, speak …, not open / tr) came 50 s or
   more after it (10 s + 50 s = 1 minute); a lone short look before closing the app is left out. Rows whose device time cannot be read are kept. */
function lessonOk_(rows, tlOf, ver) {
  var ok = {}, by = {}, NEW = 1203000, GAP = 30 * 60000;
  var tms = function (s) { var m = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)([+-])(\d\d):(\d\d)$/.exec(String(s || '')); if (!m) return NaN;
    return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) - (m[7] === '-' ? -1 : 1) * (+m[8] * 60 + +m[9]) * 60000; };
  rows.forEach(function (r, i) {
    var ev = r[3]; if (ev === 'open' || ev === 'tr') return;
    if (ev === 'lesson' && r[12] && ver(r[9]) >= NEW) { ok[i] = 1; return; }
    var t = tms(r[1]); if (isNaN(t)) { if (ev === 'lesson') ok[i] = 1; return; }
    var k = String(r[2]) + '|' + tlOf(r); (by[k] || (by[k] = [])).push([t, i, ev === 'lesson' && !(r[12] && ver(r[9]) >= NEW)]);
  });
  Object.keys(by).forEach(function (k) {
    var a = by[k].sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; });
    for (var j = 0; j < a.length; j++) {
      if (!a[j][2]) continue;
      var t0 = a[j][0], keep = false, far = 0;
      for (var n = j + 1; n < a.length && a[n][0] - t0 <= GAP; n++) {
        var isL = rows[a[n][1]][3] === 'lesson';
        if (isL) { keep = a[n][0] - t0 >= 60000; far = -1; break; }
        far = Math.max(far, a[n][0] - t0);
      }
      if (far >= 0 && !keep) keep = far >= 50000;
      if (keep) ok[a[j][1]] = 1;
    }
  });
  return ok;
}

function stats_(only) {
  var TZ = 'Asia/Seoul', sh = sheet_(EVENTS), n = sh.getLastRow() - 1;
  var rows = n > 0 ? sh.getRange(2, 1, n, HEAD.length).getValues() : [];
  var langs = {}, dev = {}, days = {}, months = {}, lessons = {}, areas = {}, hours = [], hist = [0, 0, 0, 0, 0];
  for (var i = 0; i < 24; i++) hours.push(0);
  var t = {devices: 0, returning: 0, lessons: 0, quizzes: 0, quizAvg: null, topik: 0, topikAvg: null, plays: 0, opens: 0, installed: 0, perLearner: null};
  var qR = 0, qN = 0, tR = 0, tN = 0, spS = 0, first = null;
  /* v1.88.3 (RYU 2026-12-05): up to app v1.88.2 the world screen (no language chosen yet) loaded the Khmer pack behind it and sent
     "open" as km, so every first visitor showed up as a Khmer learner. Those devices sent nothing but "open" in km from an app
     before v1.88.3: leave them out (a real Khmer learner opens a bundle, or uses v1.88.3+).
     v1.93.1 (RYU 2026-12-06, 라오스어 62명): the same happened to Lao before that. From stats on (v0.3.1) to v0.11.2 the screen
     before a choice loaded the first pack in the list, Lao, so every first visitor in those hours was sent as lo. Same rule:
     a device that sent only "open" in lo from an app before v0.11.2 is left out. GHOST = study language -> first fixed version. */
  var GHOST = {km: 1088003, lo: 11002};
  var ghost = {}, ver_ = function (v) { var m = /v(\d+)\.(\d+)(?:\.(\d+))?/.exec(String(v || '')); return m ? (+m[1]) * 1e6 + (+m[2]) * 1e3 + (+(m[3] || 0)) : 0; };
  rows.forEach(function (r) { var gl = String(r[12] || ''); if (!GHOST[gl]) return; var k = gl + '|' + r[2], g = ghost[k] || (ghost[k] = {only: true});
    if (r[3] !== 'open' || ver_(r[9]) >= GHOST[gl]) g.only = false; });
  /* v1.203.0 (RYU 2026-12-17 "라오스어가 108명 맞니, 너무 많은 것 같다", chose "묶음 1분 이상 본 기기만"): a learner = a device that
     opened at least one bundle in that study language ("lesson" = 1 minute on screen since app v1.203.0, 10 s before). Devices that only
     opened the app / the language (Lao is first in the list, PhasaLAO forwards) still count in opens, quizzes etc., but not as learners;
     totals.visitors keeps the old count (every device that opened it). */
  var tlOf_ = function (r) { var c = r[4] instanceof Date ? '' : String(r[4] || ''); return String(r[12] || (/^([a-z]{2,3}):/.exec(c) || [])[1] || 'lo'); };
  var okL = lessonOk_(rows, tlOf_, ver_);
  var studied = {}, seen = {}; rows.forEach(function (r, i) { if (r[3] === 'lesson' && okL[i]) studied[tlOf_(r) + '|' + r[2]] = 1; });
  t.visitors = 0;
  rows.forEach(function (r, i) {
    var g0 = ghost[String(r[12] || '') + '|' + r[2]]; if (g0 && g0.only) return;
    if (r[3] === 'lesson' && !okL[i]) return;   // a bundle seen for less than 1 minute (see lessonOk_)
    var when = r[0] instanceof Date ? r[0] : new Date(r[0]); if (isNaN(when)) return;
    var id = String(r[2]), ev = r[3], code = r[4] instanceof Date ? Utilities.formatDate(r[4], TZ, 'yy-MM-dd').replace(/^0/, '') : String(r[4] || ''), day = Utilities.formatDate(when, TZ, 'yyyy-MM-dd'), mon = day.slice(0, 7);
    var tl = String(r[12] || (/^([a-z]{2,3}):/.exec(code) || [])[1] || 'lo');  // rows from before SpeakWorld are PhasaLAO (lo)
    if (only && tl !== only) return;
    if (!first || when < first) first = when;
    if (!seen[id]) { seen[id] = 1; t.visitors++; }
    var lrn = studied[tl + '|' + id];
    var L = langs[tl] || (langs[tl] = {ids: {}, lessons: 0});
    var D = days[day] || (days[day] = {ids: {}, lessons: 0});
    var M = months[mon] || (months[mon] = {ids: {}, lessons: 0});
    if (lrn) { var d = dev[id] || (dev[id] = {days: {}, dev: '', os: '', pwa: false});
      d.days[day] = 1; if (r[7]) d.dev = r[7]; if (r[8]) d.os = r[8]; if (r[11] === 'yes') d.pwa = true;
      L.ids[id] = 1; D.ids[id] = 1; M.ids[id] = 1; }
    hours[+Utilities.formatDate(when, TZ, 'H')]++;
    if (ev === 'open') t.opens++;
    else if (ev === 'lesson') { t.lessons++; L.lessons++; D.lessons++; M.lessons++; lessons[code] = (lessons[code] || 0) + 1; var a = code.split('-')[0]; areas[a] = (areas[a] || 0) + 1; }
    else if (ev === 'quiz') { var R = +r[5], N = +r[6]; if (N > 0) { t.quizzes++; qR += R; qN += N; hist[Math.min(4, Math.floor(5 * R / N))]++; } }
    else if (ev === 'topik') { var R2 = +r[5], N2 = +r[6]; if (N2 > 0) { t.topik++; tR += R2; tN += N2; } }
    else if (ev === 'play') t.plays++;
    else if (ev === 'tr') { t.translations = (t.translations || 0) + 1; D.tr = (D.tr || 0) + 1; }
    else if (ev === 'speak') { var sp = +r[5]; if (sp >= 0) { t.speaks = (t.speaks || 0) + 1; spS += sp; } }
  });
  var devs = {}, oss = {};
  Object.keys(dev).forEach(function (id) {
    var d = dev[id]; t.devices++; if (Object.keys(d.days).length > 1) t.returning++; if (d.pwa) t.installed++;
    var dv = d.dev || 'other', os = d.os || 'other'; devs[dv] = (devs[dv] || 0) + 1; oss[os] = (oss[os] || 0) + 1;
  });
  if (qN) t.quizAvg = Math.round(1000 * qR / qN) / 10;
  if (tN) t.topikAvg = Math.round(1000 * tR / tN) / 10;
  if (t.speaks) t.speakAvg = Math.round(spS / t.speaks);
  if (t.devices) t.perLearner = Math.round(10 * t.lessons / t.devices) / 10;
  var pairs = function (o) { return Object.keys(o).map(function (k) { return [k, o[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); };
  var dayList = Object.keys(days).sort().slice(-60).map(function (k) { return [k, Object.keys(days[k].ids).length, days[k].lessons, days[k].tr || 0]; });
  var monList = Object.keys(months).sort().map(function (k) { return [k, Object.keys(months[k].ids).length, months[k].lessons]; });
  return {tl: only || '', updated: Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm') + ' KST', first: first ? Utilities.formatDate(first, TZ, 'yyyy-MM-dd') : '',
    survey: survey_(only), totals: t, langs: Object.keys(langs).map(function (k) { return [k, Object.keys(langs[k].ids).length, langs[k].lessons]; }), daily: dayList, monthly: monList, top: pairs(lessons).slice(0, 15), areas: pairs(areas), devices: pairs(devs), os: pairs(oss), quizHist: hist, hours: hours};
}

/** survey totals for the public page: no device ids; comments only where RYU ticked 공개 (한마디).
 *  v2 (app v1.93.0): helpedPct, menus, mix (who answered), langs (interested, several each), by (helped by purpose), quotes. Under SV2_MIN: left out / null. */
function survey_(only) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SURVEY), out = {v2: true, n: 0, avg: null, dist: [0, 0, 0, 0, 0], recPct: null, helpedPct: null, menus: [], mix: {}, langs: [], langsN: 0, by: [], quotes: []};
  if (!sh || sh.getLastRow() < 2) return out;
  var nc = Math.min(sh.getLastColumn(), SHEAD.length), rows = sh.getRange(2, 1, sh.getLastRow() - 1, nc).getValues(), sum = 0, rec = 0, recN = 0, hp = 0, hN = 0, menus = {}, langs = {};
  var C = function (name) { return SHEAD.indexOf(name); }, back = {}, cnt = {}, by = {}, lback = {};
  for (var k in SV2) { back[k] = {}; cnt[k] = {}; for (var c in SV2[k]) back[k][SV2[k][c]] = c; }
  for (var l in LKO) lback[LKO[l]] = l;
  SV2_ORDER.p.forEach(function (c) { by[c] = [0, 0]; });
  rows.forEach(function (r) {
    var st = Number(r[2]); if (!(st >= 1 && st <= 5)) return; if (only && String(r[10] || 'lo') !== only) return;
    out.n++; sum += st; out.dist[st - 1]++;
    if (r[4]) { recN++; if (r[4] === 'yes') rec++; }
    if (r[3]) menus[r[3]] = (menus[r[3]] || 0) + 1;
    if (nc < SHEAD.length || Number(r[C('survey version')]) !== 2) return;
    var h = Number(r[C('helped (1-5)')]), ok = h >= 1 && h <= 5, good = h >= 4;
    if (ok) { hN++; if (good) hp++; }
    for (var k in SV2_COL) { var code = back[k][String(r[C(SV2_COL[k])])]; if (code != null) cnt[k][code] = (cnt[k][code] || 0) + 1; }
    var pc = back.p[String(r[C('목적')])]; if (pc != null && ok) { by[pc][0]++; if (good) by[pc][1]++; }
    var ls = String(r[C('관심 언어')] || '').split(/\s*,\s*/).map(function (x) { return lback[x]; }).filter(Boolean);
    if (ls.length) { out.langsN++; ls.forEach(function (x) { langs[x] = (langs[x] || 0) + 1; }); }
    if (r[C('공개 (한마디)')] === true && r[5]) out.quotes.push({t: String(r[5]).slice(0, 300), ko: String(r[C('comment (Korean)')] || ''), l: String(r[10] || 'lo'), p: pc || ''});
  });
  if (out.n) out.avg = Math.round(10 * sum / out.n) / 10;
  if (recN) out.recPct = Math.round(100 * rec / recN);
  if (hN >= SV2_MIN) out.helpedPct = Math.round(100 * hp / hN);
  out.menus = Object.keys(menus).map(function (k) { return [k, menus[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
  for (var k in SV2_COL) { var list = SV2_ORDER[k].filter(function (c) { return cnt[k][c]; }).map(function (c) { return [c, cnt[k][c]]; });
    if (list.reduce(function (t, x) { return t + x[1]; }, 0) >= SV2_MIN) out.mix[k] = list; }
  if (out.langsN >= SV2_MIN) out.langs = Object.keys(langs).map(function (k) { return [k, langs[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); else out.langsN = 0;
  out.by = SV2_ORDER.p.map(function (c) { return [c, by[c][0] >= SV2_MIN ? Math.round(100 * by[c][1] / by[c][0]) : null]; });
  out.quotes = out.quotes.reverse().slice(0, 6);   // newest first
  return out;
}
/** Korean translation of a survey comment (Google Translate in Apps Script); Korean text stays as it is */
function koText_(t) {
  if (!t) return '';
  var hg = (t.match(/[\uAC00-\uD7A3]/g) || []).length;
  if (hg * 2 >= t.replace(/\s/g, '').length) return clean_(t, 300);
  try { return clean_(LanguageApp.translate(t, '', 'ko'), 400); } catch (e) { return ''; }
}

/** Run once from the editor: makes the two sheets with headers and summary formulas. */
function setup() {
  var ev = sheet_(EVENTS);
  ev.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold');
  ev.setFrozenRows(1);
  var s = sheet_(SUMMARY);
  s.clear();
  var E = EVENTS + '!';
  var rows = [
    ['SpeakWorld usage', ''],
    ['Devices (users)', '=COUNTUNIQUE(' + E + 'C2:C)'],
    ['App opens', '=COUNTIF(' + E + 'D2:D,"open")'],
    ['Lessons opened', '=COUNTIF(' + E + 'D2:D,"lesson")'],
    ['Quizzes finished', '=COUNTIF(' + E + 'D2:D,"quiz")'],
    ['Quiz average (%)', '=IFERROR(ROUND(100*SUMIF(' + E + 'D2:D,"quiz",' + E + 'F2:F)/SUMIF(' + E + 'D2:D,"quiz",' + E + 'G2:G),1),"")'],
    ['TOPIK sets finished', '=COUNTIF(' + E + 'D2:D,"topik")'],
    ['TOPIK average (%)', '=IFERROR(ROUND(100*SUMIF(' + E + 'D2:D,"topik",' + E + 'F2:F)/SUMIF(' + E + 'D2:D,"topik",' + E + 'G2:G),1),"")'],
    ['Audio plays', '=COUNTIF(' + E + 'D2:D,"play")'],
    ['Translations (machine)', '=COUNTIF(' + E + 'D2:D,"tr")'],
    ['First event', '=IFERROR(MIN(' + E + 'A2:A),"")'],
    ['Last event', '=IFERROR(MAX(' + E + 'A2:A),"")']
  ];
  s.getRange(1, 1, rows.length, 2).setValues(rows);
  s.getRange('A1').setFontWeight('bold').setFontSize(13);
  s.getRange('B10:B11').setNumberFormat('yyyy-mm-dd hh:mm');
  s.getRange('D1').setValue('By day').setFontWeight('bold');
  s.getRange('D2').setFormula('=IFERROR(QUERY(' + E + 'A2:D,"select toDate(A), count(D) where A is not null group by toDate(A) order by toDate(A) desc label toDate(A) \'day\', count(D) \'events\'",0),"")');
  s.getRange('G1').setValue('Lessons opened most').setFontWeight('bold');
  s.getRange('G2').setFormula('=IFERROR(QUERY(' + E + 'D2:E,"select E, count(D) where D = \'lesson\' group by E order by count(D) desc limit 30 label E \'lesson\', count(D) \'opens\'",0),"")');
  s.getRange('J1').setValue('Devices').setFontWeight('bold');
  s.getRange('J2').setFormula('=IFERROR(QUERY(' + E + 'D2:I,"select H, I, count(D) where D = \'open\' group by H, I order by count(D) desc label H \'device\', I \'OS\', count(D) \'opens\'",0),"")');
  s.getRange('N1').setValue('By study language').setFontWeight('bold');
  s.getRange('N2').setFormula('=IFERROR(QUERY(' + E + 'C2:M,"select M, count(C) where M is not null and M <> \'\' group by M order by count(C) desc label M \'study language\', count(C) \'events\'",0),"")');
  s.setColumnWidth(1, 170);
}

function sheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(name) || ss.insertSheet(name);
}
function clean_(v, max) {  // plain short text; a leading = + - @ would make a formula
  var s = String(v == null ? '' : v).slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function num_(v) {
  if (typeof v === 'number' && isFinite(v)) return v;
  return clean_(v, 12);
}

/* ===== 제안·신청하기 board (v1.4.0, RYU 2026-11-30) =====
   GET ?board=1 -> {ok, posts:[{id, t, ed, cat, ti, bd, nk, ans, tl}]} (newest first, hidden rows left out; cached 2 minutes)
   POST {board:{op:'add'|'edit'|'del'|'check', id, cat, ti, bd, nk, pw, dev, tl, v, hp}} -> {ok:true, id} or {ok:false, err}
   err: pw (wrong password), lock (too many wrong passwords), wait (one post a minute), busy (too many posts right now),
        spam (links or the hidden field), short, gone (no such post), bad */
var BOARD = '제안', BCACHE = 'board';
var BHEAD = ['번호', '올린 때', '종류', '제목', '내용', '별명', '운영자 답변', '숨김', '고친 때', '공부 언어', '앱 버전', '기기 id', '비밀번호(암호)'];
/* RYU 2026-11-30: a new post sends a mail to this address (empty = no mail). The address is not kept in this public repo:
   RYU's own copy of this file has it filled in. MailApp asks for permission once when the new version is deployed. */
var NOTIFY = '';
var BCATS = {lang: '언어 신청', idea: '기능 제안', bug: '오류 신고', etc: '기타'};

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function boardSheet_() {
  var sh = sheet_(BOARD);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, BHEAD.length).setValues([BHEAD]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.setColumnWidth(4, 200); sh.setColumnWidth(5, 360); sh.setColumnWidth(7, 260);
  }
  return sh;
}
function plain_(v, max) { return clean_(String(v == null ? '' : v).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000B-\u001F]/g, '').trim(), max); }
function hash_(salt, pw) {
  var h = salt + '|' + pw;
  for (var i = 0; i < 300; i++) {
    h = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, h, Utilities.Charset.UTF_8)
      .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
  }
  return h;
}
function pwOk_(stored, pw) { var p = String(stored || '').split(':'); return p.length === 2 && hash_(p[0], pw) === p[1]; }
function catName_(c) { return BCATS[c] || BCATS.etc; }
function catKey_(name) { for (var k in BCATS) if (BCATS[k] === name) return k; return 'etc'; }

function boardList_() {
  var cache = CacheService.getScriptCache(), hit = cache.get(BCACHE);
  if (hit) return JSON.parse(hit);
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(BOARD), posts = [];
  if (sh && sh.getLastRow() > 1) {
    var rows = sh.getRange(2, 1, sh.getLastRow() - 1, 11).getValues();
    rows.forEach(function (r) {
      if (!r[0] || r[7] === true || String(r[7]).toUpperCase() === 'TRUE') return;
      var t = r[1] instanceof Date ? r[1].getTime() : 0, ed = r[8] instanceof Date ? r[8].getTime() : 0;
      posts.push({id: String(r[0]), t: t, ed: ed, cat: catKey_(String(r[2])), ti: String(r[3]).replace(/^'/, ''), bd: String(r[4]).replace(/^'/, ''),
        nk: String(r[5]).replace(/^'/, ''), ans: String(r[6] || ''), tl: String(r[9] || '')});
    });
  }
  posts.sort(function (a, b) { return b.t - a.t; });
  var out = {ok: true, posts: posts.slice(0, 300)}, s = JSON.stringify(out);
  if (s.length < 95000) cache.put(BCACHE, s, 120);
  return out;
}

function board_(b) {
  var op = b.op, cache = CacheService.getScriptCache();
  if (b.hp) return {ok: false, err: 'spam'};                       // the hidden field only robots fill in
  var pw = String(b.pw || '');
  if (pw.length < 4 || pw.length > 40) return {ok: false, err: 'pw'};
  var ti = plain_(b.ti, 60), bd = plain_(b.bd, 1000), nk = plain_(b.nk, 16), cat = catName_(b.cat), dev = plain_(b.dev, 40);
  if (op === 'add' || op === 'edit') {
    if (ti.replace(/^'/, '').length < 2 || bd.replace(/^'/, '').length < 2) return {ok: false, err: 'short'};
    if (((ti + ' ' + bd).match(/https?:\/\/|www\.|\.(com|net|org|xyz|ru|top|info)\b/gi) || []).length > 2) return {ok: false, err: 'spam'};
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = boardSheet_();
    if (op === 'add') {
      if (dev && cache.get('bw:' + dev)) return {ok: false, err: 'wait'};
      var n = +(cache.get('bn') || 0);
      if (n >= 30) return {ok: false, err: 'busy'};                  // at most 30 new posts in 10 minutes for everyone together
      cache.put('bn', String(n + 1), 600);
      var id = Utilities.getUuid().replace(/-/g, '').slice(0, 10), salt = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
      sh.appendRow([id, new Date(), cat, ti, bd, nk, '', false, '', plain_(b.tl, 6), plain_(b.v, 30), dev, salt + ':' + hash_(salt, pw)]);
      sh.getRange(sh.getLastRow(), 8).insertCheckboxes();
      if (dev) cache.put('bw:' + dev, '1', 60);
      cache.remove(BCACHE);
      notify_(cat, ti, bd, nk, plain_(b.tl, 6));
      return {ok: true, id: id};
    }
    if (op !== 'edit' && op !== 'del' && op !== 'check') return {ok: false, err: 'bad'};
    var want = String(b.id || ''), last = sh.getLastRow(), row = 0;
    if (!want || last < 2) return {ok: false, err: 'gone'};
    var ids = sh.getRange(2, 1, last - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === want) { row = i + 2; break; }
    if (!row) return {ok: false, err: 'gone'};
    var tries = +(cache.get('bt:' + want) || 0);
    if (tries >= 5) return {ok: false, err: 'lock'};                 // 5 wrong passwords: that post is locked for 15 minutes
    if (!pwOk_(sh.getRange(row, 13).getValue(), pw)) { cache.put('bt:' + want, String(tries + 1), 900); return {ok: false, err: 'pw'}; }
    if (op === 'check') return {ok: true, id: want};
    if (op === 'del') sh.deleteRow(row);
    else { sh.getRange(row, 3, 1, 4).setValues([[cat, ti, bd, nk]]); sh.getRange(row, 9).setValue(new Date()); }
    cache.remove(BCACHE);
    return {ok: true, id: want};
  } finally {
    lock.releaseLock();
  }
}

function notify_(cat, ti, bd, nk, tl) {
  if (!NOTIFY) return;
  var un = function (v) { return String(v).replace(/^'/, ''); };
  try {
    MailApp.sendEmail(NOTIFY, '[SpeakWorld 제안] ' + cat + ' · ' + un(ti),
      '새 글이 올라왔어요.\n\n종류: ' + cat + '\n제목: ' + un(ti) + '\n별명: ' + (un(nk) || '익명') + (tl ? '\n공부 언어: ' + tl : '') + '\n\n' + un(bd) +
      '\n\n답변하거나 숨기려면 시트의 "제안" 탭을 열어 주세요:\n' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
  } catch (err) {}   // a mail problem never stops the post
}

/** RYU's own edits in the sheet (an answer, 숨김) show in the app at once instead of after the 2-minute cache. */
function onEdit(e) {
  try { if (e && e.range && e.range.getSheet().getName() === BOARD) CacheService.getScriptCache().remove(BCACHE); } catch (err) {}
}
