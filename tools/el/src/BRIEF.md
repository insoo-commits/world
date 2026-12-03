# Greek (el) pack for SpeakWorld — writer brief

SpeakWorld (https://speakworld.pages.dev, repo /home/user/world) teaches Korean speakers practical foreign language for
**overseas volunteering and travel** ("바로 쓰는 현지어"). Not academic, not exam study, no religious framing.
We are adding **Modern Greek** as the 13th language. Learners: Korean travellers and volunteers in Greece (and Cyprus):
island/Athens travel, homestays, cafés and tavernas, ferries, refugee-support and community NGOs, beach clean-ups,
wildfire recovery, animal shelters, farm volunteering (olive harvest), teaching kids, medical volunteering.

You write hand-made source files in a line DSL. Look at the Spanish/English packs for the style and density:
`tools/es/src/*.txt`, `tools/en/src/*.txt` (same DSL). Write the same quality, natural everyday Greek.

## Line DSL (one item per line, fields separated by " | ", lines starting with # are comments)
```
@ 1-01-01 | 한국어 제목 | 소개 (2 Korean sentences)
w γεια σας | 안녕하세요 · 짧은 설명(쓰임) | 안녕하세요
e N | Γεια σας! Τι κάνετε; | 안녕하세요! 잘 지내세요?
e N | (2nd example, read by a male voice) | 한국어
e N | (3rd example, an everyday real-life line) | 한국어
t • 팁 (Korean, [[ελληνικά]] for Greek words → shown with Hangul reading automatically)
d 인수 | Greek dialog line | 한국어
p λέξηA | λέξηB          (pairs only in P1 발음구별 / P4 짝말: both must be headwords of the bundle)
```
- `w` = headword line: Greek | Korean meaning · short usage note | short Korean meaning (used in quizzes, ≤ ~12 chars).
- **Exactly 3 `e` examples per word**, always `e N | ...`. Each example must contain the headword (any inflected form is fine:
  κάνω → κάνετε/έκανα; if the form is irregular and the checker misses it, add it to your own `tools/el/src/irr-<file>.json`
  as `{"headword-without-accents-lowercase-final-σ": ["stem1","form2"]}` — e.g. `{"τρωω": ["εφαγ"]}`).
  Examples: short and useful (2–9 words), things a traveller/volunteer really says or hears. Mix statements and questions.
- Greek: Modern Greek, monotonic accents (τόνος) correct on every word of 2+ syllables, **Greek question mark is `;`** (never `?`),
  no Latin letters inside Greek text. Polite plural (εσείς: Τι κάνετε; Ευχαριστώ πολύ, Μπορείτε…;) with strangers/staff/elders;
  εσύ with friends and children — show both where natural. Korean: natural 해요체, matches the Greek meaning exactly.
- Intro (3rd field of `@`): **exactly 2 Korean sentences, about 66–90 characters in total** (it must fill exactly 2 lines on PC).
  Say when/where this is used on the trip or volunteer site; no word lists, no grammar examples that the tips already give.
- Tips: **1 to 3 `t` lines per bundle** (never more), each starting with `• `, practical (culture, usage, pronunciation hint).
  Greek words in tips/intros/word notes go in `[[...]]` (the build adds the Hangul reading). Don't write Hangul readings yourself.
- Dialog (`d`): in 기초회화 (P5) bundles, 4–6 lines, a small real scene using the bundle's words. Optional elsewhere.
  Speaker names **only** from this list (gender decides the voice):
  male: 인수 (Korean volunteer, Greek name Ίνσου), 니코스, 요르고스, 코스타스, 기사, 행인, 경찰, 의사, 심사관, 종업원, 상인, 할아버지, 선장, 손님, 환자, 아저씨, 남학생
  female: 민지 (Korean volunteer, Μίντζι), 엘레니, 마리아, 소피아, 직원, 간호사, 약사, 집주인, 할머니, 은행원, 승무원, 선생님, 아이, 아이들, 아주머니, 관광객, 여학생, 코디네이터
  Greek friends: 니코스 Νίκος (Athens friend, m), 엘레니 Ελένη (NGO coordinator, f), 마리아 Μαρία (homestay host, f), 요르고스 Γιώργος (island taverna owner, m), 소피아 Σοφία (student, f), 코스타스 Κώστας (driver/farmer, m).
  Female speakers use feminine forms (Είμαι κουρασμένη), male ones masculine.
- About 6 words per bundle in P5 (5–7), 4 words in P1/P2/P3/P7, 4–6 in P4/P6.
- Words inside a file must not repeat a headword already used in another bundle of yours if avoidable (different bundles = different words).
- Content accuracy: Greece facts realistic (euro, 112 emergency, 166 ambulance, 100 police, 199 fire, Greek time = Korea −7h (summer −6h)), don't invent shop names.

## Also write
- `tools/el/src/titles-<file>.txt`: one line per bundle `1-01-01 | Greek title` (short natural Greek title, e.g. `Χαιρετισμοί και γνωριμίες`).
- `tools/el/src/comp-<file>.txt` (optional): real compounds/phrases only, `headword | part(뜻)+part(뜻)`,
  e.g. `καλημέρα | καλή(좋은)+μέρα(날)`, `γεια σας | γεια(건강)+σας(당신들의)`. Skip single plain words.

## Check before you finish
`node tools/el/lint.js tools/el/src/<file>.txt` must show 0 errors; fix warnings about intro length/sentences and missing headwords
(re-word the example or add the irregular form to your irr json). Don't edit any file other than your own files listed in your task.
Don't touch git. Report: bundles, words, examples, anything unsure.
