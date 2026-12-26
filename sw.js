/* multi-language base app (from PhasaLAO v4.52). Language packs: lang/<code>/ (config.js, data.js, lang.js, audio/) */
const SHELL="speakworld-shell-v1.240.0";
/* v1.239.0 (RYU 2026-12-25 "작성되면 모두 배포해"): 인사말 원고 in the last three languages (th, el, rw): all 15 languages have the 12 speeches. */
/* v1.238.0 (RYU 2026-12-25 "나머지 언어도 적당한 위치를 찾아서 넣어줘"): 인사말 원고 in 11 more languages (en es id vi bn ne mn sw km zh ja), right after 봉사활동: one Korean script (tools/core/speech/ko.txt) + tools/<code>/src/speech.txt, put into each pack by tools/core/speech/build.js; th, el, rw follow when their voices are ready. */
/* v1.237.0 (RYU 2026-12-25 "자신을 소개하는 인사말 … 수료식 등에서 전하는 감사의 인사말 등 간단한 원고", "작성되는 대로 배포하고, 나머지 언어도"): 인사말 원고 — new sub after 봉사활동 in 기초회화, Lao first: 12 speeches (b.sp voice, b.dl lines with a swap slot, b.sv 바꿔 말하기) shown before the word cards with the 가리기 buttons; source tools/lo/add/speech.txt */
/* v1.236.0 (RYU 2026-12-24 "몇 개의 단어 중에서 몇 개가 별표 처리되었는지 숫자로", "별표만 넣고 체크는 빼자"): 종합정리 shows ★ known / all words (every ★ green, some orange, none purple) instead of ✓, in 학습안내 04 수강 현황 and the 다른 묶음 list (rvCount in app.js). */
/* v1.235.0 (RYU 2026-12-24 "묶음·소분류별 교재 PDF 내려받기, 내용이 바뀌면 자동 갱신", A+D as in JeyCampus): 교재 PDF — a PDF button in the bundle head (이 묶음 / 소분류 교재) and 학습안내 05 교재 PDF (the shelf). Books: tools/book/book.js, made by .github/workflows/textbook-pdf.yml into the branch textbooks, index book/<lang>.json, served at book/<lang>/<sub>.pdf (tools/cf-build.js). */
/* v1.234.0 (RYU 2026-12-23 "sw 에 일본어 넣자. 예문은 3개씩"): Japanese pack (ja, 15th language, last in the list): 133 bundles, 706 words with 3 examples each, kana + Hangul readings, ja-JP Nanami / Keita voices; the PC language card now shows all 15 rows beside the settings card (the 언어 찾기 box appears from 15 languages). */
/* v1.233.5 (RYU 2026-12-23 "헤이 로 들리는데, 파이로 수정해줘"): Lao ໃຜ (who) had a soft start and short ai; its clips and those of ໄມ້ໄຜ່ (bamboo), 143 in all (110 female, 33 male), re-voiced from long ຜາຍ / ຜ່າຍ, pauses kept; say() in tools/lo/add/build.js; clip versions +1. */
/* v1.233.4 (RYU 2026-12-22 "f파이가 훼이로 잘못 발음됨"): Lao ໄຟ (fire, light, train, electricity, file) said short ai like 에이; its 257 clips (208 female, 49 male) re-voiced from long ຟາຍ (same tone, as for ໄປ and ໄວໄຟ), pauses kept; say() in tools/lo/add/build.js; clip versions +1. */
/* v1.233.3 (RYU 2026-12-22): the recorder cuts the click and the soft noise before the first word (what has no vowel before the first vowel). */
/* v1.233.2 (RYU 2026-12-22 "찌야를 찌 라고 발음"): Lao ເຈ້ຍ + next syllable lost its 야 (찐니); 54 clips (48 female, 6 male; also ເຕ້ຍ, ເບ້ຍ) re-voiced from ຈ້ຽາ, same tone, pauses kept; phrase-final ones were already 찌야 and stay; say() in tools/lo/add/build.js; clip versions +1. */
/* v1.233.1 (RYU 2026-12-22 "응아오가 아니라 행아오 로 잘 못 발음"): Lao ເຫງົາ was split ເຫ + ງົາ by Edge TTS (행아오); its 7 clips (5 female, 2 male) re-voiced from ຫງົາ (same tone), pauses kept; SAY in tools/lo/add/build.js; clip versions +1. */
/* v1.233.0 (RYU 2026-12-22): the sentence recorder also checks the words (browser speech recognition in the language being learned; words 60 % + sound 40 %), and its box stays above the play bar. */
/* v1.232.0 (RYU 2026-12-22, same request): English and Chinese word notes checked the same way (en about 800 notes, zh about 260); English now has NSENSE rules; pattern lessons explain the sentence's own words when the headword's words are not in it. */
/* v1.231.0 (RYU 2026-12-22 "다른 언어도 같은 방식으로 점검해서 수정"): word notes of the other 11 packs (th km sw rw vi id mn bn ne es el) compared with every Korean line; about 10,700 notes now give the meaning used in their sentence (rule blocks at the end of each lang.js). */
/* v1.230.0 (RYU 2026-12-22 "전체 문장의 뜻과 다른 단어 해설을 찾아서 수정"): Lao word notes checked again against every sentence; about 900 now give the meaning used there (7-04-04 ສາຍ 상영하다, ເລື່ອງ 편). */
/* v1.229.4 (RYU 2026-12-22 "낭 ... 한글자는 나잉"): the one-word clips ນັ່ງ 낭 and ດັ່ງ 당 had an i glide (나잉); now flat like in the sentences. */
/* v1.229.4 (RYU 2026-12-22 "7-04-3 에서 모두 락으로 들림"): ເຫຼັກ 렉 was voiced as ຫຼັກ 락 in every clip, also ເຫຼັນ and ເຫຼັ້ມ: 34 Lao clips remade with the short e, same tone (tools/lo/add/lek.py). */
/* v1.229.3 (RYU 2026-12-22): 나의 순위 — two learners with the same animal name show as 돌고래 A / 돌고래 B (screen only, same letter on 오늘·최근 7일·전체). */
/* v1.229.2 (RYU 2026-12-22): recording starts .2 s after the microphone opens and longer click / opening noise before the voice is cut, so my voice lines up with the model. */
/* v1.229.1 (RYU 2026-12-22 "띄어쓰기가 있는 경우 살짝 쉬기로 하지 않았니?"): the 0.35 s pause at a written space is back in 420 Lao clips that lost it when ຊື້ / ໄປງານ / ໄປ were re-voiced from plain text (v1.210.1-3), and moved to the space in 122 clips where v1.209.3 had put it inside a phrase; tools/lo/add/pause.py + gap() in build.js; clip versions +1. */
/* v1.229.0 (RYU 2026-12-22 "녹음 버튼을 누르면 원어 문장이 안 보여"): 🎙 keeps the sentence where it was (the box closed under an earlier sentence pulled the page up); scrolls only to show the box, never past the pinned menu bar. */
/* v1.228.0 (RYU 2026-12-22 "언어마다 한글 표기 원칙을 참고해서 명확한 부분은 수정"): vi follows the 국립국어원 Vietnamese rules for nh/uy: anh 아인, inh 인 (Hồ Chí Minh 호찌민), ênh 엔, uy 우이 (Huy 후이, thủy 투이), quý 꾸이, quê 꾸에; es conjunction y = 이 (was 으); mn арван 아르반, сая 사야, мянга 먕가, тавь 타브; vi còn 꼰, sữa 쓰어; id -t = ㅅ, WC 웨세; zh 学校 Xuéxiào 쉬에샤오. */
/* v1.211.3 (RYU 2026-12-18 "쏨짜이 에서 음성이 끊어짐", "매우가 매 로 들림"): 8-07-05 ຂ່າວດີ! ຮ້ານໂທລະສັບ ສົມໃຈ ຫຼຸດລາຄາ. (8eq08): the v1.119.0 0.35 s space pause had landed inside ສົມ|ໃຈ (Edge word timing wrong there); re-voiced with the pauses at the real gaps after ສັບ and after ໃຈ. ເຮືອນຂ້ອຍລ້ຽງແມວສາມໂຕແລະໝາໂຕໜຶ່ງ (nkv9dz): female voice said ແມວ as 매; male voice (Chanthavong) chosen by RYU by ear (sample H). Clip versions +1. */
/* v1.211.2 (RYU 2026-12-18 "소분류의 모든 항목과 종합정리를 끝내야 해당 소분류가 끝나는 것"): 학습안내 path puts a sub's 종합정리 only after every bundle of that sub is in the path, at the end of the stage holding its last bundle; subs without a 종합정리 end with their bundles (RYU: none to be made). Replaces v1.211.1 "half". */
/* v1.211.1 (RYU 2026-12-18 "라오어 학습 일정 수정사항 확인" → "네가 생각하는 대로"): 학습안내 path fixes: 간판·메뉴판 읽기 stage was always empty (strict scene with no word rule); 공항 found inside 교통 (Lao); trip/vol 아플 때 = 응급·여행 중 아플 때 first; basics = 3 + 부탁·양해; 문장 넓히기 = 때·말끝·확장 (not 기본 문장); a stage ends with a 종합정리 only when it covers half of that sub; 그냥 배워 + 글자를 읽어요 skips 글자 첫걸음; 봉사·가르치기 see 학교·마을에 갈 때 first in 떠나기 전에. Ticks are kept (saved by bundle id). */
/* v1.211.0 (RYU 2026-12-18 "체크했는데 자동으로 앞으로 이동하지 않음"): 학습안내 오늘 할 일 always lists the next <daily/10> unticked path bundles, so each tick brings the next bundle up; bundles done today fold into one "✓ 오늘 한 것 n ▾" line under the list (tap opens them, still kept for the day as v1.157.7 asked). */
/* v1.210.3 (RYU 2026-12-18 "뻬 버 로 들리는데" ໄປບໍ?): Edge TTS often voiced ໄປ as a short closed 뻬; TTS text now says ປາຍ (same tone, long a, RYU chose by ear). Of the 1,467 clips with ໄປ, the 851 where the new take has clearly more open a (formant check: frames with F1>720 Hz, +3 or more per ໄປ) replace the old ones; the rest already sounded open and stay. say() in tools/lo/add/build.js; clip versions +1. */
/* v1.210.2 (RYU 2026-12-18 "빠이가 팽안으로 들림"): Lao ໄປງານ was voiced with ໄປ run into ງານ (팽안); 36 clips with ໄປງານ re-voiced with a space between (ໄປ ງານ, RYU chose 띄어쓰기 by ear); rule added to say() in tools/lo/add/build.js; clip versions +1. ໄປງານແຕ່ງງານ (1mf068t, v1.207.3) left as it is. */
/* v1.210.1 (RYU 2026-12-18 "쓰가 쓰아로 발음 되네"): the v1.209.1 zero-width-space fix for Lao ຊື້ made Edge TTS add an 아 tail (쓰아 씸); the same 262 clips (215 female + 47 male) re-voiced with a plain space after ຊື້ before the next syllable (RYU chose 띄어쓰기 by ear); say() in tools/lo/add/build.js updated; clip versions +1. */
/* v1.210.0 (RYU 2026-12-18 "인트로에서는 라오스어 30명이라 했는데 순위는 78명"): 나의 순위 ranks only learners (>= 1 bundle studied 1 minute, Code.gs learnerIds_), the same rule as the intro / 통계 learner count, so "N명 중" matches everywhere; not-ranked notes say so. */
/* v1.209.3 (RYU 2026-12-18): Lao voice fixes, readings unchanged except ເຟສບຸກ — ໄວໄຟ said 와이훼이 and ໃສ said 쎄이 (short ai → 에이): TTS text ວາຍຟາຍ / ສາຍ (RYU chose A); open ◌ື (ມື ມື້ ຄື ຖື ຫຼື ຊື່ …) said 므이: TTS text short ◌ຶ (RYU chose B), ຊື້ keeps its ZWSP fix; ເຟສບຸກ reading 펟북 → 페쓰북 and voice ເຟສະບຸກ (RYU). 1,902 clips re-voiced (0.35 s space pauses kept), clip versions +1; rules in say() in tools/lo/add/build.js. */
/* v1.209.2 (RYU 2026-12-18 "네팔과 베트남어는 너의 생각에 맡김"): ne inherent vowel अ read 아 like Korean books/sites (너머스떼 → 나마스떼, 단냐바드, letter names 까 카 가 …); vi o-glides oa/oe = 오아/오애 (hoa 호아, điện thoại 디엔 토아이, khỏe 코애, Thanh Hóa 타잉 호아), qu- stays 꽈. */
/* v1.209.1 (RYU 2026-12-18 "첫글자 쓰를 많은 경우 씨 라고 발음 … 음성을 수정"): Lao ຊື້ (buy) + next syllable was voiced like ຊີ້ (씨) by Edge TTS; 262 clips (215 female + 47 male) re-voiced with a zero-width space between ື and ້ (RYU chose A by ear), written-space 0.35 s pauses kept; rule added to say() in tools/lo/add/build.js; clip versions +1. */
/* v1.209.0 (RYU 2026-12-17 "라오스어 외에 다른 언어에서 교재나 인터넷 자료의 한국어 독음과 다른 것 모두 수정"): 13 packs besides lo/en: final t back to ㅅ (싸왓디, 슬라맛, 못, 앗살라무); s = ㅅ not ㅆ in es id mn ne el sw rw (그라시아스, 사야, 샌 배노, 야 사스); sw/rw k t p s back to ㅋ ㅌ ㅍ ㅅ of the old apps (아산테, 카리부, 무라코제); km/th/sw/rw Korean meanings hurt by the 12-05 rdpost (잘뫁) fixed; id Jl./yg·dgn·tdk/WC, el Σάββατο 사바또 · συγγνώμη 시그노미, es Av., vi Huế 후에 · quê 꾸에 · quen 꾸엔 · nhé 녜; sound-rule tips/help tables say ㅅ. tools/core/rdfix.js tcoda now ㅌ→ㅅ. */
/* v1.208.0 (RYU 2026-12-17 "마지막 단어나 문장에서 우측 화살표 버튼을 누르면 처음으로"): → on the last word / sentence (one-line repeat, or a line held during 묶음/연속) goes back to the first; 묶음 재생 already wrapped */
/* v1.207.3 (RYU 2026-12-17 "6-13-99 에서 빠이 발음이 전혀 들리지 않음"): Lao ໄປງານແຕ່ງງານ (1mf068t, female only) re-voiced as "ໄປ, ງານແຕ່ງງານ": read straight, Keomany swallowed ໄປ into ງານ; clip version 2 */
/* v1.207.2 (RYU 2026-12-17 "종합정리 우측 독음에서는 ㄹ 이 앞으로 당겨져 오지 않은 것 같으니"): sentence 독음 now follow the word readings with ㄹㄹ (ຢ່າລືມ 야 름 → 얄름, ດີຫຼາຍ 디 라이 → 딜라이, ຄ່າລົດ 카 롣 → 칼롣, ພາສາລາວ 파싸 라오 → 파쌀라오 …): 341 distinct sentences (409 places) in lang/lo/data.js, made from the 100 word readings that carry ㄹㄹ */
/* v1.207.1 (RYU 2026-12-17 "종합정리묶음에서 문장 독음에는 f 와 같은 발음기호가 빠졌으니 추가해줘"): 종합정리 key-sentence 독음 uses fmk (f mark + ʸ ᵑ), f .82em there; 237 of 238 f sentences marked (1995 read 판… breaks the ㅍ count, left plain) */
/* v1.206.0 (RYU 2026-12-17): 학습안내 tab moved between 듣기연습 and the country tab and no longer opens by itself for a new learner; ? tab named 도움말 again; side panels always show my own record (0 too); studied bundles get a pale auto ✓ on the path */
/* v1.205.2 (RYU 2026-12-17): 종합정리 playing row = square block like 단어카드 (bottom corners round only at the very bottom); 전체 묶음 수에 종합정리 포함 (main header, language list/intro via tools/world/totals.js) */
/* v1.205.1 (RYU 2026-12-17): 종합정리 key word colour + playing look = 단어카드 (sentence blue, key word ink, no shade) */
/* v1.205.0 (RYU 2026-12-17): 종합정리 key word gets the 단어카드 highlighter shade (app.css) */
/* v1.204.2 (RYU 2026-12-17 "손대지 않으면 10분만 인정하자"): study time while sound plays untouched counts up to 10 min (was 30); help text says so */
/* v1.204.1 (RYU 2026-12-17 "y 표시와 응 성조기호가 너무 작은데"): ᵑ ʸ marks 1.4 → 1.6em, and 종합정리 key-sentence 독음, 찾기 results, 퀴즈 answers/wrong-word lists now wrap them in span.gm too (they were plain, so tiny) */
/* v1.204.0 (RYU 2026-12-17 "종합정리 묶음을 공부하면 공부한 묶음에 안들어가니?"): 종합정리 (-R/99) bundles now count like other bundles: 공부한 묶음 (studied + total), 오늘 연 묶음, sub progress bar, 다음 새 묶음 */
/* v1.203.0 (RYU 2026-12-17): a bundle counts as studied (stats "lesson", 진도·연속·오늘) after 1 minute on screen, not 10 s; help/stats text says 1분; Code.gs learners = devices with at least one bundle (tools/stats, Apps Script redeploy) */
/* v1.202.1 (RYU 2026-12-17): 종합정리 ★ (click or V) during 묶음/연속 no longer redraws the table: playing shade stays, a ★ row stays until the next redraw (숨기기 too), row ids = whole-list place */
/* v1.202.0 (RYU 2026-12-17): V key = ★ on/off for the playing (or last tapped) word card / 종합정리 row, in the H list + help; 종합정리 words with no 관련 낱말 (607, Lao) get at least one ↔ ≈ + ≠ item */
/* v1.201.0 (RYU 2026-12-17): 종합정리 묶음·연속 재생 = like other bundles: Lao, then the Korean meaning (only when 한국어 is on), then Lao for the remaining repeats (koOf() reads the key sentence .sk); a tapped key sentence keeps its id, so ← → and Space work like lesson lines (hold during 묶음/연속, step in one-line repeat) */
/* v1.200.0 (RYU 2026-12-17 chose B): paper-tape note boxes start at one rule everywhere — note words line up with the text above, bullet/↔≈+≠ hang in front, tape 16px before (phone/pad word lessons, 종합정리 on phone/pad/PC; end of app.css) */
/* v1.199.0 (RYU 2026-12-17 "종합정리에도 연속버튼, 다음 종합정리로 이동"): dock ▶▶연속 shows on 종합정리; at the end it opens the next 종합정리 (all rows open, same level) and keeps playing (app.js chainNext, renderReview #bact) */
/* v1.198.0 (RYU 2026-12-17 "종합정리 단어 순서를 유사하게 비교하고 외우기 쉬운 순서로"): inside each level, related words sit together (관련 낱말 ↔ ≈ + ≠, compounds, same meaning) — app.js rvRows; side-by-side related pairs 157 → 948 over 82 groups */
/* v1.197.0 (RYU 2026-12-17): PC 종합정리 like the upright pad — word | key sentence, related words (tape box) on a full row underneath (end of app.css) */
/* v1.196.0 (RYU 2026-12-17): 종합정리 related words (↔ ≈ + ≠) sit in the same torn paper-tape note box as the word lessons, on phone, pad and PC (end of app.css) */
/* v1.195.0 (RYU 2026-12-17): 종합정리 on phone — an opened word row shows the key sentence (문장 · 독음 · 해석) first and the related words (↔ ≈ + ≠) at the bottom (app.css). Upright pad already had them last; PC/sideways pad table columns unchanged. */
/* v1.194.0 (RYU 2026-12-16 "4번 진행하자. 조심해서 확실하게"): code cleanup step 4, no change on screen. app.js: 8 unused functions/consts removed (noteMark, renderBookQuiz, CK, mon, hm, tile, cur, hw); the 10 "const _x=render;render=function(){_x();…}" add-ons now use afterRender/afterBand/afterTop (same order, same bodies); render order written once above them. */
/* v1.193.5 (RYU 2026-12-16): search-result buttons keep the focus in 찾기 (Korean IME commit moved the page under the click); dock 🔍 on 학습안내 opens 찾기·번역 */
/* v1.193.4 (RYU 2026-12-16 "패드에서 설정창이 너무 좁게"): pad ⚙ 학습 설정 sheet wider (~580–630px on screen) and drawn at 88% (app.css end) */
/* v1.193.3 (RYU 2026-12-16 "쁟 이 이상하게 녹음"): Lao ເປີດ ແປດໂມງ ຫາ ສີ່ໂມງແລງ (k5be0w + m_) re-voiced read straight through (RYU chose B): the comma-pause version had clipped ເປີດ to 0.2 s. */
/* v1.193.2 (RYU 2026-12-16 "차트가 이상하다", "200시간 목표이면 50%가 넘어야"): 나의 공부 시간 ring + % = total / next goal with dots at reached goals; goal chips no longer squeezed by the v1.192.0 equal-width rule */
/* v1.193.1 (RYU 2026-12-16 "원어나 독음은 그대로 두고 발음을 바꾸는 것"): Lao sentences with Latin letters (QR, USB, Shift, Alt, Enter; 6 sentences, 7 clips) re-voiced the English way via SAY in tools/lo/add/build.js; clip versions bumped in lang/lo/audio/index.js. */
/* v1.193.0 (RYU 2026-12-16 "100시간 단위로"): 나의 공부 시간 goals 10→50→100→200…1천→+500, ring = previous→next goal, "100시간 ✓ 200시간" chips */
/* v1.192.0 (RYU 2026-12-16 "엉뚱한 독음 전체적으로 리뷰"): Lao readings audited against tools/lo/lord.js (22,064 lines); ~130 wrong readings fixed in lang/lo/data.js DATA + NRD (data.js, lang.js): 썭남→싿남, 퍁→팯, 떼→뗀 (ເຕັນ), 벌리삳→벌리싿, -າວ 아우→아오 leftovers, missing 유/티/콘/니, etc. */
/* v1.191.2 (RYU 2026-12-16 "메뉴 부분 확인"): lang/lo/data.js DATA had been saved after the app had already added its 라오스·도움말 tabs and renamed titles (v1.190.0–.3), so they were added again → tabs doubled. DATA restored to the stored form (tabs/titles as before v1.190.0), all v1.190.x reading changes kept */
/* v1.191.1 (RYU 2026-12-16): search results + 관련 묶음 show the bundle number it has now (bNo), not the old id (날씨 1-09-01 showed 1-11-01) */
/* v1.191.0 (RYU 2026-12-16 정리 3단계): CSS only — 223 always-losing declarations removed, !important 3,029 → 814 where the winner never depends on it (tools/check probe over 1,024 screens), 0 visible change */
/* v1.186.0 (RYU 2026-12-16 정리 2단계 "앱 설정 어둡게 쪽으로 맞추기"): one dark path — data-theme always light/dark (자동 = device), OS-only @media dark rules turned into [data-theme="dark"] rules, runtime #v40dark copy removed */
/* v1.185.0 (RYU 2026-12-16, "글자가 조금 더 컸으면"): sentence reading line (.t2) ×1.12 on every device, ᵑ ʸ marks bigger (span.gm) */
/* v1.184.3 (RYU 2026-12-16): Lao 9-06 sentence Korean typo 뜱카오 → 띱카오 (+ new Korean clip) */
/* v1.184.2 (RYU 2026-12-16, 코드 정리 1단계 시범): 안 쓰는 파일·CSS 지움, 화면 변화 없음 (tools/check로 확인) */
/* v1.184.1 (RYU 2026-12-15): Lao word-note parts for ມິດຕະພາບ / ສຸຂະພາບ / ຮູບພາບ */
/* v1.141.1 (RYU 2026-12-10): 암기 trial (v1.141.0) taken back */
/* v1.141.0 (RYU 2026-12-10): 암기 line on word entries (lo 1-01-01 first) */
/* v1.140.7 (RYU 2026-12-10): dialogue playing bar kept, last row shade gap */
/* v1.140.6 (RYU 2026-12-10): playing shade inset + sky tint */
/* v1.140.5 (RYU 2026-12-10): playing = soft shading, no border */
/* v1.140.4 (RYU 2026-12-10): mark word readable in dark */
/* v1.140.3 (RYU 2026-12-10): playing line glow border (C) */
/* v1.140.2 (RYU 2026-12-10): dark mode chosen tab/sub text white + tab flares */
/* v1.139.3 (RYU 2026-12-10): sticky band end | lines even */
/* v1.139.2 (RYU 2026-12-10): sub-menu | lines */
/* v1.139.1 (RYU 2026-12-10): iPad landscape with side panels text one step smaller */
/* v1.139.0 (RYU 2026-12-10): example 60:40, notes top aligned, compact 확인 문제/관련 묶음 */
/* v1.138.1 (RYU 2026-12-10): help head no bar, page header bar 3px */
/* v1.138.0 (RYU 2026-12-10): country and help pages in the card family */
/* v1.137.0 (RYU 2026-12-10): quiz in the card family, soft gradient card (A) */
/* v1.136.1 (RYU 2026-12-10): word cards without the left bar */
/* v1.136.0 (RYU 2026-12-10): word cards (단어카드) in the card family, head band (B) */
/* v1.135.2 (RYU 2026-12-10): chosen main tab / sub chip scrolled into view by on-screen rect (zoom-safe) */
/* v1.135.1 (RYU 2026-12-10): rank medals by real rank (2위 number was white on nothing); sticky tab row lines up with the page tab row when side panels show */
/* v1.135.0 (RYU 2026-12-10): side stat panels in the card family + LCD clock (A) */
/* v1.134.4 (RYU 2026-12-10): landscape tablet word/sentence text smaller */
/* v1.134.3 (RYU 2026-12-10): chosen main tab top crisp */
/* v1.134.2 (RYU 2026-12-10): lower sub menu strip; phone word card head gap */
/* v1.134.1 (RYU 2026-12-10): family bars 3px like the main menu line */
/* v1.134.0 (RYU 2026-12-10): main top (stat cards, NEXT, menu tabs, sub strip) in the card family (F) */
/* v1.133.0 (RYU 2026-12-10): lesson header in the card family (A) + less empty space under the privacy note */
/* v1.132.2 (RYU 2026-12-10): card borders 1.5px; word card outline on the element (line = shadow edge); 관련 묶음 middle line fades up and down */
/* v1.132.1 (RYU 2026-12-10, chose: keep the thick left bar on every card): mouse-over = tint only (no 3px edge); tint back on 짝 문장 / 짧은 대화 rows */
/* v1.132.0 (RYU 2026-12-10): one corner radius for rounded boxes (--r-c 16px), 관련 묶음 number = outline pill, 이전/다음 = label + gradient-border number pill + faint dotted map, no arrows */
/* v1.131.1 (RYU 2026-12-10): word card hint (구어 etc.) back to "| text" without the pill, so the pill does not pull focus */
/* v1.131.0 (RYU 2026-12-10): word card + lower sections one look: same left/right corner radius, thick left bar on every card, short soft shadow everywhere, partial row lines (대화·확인 문제·관련 묶음·짝 문장), no 2nd-speaker tint, section bar vs pale colour underline */
/* v1.130.0 (RYU 2026-12-10): lesson lower sections (짝 문장, 대화, 모아 읽기, 확인 문제, 관련 묶음, 이전/다음) in the v1.129.0 word-card A look */
/* v1.129.0 (RYU 2026-12-10, mockup A 소프트 프리미엄): word card (.entry) fancier look — gradient head + headword watermark (data-w), floating shadow, eyebrow labels, highlighter target word, notes panel */
/* v1.125.4 (RYU 2026-12-10): Thai sentence clips remade with a 0.35 s pause at each written space (like lo/km in v1.119.0); AUDIO_INDEX +1 */
/* v1.119.0 (RYU 2026-12-09): lo/km sentence clips remade with a 0.35 s pause at each written space (phrase break); AUDIO_INDEX versions bumped */
/* v1.119.1 (RYU 2026-12-09): Lao headword ໄກ (q0dvfa, m_) cut from the ບໍ່ໄກ clip, ໄກບໍ? = that ໄກ + its own ບໍ (old ໄກ sounded like 케) */
/* v1.120.0 (RYU 2026-12-09): wide mouse PC lesson page = left (학습 시간·1만 시간, 학습자, 접속, 묶음, 안 본 인기 묶음) and right (시계, 오늘 공부, 이번 주) side panels; body narrower */
/* v1.120.1 (RYU 2026-12-09): side panel goal 1,000 hours (ladder 1·10·100·1천) instead of 10,000 */
/* v1.120.2 (RYU 2026-12-09): side panels start under the wide title band on the page top, then move up and stay at the sticky-bar place */
/* v1.121.0 (RYU 2026-12-09): side panel study time adds the time before v1.120 once, worked out from this device's own events in the stats sheet (Code.gs ?mytime) */
/* v1.122.0 (RYU 2026-12-09, 시안 B): 기기 연결 — record code + QR (lib/qrcode.js), seen / days / ★ joined, study time per device added up, same-minute time counted once */
/* v1.122.1 (RYU 2026-12-09): 기기 연결 sheet open on the first device checks every 5 s and shows the newly joined device (and its record) at once */
/* v1.122.2 (RYU 2026-12-09 "폰에서는 연결안됨… 시간이 좀 걸렸어"): 연결하기 while the open-time sync ran was skipped (now waits and runs); iPhone Safari note about the home-screen app's own record */
/* v1.123.1 (RYU 2026-12-09 "아이패드 가로 화면에도"): side panels on touch tablets held sideways (≥1100 px), body 700–880 */
/* v1.123.2 (RYU 2026-12-10): 기기 연결 in the iPhone/iPad home-screen app shows the code box first (the camera opens the QR in Safari, which keeps a separate record); sideways iPad with side panels = page at 92% (html.tabz), panels narrower at 90% */
/* v1.123.3 (RYU 2026-12-10): 기기 연결 list — 빼기 on another device (e.g. the iPhone Safari copy); a device taken off stops syncing */
/* v1.123.4 (RYU 2026-12-10): ⚙ sheet taps no longer open the 묶음 list hidden underneath (한국어 음성 would not switch on); dark sheet 닫기 bar has a background */
/* v1.124.0 (RYU 2026-12-10, 시안 A): linked devices share the bundle being studied (opened by itself on the next open) and 반복·배속·한국어 음성·단어 띄우기 */
/* v1.125.0 (RYU 2026-12-10, 시안 A + "등수는 매일 셀 수 없니"): side panel 나의 순위 (오늘 · 이번 주 · 전체; me ±1 with times and gaps, animal nicknames) top left, right = time left to pass the one above today; 학습자·접속 tiles and 안 본 인기 묶음 removed. Needs Code.gs rank_ (Apps Script redeploy) */
/* v1.125.1 (RYU 2026-12-10): sideways iPad side panels smaller text and tighter lines so they end higher (.sidep.tb) */
/* v1.125.2 (RYU 2026-12-10): 나의 순위 opens on 이번 주 (was 오늘); a learner's own pick is kept. Code.gs rankSeed_ fills past study time once */
/* v1.125.3 (RYU 2026-12-10): 나의 순위 전체 learner count = the intro count (same stats copy); Code.gs seed drops GHOST devices like stats_ */
/* v1.125.5 (RYU 2026-12-10): side panel 최근 7일 bars with minutes over each bar; 공부한 날 · 연속 · 공부한 묶음 on one line; PC ⚙ 학습 설정 sheet at 76% so it fits one screen */
/* v1.126.0 (RYU 2026-12-10 둘 다 최근 7일): 나의 순위 오늘 · 최근 7일 · 전체 — the week ranking = the same last 7 days as the right panel bars; Code.gs keeps a day map per learner */
/* v1.127.0 (RYU 2026-12-10): voice commands 중지 (full stop) + screens 문장 · 단어 · 퀴즈 · 홈 · 설정 · 찾기; command list in two groups 재생 · 화면 */
/* v1.128.0 (RYU 2026-12-10 "모두 넣어줘"): voice 빠르게/느리게 (배속), 한 번…다섯 번/무한 (반복), 뜻 (Korean meaning once), 크게/작게 (text size); list group 설정 */
const LANGS=["lo","th","rw","sw","km","bn","vi","ne","id","mn","en","es","el","zh","ja"];/* language codes; saved clips of each language: IndexedDB "audio-<code>" */
const JS="speakworld-js",STC="speakworld-static";/* STC: pictures, fonts, CSS, kept across versions (refreshed in the background) *//* versioned scripts (app.js?v=…, lang/<code>/data.js?v=…) live here, kept across versions, only the newest of each file kept */
/* RYU 2026-11-29: a language's audio/index.js is kept when that language is first used, not all of them at install (1 MB at the first start) */
const FILES=(["./","index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-32.png","icon-512.png","header.svg","header-day.svg","img/ele/main.webp","img/ele/happy.webp","img/ele/think.webp","img/ele/try.webp","img/ele/main-b.webp","img/ele/think-b.webp","intro.js","intro.css","app.css","img/qr.svg","langs.js","img/world/wide.jpg","img/world/phone.jpg"]);
/* Audio clips live in IndexedDB ("audio-<code>" per language, store "c", key = clip name, value = ArrayBuffer).
   They used to live in CacheStorage, but with 16k entries iPhone needs 10-15 s just to open CacheStorage,
   which blocked offline launches. CacheStorage now only holds the ~10 app files. */
