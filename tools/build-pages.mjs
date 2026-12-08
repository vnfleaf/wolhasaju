// 검색엔진용 60일주 페이지(ilju/*.html)와 sitemap.xml, robots.txt를 만들어요.
// 사용법: node tools/build-pages.mjs  (data/texts.json을 고친 뒤 실행)
import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const root = new URL('../', import.meta.url);
const R = p => JSON.parse(fs.readFileSync(new URL(p, root)));
const T = R('data/texts.json'), site = R('site.json');
const S = require('../lib/saju.js');
const BASE = (site.url || '').replace(/\/?$/, '/'), NAME = site.name || '월하 사주';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const MAIN = '癸己甲乙戊丙丁己庚辛戊壬';
const jong = w => { const c = String(w).slice(-1).charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 > 0 };
const J = (w, a, b) => w + (jong(w) ? a : b);
const CSS = `:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#16121f;color:#f1e8d8;font:16px/1.75 "Gowun Dodum",system-ui,sans-serif;word-break:keep-all}a{color:#d8b35c}
.w{max-width:780px;margin:0 auto;padding:24px 18px 48px}h1,h2{font-family:"Gowun Batang",serif;line-height:1.3}h1{font-size:clamp(28px,5vw,40px);margin:12px 0 4px}h2{font-size:21px;color:#d8b35c;margin:26px 0 6px}
.gz{display:flex;gap:10px;margin:14px 0}.gz span{width:70px;text-align:center;border-radius:12px;font:700 36px "Gowun Batang";color:#16121f;padding:4px 0}.gz small{display:block;font:700 13px "Gowun Dodum"}
.tags span{display:inline-block;border:1px solid #3a2e45;border-radius:999px;padding:2px 10px;margin:2px;font-size:14px}.cta{display:inline-block;background:#d8b35c;color:#16121f;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:12px;margin-top:18px}
.list a{display:inline-block;margin:3px 8px 3px 0}footer{color:#b2a7b8;font-size:14px;margin-top:30px;border-top:1px solid #3a2e45;padding-top:14px}`;
const COL = { 목: '#5fa36c', 화: '#d9634f', 토: '#c9a04a', 금: '#cfc8bd', 수: '#4f86c0' };
const head = (title, desc, url) => `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}">
<meta property="og:type" content="article"><meta property="og:site_name" content="${esc(NAME)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${BASE}img/og-image.png"><meta property="og:locale" content="ko_KR">
<link rel="icon" href="../img/favicon.svg" type="image/svg+xml"><link href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@700&family=Gowun+Dodum&display=swap" rel="stylesheet"><style>${CSS}</style></head><body><div class="w">`;
const foot = `<footer>${esc(NAME)}의 풀이는 명리학을 바탕으로 한 재미용 해석이에요.</footer></div></body></html>`;
fs.mkdirSync(new URL('ilju/', root), { recursive: true });
const all = [];
for (let i = 0; i < 60; i++) {
  const s = i % 10, b = i % 12, k = S.STEM_K[s] + S.BR_K[b], han = S.STEM[s] + S.BR[b];
  const dm = T.dm[S.STEM_K[s]], sg = S.tenGod(s, S.STEM.indexOf(MAIN[b])), se = S.STEM_EL[s], be = S.BR_EL[b];
  const url = `${BASE}ilju/${encodeURIComponent(k)}.html`; all.push([k, url]);
  const title = `${k}일주(${han}日柱) 성격·연애·배우자 풀이 | ${NAME}`;
  const desc = `${k}일주 뜻과 성격, 연애 스타일, 배우자 자리 풀이. ${dm.name}(${dm.image})${jong(dm.image)?'이':'가'} ${S.BR_K[b]}(${S.ANIMALS[b]}) 위에 앉은 일주예요.`;
  fs.writeFileSync(new URL(`ilju/${k}.html`, root), head(title, desc, url) + `<p><a href="../">← ${esc(NAME)}</a> · <a href="./">60일주 모아 보기</a></p>
<h1>${k}일주 (${han})</h1><p style="color:#b2a7b8;margin:0">${esc(dm.name)} · ${esc(J(dm.image,'이','가'))} ${S.BR_K[b]}${'('+S.ANIMALS[b]+')'} 위에 앉은 모습이에요.</p>
<div class="gz"><span style="background:${COL[se]}">${S.STEM[s]}<small>${S.STEM_K[s]} · ${se}</small></span><span style="background:${COL[be]}">${S.BR[b]}<small>${S.BR_K[b]} · ${be}</small></span></div>
<h2>타고난 성격</h2><p>${esc(dm.text)}</p><p class="tags"><b style="color:#d8b35c">강점</b> ${dm.good.map(x => `<span>${esc(x)}</span>`).join('')} <b style="color:#e9a2ae">조심할 점</b> ${dm.bad.map(x => `<span>${esc(x)}</span>`).join('')}</p>
<h2>연애와 배우자 자리</h2><p>${esc(dm.love)}</p><p>${k}일주는 배우자 자리(일지)에 ${esc(J(sg,'이','가'))} 앉아 있어요. ${esc(T.spouse[sg])}</p>
<h2>일과 진로</h2><p>${esc(dm.work)}</p>
<p style="color:#b2a7b8">일주는 사주 여덟 글자 중 하나일 뿐이에요. 같은 ${k}일주라도 태어난 해·달·시에 따라 풀이가 달라져요.</p>
<a class="cta" href="../">내 사주 전체 풀이 보기</a>` + foot);
}
fs.writeFileSync(new URL('ilju/index.html', root), head(`60일주 성격·연애 풀이 모음 | ${NAME}`, '갑자일주부터 계해일주까지 60일주의 성격, 연애, 배우자 자리 풀이.', `${BASE}ilju/`) +
  `<p><a href="../">← ${esc(NAME)}</a></p><h1>60일주 풀이 모음</h1><p>태어난 날의 간지(일주)로 보는 성격과 연애 풀이예요. 내 일주를 모르면 <a href="../">사주 풀이</a>에서 바로 확인할 수 있어요.</p>` +
  S.STEM_K.split('').map(st => `<h2>${st}일주</h2><p class="list">${all.filter(([k]) => k[0] === st).map(([k]) => `<a href="${encodeURIComponent(k)}.html">${k}일주</a>`).join('')}</p>`).join('') + foot);
const today = new Date().toISOString().slice(0, 10);
const urls = [[BASE, '1.0'], [`${BASE}ilju/`, '0.8'], ...all.map(([, u]) => [u, '0.6'])];
fs.writeFileSync(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, p]) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod><priority>${p}</priority></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(new URL('robots.txt', root), `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
console.log(`일주 페이지 ${all.length}개, sitemap 주소 ${urls.length}개를 만들었어요.`);
