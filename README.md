# SpeakWorld

한국 사람이 여러 외국어를 배우는 앱. PhasaLAO v4.52(`insoo-commits/lao-app` main ddae333)를 복사해서 시작했어요.
화면 코드는 하나이고, 언어마다 `lang/<code>/` 꾸러미 하나를 끼웁니다. 주소: speakworld.pages.dev (Cloudflare Pages).

## 파일

```
index.html  app.js  intro.js  intro.css  sw.js  manifest.webmanifest   화면 코드 (모든 언어 공용)
lang/<code>/config.js     언어 설정 window.LANG (이름, 저장 키 앞자리, 글자 범위, 음성, 음성 경로 …)
lang/<code>/data.js       학습 데이터: DATA, NDICT, 나라 안내·도움말, BLAB, SUBPIC …
lang/<code>/lang.js       그 언어에만 있는 규칙 (라오스어: ໆ 읽기 rep, 성조 표시 TN, ※ 뜻 고르기 NSENSE, 옛 묶음 번호 옮기기)
lang/<code>/audio/        mp3 낱개 + index.js (AUDIO_INDEX)
lang/lo/HANDOFF.md        라오스어 독음·성조·TTS 규칙 (라오스어 작업은 이 문서 기준)
lang/th/                  태국어 (THAI Lang v1.31에서, 2026-11-28): data.js·lang.js는 tools/th/split.js로 thai-app app.js에서 꺼냄,
                          audio/는 thai-app과 같은 mp3, header*.svg 배너, thai.woff2 글꼴. 태국 사진은 img/th/, 도움말 캡처는 img/help/th/
lang/rw/                  르완다어 (RWANDA Lang v1.33에서, 2026-11-28): data.js·lang.js는 tools/rw/split.js로 rwanda-app app.js에서 꺼냄,
                          audio/는 rwanda-app과 같은 mp3 (MMS kin 한 목소리, 남자 목소리 m_ 없음), header*.svg 배너. 르완다 사진은 img/rw/, 도움말 캡처는 img/help/rw/
lang/sw/                  스와힐리어 (SWAHILI Lang v1.32에서, 2026-11-28): data.js·lang.js는 tools/sw/split.js로 swahili-app app.js에서 꺼냄,
                          audio/는 swahili-app과 같은 mp3 (여자 Rehema, 남자 Daudi m_), header*.svg 배너. 탄자니아 사진은 img/tz/, 도움말 캡처는 img/help/sw/
lang/km/                  크메르어 (KHMER Lang v2.33에서, 2026-11-28): data.js·lang.js는 tools/km/split.js로 khmer-app app.js에서 꺼냄,
                          audio/는 khmer-app과 같은 mp3 (여자 Sreymom, 남자 Piseth m_), header*.svg 배너, khmer.woff2 글꼴(Khmer Local). 캄보디아 사진은 img/km/, 도움말 캡처는 img/help/km/
lang/bn/                  벵골어 (옛 앱 없이 SpeakWorld에서 새로 만듦, 2026-11-28): data.js는 tools/bn/build.js가 tools/bn/src/에서 만듦(손으로 고치지 않기),
                          audio/는 JeyCampus 벵골어 문장 음성(여자 Nabanita)을 이름만 바꿔 쓰고 나머지는 새로 녹음(여자 Nabanita, 남자 Pradeep m_, 한국어 SunHi k_),
                          header*.svg 배너, bengali.woff2 글꼴(Noto Sans Bengali, Bengali Local). 그림은 img/bd/(그린 그림), 도움말 캡처는 img/help/bn/
lang/vi/                  베트남어 (옛 앱 없이 SpeakWorld에서 새로 만듦, 2026-11-28): data.js는 tools/vi/build.js가 tools/vi/src/에서 만듦(손으로 고치지 않기),
                          audio/는 JeyCampus 베트남어 문장 음성(여자 HoaiMy)을 이름만 바꿔 쓰고 나머지는 새로 녹음(여자 HoaiMy, 남자 NamMinh m_, 한국어 SunHi k_),
                          대화는 말하는 사람에 따라 남녀 목소리(data.js MVS/FVS), 여섯 성조 표시(lang.js TN), header*.svg 배너,
                          font/ 글꼴(Be Vietnam Pro, Viet Local: IBM Plex Sans KR에 베트남 글자가 없음). 그림은 img/vn/(그린 그림), 도움말 캡처는 img/help/vi/
tools/book/               교재 PDF (2026-12-24): book.js가 소분류마다 책 한 권(<언어>/<소분류>.pdf)과 색인 book/<언어>.json을 만듦. .github/workflows/textbook-pdf.yml이 학습 내용이 바뀔 때
                          바뀐 책만 다시 만들어 textbooks 브랜치에 올리고 색인을 main에 커밋, cf-build.js가 cf/book/으로 받음. 앱 쪽은 app.js SW_BOOK(PDF 단추, 학습안내 05 책장), 묶음 PDF는 lib/pdf-lib.min.js로 잘라 냄
tools/cf-build.js         Cloudflare 빌드: 언어마다 묶음별 음성 꾸러미 cf/lang/<code>/audio/p/<묶음>.bin
tools/check/               화면 비교 검사: 정리 전후로 계산된 스타일·위치·사진이 한 점도 안 바뀌었는지 (snap.js → diff.js, tools/check/README.md)
tools/th/split.js         태국어 꾸러미 만들기: node tools/th/split.js ../thai-app (도움말은 라오스어판 사용법 쪽을 태국어로 바꿔 씀)
tools/rw/split.js         르완다어 꾸러미 만들기: node tools/rw/split.js ../rwanda-app (라틴 글자라 ※ 낱말 찾기 LWORDS·강조 LHL를 lang.js에 둠)
tools/sw/split.js         스와힐리어 꾸러미 만들기: node tools/sw/split.js ../swahili-app (르완다어와 같은 방식, LHL은 ku- 동사의 활용형도 찾음)
tools/km/split.js         크메르어 꾸러미 만들기: node tools/km/split.js ../khmer-app (띄어쓰기 없는 글이라 라오스·태국어처럼 app.js가 글자 규칙으로 낱말을 나눔, ៗ 읽기 rep는 lang.js)
tools/bn/                 벵골어 꾸러미: src/(p5 기초회화 … p1 발음구별, p8.html 방글라데시, titles.txt 벵골어 제목) → node tools/bn/build.js → lang/bn/data.js.
                          rd.js 한글 독음 규칙, apply.js+review.txt JeyCampus K2 초안 다듬기(→ src/p5.txt), voice.js plan/index + tts.py 음성 만들기
tools/vi/                 베트남어 꾸러미: src/(p5a~f 기초회화 … p1 발음구별, p8.html 베트남, titles.txt 베트남어 제목) → node tools/vi/build.js → lang/vi/data.js.
                          rd.js 한글 독음 규칙(북부 발음), voice.js plan <JeyCampus 폴더>/index + tts.py 음성 만들기
lang/ne/                  네팔어 (옛 앱 없이 SpeakWorld에서 새로 만듦, 2026-11-28): data.js는 tools/ne/build.js가 tools/ne/src/에서 만듦(손으로 고치지 않기),
                          audio/는 JeyCampus 네팔어 문장 음성(여자 Hemkala)을 이름만 바꿔 쓰고 나머지는 새로 녹음(여자 Hemkala, 남자 Sagar m_, 한국어 SunHi k_),
                          header*.svg 배너, devanagari.woff2 글꼴(Noto Sans Devanagari, OFL). 사진은 img/np/(위키미디어 공용, credits.json), 도움말 캡처는 img/help/ne/
tools/ne/                 네팔어 꾸러미: src/(p5a~h 기초회화 … p1 발음구별, p8.html 네팔(%%사진|설명%%), titles.txt 네팔어 제목) → node tools/ne/build.js → lang/ne/data.js.
                          rd.js 한글 독음 규칙, voice.js plan <JeyCampus 폴더>/index + tts.py 음성 만들기, skel.js 기초회화 첫 초안(JeyCampus 문장 맞추기)
lang/id/                  인도네시아어 (옛 앱 없이 SpeakWorld에서 새로 만듦, 2026-11-28): data.js는 tools/id/build.js가 tools/id/src/에서 만듦(손으로 고치지 않기),
                          audio/는 새로 녹음(여자 Gadis, 남자 Ardi m_, 한국어 SunHi k_는 다른 언어 것을 함께 씀), 대화는 말하는 사람에 따라 남녀 목소리(MVS/FVS),
                          header*.svg 배너. 사진은 img/id/(위키미디어 공용, tools/id/src/pics.txt), 도움말 캡처는 img/help/id/
tools/id/                 인도네시아어 꾸러미: src/(p5a~f 기초회화 … p1 발음구별, p8.html 인도네시아, pics.txt 사진 출처, titles.txt 제목) → node tools/id/build.js → lang/id/data.js.
                          rd.js 한글 독음 규칙(c k p t = ㅉ ㄲ ㅃ ㄸ, e는 '으'·é는 '에'(EE 사전), EXC 목록), voice.js plan/index + tools/vi/tts.py 음성 만들기
lang/mn/                  몽골어 (옛 앱 없이 SpeakWorld에서 새로 만듦, 2026-11-28): data.js는 tools/mn/build.js가 tools/mn/src/에서 만듦(손으로 고치지 않기),
                          audio/는 새로 녹음(여자 Yesui, 남자 Bataa m_, 한국어 SunHi k_), 대화는 말하는 사람에 따라 남녀 목소리(MVS/FVS),
                          header*.svg 배너(tools/mn/header.js: 초원·게르·말), font/ 키릴 글꼴(IBM Plex Sans Cyrillic, IBM Plex Sans KR에 키릴 글자가 없음),
                          lang.js는 어미가 붙은 낱말을 어간으로 찾기. 사진은 img/mn/(위키미디어 공용, tools/mn/src/pics.txt), 도움말 캡처는 img/help/mn/
tools/mn/                 몽골어 꾸러미: src/(p5a~f 기초회화 … p1 발음구별, p8.html 몽골, pics.txt 사진 출처, titles.txt 제목) → node tools/mn/build.js → lang/mn/data.js.
                          rd.js 키릴→한글 독음 규칙(긴 모음은 한 번, 끝 짧은 모음 생략, EXC 목록), voice.js plan/index + tools/vi/tts.py 음성 만들기
lang/en/                  영어 (해외봉사·여행에서 통하는 영어, 2026-12-01): data.js는 tools/en/build.js가 tools/en/src/에서 만듦(손으로 고치지 않기),
                          121묶음 668낱말 2,550문장(낱말마다 예문 3개, 실생활 예문은 tools/en/src/ex3.txt), 음성 Edge TTS en-US Ava(여)·Andrew(남) + 한국어 SunHi(tools/en/voice.js plan → tools/vi/tts.py → voice.js index),
                          독음 tools/en/rd.js(CMU 발음사전 tools/en/cmu.json → 한글, 사전에 없거나 어색한 말은 EXC), lang.js는 -s·-ed·-ing·불규칙형으로 낱말 찾기,
                          header*.svg 배너(tools/en/header.js: 열대 바다·비행기·학교), 영어권 탭(P8)은 필리핀·동아프리카·남아시아·태평양(미국·영국 아님, RYU),
                          사진은 img/en/(위키미디어 공용, tools/en/src/pics.txt), 도움말 캡처는 img/help/en/. 언어 목록에서 스페인어 바로 앞.
tools/en/                 영어 꾸러미: src/(p5a~f 기초회화 … p1 발음구별, p8.html 영어권, pics.txt, titles.txt) → node tools/en/build.js → lang/en/data.js;
                          cmu.py로 cmu.json 다시 만들기(pip install cmudict).
lang/es/                  스페인어(중미) (옛 앱 없이 SpeakWorld에서 새로 만듦, 2026-11-30): data.js는 tools/es/build.js가 tools/es/src/에서 만듦(손으로 고치지 않기),
                          RYU: 스페인이 아니라 과테말라·엘살바도르·니카라과 등 중미 기준(usted, vos, Con gusto, ¿Me regala…?, 케찰·코르도바·달러).
                          음성 Edge TTS es-GT Marta(여)·Andrés(남) + 한국어 SunHi(tools/es/voice.js plan → tools/vi/tts.py → voice.js index),
                          독음 tools/es/rd.js(중미 소리: c·z = ㅅ, ll·y = 이), lang.js는 어간·강세 무시로 낱말 찾기, header*.svg 배너(tools/es/header.js: 화산·호수·안티구아 아치),
                          사진은 img/es/(위키미디어 공용, tools/es/src/pics.txt), 도움말 캡처는 img/help/es/. 언어 목록 맨 끝(아메리카 첫 언어).
tools/es/                 스페인어 꾸러미: src/(p5a~f 기초회화 … p1 발음구별, p8.html 중미, pics.txt 사진 출처, titles.txt 제목) → node tools/es/build.js → lang/es/data.js.
lang/el/                  그리스어 (그리스·키프로스 여행·봉사, 2026-12-03, 13번째 언어): data.js는 tools/el/build.js가 tools/el/src/에서 만듦(손으로 고치지 않기),
                          음성 Edge TTS el-GR Athina(여)·Nestoras(남) + 한국어 SunHi(tools/el/voice.js plan → tools/vi/tts.py → voice.js index),
                          독음 tools/el/rd.js(κ τ π = ㄲ ㄸ ㅃ, θ ㅆ, δ ㄷ, αι 에, ει οι η υ 이, ου 우, μπ ντ γκ), lang.js는 어간·강세 무시로 낱말 찾기,
                          글꼴 lang/el/font/greek.woff2("Greek Local", IBM Plex Sans Greek), header*.svg 배너(tools/el/header.js: 신전·에게해·키클라데스 마을),
                          사진은 img/el/(위키미디어 공용, tools/el/src/pics.txt), 도움말 캡처는 img/help/el/. 언어 목록 맨 끝(유럽 첫 언어).
tools/el/                 그리스어 꾸러미: src/(p5a~g 기초회화 … p1 발음구별, p8.html 그리스, pics.txt, titles-*.txt 제목, comp-*.txt 낱말 나누기, irr-*.json 불규칙 꼴)
                          → node tools/el/build.js → lang/el/data.js. 파일 하나 점검: node tools/el/lint.js tools/el/src/p5a.txt (예문 3개, 소개 2줄 길이, 팁 3개 이하).
lang/zh/                  중국어 (중국 본토 표준 중국어·간체자, 여행·봉사, 2026-12-16, 14번째 언어): data.js는 tools/zh/build.js가 tools/zh/src/에서 만듦(손으로 고치지 않기),
                          읽기 줄 = 병음(성조 표시) · 한글 독음 (RYU 선택). 음성 Edge TTS zh-CN Xiaoxiao(여)·Yunxi(남) + 한국어 SunHi(tools/zh/voice.js plan → tools/vi/tts.py → voice.js index),
                          글꼴 lang/zh/font/sc.woff2("SC Local", Noto Sans SC를 이 꾸러미 글자만 남김: python3 tools/zh/font.py <NotoSansSC-VF.otf>, 새 글자 쓰면 다시),
                          header*.svg 배너(tools/zh/header.js: 만리장성·정자·구이린), 사진 img/zh/(tools/zh/src/pics.txt), 도움말 캡처 img/help/zh/. 언어 목록 맨 끝.
tools/zh/                 중국어 꾸러미: src/(p5a~g 기초회화, p6 병음·성조·한자, p7 … p1, p8.html 중국, titles.txt 중국어 제목, pics.txt, pyfix.txt 병음 고침, py.json 병음 캐시)
                          → node tools/zh/build.js → lang/zh/data.js. 새 문장의 병음: build가 /tmp/zh-need.json을 쓰면 node tools/zh/py.js(npm pinyin-pro + jieba 필요, 파일 머리말) 후 다시 build.
                          병음 고침: src/pyfix.txt (낱말 | pin1 yin0, ~문맥 | 성조만, -낱말 = 끊기). 파일 점검: node tools/zh/lint.js tools/zh/src/p5a.txt.
lang/ja/                  일본어 (です·ます 공손한 말, 여행·봉사, 2026-12-23, 15번째 언어): data.js는 tools/ja/build.js가 tools/ja/src/에서 만듦(손으로 고치지 않기),
                          읽기 줄 = 한자가 있으면 かな(문절 띄어쓰기) · 한글 독음, 한자가 없으면 한글 독음만. 음성 Edge TTS ja-JP Nanami(여)·Keita(남) + 한국어 SunHi
                          (tools/ja/voice.js plan → tools/vi/tts.py → voice.js index; 혼자 있으면 다르게 읽히는 한자 낱말은 voice.js KANA·LONE·WHOLE에서 かな로 읽힘),
                          글꼴 lang/ja/font/jp.woff2("JP Local", Noto Sans JP를 이 꾸러미 글자만 남김: python3 tools/ja/font.py <NotoSansJP-VF.otf>, 새 글자 쓰면 다시),
                          header*.svg 배너(tools/ja/header.js: 후지산·오층탑·도리이·벚꽃), 사진 img/ja/(tools/ja/src/pics.txt), 도움말 캡처 img/help/ja/. 언어 목록 맨 끝.
                          낱말이 붙어 있고 끝이 바뀌므로(食べる → 食べました) ※ 단어 풀이 자리와 표제어 강조 자리는 빌드 때 정해 data.js의 JNOTE·JHL에 담고 lang.js가 읽음.
tools/ja/                 일본어 꾸러미: src/(p5a~g 기초회화, p6 히라가나·가타카나·소리 규칙·한자, p7 … p1, p8.html 일본, titles.txt 일본어 제목, pics.txt, comp-1.txt 낱말 나누기,
                          extra.txt ※ 풀이용 낱말, yomifix.txt 읽기 고침, yomi.json 읽기 캐시) → node tools/ja/build.js → lang/ja/data.js.
                          새 문장의 읽기: build가 /tmp/ja-need.json을 쓰면 python3 tools/ja/yomi.py(pip fugashi unidic-lite 필요) 후 다시 build. rd.js = かな → 한글 독음
                          (k t = ㅋ ㅌ, つ 츠, 긴소리 "-", っ = ㅅ, ん은 낱말 안에서만 ㅇ·ㅁ, 조사 は 와 · へ 에 · を 오), match.js = 활용한 낱말 찾기. 파일 점검: node tools/ja/lint.js tools/ja/src/p5a.txt.
tools/lo/                 라오스어 작업 자료(tools/lo/source: 독음 규칙 원본 등), lord.js(라오 글 → 한글 독음), add/(필수 표현 묶음), amgi/ (PhasaLAO는 2026-12-16 이후 SpeakWorld로 넘기는 주소만 남음)
tools/core/               공용 부품 사본 (kor-app src/core에서 가져옴, 이 앱에서는 따로 고침)
```

