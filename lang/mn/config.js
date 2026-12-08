/* Language pack config: Mongolian (몽골어, Монгол хэл), SpeakWorld's own pack (no older app: all sentences written in SpeakWorld).
   The shared code (index.html loader, app.js, intro.js, sw.js, tools/cf-build.js) reads only these values for the language.
   Files of this pack: config.js (this), data.js (DATA, NDICT, BLAB, SUBPIC, MVS/FVS, 몽골 and help pages; made by tools/mn/build.js from tools/mn/src/),
   lang.js (Mongolian-only rules: word finder for ※ notes LWORDS with endings, highlight LHL by stem), audio/ (mp3 clips + index.js),
   header*.svg (title banner, tools/mn/header.js), font/ (IBM Plex Sans Cyrillic, SIL OFL 1.1: IBM Plex Sans KR has no Cyrillic letters).
   Title, search hint, banner folder and font are in langs.js.
   Pictures: img/mn/ (Wikimedia Commons photos, credits in tools/mn/src/pics.txt). Readings (한글 독음): tools/mn/rd.js. */
window.LANG = {
  code: "mn",                       /* address tag and folder name (lang/mn/) */
  name: "몽골어",                    /* Korean name, used in sentences ("몽골어 녹음") */
  native: "Монгол хэл",
  title: "Монгол хэл сурах",              /* header h1 */
  app: "SpeakWorld",                /* app name inside this language (core parts, stats) */
  store: "mn-",                     /* storage prefix: never change, learners' progress is saved under it */
  chars: "\\u0400-\\u04FF",          /* Cyrillic letters (regex class body): foreign-text runs (class lo, Cyrillic font), search */
  seg: "mn",                        /* Intl.Segmenter language, speechSynthesis voice language */
  tts: "mn-MN",                     /* SpeechSynthesisUtterance.lang when there is no mp3 */
  rep: null,                        /* no repeat mark */
  voices: { f: "mn-MN-YesuiNeural", m: "mn-MN-BataaNeural", ko: "ko-KR-SunHiNeural" },   /* m_ clips: 예문 2 and male speakers' dialog lines */
  audio: "lang/mn/audio/",          /* clips: <key>.mp3, m_<key>.mp3 (male), k_<key>.mp3 (Korean meaning) */
  color: "#045A80",
  stats: "https://script.google.com/macros/s/AKfycbywZiYjaY1W-1vSO1ay8v6p0h0lARDHcmuY5zeSrdbRLEBd3qUvT3aq5X9YT8F2Twkk6A/exec",   /* anonymous stats: SpeakWorld sheet; lesson codes as mn:1-01-01 */
  short: "몽골어",
  nostart: "",
  marks: "",
  lead: "",
  noteAlways: null,
  frontRd: true,                    /* word cards show the reading on the front too */
  swatchB: null,
  poster: "img/poster.webp?v=14",        /* SpeakWorld poster (all languages) */
  helpimg: "img/help/mn/",          /* help screenshots (tools/help_shots.js mn) */
  mascot: '헤드폰을 쓴 말풍선 친구가 몽골어 공부를 함께해요. 안녕, Hello처럼 여러 나라 말로 인사하는 SpeakWorld의 친구예요.',
  intro: {
    menus: [["P5","인사","기초회화","인사·식당·시장·봉사활동…"],["P6","Аа","문자학습","키릴 문자·긴 모음·모음조화"],["P7","어순","문장규칙","어순·부정·높임·때·조사"],["P4","짝","짝말비교","반대말·호칭·높임말"],["P3","≈","비슷한말","헷갈리는 동사 구별"],
      ["P2","가족","단어가족","сур-·ажил·эм으로 넓혀 가기"],["P1","발음","발음구별","о·у, ө·ү, 긴 모음, л"],["P8","MN","몽골","나라·유목·문화·봉사 준비"],["PH","?","도움말","앱 사용법 전체"]],
    learn: 7,
    x: { hello: "Сайн байна уу! 샌 배노!", losub: "몽골어, 주제별로 공부하기",
      lead: "해외봉사·여행 현장에서 바로 쓰는 몽골어를 인사부터 식당·시장·교통·병원·봉사활동까지 주제별 묶음으로 배워요. 여자·남자 목소리와 한글 독음, 한국어 뜻이 함께 나오고, 유목과 게르, 몽골 문화 이야기도 담았어요.",
      voiceN: "몽골어 → 한국어 뜻 → 몽골어", learn: "몽골어 공부", live: "몽골과 도움말",
      dlvd: "몽골어 + 한국어 뜻 음성, 약 24MB. 와이파이에서 받으세요.", foot: "몽골어를 배우는 모든 분께 무료로." },
    nat: { s1: "Тохиргоо", s2: "Хэрхэн сурах", inside: "Агуулга", it: "Суулгах", pass: "Миний хичээл" },   /* small labels in Mongolian */
    sample: ["Сайн байна уу? Намайг Сараа гэдэг.", "샌 배노? 나맥 사라 게덱.", "안녕하세요? 저는 사라예요."],   /* 들어 보기: the first dialog line of 1-01-01 with its clip */
    pics: { phone: "img/mn/steppe.jpg", pad: "img/mn/terelj.jpg", pc: "img/mn/ger.jpg", inst: "img/mn/naadam.jpg",
      gal: [["img/mn/buuz.jpg", "보즈(찐만두)"], ["img/mn/khuvsgul.jpg", "흡스굴 호수"], ["img/mn/morinkhuur.jpg", "마두금 연주"]] }
  }
};
