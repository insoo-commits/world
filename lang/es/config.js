/* Language pack config: Spanish (스페인어, Español) as spoken in Central America (Guatemala, El Salvador, Nicaragua…), SpeakWorld's own pack (all sentences written in SpeakWorld).
   The shared code (index.html loader, app.js, intro.js, sw.js, tools/cf-build.js) reads only these values for the language.
   Files of this pack: config.js (this), data.js (DATA, NDICT, BLAB, SUBPIC, MVS/FVS, 중미 and help pages; made by tools/es/build.js from tools/es/src/),
   lang.js (Spanish-only rules: word finder for ※ notes LWORDS and highlight LHL by word stems, accents ignored), audio/ (mp3 clips + index.js),
   header*.svg (title banner, tools/es/header.js). Title, search hint, banner folder and font are in langs.js.
   Pictures: img/es/ (Wikimedia Commons photos, credits in tools/es/src/pics.txt). Readings (한글 독음): tools/es/rd.js. */
window.LANG = {
  code: "es",                       /* address tag and folder name (lang/es/) */
  name: "스페인어",              /* Korean name, used in sentences ("스페인어 녹음") */
  native: "Español",
  title: "Aprender español",        /* header h1 */
  app: "SpeakWorld",                /* app name inside this language (core parts, stats) */
  store: "es-",                     /* storage prefix: never change, learners' progress is saved under it */
  chars: "A-Za-zÁÉÍÓÚÑÜáéíóúñü",    /* letters of the language (regex class body): search; Latin, so no foreign-text marking (wrap) */
  wrap: false,                      /* words are written apart: no letter-run wrapping */
  seg: "es",                        /* Intl.Segmenter language, speechSynthesis voice language */
  tts: "es-GT",                     /* SpeechSynthesisUtterance.lang when there is no mp3 */
  rep: null,                        /* no repeat mark */
  voices: { f: "es-GT-MartaNeural", m: "es-GT-AndresNeural", ko: "ko-KR-SunHiNeural" },   /* m_ clips: 예문 2 and male speakers' dialog lines */
  audio: "lang/es/audio/",          /* clips: <key>.mp3, m_<key>.mp3 (male), k_<key>.mp3 (Korean meaning) */
  color: "#665009",
  stats: "https://script.google.com/macros/s/AKfycbywZiYjaY1W-1vSO1ay8v6p0h0lARDHcmuY5zeSrdbRLEBd3qUvT3aq5X9YT8F2Twkk6A/exec",   /* anonymous stats: SpeakWorld sheet; lesson codes as es:1-01-01 */
  short: "스페인어",
  nostart: "",
  marks: "",
  lead: "",
  noteAlways: null,
  frontRd: true,                    /* word cards show the reading on the front too */
  swatchB: null,
  poster: "img/poster.webp?v=13",        /* SpeakWorld poster (all languages) */
  helpimg: "img/help/es/",          /* help screenshots (tools/help_shots.js es) */
  mascot: '헤드폰을 쓴 말풍선 친구가 스페인어 공부를 함께해요. 안녕, Hello처럼 여러 나라 말로 인사하는 SpeakWorld의 친구예요.',
  intro: {
    menus: [["P5","인사","기초회화","인사·식당·시장·봉사활동…"],["P6","Ññ","문자학습","모음·강세·c g j h ll ñ rr"],["P7","어순","문장규칙","어순·ser와 estar·동사·때"],["P4","짝","짝말비교","반대말·usted·tú·vos"],["P3","≈","비슷한말","헷갈리는 동사 구별"],
      ["P2","가족","단어가족","comer·trabajar·-ito로 넓혀 가기"],["P1","발음","발음구별","r와 rr·강세 자리·ñ"],["P8","중미","중미","과테말라·엘살바도르·니카라과"],["PH","?","도움말","앱 사용법 전체"]],
    learn: 7,
    x: { hello: "¡Hola! 올라!", losub: "스페인어, 주제별로 공부하기",
      lead: "과테말라·엘살바도르·니카라과 같은 중미에서 해외봉사·여행할 때 바로 쓰는 스페인어를 인사부터 식당·시장·교통·병원·봉사활동까지 주제별 묶음으로 배워요. 중미 말투의 여자·남자 목소리와 한글 독음, 한국어 뜻이 함께 나오고, 중미 문화 이야기도 담았어요.",
      voiceN: "스페인어 → 한국어 뜻 → 스페인어", learn: "스페인어 공부", live: "중미와 도움말",
      dlvd: "스페인어 + 한국어 뜻 음성, 약 27MB. 와이파이에서 받으세요.", foot: "스페인어를 배우는 모든 분께 무료로." },
    nat: { s1: "Ajustes", s2: "Cómo estudiar", inside: "Contenido", it: "Instalar la app", pass: "Mi estudio" },   /* small labels in Spanish */
    sample: ["Hola, buenos días. Soy María.", "올라, 부에노스 디아스. 소이 마리아.", "안녕하세요. 저는 마리아예요."],   /* 들어 보기: the first dialog line of 1-01-01 with its clip */
    pics: { phone: "img/es/antigua.jpg", pad: "img/es/atitlan.jpg", pc: "img/es/ometepe.jpg", inst: "img/es/tikal.jpg",
      gal: [["img/es/chichi.jpg", "과테말라 치치카스테낭고 장날"], ["img/es/pupusa.jpg", "엘살바도르의 푸푸사"], ["img/es/granada.jpg", "니카라과 그라나다의 옛 거리"]] }
  }
};