- `langs.js`가 언어 목록과 언어 고르기 카드(인트로 C안, 2026-11-28)을 가짐: 언어 고르기는 인트로 첫 화면의 "배울 언어 고르기" 카드(intro.js)에서 하고, 다음부터는 마지막 언어로 바로 열림. 주소 `#lo/1-01-01`처럼 언어가 붙은 링크는 그 언어로 열림. 맨 위 SpeakWorld 알약과 인트로의 언어 알약 = 언어 바꾸기.
- 페이지는 `index.html`이 언어를 정하고 `config.js → audio/index.js → data.js → lang.js → app.js → intro.js` 순서로 불러요.
  다섯 파일은 일반 `<script>`라서 `data.js`의 `const DATA` 같은 이름을 `app.js`가 그대로 씁니다.
- 언어 추가 = `lang/<code>/` 폴더 + `langs.js`의 `LANGS` 한 줄(`ready:1`, 제목 title·검색 안내 ph·배너 폴더 hd·글꼴 fl) + `sw.js`의 `LANGS=["lo", …]`. 언어가 9개 이상이면 언어 카드에 찾기 칸이 생김.
- 언어마다 다른 화면 값은 `lang/<code>/config.js`에: 글자 범위(chars, nostart, marks, lead), 카드 앞 독음(frontRd), 색 견본 묶음(swatchB), 포스터, 도움말 캡처 폴더, 아기 코끼리 소개 글, 인트로 글·메뉴·사진(intro). 남녀 목소리 문장 목록(MVS/FVS), 성조 표시(TN), 옛 묶음 번호 옮기기(LMIGRATE)는 `lang.js`.
- 라틴 글자 언어(르완다어·스와힐리어): config `wrap:false`(외국어 글 표시 안 함), lang.js `LWORDS`(※ 낱말 찾기)·`LHL`(예문 속 단어 강조)가 있으면 app.js가 라오스·태국어 규칙 대신 씀. 성조 표(TN)가 없으면 성조 표시도 없음.
- 도움말 탭 묶음 번호는 언어마다 다름(라오스어·스와힐리어 10-, 태국어·르완다어·벵골어 9-, 크메르어 7-). app.js는 PH 탭의 첫 묶음에서 번호를 읽음(`HP`), 도움말 소분류 번호([10-01])도 이 번호를 따름.
- 저장 키 앞자리(`lao-`, `tha-`, `khm-`, `rw-`, `sw-`, `bn-`)는 옛 앱과 같게 둡니다: 옛 주소 넘겨 주기 때 진도가 그대로 맞아요.
- `<html>`에 `L-<code>` 클래스가 붙음(index.html): 한 언어에만 쓰는 CSS(크메르어 줄 높이)는 `html.L-km …`로.
- 음성은 기기의 IndexedDB `audio-<code>`에 언어별로 저장됩니다.
- 익명 통계: 모든 언어가 SpeakWorld 시트 하나(`LANG.stats`)로 보내고, 묶음 번호 앞에 언어 표시(`sw:1-01-01`).

## 배포

`claude/...` 브랜치 → PR → main merge. 배포마다 버전을 올립니다: index.html 날짜+버전, `?v=`(app.js·intro·lang 파일 공용 `VQ`, intro.css), sw.js `SHELL`.
Cloudflare Pages: Build command `node tools/cf-build.js`, Build output `cf`, 브랜치 main.
