/* Language pack config: Swahili (스와힐리어, Kiswahili), from SWAHILI Lang v1.32 (insoo-commits/swahili-app).
   The shared code (index.html loader, app.js, intro.js, sw.js, tools/cf-build.js) reads only these values for the language.
   Files of this pack: config.js (this), data.js (DATA, NDICT, BLAB, SUBPIC, 탄자니아 and help pages; tools/sw/split.js), lang.js (Swahili-only rules:
   Latin-letter word finder for ※ notes LWORDS, highlight LHL with ku- verb forms, old bundle moves LMIGRATE), audio/ (mp3 clips + index.js, same as SWAHILI Lang),
   header*.svg (title banner). Title, search hint, banner folder and font are in langs.js. Tanzania photos: img/tz/ (same paths as SWAHILI Lang). */
window.LANG = {
  code: "sw",                       /* address tag and folder name (lang/sw/) */
  name: "스와힐리어",                /* Korean name, used in sentences ("스와힐리어 녹음") */
  native: "Kiswahili",
  title: "Kujifunza Kiswahili",               /* header h1 */
  app: "SpeakWorld",                /* app name inside this language (core parts, stats) */
  store: "sw-",                     /* storage prefix: never change, learners' progress is saved under it (= SWAHILI Lang) */
  chars: "A-Za-z",                  /* letters of the language (regex class body): search; Latin, so no foreign-text marking (wrap) */
  wrap: false,                      /* Latin letters: tips and pages are not cut into foreign-text runs (SWAHILI Lang laoWrap = esc) */
  seg: "sw",                        /* Intl.Segmenter language, speechSynthesis voice language */
  tts: "sw-TZ",                     /* SpeechSynthesisUtterance.lang when there is no mp3 */
  rep: null,                        /* no repeat mark */
  voices: { f: "sw-TZ-RehemaNeural", m: "sw-TZ-DaudiNeural", ko: "ko-KR-SunHiNeural" },   /* m_ clips: 예문 2 and every 2nd dialog line */
  audio: "lang/sw/audio/",          /* clips: <key>.mp3, m_<key>.mp3 (male), k_<key>.mp3 (Korean meaning) */
  color: "#0E651D",
  stats: "https://script.google.com/macros/s/AKfycbywZiYjaY1W-1vSO1ay8v6p0h0lARDHcmuY5zeSrdbRLEBd3qUvT3aq5X9YT8F2Twkk6A/exec",   /* anonymous stats: SpeakWorld sheet (RYU 2026-11-28, tools/stats/Code.gs); one sheet for every language, lesson codes as sw:1-01-01 */
  short: "스와힐리어",
  nostart: "",                      /* Lao/Thai letter rules: none for Latin letters (lang.js LWORDS finds the words) */
  marks: "",
  lead: "",
  noteAlways: null,
  frontRd: true,                    /* word cards show the reading on the front too (= SWAHILI Lang) */
  swatchB: null,
  poster: "img/poster.webp?v=14",        /* SpeakWorld poster (all languages) */
  helpimg: "img/help/sw/",          /* help screenshots (tools/help_shots.js sw) */
  mascot: '헤드폰을 쓴 말풍선 친구가 스와힐리어 공부를 함께해요. 안녕, Hello처럼 여러 나라 말로 인사하는 SpeakWorld의 친구예요.',
  intro: {
    menus: [["P5","인사","기초회화","인사·식당·시장·교통…"],["P6","Aa","문자학습","모음·자음·ch·sh·ny 읽기"],["P7","어순","문장규칙","어순·명사 부류·시제·부정"],["P4","짝","짝말비교","반대말·단수와 복수 짝"],["P3","≈","비슷한말","뜻이 비슷해 헷갈리는 말"],
      ["P2","가족","단어가족","같은 말뿌리에서 넓혀 가기"],["P1","발음","발음구별","헷갈리는 소리·강세"],["P8","TZ","탄자니아","나라·문화·여행 준비"],["PH","?","도움말","앱 사용법 전체"]],
    learn: 7,
    x: { hello: "Habari! 하바리!", losub: "스와힐리어, 주제별로 공부하기",
      lead: "해외봉사·여행 현장에서 바로 쓰는 스와힐리어를 인사부터 식당·시장·교통·병원까지 주제별 묶음으로 배워요. 탄자니아 여자·남자 목소리와 한글 독음, 한국어 뜻이 함께 나오고, 비자·유심·환전 같은 여행 준비와 탄자니아 문화 이야기도 담았어요.",
      voiceN: "스와힐리어 → 한국어 뜻 → 스와힐리어", learn: "스와힐리어 공부", live: "탄자니아와 도움말",
      dlvd: "스와힐리어 + 한국어 뜻 음성, 약 84MB. 와이파이에서 받으세요.", foot: "스와힐리어를 배우는 모든 분께 무료로." },
    nat: { s1: "Mipangilio", s2: "Jinsi ya kujifunza", inside: "Yaliyomo", it: "Sakinisha", pass: "Masomo yangu" },   /* small labels in Swahili */
    sample: ["Habari za asubuhi, mwalimu?", "하바리 자 아수부히, 뫌리무?", "선생님, 좋은 아침이에요."],   /* 들어 보기: a 1-01-01 sentence with its clip */
    pics: { phone: "img/tz/street.jpg", pad: "img/tz/coast.jpg", pc: "img/tz/serengeti.jpg", inst: "img/tz/victoria.jpg",
      gal: [["img/tz/dar.jpg", "다르에스살람 항구"], ["img/tz/ugali.jpg", "우갈리와 반찬"], ["img/tz/tinga.jpg", "팅가팅가 그림"]] }
  }
};
