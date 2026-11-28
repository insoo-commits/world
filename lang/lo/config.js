/* Language pack config: Lao (라오스어), from PhasaLAO v4.52 (insoo-commits/lao-app).
   The shared code (index.html loader, app.js, intro.js, sw.js, tools/cf-build.js) reads only these values for the language.
   Files of this pack: config.js (this), data.js (DATA, NDICT, BLAB, SUBPIC, info and help pages), lang.js (Lao-only rules),
   audio/ (mp3 clips + index.js; Cloudflare packs audio/p/<bundle>.bin are made by tools/cf-build.js). */
window.LANG = {
  code: "lo",                       /* address tag and folder name (lang/lo/) */
  name: "라오스어",                  /* Korean name, used in sentences ("라오스어 녹음") */
  native: "ພາສາລາວ",
  title: "ຮຽນ ພາສາລາວ",             /* header h1 */
  app: "PhasaLAO",                  /* app name inside this language (core parts, stats) */
  store: "lao-",                    /* storage prefix: never change, learners' progress is saved under it (= PhasaLAO) */
  chars: "\\u0E80-\\u0EFF",         /* character range of the script (regex class body): marks foreign text, search */
  seg: "lo",                        /* Intl.Segmenter language, speechSynthesis voice language */
  tts: "lo-LA",                     /* SpeechSynthesisUtterance.lang when there is no mp3 */
  rep: "ໆ",                         /* repeat mark (lang.js rep() reads it as ໆ; none = null) */
  voices: { f: "lo-LA-KeomanyNeural", m: "lo-LA-ChanthavongNeural", ko: "ko-KR-SunHiNeural" },   /* Edge TTS, 16 kbps mono */
  audio: "lang/lo/audio/",          /* clips: <key>.mp3, m_<key>.mp3 (male), k_<key>.mp3 (Korean meaning) */
  color: "#8A4A16",
  short: "라오어",                   /* short name in labels (듣기 본문 가리기 button) */
  nostart: "\\u0EB1\\u0EB4-\\u0EBC\\u0EC8-\\u0ECD",   /* ※ notes: letters a word cannot start with */
  marks: "\\u0EB0-\\u0EBC\\u0EC8-\\u0ECD",          /* vowel signs and tone marks: a headword is not cut before them */
  lead: "\\u0EC0-\\u0EC4",                           /* vowels written before the consonant: a headword is not cut after them */
  noteAlways: "ທຸ່ມ",                /* always gets a ※ note (night hours) */
  swatchB: ["1-11-05", "1-11-06"],  /* colour swatches on the word cards of these bundles (SWATCH in data.js) */
  poster: "img/poster.webp",        /* A4 how-to poster (help page + intro download) */
  helpimg: "img/help/",             /* help screenshots (tools/help_shots.js) */
  mascot: '라오스는 옛날에 <span class="lo">ລ້ານຊ້າງ</span>(란쌍, 코끼리 백만 마리)의 나라라고 불렸어요. 헤드폰을 쓰고 라오 스카프를 두른 아기 코끼리가 공부를 함께해요.',
  /* intro page (intro.js): the words and pictures of this language */
  intro: {
    menus: [["P5","인사","기초회화","인사·식당·시장·교통…"],["P6","ກຂ","문자학습","자음·모음·받침·성조"],["P7","어순","문장규칙","어순·부정·시제·분류사"],["P4","짝","짝말비교","반대말·짝을 이루는 말"],["P3","≈","비슷한말","뜻이 비슷해 헷갈리는 말"],
      ["P2","가족","단어가족","같은 뿌리에서 넓혀 가기"],["P1","발음","발음구별","성조·긴 모음·된소리"],["P9","듣기","듣기연습","대화·이야기 듣고 풀기"],["P8","ລາວ","라오스","나라·문화 읽을거리"],["PH","?","도움말","앱 사용법 전체"]],
    learn: 8,                       /* the first 8 menus are "라오어 공부", the rest "라오스와 도움말" */
    x: { hello: "ສະບາຍດີ! 싸바이디!", losub: "라오스어, 주제별로 공부하기",
      lead: "인사부터 식당·시장·교통까지 주제별 묶음으로 배워요. 원어민 라오어 음성과 한글 독음, 한국어 뜻이 함께 나오고, 짝말·비슷한말·발음·듣기 연습과 라오스 이야기까지 담았어요.",
      voiceN: "라오어 → 한국어 뜻 → 라오어", learn: "라오어 공부", live: "라오스와 도움말",
      dlvd: "라오어 + 한국어 뜻 음성, 약 260MB. 와이파이에서 받으세요.", foot: "라오스어를 배우는 모든 분께 무료로." },
    nat: { s1: "ຕັ້ງຄ່າ", s2: "ວິທີຮຽນ", inside: "ເມນູ", it: "ຕິດຕັ້ງ", pass: "ການຮຽນຂອງຂ້ອຍ" },   /* small labels in the language */
    sample: ["ສະບາຍດີ ສະບາຍດີບໍ?", "싸바이디, 싸바이디 버?", "안녕하세요, 잘 지내요?"],   /* 들어 보기: text, reading, meaning (clips of 1-01-01) */
    pics: { phone: "img/intro/thatluang.jpg", pad: "img/intro/nightmarket.jpg", pc: "img/intro/nongkhiaw.jpg", inst: "img/intro/sunset.jpg",
      gal: [["img/intro/patuxai.jpg", "빠뚜싸이 분수"], ["img/intro/koreandept.jpg", "한국어학과"], ["img/la/alms.jpg", "탁발"]] }
  },
  stats: "https://script.google.com/macros/s/AKfycbywZiYjaY1W-1vSO1ay8v6p0h0lARDHcmuY5zeSrdbRLEBd3qUvT3aq5X9YT8F2Twkk6A/exec"   /* anonymous stats: SpeakWorld sheet (RYU 2026-11-28, tools/stats/Code.gs); one sheet for every language, lesson codes as lo:1-01-01 */
};
