// 사용법: node tools/validate.mjs  (풀이 문장이나 계산 엔진을 고친 뒤 꼭 실행)
import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const R = p => JSON.parse(fs.readFileSync(new URL('../' + p, import.meta.url)));
const err = [];
const T = R('data/texts.json'), site = R('site.json');
const S = require('../lib/saju.js');
for (const k of S.STEM_K.split('')) { const d = T.dm[k]; if (!d) { err.push(`dm.${k} 없음`); continue; }
  for (const f of ['name', 'image', 'text', 'love', 'work']) if (!d[f]) err.push(`dm.${k}.${f} 비어 있음`);
  for (const f of ['good', 'bad']) if (!Array.isArray(d[f]) || !d[f].length) err.push(`dm.${k}.${f} 배열 필요`); }
const GODS = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];
for (const g of GODS) { const x = T.ss[g]; if (!x) { err.push(`ss.${g} 없음`); continue; }
  for (const f of ['long', 'month', 'day']) if (!x[f]) err.push(`ss.${g}.${f} 비어 있음`);
  if (!T.spouse || !T.spouse[g]) err.push(`spouse.${g} 없음`); }
for (const e of S.ELS) for (const f of ['color', 'num', 'dir', 'season', 'many', 'none']) if (!T.el[e] || !T.el[e][f]) err.push(`el.${e}.${f} 비어 있음`);
for (const k of ['all', 'love', 'money', 'work']) if (!T.lv[k] || T.lv[k].length !== 5) err.push(`lv.${k}는 5개`);
for (const k of ['he', 'chong', 'tao', 'yong']) if (!T.day[k] || !T.day[k].length) err.push(`day.${k} 비어 있음`);
for (const g of GODS) { if (!T.cat || !T.cat[g] || !['love', 'money', 'work'].every(k => T.cat[g][k])) err.push(`cat.${g} love/money/work 필요`); if (!T.god || !T.god[g]) err.push(`god.${g} 없음`); }
for (const n of ['천을귀인', '문창귀인', '도화살', '홍염살', '역마살', '화개살', '백호살', '괴강살', '양인살', '원진살', '귀문관살', '공망', '천덕귀인', '월덕귀인']) if (!T.sinsal || !T.sinsal[n]) err.push(`sinsal.${n} 없음`);
for (const n of ['장생', '목욕', '관대', '건록', '제왕', '쇠', '병', '사', '묘', '절', '태', '양']) if (!T.unseong || !T.unseong[n]) err.push(`unseong.${n} 없음`);
for (const r of ['chong', 'he', 'hyeong', 'wonjin']) for (const k of ['year', 'month', 'day', 'hour']) if (!T.rel?.[r]?.[k]) err.push(`rel.${r}.${k} 없음`);
for (const n of ['도화', '역마', '화개', '천을귀인', '문창귀인', '백호', '관재', '겁재손재']) if (!T.year?.[n]) err.push(`year.${n} 없음`);
for (const k of ['unName', 'unShort', 'god']) for (const g of GODS) if (!T[k]?.[g]) err.push(`${k}.${g} 없음`);
for (const k of ['all', 'love', 'money', 'work']) { if (T.judge?.[k]?.length !== 5) err.push(`judge.${k}는 5개`); for (const g of ['비겁', '식상', '재성', '관성', '인성']) if (!T.todo?.[k]?.[g]) err.push(`todo.${k}.${g} 없음`); if (!T.warn?.[k]?.base) err.push(`warn.${k}.base 없음`); }
for (const k of ['he', 'gen', 'same', 'ctl']) if (!T.ghScene?.[k]) err.push(`ghScene.${k} 없음`);
if (!T.ghGuin || !T.guin?.have || !T.story?.end) err.push('귀인·이야기 문장 없음');
if (!T.gh?.dm || !T.gh?.day || !T.gh?.tti) err.push('gh 궁합 문장 없음');
// 계산 엔진 점검: 알려진 사주
const c = S.chart({ cal: 'solar', y: 1995, m: 3, d: 15, time: '14:30', gender: 'm', lon: null });
if (['hour', 'day', 'month', 'year'].map(k => c.P[k].k).join(' ') !== '계미 을사 기묘 을해') err.push('계산 엔진 결과가 달라졌어요 (1995-03-15 14:30)');
const l = S.chart({ cal: 'lunar', leap: false, y: 1995, m: 2, d: 15, time: null, gender: 'f', lon: 127 });
if (l.solar.join('-') !== '1995-3-15') err.push('음력 변환 결과가 달라졌어요');
const ss = S.sinsal(S.chart({ cal: 'solar', y: 1995, m: 3, d: 15, time: '14:30', gender: 'f', lon: 127 })).map(x => x.name).sort().join(',');
if (ss !== '공망,역마살,화개살') err.push('신살 계산 결과가 달라졌어요: ' + ss);
if (S.unseong(0, 11) !== '장생' || S.unseong(1, 2) !== '제왕') err.push('12운성 계산 오류');
if (!site.name) err.push('site.json: name 필요');
console.log(err.length ? err.join('\n') : '문제없음');
process.exit(err.length ? 1 : 0);
