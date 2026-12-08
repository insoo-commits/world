/* Language pack config: Vietnamese (베트남어, Tiếng Việt), SpeakWorld's own pack (no older app: made in SpeakWorld from the JeyCampus Vietnamese sentences and new ones).
   The shared code (index.html loader, app.js, intro.js, sw.js, tools/cf-build.js) reads only these values for the language.
   Files of this pack: config.js (this), data.js (DATA, NDICT, BLAB, SUBPIC, MVS/FVS, 베트남 and help pages; made by tools/vi/build.js from tools/vi/src/),
   lang.js (Vietnamese-only rules: six tone marks TN/TLEG, Latin-letter word finder for ※ notes LWORDS, highlight LHL), audio/ (mp3 clips + index.js),
   header*.svg (title banner), font/ (Be Vietnam Pro latin + vietnamese, SIL OFL 1.1, "Viet Local"). Title, search hint, banner folder and font are in langs.js.
   Pictures: img/vn/ (Wikimedia Commons photos, credits in tools/vi/src/pics.txt). Readings (한글 독음, northern sounds): tools/vi/rd.js. */
window.LANG = {
  code: "vi",                       /* address tag and folder name (lang/vi/) */
  name: "베트남어",                  /* Korean name, used in sentences ("베트남어 녹음") */
  native: "Tiếng Việt",
  title: "Học tiếng Việt",              /* header h1 */
  app: "SpeakWorld",                /* app name inside this language (core parts, stats) */
  store: "vi-",                     /* storage prefix: never change, learners' progress is saved under it */
  chars: "A-Za-z\\u00C0-\\u00FF\\u0102\\u0103\\u0110\\u0111\\u0128\\u0129\\u0168\\u0169\\u01A0\\u01A1\\u01AF\\u01B0\\u0300-\\u0323\\u1EA0-\\u1EF9", /* Vietnamese letters (regex class body): foreign-text runs, search */
  wrap: false,                      /* words are written apart: no letter-run wrapping */
  seg: "vi",                        /* Intl.Segmenter language, speechSynthesis voice language */
  tts: "vi-VN",                     /* SpeechSynthesisUtterance.lang when there is no mp3 */
  rep: null,                        /* no repeat mark */
  voices: { f: "vi-VN-HoaiMyNeural", m: "vi-VN-NamMinhNeural", ko: "ko-KR-SunHiNeural" },   /* f: JeyCampus clips (HoaiMy) and new ones; m_ clips: 예문 2 and male speakers' dialog lines */
  audio: "lang/vi/audio/",          /* clips: <key>.mp3, m_<key>.mp3 (male), k_<key>.mp3 (Korean meaning) */
  color: "#912B01",
  stats: "https://script.google.com/macros/s/AKfycbywZiYjaY1W-1vSO1ay8v6p0h0lARDHcmuY5zeSrdbRLEBd3qUvT3aq5X9YT8F2Twkk6A/exec",   /* anonymous stats: SpeakWorld sheet; lesson codes as vi:1-01-01 */
  short: "베트남어",
  nostart: "",
  marks: "",
  lead: "",
  noteAlways: null,
  frontRd: true,                    /* word cards show the reading on the front too */
  swatchB: null,
  poster: "img/poster.webp?v=14",        /* SpeakWorld poster (all languages) */
  helpimg: "img/help/vi/",          /* help screenshots (tools/help_shots.js vi) */
  mascot: '헤드폰을 쓴 말풍선 친구가 베트남어 공부를 함께해요. 안녕, Hello처럼 여러 나라 말로 인사하는 SpeakWorld의 친구예요.',
  intro: {
    menus: [["P5","인사","기초회화","인사·식당·시장·봉사활동…"],["P6","Ăă","문자학습","모음·자음·여섯 성조"],["P7","어순","문장규칙","어순·부정·호칭·때·세는 말"],["P4","짝","짝말비교","반대말·호칭·북부/남부 말"],["P3","≈","비슷한말","헷갈리는 동사 구별"],
      ["P2","가족","단어가족","nhà·người·máy로 넓혀 가기"],["P1","발음","발음구별","ㄸ·ㅌ, ㄲ·ㅋ 헷갈리는 소리"],["P8","VN","베트남","나라·문화·봉사 준비"],["PH","?","도움말","앱 사용법 전체"]],
    learn: 7,
    x: { hello: "Xin chào! 씬 짜오!", losub: "베트남어, 주제별로 공부하기",
      lead: "해외봉사·여행 현장에서 바로 쓰는 베트남어를 인사부터 식당·시장·교통·병원·봉사활동까지 주제별 묶음으로 배워요. 여자·남자 목소리와 한글 독음, 한국어 뜻, 여섯 성조 표시가 함께 나오고, 베트남 문화 이야기도 담았어요.",
      voiceN: "베트남어 → 한국어 뜻 → 베트남어", learn: "베트남어 공부", live: "베트남과 도움말",
      dlvd: "베트남어 + 한국어 뜻 음성, 약 28MB. 와이파이에서 받으세요.", foot: "베트남어를 배우는 모든 분께 무료로." },
    nat: { s1: "Cài đặt", s2: "Cách học", inside: "Mục lục", it: "Cài đặt app", pass: "Bài của tôi" },   /* small labels in Vietnamese */
    sample: ["Xin chào. Tôi là Lan.", "씬 짜오. 또이 라 란", "안녕하세요. 저는 란이에요."],   /* 들어 보기: the first line of 1-01-01 with its clip */
    pics: { phone: "img/vn/halong.jpg", pad: "img/vn/hoian.jpg", pc: "img/vn/terraces.jpg", inst: "img/vn/lanterns.jpg",
      gal: [["img/vn/traffic.jpg", "하노이 거리의 오토바이"], ["img/vn/pho.jpg", "쌀국수 퍼(phở)"], ["img/vn/aodai.jpg", "아오자이(áo dài)"]] }
  }
};
