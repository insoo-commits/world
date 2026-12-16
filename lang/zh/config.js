/* Language pack config: Chinese (중국어), Mandarin (표준 중국어, 보통화) in simplified characters for travel and volunteering in China,
   SpeakWorld's own pack (all sentences written in SpeakWorld). The shared code (index.html loader, app.js, intro.js, sw.js, tools/cf-build.js) reads only these values.
   Files of this pack: config.js (this), data.js (DATA, NDICT, BLAB, SUBPIC, MVS/FVS, COMP, 중국 and help pages; made by tools/zh/build.js from tools/zh/src/),
   lang.js (Chinese-only rules: none needed beyond NSENSE; words are not spaced, so app.js finds ※ note words by the dictionary like Lao/Khmer),
   audio/ (mp3 clips + index.js), header*.svg (title banner, tools/zh/header.js), font/sc.woff2 ("SC Local", Noto Sans SC cut to the pack's characters by tools/zh/font.py).
   Reading line = pinyin with tone marks · 한글 독음 (RYU 2026-12-16 chose "병음 + 한글 독음"), tools/zh/rd.js (cache tools/zh/src/py.json, corrections pyfix.txt).
   Pictures: img/zh/ (Wikimedia Commons photos, credits in tools/zh/src/pics.txt). */
window.LANG = {
  code: "zh",                       /* address tag and folder name (lang/zh/) */
  name: "중국어",                   /* Korean name, used in sentences ("중국어 녹음") */
  native: "中文",
  title: "学习中文",                /* intro h1 (learn + language, RYU 2026-12-07 rule) */
  app: "SpeakWorld",
  store: "zh-",                     /* storage prefix: never change, learners' progress is saved under it */
  chars: "\\u3400-\\u9FFF\\u3002\\uFF0C\\uFF1F\\uFF01\\u3001\\uFF1A\\uFF1B\\u201C\\u201D\\uFF08\\uFF09",   /* Han characters + full-width punctuation: foreign-text runs, ※ notes, search */
  seg: "zh",                        /* Intl.Segmenter language, speechSynthesis voice language */
  tts: "zh-CN",                     /* SpeechSynthesisUtterance.lang when there is no mp3 */
  rep: null,
  voices: { f: "zh-CN-XiaoxiaoNeural", m: "zh-CN-YunxiNeural", ko: "ko-KR-SunHiNeural" },   /* m_ clips: 예문 2 and male speakers' dialog lines */
  audio: "lang/zh/audio/",
  color: "#D0201A",                 /* flag red (v1.91.0 rule: colours follow the flag) */
  stats: "https://script.google.com/macros/s/AKfycbywZiYjaY1W-1vSO1ay8v6p0h0lARDHcmuY5zeSrdbRLEBd3qUvT3aq5X9YT8F2Twkk6A/exec",
  short: "중국어",
  nostart: "\\u3002\\uFF0C\\uFF1F\\uFF01\\u3001\\uFF1A\\uFF1B\\u201D\\uFF09",   /* ※ notes: punctuation cannot start a word */
  marks: "",
  lead: "",
  noteAlways: null,
  frontRd: true,                    /* word cards show the reading on the front too */
  swatchB: null,
  poster: "img/poster.webp?v=14",
  helpimg: "img/help/zh/",
  mascot: '헤드폰을 쓴 말풍선 친구가 중국어 공부를 함께해요. 안녕, Hello처럼 여러 나라 말로 인사하는 SpeakWorld의 친구예요.',
  intro: {
    menus: [["P5","인사","기초회화","인사·숙소·식당·고속철도·휴대폰 결제·봉사…"],["P6","pīn","문자학습","병음·네 성조·간체자"],["P7","어순","문장규칙","어순·不와 没·了·过·세는 말"],["P4","짝","단어 넓히기","짝말·비슷한말·단어가족"],["P1","발음","발음구별","성조 짝·zh와 z·ü"],["P8","CN","중국","지역·역사·명절·음식·예절"],["PH","?","도움말","앱 사용법 전체"]],
    learn: 5,
    x: { hello: "你好！ 니하오!", losub: "중국어, 주제별로 공부하기",
      lead: "중국에서 해외봉사·여행할 때 바로 쓰는 표준 중국어를 인사부터 숙소·식당·고속철도·병원·봉사활동까지 주제별 묶음으로 배워요. 여자·남자 원어민 목소리와 병음, 한글 독음, 한국어 뜻이 함께 나오고, 성조와 간체자, 나라 이야기도 담았어요.",
      voiceN: "중국어 → 한국어 뜻 → 중국어", learn: "중국어 공부", live: "중국과 도움말",
      dlvd: "중국어 + 한국어 뜻 음성, 약 29MB. 와이파이에서 받으세요.", foot: "중국어를 배우는 모든 분께 무료로." },
    nat: { s1: "设置", s2: "学习方法", inside: "内容", it: "安装", pass: "我的学习" },
    sample: ["您好！我叫敏智，是韩国来的志愿者。", "Nínhǎo! Wǒ jiào Mǐnzhì, shì Hánguó lái de zhìyuànzhě. · 닌하오! 워 쨔오 민쯔, 스 한꿔 라이 더 쯔위엔쩌.", "안녕하세요! 저는 민지예요, 한국에서 온 봉사자예요."],   /* 들어 보기: the first dialog line of 1-01-01 */
    pics: { phone: "img/zh/greatwall.jpg", pad: "img/zh/bg-pad.jpg", pc: "img/zh/bg-pc.jpg", inst: "img/zh/panda.jpg",
      gal: [["img/zh/guilin.jpg", "구이린 리장의 산봉우리"], ["img/zh/dumplings.jpg", "중국 북쪽의 교자"], ["img/zh/bund.jpg", "상하이 와이탄의 옛 건물들"]] }
  }
};
