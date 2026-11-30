/* Language pack config: Nepali (네팔어, नेपाली), SpeakWorld's own pack (no older app: made in SpeakWorld from the JeyCampus Nepali sentences and new ones).
   The shared code (index.html loader, app.js, intro.js, sw.js, tools/cf-build.js) reads only these values for the language.
   Files of this pack: config.js (this), data.js (DATA, NDICT, BLAB, SUBPIC, 네팔 and help pages; made by tools/ne/build.js from tools/ne/src/),
   lang.js (Nepali-only rules: word finder for ※ notes LWORDS, highlight LHL with endings and verb stems), audio/ (mp3 clips + index.js),
   header*.svg (title banner), devanagari.woff2 (Noto Sans Devanagari, SIL OFL 1.1). Title, search hint, banner folder and font are in langs.js.
   Pictures: img/np/ (Wikimedia Commons photos, credits.json). Readings (한글 독음): tools/ne/rd.js. */
window.LANG = {
  code: "ne",                       /* address tag and folder name (lang/ne/) */
  name: "네팔어",                    /* Korean name, used in sentences ("네팔어 녹음") */
  native: "नेपाली",
  title: "नेपाली सिकौँ",               /* header h1 */
  app: "SpeakWorld",                /* app name inside this language (core parts, stats) */
  store: "ne-",                     /* storage prefix: never change, learners' progress is saved under it */
  chars: "\\u0900-\\u0963\\u0966-\\u097F", /* Devanagari letters, vowel signs and marks (regex class body; not the danda ।): foreign-text runs, search */
  seg: "ne",                        /* Intl.Segmenter language, speechSynthesis voice language */
  tts: "ne-NP",                     /* SpeechSynthesisUtterance.lang when there is no mp3 */
  rep: null,                        /* no repeat mark */
  voices: { f: "ne-NP-HemkalaNeural", m: "ne-NP-SagarNeural", ko: "ko-KR-SunHiNeural" },   /* f: JeyCampus clips (Hemkala) and new ones; m_ clips: 예문 2 and every 2nd dialog line */
  audio: "lang/ne/audio/",          /* clips: <key>.mp3, m_<key>.mp3 (male), k_<key>.mp3 (Korean meaning) */
  color: "#34489A",
  stats: "https://script.google.com/macros/s/AKfycbywZiYjaY1W-1vSO1ay8v6p0h0lARDHcmuY5zeSrdbRLEBd3qUvT3aq5X9YT8F2Twkk6A/exec",   /* anonymous stats: SpeakWorld sheet; lesson codes as ne:1-01-01 */
  short: "네팔어",
  nostart: "\\u0900-\\u0903\\u093A-\\u094F\\u0951-\\u0957\\u0962\\u0963", /* ※ notes: vowel signs and marks cannot start a word */
  marks: "\\u0900-\\u0903\\u093A-\\u094F\\u0951-\\u0957\\u0962\\u0963",   /* a headword is not cut before a vowel sign or mark */
  lead: "\\u094D",                   /* halanta ्: the next letter joins the one before, so no word starts right after it */
  noteAlways: null,
  frontRd: true,                    /* word cards show the reading on the front too */
  swatchB: null,
  poster: "img/poster.webp?v=10",        /* SpeakWorld poster (all languages) */
  helpimg: "img/help/ne/",          /* help screenshots (tools/help_shots.js ne) */
  mascot: '헤드폰을 쓴 말풍선 친구가 네팔어 공부를 함께해요. 안녕, Hello처럼 여러 나라 말로 인사하는 SpeakWorld의 친구예요.',
  intro: {
    menus: [["P5","인사","기초회화","인사·식당·시장·봉사활동…"],["P6","अआ","문자학습","모음·자음·겹자음·숫자"],["P7","어순","문장규칙","어순·부정·높임·때·조사"],["P4","짝","짝말비교","반대말·높임말·호칭"],["P3","≈","비슷한말","헷갈리는 동사 구별"],
      ["P2","가족","단어가족","गर्नु·लाग्नु로 넓혀 가기"],["P1","발음","발음구별","ㄲ·ㅋ, ㄸ·ㅌ 헷갈리는 소리"],["P8","NP","네팔","나라·문화·봉사 준비"],["PH","?","도움말","앱 사용법 전체"]],
    learn: 7,
    x: { hello: "नमस्ते! 너머스떼!", losub: "네팔어, 주제별로 공부하기",
      lead: "해외봉사·여행 현장에서 바로 쓰는 네팔어를 인사부터 식당·시장·교통·병원·봉사활동까지 주제별 묶음으로 배워요. 여자·남자 목소리와 한글 독음, 한국어 뜻이 함께 나오고, 네팔 문화 이야기도 담았어요.",
      voiceN: "네팔어 → 한국어 뜻 → 네팔어", learn: "네팔어 공부", live: "네팔과 도움말",
      dlvd: "네팔어 + 한국어 뜻 음성, 약 25MB. 와이파이에서 받으세요.", foot: "네팔어를 배우는 모든 분께 무료로." },
    nat: { s1: "सेटिङ", s2: "कसरी सिक्ने", inside: "विषयसूची", it: "इन्स्टल", pass: "मेरो पढाइ" },   /* small labels in Nepali */
    sample: ["नमस्ते, सन्चै हुनुहुन्छ?", "너머스떼, 선짜이 후누훈처?", "안녕하세요, 잘 지내세요?"],   /* 들어 보기: the first line of 1-01-01 with its clip */
    pics: { phone: "img/np/everest.jpg", pad: "img/np/durbar.jpg", pc: "img/np/durbar.jpg", inst: "img/np/dalbhat.jpg",   /* Wikimedia Commons photos (img/np/credits.json) */
      gal: [["img/np/phewa.jpg", "포카라 페와 호수"], ["img/np/dalbhat.jpg", "달밧(밥·달·반찬)"], ["img/np/boudha.jpg", "카트만두 보우더나트"]] }
  }
};
