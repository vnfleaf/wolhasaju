/* 월하 사주 계산 엔진. lunar.min.js(Solar, Lunar)가 먼저 불려 있어야 해요.
   브라우저에서는 window.Saju, node에서는 module.exports */
(function (root) {
  const L = typeof Solar !== 'undefined' ? { Solar, Lunar } : require('lunar-javascript');
  const STEM = '甲乙丙丁戊己庚辛壬癸', BR = '子丑寅卯辰巳午未申酉戌亥';
  const STEM_K = '갑을병정무기경신임계', BR_K = '자축인묘진사오미신유술해';
  const STEM_EL = ['목', '목', '화', '화', '토', '토', '금', '금', '수', '수'];
  const BR_EL = ['수', '토', '목', '목', '토', '화', '화', '토', '금', '금', '토', '수'];
  const BR_MAIN = '癸己甲乙戊丙丁己庚辛戊壬'; // 지지 본기
  const ELS = ['목', '화', '토', '금', '수'];
  const gen = e => ELS[(ELS.indexOf(e) + 1) % 5];      // e가 낳는 것
  const ctl = e => ELS[(ELS.indexOf(e) + 2) % 5];      // e가 이기는 것
  const BR_ANIMAL = '쥐소호랑이토끼용뱀말양원숭이닭개돼지';
  const ANIMALS = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  const HE = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 }; // 육합
  const CHONG = b => (b + 6) % 12;                                                          // 육충
  const TAO = { 8: 9, 0: 9, 4: 9, 2: 3, 6: 3, 10: 3, 5: 6, 9: 6, 1: 6, 11: 0, 3: 0, 7: 0 }; // 도화

  // 십신: 일간 d(0~9) 기준으로 다른 천간 s(0~9)
  function tenGod(d, s) {
    const de = STEM_EL[d], se = STEM_EL[s], same = d % 2 === s % 2;
    if (se === de) return same ? '비견' : '겁재';
    if (se === gen(de)) return same ? '식신' : '상관';
    if (se === ctl(de)) return same ? '편재' : '정재';
    if (de === ctl(se)) return same ? '편관' : '정관';
    return same ? '편인' : '정인';
  }
  const GROUP = { 비견: '비겁', 겁재: '비겁', 식신: '식상', 상관: '식상', 편재: '재성', 정재: '재성', 편관: '관성', 정관: '관성', 편인: '인성', 정인: '인성' };
  const pillar = gz => { const s = STEM.indexOf(gz[0]), b = BR.indexOf(gz[1]); return { s, b, gz, k: STEM_K[s] + BR_K[b], se: STEM_EL[s], be: BR_EL[b] }; };

  // 한국 시계 시각(역사적 표준시·서머타임 포함)을 UTC 밀리초로
  function seoulToUTC(y, m, d, h, mi) {
    let t = Date.UTC(y, m - 1, d, h, mi) - 9 * 3600e3;
    for (let i = 0; i < 3; i++) {
      const p = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(t));
      const g = k => +p.find(x => x.type === k).value;
      const shown = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'));
      t += Date.UTC(y, m - 1, d, h, mi) - shown;
    }
    return t;
  }
  // 경도 lon의 평균 태양시(진태양시에 가까운 값)
  function solarTime(utc, lon) { const t = new Date(utc + lon * 4 * 60e3); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), t.getUTCHours(), t.getUTCMinutes()]; }

  /* input: {cal:'solar'|'lunar', leap, y,m,d, time:'HH:MM'|null, gender:'m'|'f', lon:number|null} */
  function chart(input) {
    let { y, m, d } = input;
    if (input.cal === 'lunar') { const s = L.Lunar.fromYmd(y, input.leap ? -m : m, d).getSolar(); y = s.getYear(); m = s.getMonth(); d = s.getDay(); }
    const known = !!input.time;
    let hh = 12, mm = 0;
    if (known) [hh, mm] = input.time.split(':').map(Number);
    let Y = y, M = m, D = d, H = hh, MI = mm, corr = 0;
    if (known && input.lon) { const utc = seoulToUTC(y, m, d, hh, mm); [Y, M, D, H, MI] = solarTime(utc, input.lon); corr = Math.round((Date.UTC(Y, M - 1, D, H, MI) - Date.UTC(y, m - 1, d, hh, mm)) / 60e3); }
    const solar = L.Solar.fromYmdHms(Y, M, D, H, MI, 0), lunar = solar.getLunar(), ec = lunar.getEightChar();
    ec.setSect(1); // 23시부터 다음 날 일주(조자시)
    const P = { year: pillar(ec.getYear()), month: pillar(ec.getMonth()), day: pillar(ec.getDay()), hour: known ? pillar(ec.getTime()) : null };
    const dm = P.day.s;
    const order = ['hour', 'day', 'month', 'year'];
    for (const k of order) { const p = P[k]; if (!p) continue; p.sg = k === 'day' ? '일간' : tenGod(dm, p.s); p.bg = tenGod(dm, STEM.indexOf(BR_MAIN[p.b])); }
    // 오행 분포
    const cnt = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
    for (const k of order) { const p = P[k]; if (!p) continue; cnt[p.se]++; cnt[p.be]++; }
    // 신강·신약 (간단 계산)
    const de = STEM_EL[dm], mother = ELS[(ELS.indexOf(de) + 4) % 5];
    let sup = 0, tot = 0;
    const W = { year: [1, 1], month: [1, 3], day: [0, 1.5], hour: [1, 1] };
    for (const k of order) { const p = P[k]; if (!p) continue; const [ws, wb] = W[k];
      if (ws) { tot += ws; if (p.se === de || p.se === mother) sup += ws; }
      tot += wb; if (p.be === de || p.be === mother) sup += wb; }
    const ratio = sup / tot, strong = ratio >= 0.5;
    const cands = strong ? [gen(de), ctl(de), ELS[(ELS.indexOf(de) + 3) % 5]] : [mother, de];
    const yong = cands.slice().sort((a, b) => cnt[a] - cnt[b])[0];
    // 대운
    const yun = ec.getYun(input.gender === 'm' ? 1 : 0);
    const daeun = yun.getDaYun(11).slice(1).map(x => { const p = pillar(x.getGanZhi()); return { ...p, age: x.getStartAge(), year: x.getStartYear(), sg: tenGod(dm, p.s), bg: tenGod(dm, STEM.indexOf(BR_MAIN[p.b])) }; });
    return { input, solar: [y, m, d], used: [Y, M, D, H, MI], corr, known, P, dm, dmK: STEM_K[dm], de, cnt, ratio, strong, yong,
      animal: ANIMALS[P.year.b], lunarText: `${lunar.getYear()}년 ${lunar.getMonth() < 0 ? '윤' : ''}${Math.abs(lunar.getMonth())}월 ${lunar.getDay()}일`,
      daeunStart: { y: yun.getStartYear(), m: yun.getStartMonth() }, daeun };
  }

  // 특정 날짜(양력)의 일진과 점수
  function dayInfo(c, y, m, d) {
    const lu = L.Solar.fromYmd(y, m, d).getLunar();
    const p = pillar(lu.getDayInGanZhi());
    return luck(c, p, 'day');
  }
  function monthPillar(y, m) { return pillar(L.Solar.fromYmd(y, m, 15).getLunar().getMonthInGanZhiExact()); }
  function yearPillar(y) { return pillar(L.Solar.fromYmd(y, 6, 1).getLunar().getYearInGanZhiByLiChun()); }

  // 들어오는 기운 p(간지)가 원국 c에 주는 영향
  let TH = { all: [-0.6, -0.1, 1.3, 2.2], love: [-0.9, -0.1, 1.1, 1.95], money: [-0.95, -0.1, 0.7, 1.9], work: [-0.9, -0.1, 0.8, 1.5] };
  function luck(c, p, kind) {
    const sg = tenGod(c.dm, p.s), bg = tenGod(c.dm, STEM.indexOf(BR_MAIN[p.b])), grp = GROUP[sg];
    const good = c.strong ? ['식상', '재성', '관성'] : ['인성', '비겁'];
    let all = good.includes(grp) ? 1 : -0.5;
    if (sg[0] === '정' || sg === '식신') all += 0.3;
    if (p.se === c.yong) all += 0.8; if (p.be === c.yong) all += 0.5;
    const db = c.P.day.b, he = HE[db] === p.b, chong = CHONG(db) === p.b;
    const tao = TAO[c.P.year.b] === p.b || TAO[db] === p.b;
    if (he) all += 0.7; if (chong) all -= 1;
    const loveG = c.input.gender === 'm' ? '재성' : '관성';
    let love = 0; if (grp === loveG) love += 1.6; if (grp === '식상') love += 0.8; if (sg === '겁재') love -= 0.8;
    if (he) love += 1.2; if (chong) love -= 1.4; if (tao) love += 1.2;
    let money = 0; if (grp === '재성') money += 1.6; if (sg === '식신') money += 0.8; if (grp === '비겁') money -= 0.9; if (chong) money -= 0.5; if (p.se === c.yong) money += 0.4;
    let work = 0; if (sg === '정관') work += 1.6; if (sg === '편관') work += 0.6; if (grp === '인성') work += 0.9; if (sg === '상관') work -= 0.8; if (chong) work -= 0.6; if (he) work += 0.4;
    // 1년치 분포가 대략 보통(3점)이 가장 많고 5점은 드물게 나오도록 맞춘 경계값 (30명×1년 표본으로 조정)
    const lv = (v, t) => 1 + t.filter(x => v >= x).length;
    return { p, sg, bg, grp, he, chong, tao, raw: { all, love, money, work },
      all: lv(all, TH.all), love: lv(love, TH.love), money: lv(money, TH.money), work: lv(work, TH.work) };
  }

  // ===== 2판: 12운성, 지지 관계, 신살, 삼재, 연간 흐름, 궁합 =====
  const US = ['장생', '목욕', '관대', '건록', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'];
  const US_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3]; // 갑~계의 장생 지지
  function unseong(s, b) { const st = US_START[s], fwd = s % 2 === 0; return US[((fwd ? b - st : st - b) % 12 + 12) % 12]; }
  const WONJIN = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 9, 9: 2, 3: 8, 8: 3, 4: 11, 11: 4, 5: 10, 10: 5 };
  const GWIMUN = { 0: 9, 9: 0, 1: 6, 6: 1, 2: 7, 7: 2, 3: 8, 8: 3, 4: 11, 11: 4, 5: 10, 10: 5 };
  const HY = [[2, 5], [5, 8], [8, 2], [1, 10], [10, 7], [7, 1], [0, 3], [3, 0]];
  const SELF_HY = [4, 6, 9, 11];
  const GRP = b => [8, 0, 4].includes(b) ? 0 : [2, 6, 10].includes(b) ? 1 : [5, 9, 1].includes(b) ? 2 : 3; // 수국 화국 금국 목국
  const DOHWA = [9, 3, 6, 0], YEOKMA = [2, 8, 11, 5], HWAGAE = [4, 10, 1, 7];
  function rels(a, b) { // 지지 a와 b 사이 관계들
    const r = [];
    if (HE[a] === b) r.push('he');
    if (CHONG(a) === b) r.push('chong');
    if (HY.some(([x, y]) => x === a && y === b || x === b && y === a) || (a === b && SELF_HY.includes(a))) r.push('hyeong');
    if (WONJIN[a] === b) r.push('wonjin');
    return r;
  }
  const samhe = (a, b) => a !== b && GRP(a) === GRP(b);
  const CHEONEUL = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [2, 6], [3, 5], [3, 5]];
  const MUNCHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
  const HONGYEOM = [6, 6, 2, 7, 4, 4, 10, 9, 0, 8];
  const YANGIN = { 0: 3, 2: 6, 4: 6, 6: 9, 8: 0 };
  const BAEKHO = ['甲辰', '乙未', '丙戌', '丁丑', '戊辰', '壬戌', '癸丑'];
  const GOEGANG = ['庚辰', '庚戌', '壬辰', '壬戌', '戊戌'];
  const KEYS = ['hour', 'day', 'month', 'year'];
  // 천덕귀인: 월지 子~亥 기준 대상 (천간이면 's', 지지면 'b')
  const CHEONDEOK = [['b', 5], ['s', 6], ['s', 3], ['b', 8], ['s', 8], ['s', 7], ['b', 11], ['s', 0], ['s', 9], ['b', 2], ['s', 2], ['s', 1]];
  const WOLDEOK = [8, 6, 2, 0, 8, 6, 2, 0, 8, 6, 2, 0]; // 월지 子~亥 → 월덕 천간 (申子辰 壬, 寅午戌 丙, 亥卯未 甲, 巳酉丑 庚)
  const deokHit = (mb, p) => { const [t, v] = CHEONDEOK[mb]; return t === 's' ? p.s === v : p.b === v; };
  function kongmang(p) { return [(p.b - p.s + 10 + 12) % 12, (p.b - p.s + 11 + 12) % 12]; }
  function sinsal(c) {
    const out = [], add = (name, where) => { const f = out.find(x => x.name === name); if (f) { if (!f.where.includes(where)) f.where.push(where); } else out.push({ name, where: [where] }); };
    const P = c.P, dm = c.dm, keys = KEYS.filter(k => P[k]);
    const gy = GRP(P.year.b), gd = GRP(P.day.b);
    for (const k of keys) { const b = P[k].b;
      if (CHEONEUL[dm].includes(b)) add('천을귀인', k);
      if (MUNCHANG[dm] === b) add('문창귀인', k);
      if ((k !== 'year' && DOHWA[gy] === b) || (k !== 'day' && DOHWA[gd] === b)) add('도화살', k);
      if (HONGYEOM[dm] === b) add('홍염살', k);
      if ((k !== 'year' && YEOKMA[gy] === b) || (k !== 'day' && YEOKMA[gd] === b)) add('역마살', k);
      if ((k !== 'year' && HWAGAE[gy] === b) || (k !== 'day' && HWAGAE[gd] === b)) add('화개살', k);
      if (YANGIN[dm] === b) add('양인살', k);
      if (BAEKHO.includes(P[k].gz)) add('백호살', k);
      if (GOEGANG.includes(P[k].gz) && k === 'day') add('괴강살', k);
    }
    for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
      const a = P[keys[i]].b, b = P[keys[j]].b;
      if (WONJIN[a] === b) { add('원진살', keys[i]); add('원진살', keys[j]); }
      if (GWIMUN[a] === b) { add('귀문관살', keys[i]); add('귀문관살', keys[j]); }
    }
    for (const k of keys) { if (deokHit(P.month.b, P[k]) && k !== 'month') add('천덕귀인', k); if (WOLDEOK[P.month.b] === P[k].s && k !== 'month') add('월덕귀인', k); }
    const km = kongmang(P.day);
    for (const k of keys) if (k !== 'day' && km.includes(P[k].b)) add('공망', k);
    return out;
  }
  // 들어오는 지지 b가 원국 각 기둥과 맺는 관계
  function hits(c, b) { const r = []; for (const k of KEYS) { const p = c.P[k]; if (!p) continue; for (const x of rels(b, p.b)) r.push({ k, x }); } return r; }
  // 들어오는 기운에 붙는 신살
  function incoming(c, p) {
    const r = [], gy = GRP(c.P.year.b), gd = GRP(c.P.day.b);
    if (DOHWA[gy] === p.b || DOHWA[gd] === p.b) r.push('도화');
    if (YEOKMA[gy] === p.b || YEOKMA[gd] === p.b) r.push('역마');
    if (HWAGAE[gy] === p.b || HWAGAE[gd] === p.b) r.push('화개');
    if (CHEONEUL[c.dm].includes(p.b)) r.push('천을귀인');
    if (MUNCHANG[c.dm] === p.b) r.push('문창귀인');
    if (deokHit(c.P.month.b, p)) r.push('천덕귀인');
    if (WOLDEOK[c.P.month.b] === p.s) r.push('월덕귀인');
    if (BAEKHO.includes(p.gz)) r.push('백호');
    return r;
  }
  function samjae(c, yb) { // 띠 기준 삼재
    const start = { 0: 2, 1: 8, 2: 11, 3: 5 }[GRP(c.P.year.b)];
    const i = ((yb - start) % 12 + 12) % 12; return i === 0 ? '들삼재' : i === 1 ? '눌삼재' : i === 2 ? '날삼재' : null;
  }
  function yearDetail(c, Y) {
    const p = yearPillar(Y), L = luck(c, p, 'year'), h = hits(c, p.b), inc = incoming(c, p), sj = samjae(c, p.b);
    const gwanjae = (L.sg === '편관' || L.sg === '상관') && h.some(x => x.x === 'chong' || x.x === 'hyeong');
    const sonjae = L.sg === '겁재' || (L.grp === '비겁' && h.some(x => x.x === 'chong'));
    const months = [];
    for (let m = 1; m <= 12; m++) { const mp = monthPillar(Y, m); months.push({ m, p: mp, ...luck(c, mp, 'month') }); }
    return { p, L, h, inc, sj, gwanjae, sonjae, months, us: unseong(c.dm, p.b) };
  }
  const GAN_HE = { 0: 5, 5: 0, 1: 6, 6: 1, 2: 7, 7: 2, 3: 8, 8: 3, 4: 9, 9: 4 };
  function compat(a, b) { // a 기준으로 b를 본 궁합
    let sc = 60; const parts = {};
    const ea = STEM_EL[a.dm], eb = STEM_EL[b.dm];
    if (GAN_HE[a.dm] === b.dm) { parts.dm = 'he'; sc += 14; }
    else if (gen(ea) === eb) { parts.dm = 'gen'; parts.dmDir = 'ab'; sc += 9; }
    else if (gen(eb) === ea) { parts.dm = 'gen'; parts.dmDir = 'ba'; sc += 9; }
    else if (ea === eb) { parts.dm = 'same'; sc += 3; }
    else if (ctl(ea) === eb) { parts.dm = 'ctl'; parts.dmDir = 'ab'; sc -= 4; }
    else { parts.dm = 'ctl'; parts.dmDir = 'ba'; sc -= 4; }
    const dr = rels(a.P.day.b, b.P.day.b);
    parts.day = dr.includes('he') ? 'he' : samhe(a.P.day.b, b.P.day.b) ? 'samhe' : dr.includes('chong') ? 'chong' : dr.includes('wonjin') ? 'wonjin' : dr.includes('hyeong') ? 'hyeong' : 'none';
    sc += { he: 12, samhe: 7, chong: -12, wonjin: -8, hyeong: -6, none: 0 }[parts.day];
    const yr = rels(a.P.year.b, b.P.year.b);
    parts.tti = samhe(a.P.year.b, b.P.year.b) ? 'samhe' : yr.includes('he') ? 'he' : yr.includes('chong') ? 'chong' : yr.includes('wonjin') ? 'wonjin' : 'none';
    sc += { samhe: 6, he: 6, chong: -6, wonjin: -4, none: 0 }[parts.tti];
    parts.fillAB = b.cnt[a.yong] >= 2 ? a.yong : null; parts.fillBA = a.cnt[b.yong] >= 2 ? b.yong : null;
    if (parts.fillAB) sc += 6; if (parts.fillBA) sc += 6;
    const star = (x, y) => (x.input.gender === 'm' ? ctl(STEM_EL[x.dm]) : ELS[(ELS.indexOf(STEM_EL[x.dm]) + 3) % 5]) === STEM_EL[y.dm];
    parts.starAB = star(a, b); parts.starBA = star(b, a);
    if (parts.starAB) sc += 5; if (parts.starBA) sc += 5;
    return { score: Math.max(20, Math.min(99, Math.round(sc))), parts };
  }

  // ===== 3판: 귀인, 항목별 궁합, 대운 안 연도별 =====
  function guin(c) { return CHEONEUL[c.dm].map(b => ANIMALS[b]); }
  function compat2(a, b) {
    const r = compat(a, b), p = r.parts;
    const isGuin = (x, y) => CHEONEUL[x.dm].includes(y.P.day.b) ? '일지' : CHEONEUL[x.dm].includes(y.P.year.b) ? '년지' : '';
    p.guinAB = isGuin(a, b); p.guinBA = isGuin(b, a);
    const subs = {
      dm: { he: 95, gen: 85, same: 72, ctl: 55 }[p.dm],
      day: { he: 95, samhe: 86, none: 72, hyeong: 52, wonjin: 46, chong: 40 }[p.day],
      tti: { samhe: 92, he: 90, none: 72, wonjin: 50, chong: 45 }[p.tti],
      fill: Math.min(95, 55 + (p.fillAB ? 20 : 0) + (p.fillBA ? 20 : 0)),
      pull: Math.min(97, 55 + (p.starAB ? 18 : 0) + (p.starBA ? 18 : 0) + (p.guinAB || p.guinBA ? 8 : 0)) };
    if (p.guinAB || p.guinBA) r.score = Math.min(99, r.score + 4);
    return { ...r, subs };
  }
  function daeunYears(c, d) {
    const out = [];
    for (let i = 0; i < 10; i++) { const Y = d.year + i, p = yearPillar(Y), L = luck(c, p, 'year');
      out.push({ Y, age: Y - c.solar[0] + 1, p, ...L, inc: incoming(c, p), h: hits(c, p.b), sj: samjae(c, p.b) }); }
    return out;
  }
  const api = { STEM, BR, STEM_K, BR_K, STEM_EL, BR_EL, ELS, ANIMALS, tenGod, chart, dayInfo, monthPillar, yearPillar, luck, pillar, seoulToUTC, setTH: t => (TH = t), unseong, rels, sinsal, hits, incoming, samjae, yearDetail, compat, kongmang, GROUP, guin, compat2, daeunYears };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Saju = api;
})(this);