const _db={};const ADB=c=>_db[c]||(_db[c]=new Promise((res,rej)=>{const r=indexedDB.open("audio-"+c,1);r.onupgradeneeded=()=>r.result.createObjectStore("c");r.onsuccess=()=>res(r.result);r.onerror=()=>{delete _db[c];rej(r.error)}}));
const aget=(c,k)=>ADB(c).then(db=>new Promise(res=>{const q=db.transaction("c").objectStore("c").get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)})).catch(()=>null);
const aput=(c,k,v)=>ADB(c).then(db=>new Promise(res=>{const tx=db.transaction("c","readwrite");tx.objectStore("c").put(v,k);tx.oncomplete=()=>res(true);tx.onerror=tx.onabort=()=>res(false)})).catch(()=>false);
const mp3=b=>new Response(b,{headers:{"Content-Type":"audio/mpeg","Content-Length":String(b.byteLength)}});

/* RYU 2026-11-30 (language change was slow): keep one version of each versioned script */
const keepJs=(c,url,r)=>c.put(url,r).then(()=>c.keys()).then(ks=>{const p=new URL(url).pathname;return Promise.all(ks.filter(q=>q.url!==url&&new URL(q.url).pathname===p).map(q=>c.delete(q)))});
/* the page asks for a language's pack (lang/<code>/*.js?v=<hash>) before it restarts in it ({t:"switch"}) or when a language is
   touched in the list ({t:"pre"}): the download starts at once and goes on while the page reloads; the reloaded page's request
   waits for it (PRE) instead of downloading the same file again. FAST: the next page open comes from the phone (see fetch). */
