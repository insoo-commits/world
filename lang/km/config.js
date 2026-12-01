/* Language pack config: Khmer (크메르어, ភាសាខ្មែរ), from KHMER Lang v2.33 (insoo-commits/khmer-app).
   The shared code (index.html loader, app.js, intro.js, sw.js, tools/cf-build.js) reads only these values for the language.
   Files of this pack: config.js (this), data.js (DATA, NDICT, BLAB, SUBPIC, 캄보디아 and help pages; tools/km/split.js), lang.js (Khmer-only rules:
   ៗ reading rep, old bundle moves LMIGRATE), audio/ (mp3 clips + index.js, same as KHMER Lang), header*.svg (title banner),
   khmer.woff2 (Khmer Local font, = KHMER Lang's built-in font). Title, search hint, banner folder and font are in langs.js.
   Cambodia photos: img/km/. Khmer letters stack, so lines are a little taller (index.html html.L-km rules). */
window.LANG = {
  code: "km",                       /* address tag and folder name (lang/km/) */
  name: "크메르어",                  /* Korean name, used in sentences ("크메르어 녹음") */
  native: "ភាសាខ្មែរ",
  title: "រៀនភាសាខ្មែរ",             /* header h1 */
  app: "SpeakWorld",                /* app name inside this language (core parts, stats) */
  store: "khm-",                    /* storage prefix: never change, learners' progress is saved under it (= KHMER Lang) */
  chars: "\\u1780-\\u17D3\\u17DD",  /* Khmer letters, vowel signs and marks (regex class body): foreign-text runs, ※ notes, search */
  seg: "km",                        /* Intl.Segmenter language, speechSynthesis voice language */
  tts: "km-KH",                     /* SpeechSynthesisUtterance.lang when there is no mp3 */
  rep: "ៗ",                         /* repeat mark: lang.js rep() reads the word before it twice */
  voices: { f: "km-KH-SreymomNeural", m: "km-KH-PisethNeural", ko: "ko-KR-SunHiNeural" },   /* m_ clips: 예문 2 and every 2nd dialog line (ចាស / បាទ) */
  audio: "lang/km/audio/",          /* clips: <key>.mp3, m_<key>.mp3 (male), k_<key>.mp3 (Korean meaning) */
  color: "#5B3A8C",
  stats: "https://script.google.com/macros/s/AKfycbywZiYjaY1W-1vSO1ay8v6p0h0lARDHcmuY5zeSrdbRLEBd3qUvT3aq5X9YT8F2Twkk6A/exec",   /* anonymous stats: SpeakWorld sheet (RYU 2026-11-28, tools/stats/Code.gs); one sheet for every language, lesson codes as km:1-01-01 */
  short: "크메르어",
  nostart: "\\u17B6-\\u17D3\\u17DD", /* ※ notes: vowel signs and marks cannot start a word (KHMER Lang) */
  marks: "\\u17B6-\\u17D3\\u17DD",   /* a headword is not cut before a vowel sign or mark */
  lead: "\\u17D2",                   /* coeng ្: the next letter is stacked under the one before, so no word starts right after it */
  runx: "\\u17D4-\\u17DC\\u17E0-\\u17F9…",   /* Khmer full stop ។, signs and digits may stand inside a run of Khmer text */
  frontRd: true,                    /* word cards show the reading on the front too (= KHMER Lang) */
  noteAlways: null,
  swatchB: null,
  poster: "img/poster.webp?v=12",        /* SpeakWorld poster (all languages) */
  helpimg: "img/help/km/",          /* help screenshots (tools/help_shots.js km) */
  mascot: '헤드폰을 쓴 말풍선 친구가 크메르어 공부를 함께해요. 안녕, Hello처럼 여러 나라 말로 인사하는 SpeakWorld의 친구예요.',
  intro: {
    menus: [["P5","인사","기초회화","인사·학교·식당·시장…"],["P6","កខ","문자학습","어 줄·오 줄 자음·모음·받침"],["P7","어순","문장규칙","어순·부정·질문·세는 말"],["P4","짝","짝말비교","반대말·호칭·질문과 대답"],["P3","≈","비슷한말","헷갈리는 동사·표현 구별"],
      ["P2","가족","단어가족","ការ·អ្នក·ទឹក로 넓혀 가기"],
      ["P1","발음","발음구별","헷갈리는 자음 소리"],["P8","ខ្មែរ","캄보디아","나라·문화 읽을거리"],["PH","?","도움말","앱 사용법 전체"]],
    learn: 7,
    x: { hello: "សួស្តី! 쑤어쓰다이!", losub: "크메르어, 주제별로 공부하기",
      lead: "해외봉사·여행 현장에서 바로 쓰는 크메르어(캄보디아 말)를 인사부터 학교·식당·시장·교통까지 주제별 묶음으로 배워요. 여자·남자 원어민 음성과 한글 독음, 한국어 뜻이 함께 나오고, 캄보디아 문화 이야기도 담았어요.",
      voiceN: "크메르어 → 한국어 뜻 → 크메르어", learn: "크메르어 공부", live: "캄보디아와 도움말",
      dlvd: "크메르어 + 한국어 뜻 음성, 약 42MB. 와이파이에서 받으세요.", foot: "크메르어를 배우는 모든 분께 무료로." },
    nat: { s1: "ការកំណត់", s2: "របៀបរៀន", inside: "មាតិកា", it: "ដំឡើង", pass: "មេរៀនរបស់ខ្ញុំ" },   /* small labels in Khmer */
    sample: ["សួស្តី សុខសប្បាយទេ?", "쑤어쓰다이, 쏙 써바이 떼?", "안녕하세요, 잘 지내요?"],   /* 들어 보기: the first line of 1-01-01 with its clip */
    pics: { phone: "img/km/angkor.jpg", pad: "img/km/tonle.jpg", pc: "img/km/bayon.jpg", inst: "img/km/skyline.jpg",
      gal: [["img/km/market.jpg", "프놈펜 중앙시장"], ["img/km/amok.jpg", "생선 아목"], ["img/km/apsara.jpg", "압사라 춤"]] }
  }
};
