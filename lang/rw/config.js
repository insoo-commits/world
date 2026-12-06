/* Language pack config: Rwandan (르완다어, Kinyarwanda), from RWANDA Lang v1.33 (insoo-commits/rwanda-app).
   The shared code (index.html loader, app.js, intro.js, sw.js, tools/cf-build.js) reads only these values for the language.
   Files of this pack: config.js (this), data.js (DATA, NDICT, BLAB, SUBPIC, 르완다 and help pages; tools/rw/split.js), lang.js (Rwandan-only rules:
   Latin-letter word finder for ※ notes LWORDS, highlight LHL, old bundle moves LMIGRATE), audio/ (mp3 clips + index.js, same as RWANDA Lang),
   header*.svg (title banner). Title, search hint, banner folder and font are in langs.js. */
window.LANG = {
  code: "rw",                       /* address tag and folder name (lang/rw/) */
  name: "르완다어",                  /* Korean name, used in sentences ("르완다어 녹음") */
  native: "Ikinyarwanda",
  title: "Kwiga Ikinyarwanda",             /* header h1 */
  app: "SpeakWorld",                /* app name inside this language (core parts, stats) */
  store: "rw-",                     /* storage prefix: never change, learners' progress is saved under it (= RWANDA Lang) */
  chars: "A-Za-z",                  /* letters of the language (regex class body): search; Latin, so no foreign-text marking (wrap) */
  wrap: false,                      /* Latin letters: tips and pages are not cut into foreign-text runs (RWANDA Lang laoWrap = esc) */
  seg: "rw",                        /* Intl.Segmenter language, speechSynthesis voice language */
  tts: "rw-RW",                     /* SpeechSynthesisUtterance.lang when there is no mp3 */
  rep: null,                        /* no repeat mark */
  voices: { f: "facebook/mms-tts-kin", ko: "ko-KR-SunHiNeural" },   /* one voice only (Meta MMS, no Edge voice for Kinyarwanda): no m_ clips */
  audio: "lang/rw/audio/",          /* clips: <key>.mp3, k_<key>.mp3 (Korean meaning) */
  color: "#077092",
  stats: "https://script.google.com/macros/s/AKfycbywZiYjaY1W-1vSO1ay8v6p0h0lARDHcmuY5zeSrdbRLEBd3qUvT3aq5X9YT8F2Twkk6A/exec",   /* anonymous stats: SpeakWorld sheet (RYU 2026-11-28, tools/stats/Code.gs); one sheet for every language, lesson codes as rw:1-01-01 */
  short: "르완다어",
  nostart: "",                      /* Lao/Thai letter rules: none for Latin letters (lang.js LWORDS finds the words) */
  marks: "",
  lead: "",
  noteAlways: null,
  frontRd: true,                    /* word cards show the reading on the front too (= RWANDA Lang) */
  swatchB: null,
  poster: "img/poster.webp?v=13",        /* SpeakWorld poster (all languages) */
  helpimg: "img/help/rw/",          /* help screenshots (tools/help_shots.js rw) */
  mascot: '헤드폰을 쓴 말풍선 친구가 르완다어 공부를 함께해요. 안녕, Hello처럼 여러 나라 말로 인사하는 SpeakWorld의 친구예요.',
  intro: {
    menus: [["P5","인사","기초회화","인사·식당·시장·교통…"],["P6","Aa","문자학습","모음·자음·cy·shy·ny 읽기"],["P7","어순","문장규칙","어순·명사 부류·시제·부정"],["P4","짝","짝말비교","반대말·짝을 이루는 말"],["P3","≈","비슷한말","뜻이 비슷해 헷갈리는 말"],
      ["P2","가족","단어가족","같은 말뿌리에서 넓혀 가기"],["P1","발음","발음구별","헷갈리는 소리·철자 규칙"],["P8","RW","르완다","나라·문화 읽을거리"],["PH","?","도움말","앱 사용법 전체"]],
    learn: 7,
    x: { hello: "Muraho! 무라호!", losub: "르완다어, 주제별로 공부하기",
      lead: "해외봉사·여행 현장에서 바로 쓰는 르완다어(키냐르완다어)를 인사부터 식당·시장·교통·병원까지 주제별 묶음으로 배워요. 르완다어 음성과 한글 독음, 한국어 뜻이 함께 나오고, 르완다 문화 이야기도 담았어요.",
      voiceN: "르완다어 → 한국어 뜻 → 르완다어", learn: "르완다어 공부", live: "르완다와 도움말",
      dlvd: "르완다어 + 한국어 뜻 음성, 약 64MB. 와이파이에서 받으세요.", foot: "르완다어를 배우는 모든 분께 무료로." },
    nat: { s1: "Igenamiterere", s2: "Uko wiga", inside: "Ibirimo", it: "Shyiraho", pass: "Amasomo yanjye" },   /* small labels in Kinyarwanda */
    sample: ["Muraho, amakuru yanyu?", "무라호, 아마쿠루 야뉴?", "안녕하세요, 잘 지내세요?"],   /* 들어 보기: a 1-01-01 sentence with its clip */
    pics: { phone: "img/rw/tea.jpg", pad: "img/rw/kivu.jpg", pc: "img/rw/hills.jpg", inst: "img/rw/volcano.jpg",
      gal: [["img/rw/kigalicity.jpg", "키갈리 시장"], ["img/rw/gorilla.jpg", "산악 고릴라"], ["img/rw/umuganda.jpg", "우무간다(마을 공동 작업)"]] }
  }
};
