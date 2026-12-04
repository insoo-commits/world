/* Language pack config: Bengali (벵골어, বাংলা), SpeakWorld's own pack (no older app: made in SpeakWorld from the JeyCampus Bengali sentences and new ones).
   The shared code (index.html loader, app.js, intro.js, sw.js, tools/cf-build.js) reads only these values for the language.
   Files of this pack: config.js (this), data.js (DATA, NDICT, BLAB, SUBPIC, 방글라데시 and help pages; made by tools/bn/build.js from tools/bn/src/),
   lang.js (Bengali-only rules: word finder for ※ notes LWORDS, highlight LHL with endings and verb stems), audio/ (mp3 clips + index.js),
   header*.svg (title banner), bengali.woff2 (Noto Sans Bengali, SIL OFL 1.1). Title, search hint, banner folder and font are in langs.js.
   Pictures: img/bd/ (Wikimedia Commons photos, credits in tools/bn/src/pics.txt). Readings (한글 독음): tools/bn/rd.js. */
window.LANG = {
  code: "bn",                       /* address tag and folder name (lang/bn/) */
  name: "벵골어",                    /* Korean name, used in sentences ("벵골어 녹음") */
  native: "বাংলা",
  title: "বাংলা শিখি",               /* header h1 */
  app: "SpeakWorld",                /* app name inside this language (core parts, stats) */
  store: "bn-",                     /* storage prefix: never change, learners' progress is saved under it */
  chars: "\\u0980-\\u09E3\\u09E6-\\u09FF", /* Bengali letters, vowel signs and marks (regex class body; not the danda ।): foreign-text runs, search */
  seg: "bn",                        /* Intl.Segmenter language, speechSynthesis voice language */
  tts: "bn-BD",                     /* SpeechSynthesisUtterance.lang when there is no mp3 */
  rep: null,                        /* no repeat mark */
  voices: { f: "bn-BD-NabanitaNeural", m: "bn-BD-PradeepNeural", ko: "ko-KR-SunHiNeural" },   /* f: JeyCampus clips (Nabanita) and new ones; m_ clips: 예문 2 and every 2nd dialog line */
  audio: "lang/bn/audio/",          /* clips: <key>.mp3, m_<key>.mp3 (male), k_<key>.mp3 (Korean meaning) */
  color: "#0F7C75",
  stats: "https://script.google.com/macros/s/AKfycbywZiYjaY1W-1vSO1ay8v6p0h0lARDHcmuY5zeSrdbRLEBd3qUvT3aq5X9YT8F2Twkk6A/exec",   /* anonymous stats: SpeakWorld sheet; lesson codes as bn:1-01-01 */
  short: "벵골어",
  nostart: "\\u0981-\\u0983\\u09BC\\u09BE-\\u09CD\\u09D7", /* ※ notes: vowel signs and marks cannot start a word */
  marks: "\\u0981-\\u0983\\u09BC\\u09BE-\\u09CD\\u09D7",   /* a headword is not cut before a vowel sign or mark */
  lead: "\\u09CD",                   /* hasanta ্: the next letter joins the one before, so no word starts right after it */
  noteAlways: null,
  frontRd: true,                    /* word cards show the reading on the front too */
  swatchB: null,
  poster: "img/poster.webp?v=13",        /* SpeakWorld poster (all languages) */
  helpimg: "img/help/bn/",          /* help screenshots (tools/help_shots.js bn) */
  mascot: '헤드폰을 쓴 말풍선 친구가 벵골어 공부를 함께해요. 안녕, Hello처럼 여러 나라 말로 인사하는 SpeakWorld의 친구예요.',
  intro: {
    menus: [["P5","인사","기초회화","인사·식당·시장·봉사활동…"],["P6","অআ","문자학습","모음·자음·겹자음·숫자"],["P7","어순","문장규칙","어순·부정·높임·때·조사"],["P4","짝","짝말비교","반대말·높임말·호칭"],["P3","≈","비슷한말","헷갈리는 동사 구별"],
      ["P2","가족","단어가족","করা·লাগা로 넓혀 가기"],["P1","발음","발음구별","ㄲ·ㅋ, ㄸ·ㅌ 헷갈리는 소리"],["P8","BD","방글라데시","나라·문화·봉사 준비"],["PH","?","도움말","앱 사용법 전체"]],
    learn: 7,
    x: { hello: "আসসালামু আলাইকুম! 앗샬라무 알라이꿈!", losub: "벵골어, 주제별로 공부하기",
      lead: "해외봉사·여행 현장에서 바로 쓰는 벵골어(방글라데시 말)를 인사부터 식당·시장·교통·병원·봉사활동까지 주제별 묶음으로 배워요. 여자·남자 목소리와 한글 독음, 한국어 뜻이 함께 나오고, 방글라데시 문화 이야기도 담았어요.",
      voiceN: "벵골어 → 한국어 뜻 → 벵골어", learn: "벵골어 공부", live: "방글라데시와 도움말",
      dlvd: "벵골어 + 한국어 뜻 음성, 약 28MB. 와이파이에서 받으세요.", foot: "벵골어를 배우는 모든 분께 무료로." },
    nat: { s1: "সেটিংস", s2: "কীভাবে শিখব", inside: "সূচিপত্র", it: "ইনস্টল", pass: "আমার পড়া" },   /* small labels in Bengali */
    sample: ["আসসালামু আলাইকুম, কেমন আছেন?", "앗샬라무 알라이꿈, 께몬 아첸?", "안녕하세요, 잘 지내세요?"],   /* 들어 보기: the first line of 1-01-01 with its clip */
    pics: { phone: "img/bd/boats.jpg", pad: "img/bd/starmosque.jpg", pc: "img/bd/shobhajatra.jpg", inst: "img/bd/teagarden.jpg",
      gal: [["img/bd/rickshaw.jpg", "다카의 릭샤"], ["img/bd/fishcurry.jpg", "밥과 생선 커리"], ["img/bd/teastall.jpg", "골목 찻집의 밀크티"]] }
  }
};
