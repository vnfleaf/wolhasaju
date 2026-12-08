# 월하 사주 — AI 관리 안내

정적 사이트예요. 빌드 과정 없이 파일을 고치면 바로 반영돼요. 자매 사이트: 월하 타로(vnfleaf/moontarot).

## 구조
- index.html: 운세 고르기(#home) → 입력(#in-<운세>) → 결과(#r-<운세>). 운세 id: chart(정통 사주풀이), daeun(인생 대운), year(신년운세), m-love·m-money·m-work·m-all(이번 달 분야별), day(일별 운세: 달력에서 날짜를 골라 아래에 풀이), gh(궁합). 운세 목록은 index.html의 PRODS.
- 운세는 하나씩 들어가서 보고 '다른 운세 보러 가기'로 고르는 화면에 돌아와요. 결과 화면 위에 다른 운세 바로가기를 다시 넣지 마세요.
- 귀인은 띠가 아니라 신살(천을귀인·문창귀인·천덕귀인·월덕귀인)로만 풀어요.
- 모든 결과는 같은 틀을 따라요: 도입(hook: '○○운이 들어왔어요') → 근거 → 좋은 점·조심할 것 → 귀인 → 한 줄 결론과 할 일(endBox).
- lib/lunar.min.js: 만세력 계산 라이브러리 lunar-javascript 1.7.8 (MIT, lib/LICENSE-lunar.txt). 직접 고치지 마세요.
- lib/saju.js: 계산 엔진. 진태양시·한국 서머타임 보정(Intl Asia/Seoul), 원국, 십신, 오행, 신강·신약, 용신(간단 계산), 대운, 세운·월운·일진 점수(luck), 12운성(unseong), 신살(sinsal), 지지 관계(rels, hits), 들어오는 살(incoming), 삼재(samjae), 신년 상세(yearDetail), 궁합(compat, compat2: 항목별 점수·서로 귀인), 귀인 띠(guin), 대운 안 연도별(daeunYears)
- data/texts.json: 풀이 문장. dm(일간 10), ss(십신 10: kw, long=대운·세운, month, day), cat(십신별 love/money/work), god(원국 십신 설명), group(비겁·식상·재성·관성·인성 많음/없음), spouse(일지 십신별 배우자 자리), spouseStar, sinsal(신살 12종), unseong(12운성), pos·rel·relName(원국 자리별 충·합·형·원진), year(삼재·들어오는 살·관재·손재), gh(궁합), unName·unShort(십신을 '○○운'으로 부르는 이름과 한 문장), judge(분야별 1~5점 판정), todo(분야×십신 그룹 할 일), warn(분야별 조심할 것), sinsalShort, guin(귀인 이야기), ghScene·ghGuin·ghSub(궁합 장면·귀인·항목), story(사주 이야기), el(오행 5), day(합·충·도화·용신 문장), lv(1~5점 짧은 문장)
- 문장 원본 스크립트는 저장소 밖(작업 폴더)의 gen_texts.py, gen_texts2.py, gen_texts3.py예요. 저장소에서는 data/texts.json을 직접 고치면 돼요.
- site.json: 사이트 이름, 주소(url), 자매 사이트, 광고 코드(head, home, result). 비어 있으면 광고 칸은 숨겨져요.
- ilju/*.html, sitemap.xml, robots.txt: `node tools/build-pages.mjs`가 만들어요. 직접 고치지 마세요.
- tools/validate.mjs: 문장 빠짐과 계산 결과를 검사해요.

## 규칙
- 풀이 문장은 해요체, 짧고 다정하게. 이모지 금지. 숫자는 아라비아 숫자.
- 문장을 고친 뒤 `node tools/validate.mjs`로 "문제없음"을 확인하고, `node tools/build-pages.mjs`를 다시 실행하세요.
- 23시 이후 출생은 다음 날 일주로 봐요(setSect(1)). 바꾸면 기존 사용자 결과가 달라지니 함부로 바꾸지 마세요.
- 점수 경계값 TH(lib/saju.js)는 보통이 가장 많고 5점이 드물게 나오도록 맞춘 값이에요.
- localStorage 키 wolha-saju-profiles-v1은 유지하세요. 생년월일은 주소(URL)에 넣지 마세요(개인정보).
- 재미용이라는 하단 안내 문구와 lunar-javascript 출처 문구는 지우지 마세요.
- 건강, 수명, 사고, 질병을 예언하는 문장은 쓰지 마세요.
- .nojekyll은 지우지 마세요.
