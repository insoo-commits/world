/* Language pack config: Thai (태국어), from THAI Lang v1.31 (insoo-commits/thai-app).
   The shared code (index.html loader, app.js, intro.js, sw.js, tools/cf-build.js) reads only these values for the language.
   Files of this pack: config.js (this), data.js (DATA, NDICT, BLAB, SUBPIC, 태국 and help pages; tools/th/split.js), lang.js (Thai-only rules),
   audio/ (mp3 clips + index.js, same as THAI Lang), header*.svg (title banner), thai.woff2 (Thai Local font).
   Title, search hint, banner folder and font are in langs.js (index.html sets them before this pack loads). */
window.LANG = {
  code: "th",                       /* address tag and folder name (lang/th/) */
  name: "태국어",                    /* Korean name, used in sentences ("태국어 녹음") */
  native: "ภาษาไทย",
  title: "เรียนภาษาไทย",            /* header h1 */
  app: "SpeakWorld",                /* app name inside this language (core parts, stats) */
  store: "tha-",                    /* storage prefix: never change, learners' progress is saved under it (= THAI Lang) */
  chars: "\\u0E01-\\u0E5B",         /* character range of the script (regex class body): marks foreign text, search */
  seg: "th",                        /* Intl.Segmenter language, speechSynthesis voice language */
  noteSeg: false,                   /* v1.24.0: ※ notes ignore TN.seg (Thai tone syllables are not word edges: คน|กรุงเทพ was split ค|นก|รุง) */
  tts: "th-TH",                     /* SpeechSynthesisUtterance.lang when there is no mp3 */
  rep: null,                        /* no repeat-mark rule: the Thai voice reads ๆ itself */
  voices: { f: "th-TH-PremwadeeNeural", m: "th-TH-NiwatNeural", ko: "ko-KR-SunHiNeural" },   /* Edge TTS, 16 kbps mono */
  audio: "lang/th/audio/",          /* clips: <key>.mp3, m_<key>.mp3 (male), k_<key>.mp3 (Korean meaning) */
  color: "#8E1F3B",
  stats: "https://script.google.com/macros/s/AKfycbywZiYjaY1W-1vSO1ay8v6p0h0lARDHcmuY5zeSrdbRLEBd3qUvT3aq5X9YT8F2Twkk6A/exec",   /* anonymous stats: SpeakWorld sheet (RYU 2026-11-28, tools/stats/Code.gs); one sheet for every language, lesson codes as lo:1-01-01 */
  short: "태국어",
  nostart: "\\u0E30-\\u0E3A\\u0E45-\\u0E4E",   /* ※ notes: letters a word cannot start with (THAI Lang) */
  marks: "\\u0E30-\\u0E3A\\u0E45-\\u0E4E",     /* vowel signs and tone marks: a headword is not cut before them */
  lead: "\\u0E40-\\u0E44",                     /* vowels written before the consonant (เ แ โ ใ ไ) */
  runx: "…~",                       /* signs that may stand inside a run of Thai text */
  frontRd: true,                    /* word cards show the reading on the front too (THAI Lang v1.1, RYU 2026-11-19) */
  noteAlways: null,
  swatchB: null,                    /* colour swatches on every card whose word is a colour (SWATCH) */
  poster: "img/poster.webp?v=12",        /* SpeakWorld poster (all languages) */
  helpimg: "img/help/th/",          /* help screenshots (tools/help_shots.js th) */
  mascot: '헤드폰을 쓴 말풍선 친구가 태국어 공부를 함께해요. 안녕, Hello처럼 여러 나라 말로 인사하는 SpeakWorld의 친구예요.',
  intro: {
    menus: [["P5","인사","기초회화","인사·식당·시장·교통…"],["P6","กข","문자학습","자음 44자·모음·받침·성조"],["P7","어순","문장규칙","어순·부정·시제·분류사"],["P4","짝","짝말비교","반대말·세는 말·높임말 짝"],["P3","≈","비슷한말","뜻이 비슷해 헷갈리는 말"],
      ["P2","가족","단어가족","같은 뿌리에서 넓혀 가기"],["P1","발음","발음구별","성조·긴 모음·된소리"],["P8","ไทย","태국","나라·문화 읽을거리"],["PH","?","도움말","앱 사용법 전체"]],
    learn: 7,
    x: { hello: "สวัสดี! 싸왓디!", losub: "태국어, 주제별로 공부하기",
      lead: "해외봉사·여행 현장에서 바로 쓰는 태국어를 인사부터 식당·시장·교통·병원까지 주제별 묶음으로 배워요. 원어민 음성과 한글 독음, 한국어 뜻이 함께 나오고, 성조 표시와 태국 문화 이야기도 담았어요.",
      voiceN: "태국어 → 한국어 뜻 → 태국어", learn: "태국어 공부", live: "태국과 도움말",
      dlvd: "태국어 + 한국어 뜻 음성, 약 225MB. 와이파이에서 받으세요.", foot: "태국어를 배우는 모든 분께 무료로." },
    nat: { s1: "ตั้งค่า", s2: "วิธีเรียน", inside: "เมนู", it: "ติดตั้ง", pass: "การเรียนของฉัน" },
    sample: ["สวัสดีค่ะ สบายดีไหมคะ", "싸왓디 카 싸바이디마이 카", "안녕하세요, 잘 지내요?"],
    pics: { phone: "img/th/ayutthaya2.jpg", pad: "img/th/watarun.jpg", pc: "img/th/watphrakaew.jpg", inst: "img/th/bangkoknight.jpg",
      gal: [["img/th/streetfood.jpg", "길거리 음식"], ["img/th/loykrathong.jpg", "러이끄라통"], ["img/th/phiphi.jpg", "피피섬"]] }
  }
};