let FAST=0;const PRE={};
const pre=url=>caches.open(JS).then(c=>c.match(url).then(m=>{if(m||PRE[url])return PRE[url];
  return PRE[url]=fetch(url).then(r=>r.ok?keepJs(c,url,r):0).catch(()=>{}).then(()=>{delete PRE[url]})}));
self.addEventListener("message",e=>{const d=e.data||{};if(d.t!=="switch"&&d.t!=="pre")return;
  if(d.t==="switch")FAST=Date.now()+10000;
  const L=(Array.isArray(d.pre)?d.pre:[]).filter(x=>typeof x==="string"&&/^lang\/[a-z]{2,3}\/[a-z/]+\.js\?v=[0-9a-f]+$/.test(x)).map(x=>new URL(x,self.registration.scope).href);
  e.waitUntil(Promise.all(L.map(pre)));
  if(e.ports&&e.ports[0])e.ports[0].postMessage(1)});
/* RYU 2026-11-30 ("연결할 수 없습니다" after picking a language on the first start): Cloudflare answers index.html with a redirect to ./,
   so the copy saved at install was a "redirected" response, and a browser refuses to open a page from one. The first restart after a
   language change opens the saved page (FAST), which on a fresh install was that copy. Saved and served copies are now plain ones. */
const clean=r=>r&&r.redirected?r.blob().then(b=>new Response(b,{status:r.status,statusText:r.statusText,headers:r.headers})):r;
self.addEventListener("install",e=>{e.waitUntil(caches.open(SHELL).then(c=>Promise.all(
  FILES.map(f=>fetch(new Request(f,{cache:"reload"})).then(clean).then(r=>{if(r.ok)return c.put(f,r)}).catch(()=>{}))
  .concat(LANGS.flatMap(c=>["_gap75","_gap225","_gap450"].map(k=>fetch("lang/"+c+"/audio/"+k+".mp3",{cache:"reload"}).then(r=>r.ok?r.arrayBuffer().then(b=>aput(c,k,b)):0).catch(()=>{}))))
)).then(()=>self.skipWaiting()))});
/* v1.118.3 (RYU 2026-12-09, 말랑이 redrawn): pictures in STC are served from the saved copy first, so the old 말랑이 would stay until the
   next open. A new version drops the saved img/ele/*.webp there; the new SHELL already holds the fresh ones from install. */
