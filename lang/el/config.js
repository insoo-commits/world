/* Language pack config: Greek (그리스어), Modern Greek for travel and volunteering in Greece and Cyprus, SpeakWorld's own pack
   (all sentences written in SpeakWorld). The shared code (index.html loader, app.js, intro.js, sw.js, tools/cf-build.js) reads only these values for the language.
   Files of this pack: config.js (this), data.js (DATA, NDICT, BLAB, SUBPIC, MVS/FVS, COMP, 그리스 and help pages; made by tools/el/build.js from tools/el/src/),
   lang.js (Greek-only rules: word finder for ※ notes LWORDS and highlight LHL by stems, stress marks ignored), audio/ (mp3 clips + index.js),
   header*.svg (title banner, tools/el/header.js), font/greek.woff2 ("Greek Local", IBM Plex Sans Greek: IBM Plex Sans KR has no Greek letters).
   Title, search hint, banner folder and font are in langs.js. Pictures: img/el/ (Wikimedia Commons photos, credits in tools/el/src/pics.txt).
   Readings (한글 독음): tools/el/rd.js (rules: κ τ π = ㄲ ㄸ ㅃ, θ ㅆ, δ ㄷ, αι 에, ει οι ι η υ 이, ου 우, μπ ντ γκ). */
window.LANG = {
  code: "el",                       /* address tag and folder name (lang/el/) */
  name: "그리스어",                 /* Korean name, used in sentences ("그리스어 녹음") */
  native: "Ελληνικά",
  title: "Μαθαίνω ελληνικά",                /* header h1 */
  app: "SpeakWorld",                /* app name inside this language (core parts, stats) */
  store: "el-",                     /* storage prefix: never change, learners' progress is saved under it */
  chars: "Ͱ-Ͽἀ-῿",   /* letters of the language (regex class body): search; words are spaced, so no foreign-text marking (wrap) */
  wrap: false,                      /* words are written apart: no letter-run wrapping */
  seg: "el",                        /* Intl.Segmenter language, speechSynthesis voice language */
  tts: "el-GR",                     /* SpeechSynthesisUtterance.lang when there is no mp3 */
  rep: null,                        /* no repeat mark */
  voices: { f: "el-GR-AthinaNeural", m: "el-GR-NestorasNeural", ko: "ko-KR-SunHiNeural" },   /* m_ clips: 예문 2 and male speakers' dialog lines */
  audio: "lang/el/audio/",          /* clips: <key>.mp3, m_<key>.mp3 (male), k_<key>.mp3 (Korean meaning) */
  color: "#0961BB",
  stats: "https://script.google.com/macros/s/AKfycbywZiYjaY1W-1vSO1ay8v6p0h0lARDHcmuY5zeSrdbRLEBd3qUvT3aq5X9YT8F2Twkk6A/exec",   /* anonymous stats: SpeakWorld sheet; lesson codes as el:1-01-01 */
  short: "그리스어",
  nostart: "",
  marks: "",
  lead: "",
  noteAlways: null,
  frontRd: true,                    /* word cards show the reading on the front too */
  swatchB: null,
  poster: "img/poster.webp?v=13",   /* SpeakWorld poster (all languages) */
  helpimg: "img/help/el/",          /* help screenshots (tools/help_shots.js el) */
  mascot: '헤드폰을 쓴 말풍선 친구가 그리스어 공부를 함께해요. 안녕, Hello처럼 여러 나라 말로 인사하는 SpeakWorld의 친구예요.',
  intro: {
    menus: [["P5","인사","기초회화","인사·숙소·타베르나·배·봉사활동…"],["P6","Αα","문자학습","그리스 문자·αι ου μπ ντ·강세"],["P7","어순","문장규칙","어순·ο η το·동사·때(θα)"],["P4","짝","짝말비교","반대말·εσύ·εσείς"],["P3","≈","비슷한말","헷갈리는 동사 구별"],
      ["P2","가족","단어가족","τρώω·μαθαίνω·-άκι로 넓혀 가기"],["P1","발음","발음구별","강세 자리·θ와 δ·γ와 χ"],["P8","GR","그리스","섬·역사·명절·음식·예절"],["PH","?","도움말","앱 사용법 전체"]],
    learn: 7,
    x: { hello: "Γεια σας! 야 사스!", losub: "그리스어, 주제별로 공부하기",
      lead: "그리스와 키프로스에서 해외봉사·여행할 때 바로 쓰는 그리스어를 인사부터 숙소·식당·배·병원·봉사활동까지 주제별 묶음으로 배워요. 여자·남자 원어민 목소리와 한글 독음, 한국어 뜻이 함께 나오고, 그리스 문자와 나라 이야기도 담았어요.",
      voiceN: "그리스어 → 한국어 뜻 → 그리스어", learn: "그리스어 공부", live: "그리스와 도움말",
      dlvd: "그리스어 + 한국어 뜻 음성, 약 31MB. 와이파이에서 받으세요.", foot: "그리스어를 배우는 모든 분께 무료로." },
    nat: { s1: "Ρυθμίσεις", s2: "Πώς να μάθετε", inside: "Περιεχόμενα", it: "Εγκατάσταση", pass: "Η μελέτη μου" },   /* small labels in Greek */
    sample: ["Γεια σας! Καλημέρα. Είμαι η Μίντζι.", "야 사스! 깔리메라. 이메 이 민지.", "안녕하세요! 좋은 아침이에요. 저는 민지예요."],   /* 들어 보기: the first dialog line of 1-01-01 with its clip */
    pics: { phone: "img/el/santorini.jpg", pad: "img/el/bg-pad.jpg", pc: "img/el/bg-pc.jpg", inst: "img/el/install.jpg",
      gal: [["img/el/samaria.jpg", "크레타 사마리아 협곡"], ["img/el/salad.jpg", "그리스 시골 샐러드 호리아티키"], ["img/el/plaka.jpg", "아테네 플라카 골목의 타베르나"]] }
  }
};
