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
  stats: ""                         /* anonymous stats Apps Script URL. Off until the new app has its own sheet
                                       (PhasaLAO's sheet must not get the new app's rows) */
};
