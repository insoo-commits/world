/* Language pack config: Indonesian (인도네시아어, Bahasa Indonesia), SpeakWorld's own pack (no older app: all sentences written in SpeakWorld).
   The shared code (index.html loader, app.js, intro.js, sw.js, tools/cf-build.js) reads only these values for the language.
   Files of this pack: config.js (this), data.js (DATA, NDICT, BLAB, SUBPIC, MVS/FVS, 인도네시아 and help pages; made by tools/id/build.js from tools/id/src/),
   lang.js (Indonesian-only rules: Latin-letter word finder for ※ notes LWORDS, highlight LHL with endings and verb prefixes), audio/ (mp3 clips + index.js),
   header*.svg (title banner). Title, search hint, banner folder and font are in langs.js.
   Pictures: img/id/ (Wikimedia Commons photos, credits in tools/id/src/pics.txt). Readings (한글 독음): tools/id/rd.js. */
window.LANG = {
  code: "id",                       /* address tag and folder name (lang/id/) */
  name: "인도네시아어",              /* Korean name, used in sentences ("인도네시아어 녹음") */
  native: "Bahasa Indonesia",
  title: "Belajar Bahasa Indonesia",        /* header h1 */
  app: "SpeakWorld",                /* app name inside this language (core parts, stats) */
  store: "id-",                     /* storage prefix: never change, learners' progress is saved under it */
  chars: "A-Za-z",                  /* letters of the language (regex class body): search; Latin, so no foreign-text marking (wrap) */
  wrap: false,                      /* words are written apart: no letter-run wrapping */
  seg: "id",                        /* Intl.Segmenter language, speechSynthesis voice language */
  tts: "id-ID",                     /* SpeechSynthesisUtterance.lang when there is no mp3 */
  rep: null,                        /* no repeat mark */
  voices: { f: "id-ID-GadisNeural", m: "id-ID-ArdiNeural", ko: "ko-KR-SunHiNeural" },   /* m_ clips: 예문 2 and male speakers' dialog lines */
  audio: "lang/id/audio/",          /* clips: <key>.mp3, m_<key>.mp3 (male), k_<key>.mp3 (Korean meaning) */
  color: "#B71B14",
  stats: "https://script.google.com/macros/s/AKfycbywZiYjaY1W-1vSO1ay8v6p0h0lARDHcmuY5zeSrdbRLEBd3qUvT3aq5X9YT8F2Twkk6A/exec",   /* anonymous stats: SpeakWorld sheet; lesson codes as id:1-01-01 */
  short: "인도네시아어",
  nostart: "",
  marks: "",
  lead: "",
  noteAlways: null,
  frontRd: true,                    /* word cards show the reading on the front too */
  swatchB: null,
  poster: "img/poster.webp?v=14",        /* SpeakWorld poster (all languages) */
  helpimg: "img/help/id/",          /* help screenshots (tools/help_shots.js id) */
  mascot: '헤드폰을 쓴 말풍선 친구가 인도네시아어 공부를 함께해요. 안녕, Hello처럼 여러 나라 말로 인사하는 SpeakWorld의 친구예요.',
  intro: {
    menus: [["P5","인사","기초회화","인사·식당·시장·봉사활동…"],["P6","Aa","문자학습","모음·두 가지 e·자음·받침"],["P7","어순","문장규칙","어순·부정·호칭·때·붙는 말"],["P4","짝","짝말비교","반대말·호칭·글말과 입말"],["P3","≈","비슷한말","헷갈리는 동사 구별"],
      ["P2","가족","단어가족","makan·kerja·ajar로 넓혀 가기"],["P1","발음","발음구별","e 두 소리·끝의 k·r와 l"],["P8","ID","인도네시아","나라·문화·봉사 준비"],["PH","?","도움말","앱 사용법 전체"]],
    learn: 7,
    x: { hello: "Halo! 할로!", losub: "인도네시아어, 주제별로 공부하기",
      lead: "해외봉사·여행 현장에서 바로 쓰는 인도네시아어를 인사부터 식당·시장·교통·병원·봉사활동까지 주제별 묶음으로 배워요. 여자·남자 목소리와 한글 독음, 한국어 뜻이 함께 나오고, 인도네시아 문화 이야기도 담았어요.",
      voiceN: "인도네시아어 → 한국어 뜻 → 인도네시아어", learn: "인도네시아어 공부", live: "인도네시아와 도움말",
      dlvd: "인도네시아어 + 한국어 뜻 음성, 약 31MB. 와이파이에서 받으세요.", foot: "인도네시아어를 배우는 모든 분께 무료로." },
    nat: { s1: "Pengaturan", s2: "Cara belajar", inside: "Daftar isi", it: "Pasang aplikasi", pass: "Pelajaran saya" },   /* small labels in Indonesian */
    sample: ["Halo, selamat pagi. Saya Sari.", "할로, 슬라맛 빠기. 사야 사리", "안녕하세요. 저는 사리예요."],   /* 들어 보기: the first dialog line of 1-01-01 with its clip */
    pics: { phone: "img/id/tanahlot.jpg", pad: "img/id/prambanan.jpg", pc: "img/id/bromo.jpg", inst: "img/id/tegallalang.jpg",
      gal: [["img/id/becak.jpg", "족자카르타의 베짝(인력거)"], ["img/id/nasicampur.jpg", "나시 짬뿌르"], ["img/id/batik.jpg", "손으로 그리는 바틱"]] }
  }
};