const dropEle=()=>caches.open(STC).then(c=>c.keys().then(ks=>Promise.all(ks.filter(q=>/\/img\/ele\/[^/]+\.webp$/.test(new URL(q.url).pathname)).map(q=>c.delete(q))))).catch(()=>{});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("speakworld-shell-")&&k!==SHELL).map(k=>caches.delete(k)))).then(dropEle).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET")return;
  if(u.pathname.includes("/audio/p/"))return;
  if(/\/book\/[a-z]+\/[^/]+\.pdf$/.test(u.pathname)||u.pathname.endsWith("/lib/pdf-lib.min.js"))return;/* v1.235.0 교재 PDF: big and seldom used, straight from the network (the browser's own cache keeps them) *//* v3.44 bundle packs (Cloudflare copy): the app keeps them in IndexedDB itself */
  const am=/\/lang\/([a-z]+)\/audio\/[^/]+\.mp3$/.exec(u.pathname);
  if(am){const c=am[1],v=u.searchParams.get("v"),k=u.pathname.split("/").pop().slice(0,-4)+(v?"@"+v:"");
    e.respondWith(aget(c,k).then(b=>{if(b)return mp3(b);
      return fetch(e.request).then(r=>{if(r.ok){const cl=r.clone();e.waitUntil(cl.arrayBuffer().then(b=>aput(c,k,b)).catch(()=>{}))}return r})
        .catch(()=>Response.error())}));return}
  if(u.origin!==location.origin)return;
  // app.js?v=…, lang/<code>/*.js?v=…: the version in the URL never changes content, so cache first; downloaded once per version
  if(u.pathname.endsWith(".js")&&u.searchParams.has("v")){
    e.respondWith(caches.open(JS).then(c=>c.match(e.request).then(m=>m||(PRE[e.request.url]||Promise.resolve()).then(()=>c.match(e.request)).then(m=>m||fetch(e.request).then(r=>{if(r.ok){const cl=r.clone();e.waitUntil(keepJs(c,e.request.url,cl))}return r}))
      .catch(()=>c.match(e.request,{ignoreSearch:true}).then(m=>m||Response.error())))));return}
  // RYU 2026-11-29 (faster start): pictures, fonts and versioned CSS: the saved copy at once, refreshed quietly for next time
  if(e.request.mode!=="navigate"&&(/\.(woff2?|ttf|webp|jpe?g|png|svg|ico)$/.test(u.pathname)||(u.pathname.endsWith(".css")&&u.searchParams.has("v")))){
    const fresh=fetch(e.request).then(r=>{if(r.ok){const cl=r.clone();e.waitUntil(caches.open(STC).then(c=>c.put(e.request,cl)))}return r});
    e.respondWith(caches.match(e.request).then(m=>{if(m){e.waitUntil(fresh.catch(()=>{}));return m}return fresh.catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||Response.error()))}));return}
  // other app files: network first (so updates show right away), but after 5 s on a slow network (v4.32 RYU: = PhasaKAO) use the saved copy
  const key=e.request.mode==="navigate"?"index.html":e.request;
  const cached=()=>caches.open(SHELL).then(c=>c.match(key,{ignoreSearch:true}).then(m=>m||(e.request.mode==="navigate"?c.match("index.html"):null))).then(clean);
  const net=fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const cl=r.clone();e.waitUntil(caches.open(SHELL).then(c=>c.put(key,cl)))}return r});
  /* RYU 2026-11-30 (language change was slow): the restart after a language change opens the page saved on the phone at once,
     with no wait for the network (the page was fetched moments ago); the network copy is still saved for next time */
  if(e.request.mode==="navigate"&&Date.now()<FAST){FAST=0;e.waitUntil(net.catch(()=>{}));
    e.respondWith(cached().then(m=>m||net));return}
  e.respondWith(new Promise(res=>{let done=false;const go=r=>{if(!done&&r){done=true;res(r)}};
    const t=setTimeout(()=>cached().then(go),5000);
    net.then(r=>{clearTimeout(t);go(r)}).catch(()=>{clearTimeout(t);cached().then(m=>{go(m||Response.error())})})}))});
