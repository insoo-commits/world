/* Language pack config: Japanese (일본어, 日本語), polite everyday speech (です·ます) for travel and volunteering in Japan,
   SpeakWorld's own pack (all sentences written in SpeakWorld). The shared code (index.html loader, app.js, intro.js, sw.js, tools/cf-build.js) reads only these values.
   Files of this pack: config.js (this), data.js (DATA, NDICT, JNOTE, JHL, BLAB, SUBPIC, MVS/FVS, COMP, 일본 and help pages; made by tools/ja/build.js from tools/ja/src/),
   lang.js (Japanese-only rules: words are not spaced and change their endings, so ※ note places and headword marks come from data.js),
   audio/ (mp3 clips + index.js), header*.svg (title banner, tools/ja/header.js), font/jp.woff2 ("JP Local", Noto Sans JP cut to the pack's characters by tools/ja/font.py).
   Reading line = kana (only when the text has kanji) · 한글 독음, tools/ja/rd.js (cache tools/ja/src/yomi.json, corrections yomifix.txt).
   Pictures: img/ja/ (Wikimedia Commons photos, credits in tools/ja/src/pics.txt). */
window.LANG = {
  code: "ja",                       /* address tag and folder name (lang/ja/) */
  name: "일본어",                   /* Korean name, used in sentences ("일본어 녹음") */
  native: "日本語",
  title: "日本語を学ぶ",              /* intro h1 (learn + language, RYU 2026-12-07 rule) */
  app: "SpeakWorld",
  store: "ja-",                     /* storage prefix: never change, learners' progress is saved under it */
  chars: "\\u3005\\u3040-\\u30FF\\u3400-\\u9FFF\\u3001\\u3002\\uFF1F\\uFF01\\u300C\\u300D\\u301C\\uFF08\\uFF09",   /* kana, kanji + full-width punctuation: foreign-text runs, ※ notes, search */
  seg: "ja",                        /* Intl.Segmenter language, speechSynthesis voice language */
  tts: "ja-JP",                     /* SpeechSynthesisUtterance.lang when there is no mp3 */
  rep: null,
  voices: { f: "ja-JP-NanamiNeural", m: "ja-JP-KeitaNeural", ko: "ko-KR-SunHiNeural" },   /* m_ clips: 예문 2 and male speakers' dialog lines */
  audio: "lang/ja/audio/",
  color: "#B3285F",                 /* plum pink: the flag's red would look the same as Chinese */
  stats: "https://script.google.com/macros/s/AKfycbywZiYjaY1W-1vSO1ay8v6p0h0lARDHcmuY5zeSrdbRLEBd3qUvT3aq5X9YT8F2Twkk6A/exec",
  short: "일본어",
  nostart: "\\u3001\\u3002\\uFF1F\\uFF01\\u300D\\u30FC\\uFF09",   /* ※ notes: punctuation cannot start a word */
  marks: "",
  lead: "",
  noteAlways: null,
  frontRd: true,                    /* word cards show the reading on the front too */
  swatchB: null,
  poster: "img/poster.webp?v=15",
  helpimg: "img/help/ja/",
  mascot: '헤드폰을 쓴 말풍선 친구가 일본어 공부를 함께해요. 안녕, Hello처럼 여러 나라 말로 인사하는 SpeakWorld의 친구예요.',
  intro: {
    menus: [["P5","인사","기초회화","인사·숙소·식당·전철·병원·봉사·지진…"],["P6","あ","문자학습","히라가나·가타카나·기본 한자"],["P7","어순","문장규칙","조사·です와 ます·て형·세는 말"],["P4","짝","단어 넓히기","짝말·비슷한말·단어가족"],["P1","발음","발음구별","긴소리·작은 っ·맑은소리와 흐린소리"],["P8","JP","일본","지역·역사·명절·음식·예절"],["PH","?","도움말","앱 사용법 전체"]],
    learn: 5,
    x: { hello: "こんにちは！ 콘니치와!", losub: "일본어, 주제별로 공부하기",
      lead: "일본에서 해외봉사·여행할 때 바로 쓰는 일본어를 인사부터 숙소·식당·전철·병원·봉사활동까지 주제별 묶음으로 배워요. 여자·남자 목소리와 히라가나, 한글 독음, 한국어 뜻이 함께 나오고, 히라가나·가타카나와 기본 한자, 나라 이야기도 담았어요.",
      voiceN: "일본어 → 한국어 뜻 → 일본어", learn: "일본어 공부", live: "일본과 도움말",
      dlvd: "일본어 + 한국어 뜻 음성, 약 33MB. 와이파이에서 받으세요.", foot: "일본어를 배우는 모든 분께 무료로." },
    nat: { s1: "設定", s2: "学び方", inside: "内容", it: "インストール", pass: "私の学習" },
    sample: ["こんにちは。はじめまして、ミンジです。", "콘니치와. 하지메마시테, 민지데스.", "안녕하세요. 처음 뵙겠습니다, 민지예요."],   /* 들어 보기: the first dialog line of 1-01-01 */
    pics: { phone: "img/ja/fuji.jpg", pad: "img/ja/bg-pad.jpg", pc: "img/ja/bg-pc.jpg", inst: "img/ja/torii.jpg",
      gal: [["img/ja/himeji.jpg", "하얀 성 히메지성"], ["img/ja/sushi.jpg", "일본의 대표 음식 초밥"], ["img/ja/shinkansen.jpg", "후지산 앞을 달리는 신칸센"]] }
  }
};
