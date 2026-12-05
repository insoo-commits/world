/* SpeakWorld 번역 서버 (Google Apps Script, 무료). RYU 2026-12-05.
   SpeakWorld의 번역 페이지(functions/api/tr.js)가 이 주소를 불러 Google 번역을 받아요. 결제 수단이 필요 없어요.
   배포: 배포 > 새 배포 > 유형 "웹 앱" > 실행: 나 / 액세스 권한: 모든 사용자 > 배포 > 웹 앱 URL을 복사해서 Claude에게 보내 주세요.
   부르는 법: GET <웹 앱 URL>?text=물 좀 주세요&from=ko&to=sw&back=1  ->  {"t":"…","back":"…"}  */
var MAX = 300;   // 한 번에 번역하는 글자 수

function doGet(e) { return run_((e && e.parameter) || {}); }
function doPost(e) {
  var p = {};
  try { p = JSON.parse(e.postData.contents); } catch (x) { p = (e && e.parameter) || {}; }
  return run_(p);
}

function run_(p) {
  var text = String(p.text || '').trim().slice(0, MAX), from = String(p.from || ''), to = String(p.to || '');
  if (!text || !/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(to) || (from && !/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(from))) return out_({err: 'bad'});
  try {
    var t = LanguageApp.translate(text, from, to);
    var back = (p.back && from && t) ? LanguageApp.translate(t, to, from) : '';
    return out_({t: t, back: back});
  } catch (x) {
    return out_({err: 'fail', msg: String(x && x.message || x).slice(0, 200)});
  }
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* 편집기에서 이 함수를 한 번 실행하면 권한 허용 창이 떠요. 허용하면 아래 로그에 번역 결과가 보여요. */
function test() { Logger.log(LanguageApp.translate('물 좀 주세요', 'ko', 'sw')); }
