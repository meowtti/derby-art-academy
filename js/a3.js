const AnSceneFull = (() => {
  'use strict';
  const TAU = Math.PI * 2;
  const api = { style: 'smooth' };
  const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const easeOut = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  const easeInOut = k => { k = clamp(k, 0, 1); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const backOut = k => { k = clamp(k, 0, 1); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function rr(c, x, y, w, h, r) { r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, TAU); }

  // ---- 손맛 판: 시간을 12장/초로 끊고, 부위마다 1~2px 떨림(라인 보일) ----
  let STYLE = 'smooth';
  const isHand = () => STYLE === 'hand';
  const tq = t => isHand() ? Math.floor(t / 83.333) * 83.333 : t;   // 움직임 시각
  let JT = 0;                                                          // 떨림 박자(2장마다 = 6/초)
  const jit = seed => isHand() ? (hash(JT * 7.13 + seed * 3.7) - .5) * 1.8 : 0;
  function withStyle(st, t, fn) { const prev = STYLE; STYLE = st || api.style; JT = Math.floor(t / 166.67); try { return fn(); } finally { STYLE = prev; } }

  // ================= 팔레트 (계절 · 시간대마다 코드로 고정 — 한 화면 4~6색) =================
  // 빛은 하나: lx = 빛이 오는 쪽(-1 왼쪽 위 / +1 오른쪽). 그림자는 늘 반대쪽으로 눕힌다.
  const TOD = {
    day:    { sky: ['#8fc9ee', '#e3f2fb'], lx: -1, sun: '#fff4d6', shade: 'rgba(58,62,110,.20)', tint: null,                     shLen: .35 },
    sunset: { sky: ['#f19a6a', '#fbdcb4'], lx: 1,  sun: '#ffd08a', shade: 'rgba(110,52,60,.26)', tint: 'rgba(255,140,70,.14)',  shLen: 1.0 },
    night:  { sky: ['#1d2748', '#3b4673'], lx: 1,  sun: '#ffe7a3', shade: 'rgba(8,10,34,.38)',  tint: 'rgba(24,32,84,.40)',    shLen: .6 },
    rain:   { sky: ['#8e98ab', '#c9cfda'], lx: 0,  sun: '#eef1f6', shade: 'rgba(40,46,70,.16)', tint: 'rgba(70,80,105,.16)',   shLen: 0 },
  };
  const SEASON = {
    spring: { leaf: '#f4bfd2', leaf2: '#e48fb0', grass: '#a6cf78', ground: '#ddd0bb', part: 'petal' },
    summer: { leaf: '#58a24a', leaf2: '#3e7f3a', grass: '#7fbf5a', ground: '#d8cbae', part: null },
    autumn: { leaf: '#e98c3c', leaf2: '#c45a2e', grass: '#b9ae62', ground: '#dccaa9', part: 'leaf' },
    winter: { leaf: null,      leaf2: '#8a7a6c', grass: '#e2e9f0', ground: '#e9eef4', part: 'snow' },
  };
  const BRICK = '#b5654a', BRICKD = '#9a5038', STONE = '#e6dfd1';

  function skyFill(c, w, h, cols, y1) { const g = c.createLinearGradient(0, 0, 0, h * y1); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); c.fillStyle = g; c.fillRect(0, 0, w, h * y1 + 1); }
  function cloudShape(c, x, y, s, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 26 * s, 9 * s, 0, 0, TAU); c.ellipse(x + 17 * s, y - 6 * s, 15 * s, 9 * s, 0, 0, TAU); c.ellipse(x - 15 * s, y - 2 * s, 12 * s, 7 * s, 0, 0, TAU); c.fill(); }
  // 바닥에 눕는 그림자: 밑변(x,y) 너비 bw, 높이 hh 의 물체 → 빛 반대쪽으로 기운 평행사변형
  function castShadow(c, L, x, y, bw, hh) { if (!L.shLen) { c.fillStyle = L.shade; ell(c, x, y, bw * .6, bw * .12); c.fill(); return; } const dx = -L.lx * hh * L.shLen; c.fillStyle = L.shade; c.beginPath(); c.moveTo(x - bw / 2, y); c.lineTo(x + bw / 2, y); c.lineTo(x + bw / 2 + dx, y + hh * .16); c.lineTo(x - bw / 2 + dx, y + hh * .16); c.closePath(); c.fill(); }

  function treeShape(c, x, y, s, S, L, t) { // 나무 하나: 줄기 + 잎 덩어리 두 톤(빛 쪽이 밝게)
    c.fillStyle = '#6b4a32'; c.fillRect(x - 3 * s, y - 30 * s, 6 * s, 30 * s);
    if (!S.leaf) { // 겨울: 가지만 + 눈
      c.strokeStyle = '#6b4a32'; c.lineWidth = 2.4 * s; c.lineCap = 'round'; c.beginPath();
      c.moveTo(x, y - 28 * s); c.lineTo(x - 14 * s, y - 50 * s); c.moveTo(x, y - 30 * s); c.lineTo(x + 12 * s, y - 54 * s); c.moveTo(x - 7 * s, y - 39 * s); c.lineTo(x - 4 * s, y - 56 * s); c.moveTo(x + 6 * s, y - 42 * s); c.lineTo(x + 20 * s, y - 46 * s); c.stroke();
      c.fillStyle = '#f7f9fc'; c.beginPath(); c.ellipse(x - 13 * s, y - 50 * s, 4 * s, 1.6 * s, -.9, 0, TAU); c.ellipse(x + 12 * s, y - 53 * s, 4 * s, 1.6 * s, .9, 0, TAU); c.fill();
      return;
    }
    const sw = isHand() ? 0 : Math.sin(t / 2600 + x) * 1.2 * s;
    c.fillStyle = S.leaf2; c.beginPath(); c.arc(x + sw, y - 40 * s, 19 * s, 0, TAU); c.arc(x - 13 * s + sw, y - 31 * s, 14 * s, 0, TAU); c.arc(x + 13 * s + sw, y - 31 * s, 14 * s, 0, TAU); c.fill();
    c.fillStyle = S.leaf; const lx = L.lx || -1; c.beginPath(); c.arc(x + lx * 5 * s + sw, y - 44 * s, 14 * s, 0, TAU); c.arc(x + lx * 13 * s + sw, y - 34 * s, 9 * s, 0, TAU); c.fill();
  }

  // 흩날리는 것(꽃잎 · 낙엽 · 눈 · 비) — 개수 제한(여백)
  function particles(c, w, h, t, kind, n) {
    t = tq(t);
    for (let i = 0; i < n; i++) {
      const sp = .6 + hash(i) * .6, x0 = hash(i + 11) * w, y0 = hash(i + 37) * h;
      if (kind === 'rain') { const y = (y0 + t * .9 * sp) % (h + 40) - 20, x = (x0 - t * .12 * sp) % w; c.strokeStyle = 'rgba(235,242,255,.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo((x + w) % w, y); c.lineTo((x + w) % w - 4, y + 16); c.stroke(); continue; }
      const y = (y0 + t * .028 * sp) % (h + 20) - 10, x = ((x0 + Math.sin(t / 900 * sp + i) * 18 - t * .01 * sp) % w + w) % w;
      if (kind === 'snow') { c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(x, y, 1.6 + hash(i + 5) * 1.6, 0, TAU); c.fill(); }
      else if (kind === 'petal') { c.fillStyle = '#f7c9d9'; ell(c, x, y, 3.2, 1.9, t / 500 * sp + i); c.fill(); }
      else if (kind === 'leaf') { c.fillStyle = i % 2 ? '#e98c3c' : '#c45a2e'; ell(c, x, y, 3.6, 1.8, t / 420 * sp + i); c.fill(); }
    }
  }
  function tintOver(c, w, h, col) { if (!col) return; c.fillStyle = col; c.fillRect(0, 0, w, h); }

  // ================= 배경: 학원 정문 (계절 × 시간대 × 비) =================
  // 영상(16040944 · 600초 봄 · 2154초 가을 · 2235초 겨울)의 구도: 왼쪽 벽돌담 + 돌기둥 문패, 뒤에 나무, 앞은 보도블록, 오른쪽은 비워 둔다.
  function bgGate(c, w, h, t, o) {
    o = o || {}; const S = SEASON[o.season || 'spring'], L = TOD[o.rain ? 'rain' : (o.tod || 'day')];
    const hy = .62; // 땅선
    skyFill(c, w, h, L.sky, hy);
    if (o.tod === 'night' && !o.rain) { c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 9; i++) { c.fillRect(hash(i) * w, hash(i + 3) * h * .4, 1.5, 1.5); } c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(w * .8, h * .14, h * .045, 0, TAU); c.fill(); c.fillStyle = L.sky[0]; c.beginPath(); c.arc(w * .8 + h * .02, h * .13, h * .04, 0, TAU); c.fill(); }
    else if (o.tod === 'sunset' && !o.rain) { c.fillStyle = 'rgba(255,224,160,.85)'; c.beginPath(); c.arc(w * .86, h * .5, h * .07, 0, TAU); c.fill(); }
    if (!o.rain && o.tod !== 'night') cloudShape(c, w * .62 + (isHand() ? 0 : Math.sin(tq(t) / 9000) * 6), h * .12, .9, 'rgba(255,255,255,.75)');
    // 먼 학교 건물(한 덩어리)
    c.fillStyle = o.tod === 'night' ? '#4a4f6e' : '#d9cfc2'; c.fillRect(w * .42, h * .3, w * .58, h * .32);
    c.fillStyle = o.tod === 'night' ? '#ffd98a' : '#a9cde6'; for (let i = 0; i < 5; i++) c.fillRect(w * .47 + i * w * .1, h * .36, w * .05, h * .07);
    // 뒤 나무 둘
    treeShape(c, w * .1, h * .5, 2.3, S, L, t); treeShape(c, w * .86, h * hy + 2, 1.6, S, L, t);
    // 땅: 보도블록
    const g = c.createLinearGradient(0, h * hy, 0, h); g.addColorStop(0, S.ground); g.addColorStop(1, '#efe8dc'); c.fillStyle = g; c.fillRect(0, h * hy, w, h * (1 - hy));
    c.strokeStyle = 'rgba(150,130,110,.22)'; c.lineWidth = 1; for (let i = 1; i < 6; i++) { const y = h * hy + i * i * h * .012; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    if (o.season === 'winter') { c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(0, h * hy, w, 4); }
    // 담 그림자 → 담 → 기둥(문패)
    castShadow(c, L, w * .13, h * hy + 2, w * .26, h * .26);
    c.fillStyle = BRICK; c.fillRect(0, h * .4, w * .26, h * (hy - .4)); c.fillStyle = BRICKD; for (let y = h * .42; y < h * hy; y += 7) c.fillRect(0, y, w * .26, 1);
    c.fillStyle = STONE; c.fillRect(0, h * .38, w * .26, h * .025);
    const px = w * .22, pw = w * .09;
    castShadow(c, L, px + pw / 2, h * hy + 2, pw, h * .4);
    c.fillStyle = STONE; c.fillRect(px, h * .24, pw, h * (hy - .24)); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(L.lx > 0 ? px : px + pw * .7, h * .24, pw * .3, h * (hy - .24));
    c.fillStyle = '#d8cdb8'; c.fillRect(px - 3, h * .22, pw + 6, h * .03);
    c.fillStyle = '#6f5a44'; c.fillRect(px + pw * .28, h * .3, pw * .44, h * .2); c.fillStyle = '#efe6cf'; c.fillRect(px + pw * .34, h * .315, pw * .32, h * .17);
    if (S.leaf === null) { c.fillStyle = '#fbfdff'; c.fillRect(0, h * .395, w * .26, 3); c.fillRect(px - 3, h * .215, pw + 6, 3); }
    // 가로등 하나 (밤엔 이게 빛)
    c.fillStyle = '#3a3f4a'; c.fillRect(w * .7, h * .32, 3, h * (hy - .32)); c.fillStyle = o.tod === 'night' ? '#fff0b8' : '#f4f1e6'; c.beginPath(); c.arc(w * .7 + 1.5, h * .31, 5, 0, TAU); c.fill();
    if (o.tod === 'night') { const lg = c.createRadialGradient(w * .7, h * .31, 2, w * .7, h * .31, h * .45); lg.addColorStop(0, 'rgba(255,236,170,.35)'); lg.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = lg; c.fillRect(0, 0, w, h); }
    tintOver(c, w, h, L.tint);
    if (o.tod === 'night') { c.fillStyle = 'rgba(255,240,190,.10)'; ell(c, w * .7, h * .9, w * .2, h * .05); c.fill(); }
    if (o.rain) { c.fillStyle = 'rgba(140,155,180,.35)'; ell(c, w * .55, h * .86, w * .16, h * .025); c.fill(); ell(c, w * .2, h * .94, w * .1, h * .018); c.fill(); particles(c, w, h, t, 'rain', 40); }
    else if (S.part) particles(c, w, h, t, S.part, S.part === 'snow' ? 26 : 12);
  }

  // ================= 배경: 기숙사 방(휴식) · 거리 · 신사(외출) · 양호실 · 바다(합숙) · 레이스 날 =================
  function windowBox(c, x, y, w, h, tod) { const L = TOD[tod]; c.fillStyle = '#f6f1e7'; c.fillRect(x - 4, y - 4, w + 8, h + 8); skyFill2(c, x, y, w, h, L.sky); if (tod === 'night') { c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(x + w * .7, y + h * .3, h * .1, 0, TAU); c.fill(); } c.fillStyle = '#f6f1e7'; c.fillRect(x + w / 2 - 2, y, 4, h); c.fillRect(x, y + h / 2 - 2, w, 4); }
  function skyFill2(c, x, y, w, h, cols) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); c.fillStyle = g; c.fillRect(x, y, w, h); }
  function bgDorm(c, w, h, t, o) { // 휴식: 기숙사 방. 빛 = 창(낮) 또는 책상 스탠드(밤)
    o = o || {}; const tod = o.tod || 'night', L = TOD[tod];
    c.fillStyle = '#efe2cf'; c.fillRect(0, 0, w, h * .64); c.fillStyle = '#c99a66'; c.fillRect(0, h * .64, w, h * .36);
    c.fillStyle = 'rgba(120,80,40,.12)'; for (let i = 0; i < 6; i++) c.fillRect(0, h * .64 + i * h * .06, w, 1);
    windowBox(c, w * .08, h * .12, w * .26, h * .3, tod);
    c.fillStyle = '#e7d4ea'; c.fillRect(w * .05, h * .1, w * .05, h * .38); c.fillRect(w * .32, h * .1, w * .05, h * .38);
    // 침대(오른쪽)
    c.fillStyle = '#8b5e3c'; c.fillRect(w * .58, h * .5, w * .4, h * .22); c.fillStyle = '#fff'; rr(c, w * .6, h * .44, w * .12, h * .08, 6); c.fill();
    c.fillStyle = '#b9a6e6'; rr(c, w * .66, h * .47, w * .32, h * .14, 8); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(w * .66, h * .5, w * .32, 3);
    // 스탠드(밤의 빛)
    c.fillStyle = '#6b4a32'; c.fillRect(w * .44, h * .6, w * .12, h * .05); c.fillStyle = '#2b2d3a'; c.fillRect(w * .495, h * .45, 2, h * .15); c.fillStyle = '#fff1c4'; c.beginPath(); c.moveTo(w * .47, h * .46); c.lineTo(w * .53, h * .46); c.lineTo(w * .515, h * .41); c.lineTo(w * .485, h * .41); c.closePath(); c.fill();
    if (tod === 'night') { tintOver(c, w, h, 'rgba(30,36,80,.38)'); const g = c.createRadialGradient(w * .5, h * .46, 4, w * .5, h * .46, h * .55); g.addColorStop(0, 'rgba(255,226,150,.45)'); g.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    else tintOver(c, w, h, L.tint);
  }
  function bgTown(c, w, h, t, o) { // 외출: 상점가. 상점 셋 · 간판 하나
    o = o || {}; const tod = o.tod || 'day', L = TOD[tod];
    skyFill(c, w, h, L.sky, .5);
    const shops = [['#e9d6b8', '#e05a5a', '카페'], ['#d8e4ef', '#3fa8f0', '노래방'], ['#f2dcc8', '#f5a623', '치킨']];
    shops.forEach(([wall, awn, name], i) => {
      const x = w * (.02 + i * .33), sw = w * .3, top = h * (.14 + (i % 2) * .05);
      c.fillStyle = wall; c.fillRect(x, top, sw, h * .62 - top);
      c.fillStyle = tod === 'night' ? '#ffdf9a' : '#bcd9ee'; c.fillRect(x + sw * .12, h * .42, sw * .76, h * .16);
      c.fillStyle = awn; c.beginPath(); c.moveTo(x - 2, h * .36); c.lineTo(x + sw + 2, h * .36); c.lineTo(x + sw - 4, h * .42); c.lineTo(x + 4, h * .42); c.closePath(); c.fill();
      c.fillStyle = '#fff'; c.font = `${Math.round(h * .045)}px Jua, sans-serif`; c.textAlign = 'center'; c.fillText(name, x + sw / 2, h * .33); c.textAlign = 'left';
    });
    c.fillStyle = '#cdbfae'; c.fillRect(0, h * .62, w, h * .38); c.fillStyle = '#bcae9c'; for (let i = 0; i < 5; i++) c.fillRect(0, h * .64 + i * i * h * .012, w, 1);
    castShadow(c, L, w * .5, h * .62, w, h * .1);
    tintOver(c, w, h, L.tint);
  }
  function bgShrine(c, w, h, t, o) { // 외출(운세): 신사. 도리이 하나 · 돌길 · 나무 둘
    o = o || {}; const tod = o.tod || 'day', L = TOD[tod], S = SEASON[o.season || 'winter'];
    skyFill(c, w, h, L.sky, .66);
    treeShape(c, w * .1, h * .66, 1.6, S, L, t); treeShape(c, w * .92, h * .66, 1.5, S, L, t);
    c.fillStyle = S.ground; c.fillRect(0, h * .66, w, h * .34);
    c.fillStyle = '#cfc8bb'; c.beginPath(); c.moveTo(w * .42, h * .66); c.lineTo(w * .58, h * .66); c.lineTo(w * .78, h); c.lineTo(w * .22, h); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(120,110,95,.3)'; c.lineWidth = 1; for (let i = 1; i < 6; i++) { const y = h * .66 + i * i * h * .011; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    const R = '#d2463c', x1 = w * .3, x2 = w * .7;
    castShadow(c, L, x1, h * .7, 10, h * .5); castShadow(c, L, x2, h * .7, 10, h * .5);
    c.fillStyle = R; c.fillRect(x1 - 5, h * .2, 10, h * .5); c.fillRect(x2 - 5, h * .2, 10, h * .5);
    c.fillStyle = '#2b2d3a'; c.fillRect(w * .2, h * .14, w * .6, h * .035); c.fillStyle = R; c.fillRect(w * .23, h * .175, w * .54, h * .035); c.fillRect(w * .26, h * .25, w * .48, h * .03);
    c.fillStyle = '#2b2d3a'; c.fillRect(x1 - 6, h * .69, 12, h * .02); c.fillRect(x2 - 6, h * .69, 12, h * .02);
    tintOver(c, w, h, L.tint); if (S.part) particles(c, w, h, t, S.part, 10);
  }
  function bgInfirmary(c, w, h, t, o) { // 양호실: 흰 벽 · 연두 커튼 · 침대 · 약장
    o = o || {}; const tod = o.tod || 'day';
    c.fillStyle = '#f4f7f6'; c.fillRect(0, 0, w, h * .64); c.fillStyle = '#d7e3e0'; c.fillRect(0, h * .64, w, h * .36);
    windowBox(c, w * .66, h * .1, w * .26, h * .28, tod);
    c.fillStyle = '#9aa4b2'; c.fillRect(0, h * .06, w * .58, 3);
    c.fillStyle = '#cfe8cf'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(i * w * .145, h * .065); c.quadraticCurveTo(i * w * .145 + w * .07, h * .1, i * w * .145 + w * .145, h * .065); c.lineTo(i * w * .145 + w * .14, h * .62); c.lineTo(i * w * .145 + w * .005, h * .62); c.closePath(); c.fill(); }
    c.fillStyle = 'rgba(80,130,90,.15)'; for (let i = 0; i < 4; i++) c.fillRect(i * w * .145 + w * .07, h * .08, 2, h * .54);
    c.fillStyle = '#fff'; c.fillRect(w * .62, h * .44, w * .34, h * .2); c.strokeStyle = '#c4ccd6'; c.lineWidth = 2; c.strokeRect(w * .62, h * .44, w * .34, h * .2);
    c.fillStyle = '#e83a3a'; c.fillRect(w * .77, h * .49, w * .04, h * .1); c.fillRect(w * .75, h * .52, w * .08, h * .04);
    tintOver(c, w, h, TOD[tod].tint);
  }
  function bgBeach(c, w, h, t, o) { // 여름 합숙: 바다 · 모래 · 나무 데크 · 파라솔 하나 (영상 1950초 구도)
    o = o || {}; const tod = o.tod || 'day', L = TOD[tod];
    skyFill(c, w, h, tod === 'day' ? ['#7cc6f2', '#dff2fd'] : L.sky, .44);
    cloudShape(c, w * .7, h * .12, 1.1, 'rgba(255,255,255,.85)');
    c.fillStyle = '#7fa9c9'; c.beginPath(); c.moveTo(w * .55, h * .44); c.quadraticCurveTo(w * .68, h * .26, w * .82, h * .36); c.quadraticCurveTo(w * .92, h * .3, w, h * .38); c.lineTo(w, h * .44); c.closePath(); c.fill();
    const g = c.createLinearGradient(0, h * .44, 0, h * .62); g.addColorStop(0, '#3a9fe0'); g.addColorStop(1, '#79cdf3'); c.fillStyle = g; c.fillRect(0, h * .44, w, h * .18);
    c.fillStyle = '#f3e1b6'; c.fillRect(0, h * .62, w, h * .38);
    const tt = tq(t); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; const ph = (tt / 1400) % 1;
    c.beginPath(); for (let x = 0; x <= w; x += 8) { const y = h * .62 + Math.sin(x / 26 + tt / 500) * 2 - ph * 4; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    // 데크(왼쪽)
    c.fillStyle = '#b98a5c'; c.fillRect(0, h * .55, w * .3, h * .04); c.fillStyle = '#9a6d44'; for (let i = 0; i < 4; i++) c.fillRect(w * (.03 + i * .08), h * .59, 4, h * .1);
    // 파라솔
    castShadow(c, L, w * .8, h * .82, w * .22, h * .2);
    c.strokeStyle = '#f7f1e3'; c.lineWidth = 3; c.beginPath(); c.moveTo(w * .8, h * .84); c.lineTo(w * .78, h * .55); c.stroke();
    c.fillStyle = '#f0508a'; c.beginPath(); c.moveTo(w * .66, h * .58); c.quadraticCurveTo(w * .78, h * .44, w * .9, h * .54); c.closePath(); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(w * .74, h * .55); c.quadraticCurveTo(w * .78, h * .47, w * .8, h * .555); c.closePath(); c.fill();
    tintOver(c, w, h, L.tint);
  }
  function bgRaceDay(c, w, h, t) { // 레이스 날: 관중석 · 잔디
    skyFill(c, w, h, ['#9fd4fb', '#e8f5ff'], .4);
    c.fillStyle = '#e2e5ec'; c.fillRect(0, h * .2, w, h * .2); c.fillStyle = '#c3c8d3'; for (let i = 0; i < 4; i++) c.fillRect(0, h * .23 + i * h * .04, w, 2);
    c.fillStyle = '#2f6a33'; c.fillRect(0, h * .4, w, h * .03);
    const g = c.createLinearGradient(0, h * .43, 0, h); g.addColorStop(0, '#5aa840'); g.addColorStop(1, '#7cc95a'); c.fillStyle = g; c.fillRect(0, h * .43, w, h * .57);
    c.fillStyle = '#fff'; c.fillRect(0, h * .5, w, 4);
  }

  // ================= 훈련 컷인 배경(카메라가 움직이는 판) =================
  function cutTrack(c, w, h, t, sc) { // 스피드: 잔디 코스 옆에서 — 난간 · 잔디 줄이 왼쪽으로 흐른다
    skyFill(c, w, h, ['#86c6f0', '#e3f3fd'], .34);
    c.fillStyle = '#dfe3ea'; c.fillRect(0, h * .2, w, h * .14); c.fillStyle = '#c3c8d3'; c.fillRect(0, h * .24, w, 2); c.fillRect(0, h * .29, w, 2);
    c.fillStyle = '#4c8d3e'; c.fillRect(0, h * .34, w, h * .04);
    const g = c.createLinearGradient(0, h * .38, 0, h); g.addColorStop(0, '#5aa840'); g.addColorStop(1, '#86cf62'); c.fillStyle = g; c.fillRect(0, h * .38, w, h * .62);
    c.fillStyle = 'rgba(255,255,255,.13)'; const st = (sc * .6) % 60; for (let x = -60; x < w + 60; x += 60) { c.beginPath(); c.moveTo(x - st, h * .38); c.lineTo(x + 30 - st, h * .38); c.lineTo(x - 10 - st, h); c.lineTo(x - 50 - st, h); c.closePath(); c.fill(); }
    c.fillStyle = '#fff'; c.fillRect(0, h * .45, w, 4); const ps = sc % 46; for (let x = -46; x < w + 46; x += 46) c.fillRect(x - ps, h * .45, 3, h * .07);
  }
  function cutPool(c, w, h, t, sc) { // 스태미나: 수영장 — 레인 줄이 출렁
    c.fillStyle = '#eef3f7'; c.fillRect(0, 0, w, h * .36); c.fillStyle = '#b6dcf3'; for (let i = 0; i < 3; i++) c.fillRect(w * .06 + i * w * .32, h * .06, w * .24, h * .2);
    c.fillStyle = '#fff'; c.fillRect(0, h * .34, w, h * .05);
    const g = c.createLinearGradient(0, h * .39, 0, h); g.addColorStop(0, '#3bb0e6'); g.addColorStop(1, '#2585c8'); c.fillStyle = g; c.fillRect(0, h * .39, w, h * .61);
    c.strokeStyle = 'rgba(255,255,255,.32)'; c.lineWidth = 2; const tt = tq(t);
    for (let y = h * .44; y < h; y += 16) { c.beginPath(); for (let x = 0; x <= w; x += 12) { const yy = y + Math.sin(x / 15 + tt / 320 + y) * 2; x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); }
    [h * .5, h * .74].forEach((y, i) => { for (let x = -12; x < w + 12; x += 12) { const xx = x - (sc * .3) % 12; c.fillStyle = ((x / 12 | 0) + i) % 2 ? '#e83a3a' : '#f7f7f7'; c.beginPath(); c.arc(xx, y + Math.sin(xx / 30 + tt / 400) * 1.5, 3.4, 0, TAU); c.fill(); } });
  }
  function cutGym(c, w, h) { // 파워: 웨이트룸
    c.fillStyle = '#e2e5ec'; c.fillRect(0, 0, w, h * .62); c.fillStyle = '#a9d2f0'; for (let i = 0; i < 2; i++) c.fillRect(w * .08 + i * w * .5, h * .08, w * .34, h * .26);
    c.fillStyle = '#c9ced8'; c.fillRect(0, h * .58, w, h * .04);
    c.fillStyle = '#585d69'; c.fillRect(0, h * .62, w, h * .38); c.fillStyle = '#4c515c'; for (let x = 0; x < w; x += 44) c.fillRect(x, h * .62, 2, h * .38);
    c.fillStyle = '#2b2d3a'; c.fillRect(w * .86, h * .32, 6, h * .3); c.fillStyle = '#e83a3a'; c.fillRect(w * .84, h * .34, 10, h * .1);
  }
  function cutSlope(c, w, h, t, sc) { // 근성: 언덕길(오르막) — 길이 비스듬히 아래로 흐른다
    skyFill(c, w, h, ['#ffbe82', '#ffe8c9'], .7);
    c.fillStyle = '#9bc27e'; c.beginPath(); c.moveTo(0, h * .5); c.quadraticCurveTo(w * .5, h * .3, w, h * .36); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();
    c.fillStyle = '#7fae62'; c.beginPath(); c.moveTo(0, h * .98); c.lineTo(w, h * .52); c.lineTo(w, h); c.closePath(); c.fill();
    c.fillStyle = '#e8dcc0'; c.beginPath(); c.moveTo(0, h * .92); c.lineTo(w, h * .5); c.lineTo(w, h * .6); c.lineTo(0, h * 1.04); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(160,140,110,.45)'; c.lineWidth = 2; const ps = sc % 50; for (let x = -50; x < w + 50; x += 50) { const xx = x - ps; const y = h * (.98 - .44 * (xx / w)); c.beginPath(); c.moveTo(xx, y - 4); c.lineTo(xx + 10, y - 9); c.stroke(); }
  }
  function cutClass(c, w, h) { // 지능: 교실 — 칠판 · 창
    c.fillStyle = '#f3ead8'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f5a3e'; c.fillRect(w * .06, h * .08, w * .56, h * .32); c.strokeStyle = '#b58a5a'; c.lineWidth = 5; c.strokeRect(w * .06, h * .08, w * .56, h * .32);
    c.fillStyle = 'rgba(255,255,255,.85)'; c.font = `${Math.round(h * .045)}px Jua, sans-serif`; c.fillText('인자 계승 복습', w * .1, h * .18); c.fillText('니시농 노트 p.3', w * .1, h * .28);
    c.fillStyle = '#bfe3f7'; c.fillRect(w * .72, h * .06, w * .22, h * .36); c.fillStyle = '#fff'; c.fillRect(w * .83, h * .06, 3, h * .36);
    c.fillStyle = '#d9b58a'; c.fillRect(0, h * .62, w, h * .38);
  }
  const CUT = { wig: cutTrack, make: cutPool, cloth: cutGym, pose: cutSlope, mind: cutClass };
  // ================= 여름 합숙 훈련(바닷가 전용 Lv5 장면) — 실제 플레이 영상 9편(조사 갈래 11-09) · 옷은 남색 학교 수영복 =================
  const CAMP_NAME = { wig: '러닝', make: '원영', cloth: '근력 트레이닝', pose: '해변 타이어 끌기', mind: '빨리 누르기 퀴즈' };
  const LV_COL = ['#7cc84a', '#3d8ee6', '#f0902a', '#f06aa0', '#8a5ad6']; // 영상: 이름 띠 Lv1 초록 · 2 파랑 · 3 주황 · 4 분홍 · 5 보라
  function beachBase(c, w, h, t, sc, hz) {
    skyFill(c, w, h, ['#5fb6f0', '#d9f0fc'], hz);
    cloudShape(c, ((w * .3 - sc * .04) % (w * 1.4) + w * 1.4) % (w * 1.4) - w * .2, h * .1, 1.2, 'rgba(255,255,255,.95)'); cloudShape(c, w * .8, h * .17, .9, 'rgba(255,255,255,.9)');
    c.fillStyle = '#5f9b62'; c.beginPath(); c.moveTo(0, h * hz + 1); c.quadraticCurveTo(w * .1, h * (hz - .09), w * .3, h * hz + 1); c.closePath(); c.fill(); // 곶
    const g = c.createLinearGradient(0, h * hz, 0, h * (hz + .12)); g.addColorStop(0, '#2f8fd8'); g.addColorStop(1, '#6cc6f0'); c.fillStyle = g; c.fillRect(0, h * hz, w, h * .12 + 1);
    const tt = tq(t), sy = h * (hz + .12), sg = c.createLinearGradient(0, sy, 0, h); sg.addColorStop(0, '#e6cd98'); sg.addColorStop(1, '#f6e6c2'); c.fillStyle = sg; c.fillRect(0, sy, w, h - sy);
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2.4; c.beginPath(); for (let x = 0; x <= w; x += 8) { const y = sy + Math.sin(x / 24 + tt / 420) * 2; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    c.fillStyle = 'rgba(180,150,100,.22)'; const W = w * 1.3; for (let i = 0; i < 26; i++) { const x = ((hash(i) * W - sc * .8) % W + W) % W - w * .15, y = sy + 10 + hash(i + 40) * (h - sy); ell(c, x, y, 3 + hash(i + 9) * 4, 1.4); c.fill(); }
  }
  function lifeTower(c, x, y, k) { c.strokeStyle = '#ece6da'; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(x - 14 * k, y); c.lineTo(x - 8 * k, y - 50 * k); c.moveTo(x + 14 * k, y); c.lineTo(x + 8 * k, y - 50 * k); c.moveTo(x - 12 * k, y - 20 * k); c.lineTo(x + 12 * k, y - 20 * k); c.stroke();
    c.fillStyle = '#f4f4f4'; c.fillRect(x - 15 * k, y - 63 * k, 30 * k, 14 * k); c.fillStyle = '#e83a3a'; c.fillRect(x - 15 * k, y - 63 * k, 30 * k, 4 * k); c.fillStyle = '#5f9fd6'; c.beginPath(); c.moveTo(x - 19 * k, y - 63 * k); c.lineTo(x, y - 76 * k); c.lineTo(x + 19 * k, y - 63 * k); c.closePath(); c.fill(); }
  function campRun(c, w, h, t, sc) { beachBase(c, w, h, t, sc, .3); const k = Math.min(w, h) / 300, W = w * 1.6; lifeTower(c, ((w * .9 - sc * .5) % W + W) % W - w * .2, h * .5, k); }
  function campSea(c, w, h, t) { // 원영: 바닷속 — 짙은 파랑 · 위에서 비치는 빛줄기 · 올라가는 거품
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2c8fd6'); g.addColorStop(.55, '#1661a8'); g.addColorStop(1, '#0a3570'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const tt = tq(t); for (let i = 0; i < 6; i++) { const x0 = w * (hash(i) * 1.2 - .1) + Math.sin(tt / 900 + i) * 14; c.fillStyle = 'rgba(170,225,255,.09)'; c.beginPath(); c.moveTo(x0 - 10, 0); c.lineTo(x0 + 18, 0); c.lineTo(x0 + 80, h); c.lineTo(x0 + 24, h); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(200,240,255,.35)'; c.lineWidth = 1.5; for (let y = 6; y < h * .14; y += 9) { c.beginPath(); for (let x = 0; x <= w; x += 10) { const yy = y + Math.sin(x / 13 + tt / 260 + y) * 2; x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); }
    c.fillStyle = 'rgba(220,245,255,.5)'; for (let i = 0; i < 22; i++) { const x = hash(i + 7) * w, y = h - ((tt * (.04 + hash(i) * .05) + hash(i + 3) * h) % (h * 1.1)); c.beginPath(); c.arc(x + Math.sin(tt / 300 + i) * 4, y, 1.5 + hash(i + 11) * 3, 0, TAU); c.fill(); } }
  function campSand(c, w, h, t) { beachBase(c, w, h, t, 0, .34); const k = Math.min(w, h) / 300; // 파라솔 · 튜브
    c.strokeStyle = '#f2ece0'; c.lineWidth = 3; c.beginPath(); c.moveTo(w * .87, h * .64); c.lineTo(w * .85, h * .4); c.stroke();
    c.fillStyle = '#3d8ee6'; c.beginPath(); c.moveTo(w * .71, h * .43); c.quadraticCurveTo(w * .85, h * .28, w * .99, h * .41); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(w * .81, h * .4); c.quadraticCurveTo(w * .85, h * .31, w * .88, h * .405); c.closePath(); c.fill();
    c.strokeStyle = '#f0508a'; c.lineWidth = 7 * k; c.beginPath(); c.ellipse(w * .13, h * .62, 18 * k, 7 * k, 0, 0, TAU); c.stroke(); }
  function campTire(c, w, h, t, sc) { beachBase(c, w, h, t, sc, .24); }
  function campQuiz(c, w, h, t) { beachBase(c, w, h, t, 0, .3); // 현수막(영상: 초록 바탕에 「めざせ!」「クイズ大会」)
    c.fillStyle = '#c9b48a'; c.fillRect(w * .12, h * .21, 5, h * .3); c.fillRect(w * .92 - 5, h * .21, 5, h * .3);
    c.fillStyle = '#2f9a4a'; c.fillRect(w * .12, h * .21, w * .8, h * .14); c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(w * .12 + 4, h * .21 + 4, w * .8 - 8, h * .14 - 8);
    c.save(); c.fillStyle = '#fff'; c.font = `${Math.round(h * .065)}px Jua, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('노려라! 퀴즈 대회', w * .52, h * .282); c.restore(); }
  const CAMP_CUT = { wig: campRun, make: campSea, cloth: campSand, pose: campTire, mind: campQuiz };
  function miniShiro(c, x, y, k, t) { // 타이어 위 응원단 — 시로 소장(보라 여우) · 깃발 흔들기
    const sw = Math.sin(t / 160) * .5; c.fillStyle = '#a58cff'; c.beginPath(); c.moveTo(x - 9 * k, y - 14 * k); c.lineTo(x - 5 * k, y - 26 * k); c.lineTo(x - 1 * k, y - 15 * k); c.closePath(); c.fill(); c.beginPath(); c.moveTo(x + 9 * k, y - 14 * k); c.lineTo(x + 5 * k, y - 26 * k); c.lineTo(x + 1 * k, y - 15 * k); c.closePath(); c.fill();
    c.beginPath(); c.arc(x, y - 8 * k, 10 * k, 0, TAU); c.fill(); c.fillStyle = '#fff'; ell(c, x, y - 4 * k, 6 * k, 4 * k); c.fill(); c.fillStyle = '#3a2a35'; c.beginPath(); c.arc(x - 3.5 * k, y - 10 * k, 1.4 * k, 0, TAU); c.arc(x + 3.5 * k, y - 10 * k, 1.4 * k, 0, TAU); c.fill();
    c.save(); c.translate(x + 10 * k, y - 6 * k); c.rotate(-.6 + sw); c.strokeStyle = '#8a6a3a'; c.lineWidth = 1.6 * k; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -22 * k); c.stroke(); c.fillStyle = '#f0508a'; c.beginPath(); c.moveTo(0, -22 * k); c.lineTo(13 * k, -18 * k); c.lineTo(0, -13 * k); c.closePath(); c.fill(); c.restore(); }
  const CAMP_MOTION = {
    wig: (ms, failAt) => { const M = motion('wig', ms, failAt); M.dust = failAt == null || ms < failAt; return M; }, // 달리기는 같고 모래가 튄다
    make: (ms, failAt) => { // 바닷속 원영: 몸을 눕혀 오른쪽으로 · 크롤 팔 · 물장구
      const f = failAt != null && ms > failAt ? ms - failAt : -1, ph = ms / 1000 * TAU * 1.3, P = { swim: true, noShadow: true, dir: 1, lx: 3, face: 'effort' };
      P.aL = Math.PI + Math.sin(ph) * 2.4; P.aR = Math.PI - Math.sin(ph) * 2.4; P.eL = .15; P.eR = .15; P.armBehindL = Math.cos(ph) > 0; P.armBehindR = Math.cos(ph) < 0;
      P.lL = Math.sin(ph * 2.2) * .3; P.lR = -Math.sin(ph * 2.2) * .3; P.kL = .15; P.kR = .15;
      if (f >= 0) { const k = easeOut(f / 400); P.face = 'fail'; P.aL = lerp(P.aL, 2.6, k); P.aR = lerp(P.aR, 2.6, k); P.lL = .3; P.lR = -.2; P.armBehindL = P.armBehindR = false; }
      const draw = (c, w, h, s0, t) => { const s = s0 * .95, k = f >= 0 ? easeOut(f / 500) : 0, cx = w * .42 + (f >= 0 ? 0 : Math.sin(t / 700) * 6), cy = h * .52 + Math.sin(t / 500) * 4 + k * h * .14;
        c.save(); c.translate(cx, cy); c.rotate(1.42 + k * .8 + (f >= 0 ? Math.sin(f / 90) * .12 : 0)); drawChibi(c, 0, 116 * s, s, t, P); c.restore();
        c.fillStyle = 'rgba(230,248,255,.85)'; for (let i = 0; i < 6; i++) { const a = ((t / 9 + i * 37) % 120) / 120; c.beginPath(); c.arc(cx + 62 * s + (i % 3) * 6 * s, cy - 12 * s - a * h * .4, (2 + i % 3) * s * 1.6, 0, TAU); c.fill(); } };
      return { P, sc: ms * .3, draw };
    },
    cloth: (ms, failAt) => { // 근력 트레이닝: 모래 위 윗몸일으키기(영상 프레임 짐작) — 무릎 세우고 · 손은 머리 뒤
      const f = failAt != null && ms > failAt ? ms - failAt : -1, ph = (ms / 1000 * 1.2) % 1, up = Math.sin(ph * Math.PI);
      // 옆에서 본 꼴: 몸 전체를 -90° 돌려 등을 모래에 대고(머리 왼쪽) · 무릎 세움 · 윗몸을 엉덩이 축으로 0(누움) → 1.35(일어남)
      const P = { swim: true, noShadow: true, dir: 1, lx: 2, lL: .79, lR: .7, kL: 1.71, kR: 1.62, aL: 2.7, aR: 2.7, eL: 2.2, eR: 2.2, rot: lerp(0, 1.35, up), by: 0, face: up > .6 ? 'effort' : 'idle', sweat: up > .5 };
      if (f >= 0) { const k = easeOut(f / 320); P.rot = lerp(P.rot, -.05, k); P.face = 'fail'; P.aL = lerp(2.7, .6, k); P.aR = lerp(2.7, .9, k); P.eL = P.eR = 0; }
      const draw = (c, w, h, s0, t) => { const s = s0 * .8, gy = h * .86, hx = w * .5; c.fillStyle = 'rgba(120,90,50,.2)'; ell(c, hx, gy + 2 * s, 120 * s, 9 * s); c.fill(); c.fillStyle = '#e8524a'; rr(c, hx - 150 * s, gy - 4 * s, 260 * s, 9 * s, 4 * s); c.fill(); c.fillStyle = '#fff'; c.fillRect(hx - 150 * s, gy - 1 * s, 260 * s, 2 * s);
        c.save(); c.translate(hx + 52 * s, gy - 15 * s); c.rotate(-Math.PI / 2); drawChibi(c, 0, 0, s, t, P); c.restore(); };
      return { P, sc: 0, draw };
    },
    pose: (ms, failAt) => { // 타이어 끌기(평소 근성 Lv5 · 합숙 해변 공용) — 영상 C 133.5–140 · 388–395
      const f = failAt != null && ms > failAt ? ms - failAt : -1, ph = ms / 1000 * TAU * 1.6;
      const P = { dir: 1, lx: 6, rot: .36, face: 'effort', sweat: true, lL: Math.sin(ph) * .45 - .1, lR: -Math.sin(ph) * .45 - .1, kL: Math.max(0, -Math.cos(ph)) * .9 + .3, kR: Math.max(0, Math.cos(ph)) * .9 + .3, aL: .35 + Math.sin(ph) * .15, aR: .55, eL: -1.9, eR: -2.0, handL: 'fist', handR: 'fist' };
      if (f >= 0) { const k = easeOut(f / 400); Object.assign(P, { rot: lerp(.36, -.2, k), lL: lerp(P.lL, .22, k), lR: lerp(P.lR, -.22, k), kL: 0, kR: 0, aL: lerp(.35, .08, k), aR: lerp(.55, .08, k), eL: 0, eR: 0, face: 'tired', by: lerp(0, 8, k) }); }
      const M = { P, sc: 0, dust: f < 0 };
      M.draw = (c, w, h, s0, t) => { const s = s0, jig = f < 0 ? Math.sin(t / 110) * 1.2 : 0, cx = w * .3 + jig, rx = w * .36, ry = h * .11, TH = h * .42, yb = h * .88, yt = yb - TH; // 누운 거대 타이어: 윗면 도넛 + 둥근 옆면
        c.fillStyle = 'rgba(60,40,20,.3)'; ell(c, cx + 8, yb + ry * .5, rx * 1.08, ry * 1.1); c.fill();
        const g = c.createLinearGradient(cx - rx, 0, cx + rx, 0); g.addColorStop(0, '#3a3d48'); g.addColorStop(.3, '#5b5f6e'); g.addColorStop(.52, '#666a7a'); g.addColorStop(.8, '#53576a'); g.addColorStop(1, '#3a3d48');
        c.fillStyle = g; c.beginPath(); c.moveTo(cx - rx, yt); c.lineTo(cx - rx, yb); c.ellipse(cx, yb, rx, ry, 0, Math.PI, 0, true); c.lineTo(cx + rx, yt); c.ellipse(cx, yt, rx, ry, 0, 0, Math.PI, false); c.closePath(); c.fill(); // 옆면(원통 그늘)
        for (let r = 0; r < 4; r++) { const y0 = yt + ry * .55 + (r + .5) * (TH / 4); for (let k = -6; k <= 6; k++) { const th = (k + (r % 2) * .5) / 6.6 * Math.PI / 2, x = cx + rx * Math.sin(th), wv = 18 * Math.cos(th), dy = ry * Math.cos(th) * .9; if (wv < 4) continue; // 트레드: 둥근 알약 홈 · 가장자리로 갈수록 좁게 · 아래로 휜 줄
            c.fillStyle = 'rgba(40,42,52,.55)'; rr(c, x - wv / 2, y0 + dy - 6, wv, 9, 4.5); c.fill(); c.fillStyle = 'rgba(255,255,255,.08)'; rr(c, x - wv / 2 + 1, y0 + dy - 6, wv - 2, 3, 1.5); c.fill(); } }
        c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 3; c.beginPath(); c.ellipse(cx, yt + TH * .5, rx * .98, ry, 0, .15 * Math.PI, .85 * Math.PI); c.stroke(); // 옆면 빛 줄
        c.fillStyle = '#4a4e5c'; c.beginPath(); c.ellipse(cx, yt, rx, ry, 0, 0, TAU); c.fill(); // 윗면
        c.strokeStyle = '#6b6f80'; c.lineWidth = 3; c.beginPath(); c.ellipse(cx, yt, rx * .8, ry * .8, 0, 0, TAU); c.stroke();
        c.fillStyle = campSwim ? '#ecd8a6' : '#c9a06a'; c.beginPath(); c.ellipse(cx, yt + 2, rx * .52, ry * .5, 0, 0, TAU); c.fill(); // 가운데 구멍(땅이 보임)
        c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(cx, yt - ry * .12, rx * .52, ry * .32, 0, Math.PI, 0); c.fill();
        const sx = cx + rx * .62, sy = yt + ry * .55, ps = s * .56; // 짝 자리: 윗면 앞쪽 가장자리
        if (campPartner) { if (f < 0) drawChibi(c, sx, sy, ps, t, { look: campPartner, swim: campSwim, noShadow: true, by: 46, lL: .08, lR: -.08, kL: 0, kR: 0, aL: .35, eL: -.3, aR: 2.25, eR: 2.55, face: 'happy', prop: q => { q.fillStyle = '#f4f4f8'; q.beginPath(); q.moveTo(12, -162); q.lineTo(46, -182); q.lineTo(46, -144); q.closePath(); q.fill(); q.fillStyle = '#e83a3a'; q.fillRect(42, -182, 5, 38); } }); // 걸터앉아 확성기
          else { const aw = 2.6 + Math.sin(t / 110) * .4; drawChibi(c, sx, sy, ps, t, { look: campPartner, swim: campSwim, noShadow: true, aL: aw, eL: .2, aR: .35, face: 'happy', prop: q => { const [hx, hy] = handPos(-1, aw, .2); q.fillStyle = '#f08a24'; q.beginPath(); q.arc(hx, hy - 6, 12, 0, TAU); q.fill(); } }); } } // 서서 응원 도구
        else miniShiro(c, sx, sy + 2, s * 1.5, t);
        const px = w * .7, py = h * .95, ps2 = s * .95, lean = Math.sin(P.rot);
        c.strokeStyle = '#b08a52'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx + rx * .96, yt + TH * .55); c.quadraticCurveTo((cx + rx + px) / 2, yt + TH * .8, px + lean * 20 * ps2 - 18 * ps2, py - 84 * ps2); c.stroke(); // 타이어 → 허리
        drawChibi(c, px, py, ps2, t, P);
        c.strokeStyle = '#c9a062'; c.lineWidth = 4; c.beginPath(); c.ellipse(px + lean * 24 * ps2, py - 86 * ps2, 25 * ps2, 7 * ps2, P.rot * .5, 0, TAU); c.stroke(); // 허리 밧줄
        c.beginPath(); c.moveTo(px - 16 * ps2 + lean * 62 * ps2, py - 136 * ps2); c.quadraticCurveTo(px + lean * 50 * ps2, py - 112 * ps2, px + 16 * ps2 + lean * 34 * ps2, py - 92 * ps2); c.stroke(); // 어깨에 건 밧줄
      };
      return M;
    },
    mind: (ms, failAt) => { // 빨리 누르기 퀴즈: 생각 → 손 번쩍 → 버저 꾹 → ○ 팻말 · 색종이 / 틀리면 ✕ · 머리 감싸기
      const fail = failAt != null, hit = fail ? failAt : 620, P = { swim: true, noLegs: true, noShadow: true, lx: 0, aL: -.3, eL: -1.2, aR: -.2, eR: -1.4, face: 'focus' };
      if (ms > hit - 180 && ms < hit) { const k = (ms - (hit - 180)) / 180; P.aR = lerp(-.2, 2.2, k); P.eR = lerp(-1.4, .1, k); P.face = 'effort'; }
      if (ms >= hit) { if (fail) { P.face = 'fail'; P.ht = .25; P.aL = 2.6; P.aR = 2.6; P.eL = P.eR = 2.3; } else { P.face = 'happy'; P.aR = .35; P.eR = -1.1; P.aL = 2.7; P.eL = .2; } }
      const draw = (c, w, h, s0, t) => { const s = s0 * 1.2, x = w * .52, y = h * .78 + 92 * s, d = ms - hit;
        drawChibi(c, x, y, s, t, P);
        c.fillStyle = '#f4f4f4'; c.fillRect(x - 92 * s, y - 92 * s, 184 * s, 12 * s); c.fillStyle = '#d23a3a'; c.fillRect(x - 86 * s, y - 80 * s, 172 * s, 80 * s); c.fillStyle = '#b52c2c'; c.fillRect(x - 86 * s, y - 80 * s, 172 * s, 6 * s);
        const press = d > -40 && d < 140 ? 3 * s : 0; c.fillStyle = '#4a4a52'; c.fillRect(x + 26 * s, y - 100 * s, 30 * s, 8 * s); c.fillStyle = '#ff3b3b'; c.beginPath(); c.ellipse(x + 41 * s, y - 100 * s + press, 13 * s, 9 * s, 0, Math.PI, 0); c.fill();
        if (d >= 0 && d < 260) { c.strokeStyle = 'rgba(255,220,80,.9)'; c.lineWidth = 2.4; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .45, r0 = 18 * s, r1 = r0 + d / 260 * 22 * s; c.beginPath(); c.moveTo(x + 41 * s + Math.cos(a) * r0, y - 104 * s + Math.sin(a) * r0); c.lineTo(x + 41 * s + Math.cos(a) * r1, y - 104 * s + Math.sin(a) * r1); c.stroke(); } }
        if (d >= 0) { const k = backOut(Math.min(1, d / 220)); c.save(); c.translate(x - 74 * s, y - 220 * s); c.scale(fail ? .001 : k, fail ? .001 : k); c.fillStyle = '#c9b48a'; c.fillRect(-2 * s, 24 * s, 4 * s, 46 * s); c.fillStyle = '#fff'; rr(c, -26 * s, -26 * s, 52 * s, 52 * s, 6 * s); c.fill(); c.strokeStyle = '#d6d6d6'; c.lineWidth = 1; c.stroke();
          c.lineWidth = 7 * s; c.strokeStyle = fail ? '#3f6fb8' : '#e83a3a'; c.beginPath(); if (fail) { c.moveTo(-14 * s, -14 * s); c.lineTo(14 * s, 14 * s); c.moveTo(14 * s, -14 * s); c.lineTo(-14 * s, 14 * s); } else c.arc(0, 0, 15 * s, 0, TAU); c.stroke(); c.restore();
          if (!fail) { const a = d / 1000; for (let i = 0; i < 26; i++) { const xx = x + (hash(i) - .5) * w * 1.1 + Math.sin(a * 5 + i) * 8, yy = -10 + a * (160 + hash(i + 5) * 220); c.fillStyle = ['#f0508a', '#ffd166', '#3d8ee6', '#7cc84a'][i % 4]; c.save(); c.translate(xx, yy); c.rotate(a * 7 + i); c.fillRect(-3.5, -2, 7, 4); c.restore(); } }
          else { c.strokeStyle = 'rgba(70,80,140,.75)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const xx = x + (i - 2) * 9 * s; c.beginPath(); c.moveTo(xx, y - 250 * s); c.lineTo(xx, y - 250 * s + Math.min(1, d / 300) * 34 * s); c.stroke(); } } } };
      return { P, sc: 0, draw };
    },
  };


  // ================= 안맹 꼭두각시(관절 있는 drawAn) =================
  // 단위 좌표는 drawAn과 같다: 발끝 y=0, 머리 가운데 y=-172, 귀 끝 y≈-232. s=배율.
  const C = { skin: '#fde6da', hair: '#9e3f5c', hairD: '#7c2c46', pur: '#7a5bd6', purD: '#5b3fb0', ink: '#3a2a35', leg: '#2f2a44', shoe: '#5a3a2c' };
  function handPos(m, a, e) { const sx = m * 27.5, sy = -132; const ex = sx + 18 * m * Math.sin(a), ey = sy + 18 * Math.cos(a); return [ex + 22 * m * Math.sin(a + e), ey + 22 * Math.cos(a + e)]; }
  let swimOn = false, gymOn = false, granOn = false; // 수영복(drawChibi가 그릴 때마다 정함)
  let lookOn = null, eyeCol = null; // 다른 말딸 모습(P.look) · 그 눈 색
  // 다른 말딸: 카드 그림 명세를 판(뒷머리 · 머리 · 기본 얼굴 · 입 · 덧그림)으로 구워 둔다
  const LOOK = {}, LOOK_ID = { 'npc-friend': 'nature2', 'npc-ribbon': 'scarlet', 'npc-photo': 'bakushin', meek: 'miku' };
  const WEAR = { shiro: 'coat', kiryu: 'vest' };
  function lookOf(id) { if (LOOK[id] !== undefined) return LOOK[id]; const k = LOOK_ID[id] || id, S = typeof CHIBI !== 'undefined' && CHIBI[k];
    if (!S || typeof chibiParts === 'undefined') return (LOOK[id] = null); const P = chibiParts(S), L = { id: k, img: {}, ec: P.ec[0], hair: S.h, hairD: S.hd || chShade(S.h, -.22), fox: !!S.fox, human: !!S.human, wear: WEAR[k] || 'jersey', tie: S.tie || '#1d1a22', o: S.o || '#7a7f8c', o2: S.o2 || '#ffffff', ownFace: true };
    for (const n of ['back', 'head', 'face', 'mouth', 'over']) { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(P[n]); L.img[n] = im; }
    return (LOOK[id] = L); }
  const drawPart = (c, im) => { if (im && im.complete && im.naturalWidth) c.drawImage(im, -64, -254, 128, 174); };
  const JERSEY = '#c8303a', JERSEY_D = '#a52730';
  function arm(c, m, a, e, hand, j) {
    c.save(); c.translate(m * 27.5 + j, -132 + j * .5); c.rotate(-m * a);
    const SL = granOn ? C.skin : gymOn ? '#fbfbfd' : lookOn ? (lookOn.wear === 'coat' ? '#f4f4f8' : lookOn.wear === 'vest' || lookOn.wear === 'gym' ? '#fbfbfd' : lookOn.wear === 'race' ? lookOn.o : lookOn.wear === 'uniform' ? C.pur : JERSEY) : C.pur;
    c.fillStyle = swimOn ? C.skin : SL; rr(c, swimOn ? -5.5 : -6.5, -4, swimOn ? 11 : 13, 24, 6); c.fill();
    c.translate(0, 18); c.rotate(-m * e);
    if (!swimOn) { c.fillStyle = SL; rr(c, -6.5, -3, 13, 10, 5); c.fill(); c.fillStyle = lookOn && lookOn.wear === 'coat' ? '#dfe0ea' : '#fff'; rr(c, -6.5, 5, 13, 6, 2); c.fill(); }
    c.fillStyle = C.skin; rr(c, -5.5, swimOn ? -2 : 10, 11, swimOn ? 29 : 17, 5); c.fill();
    if (granOn) { c.fillStyle = '#1d1a22'; rr(c, -6, 14, 12, 9, 3); c.fill(); c.fillStyle = '#c8303a'; rr(c, -6.5, 12, 13, 3, 1.5); c.fill(); }
    if (hand === 'v') { c.strokeStyle = C.skin; c.lineWidth = 3.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-2, 24); c.lineTo(-5, 34); c.moveTo(2, 24); c.lineTo(5, 34); c.stroke(); }
    if (hand === 'fist') { c.fillStyle = C.skin; ell(c, 0, 25, 7, 6); c.fill(); }
    c.restore();
  }
  function leg(c, m, l, k, dir, j) {
    c.save(); c.translate(m * 9 + j, -50); c.rotate(-l * (dir || 1));
    const LG = gymOn ? C.skin : lookOn ? (lookOn.wear === 'jersey' ? JERSEY_D : lookOn.wear === 'coat' ? '#1f1d24' : lookOn.wear === 'uniform' || lookOn.wear === 'race' ? C.leg : C.skin) : C.leg;
    c.fillStyle = swimOn || granOn ? C.skin : LG; rr(c, -5, -2, 10, 26, 4); c.fill();
    c.translate(0, 23); c.rotate(k * (dir || 1));
    c.fillStyle = swimOn ? C.skin : granOn ? '#1d1a22' : lookOn && lookOn.wear === 'vest' ? '#2a2830' : LG; rr(c, -5, -2, 10, 24, 4); c.fill();
    if (granOn) { c.fillStyle = '#c8303a'; c.fillRect(-5, 1, 10, 2.4); c.fillRect(-5, 5, 10, 1.4); } // 무릎양말 빨간 줄
    if (swimOn) { c.fillStyle = '#f6cfc0'; rr(c, -6 + 3 * dir, 18, 12, 6, 3); c.fill(); } // 맨발
    else { c.fillStyle = granOn ? '#f4f4f6' : C.shoe; rr(c, -7 + 3 * dir, 17, 14, 7, 3); c.fill(); if (granOn) { c.fillStyle = '#c8303a'; c.fillRect(-6 + 3 * dir, 21, 12, 1.6); } } // 알레그리아 승부복은 흰 운동화
    c.restore();
  }
  function eyes(c, kind, lx, t) {
    const E = [-10 + lx, 10 + lx], y = -167;
    c.strokeStyle = C.ink; c.fillStyle = C.ink; c.lineWidth = 2; c.lineCap = 'round';
    if (kind === 'blink' || kind === 'closed') { E.forEach(ex => { c.beginPath(); c.moveTo(ex - 4.5, y); c.quadraticCurveTo(ex, y + 2.5, ex + 4.5, y); c.stroke(); }); return; }
    if (kind === 'happy' || kind === 'joy') { E.forEach(ex => { c.beginPath(); c.arc(ex, y + 1, 4.5, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }); return; }
    if (kind === 'effort') { E.forEach((ex, i) => { const d = i ? -1 : 1; c.beginPath(); c.moveTo(ex - 4 * d, y - 4); c.lineTo(ex + 3 * d, y); c.lineTo(ex - 4 * d, y + 4); c.stroke(); }); return; }
    if (kind === 'swirl') { E.forEach(ex => { c.beginPath(); for (let a = 0; a < 10; a += .3) { const r = a * .45; const px = ex + Math.cos(a + t / 90) * r, py = y + Math.sin(a + t / 90) * r; a ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }); return; }
    const half = kind === 'tired', down = kind === 'focus';
    E.forEach(ex => { c.fillStyle = eyeCol || '#6b3a2a'; ell(c, ex, y + (down ? 1.5 : 0), 3.6, half ? 3 : 4.8); c.fill();
      if (half) { c.fillStyle = C.skin; c.fillRect(ex - 5, y - 6, 10, 4.5); c.strokeStyle = C.ink; c.beginPath(); c.moveTo(ex - 4.5, y - 1.6); c.lineTo(ex + 4.5, y - 1.6); c.stroke(); }
      if (kind === 'sparkle') { c.fillStyle = '#fff'; star(c, ex + 1, y - 1.5, 2.6, 1, 4); c.fill(); }
      else if (!half) { c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + 1.2, y - 2 + (down ? 2 : 0), 1.4, 0, TAU); c.fill(); } });
    if (kind === 'sad') { c.strokeStyle = C.ink; c.beginPath(); c.moveTo(-16 + lx, -178); c.lineTo(-6 + lx, -175); c.moveTo(16 + lx, -178); c.lineTo(6 + lx, -175); c.stroke(); }
  }
  function mouth(c, kind, lx) {
    const x = lx, y = -155; c.strokeStyle = C.ink; c.lineWidth = 1.6;
    if (kind === 'open') { c.fillStyle = '#b8455a'; c.beginPath(); c.moveTo(x - 5, y - 2); c.quadraticCurveTo(x, y + 7, x + 5, y - 2); c.closePath(); c.fill(); c.fillStyle = '#f08a9c'; ell(c, x, y + 2.5, 2.4, 1.4); c.fill(); return; }
    if (kind === 'grit') { c.fillStyle = '#fff'; rr(c, x - 5, y - 3, 10, 5, 1.5); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 5, y - .5); c.lineTo(x + 5, y - .5); c.stroke(); return; }
    if (kind === 'o') { c.fillStyle = '#b8455a'; ell(c, x, y, 2.4, 3); c.fill(); return; }
    if (kind === 'wave') { c.beginPath(); c.moveTo(x - 6, y); c.quadraticCurveTo(x - 3, y - 3, x, y); c.quadraticCurveTo(x + 3, y + 3, x + 6, y); c.stroke(); return; }
    if (kind === 'flat') { c.beginPath(); c.moveTo(x - 3.5, y - 1); c.lineTo(x + 3.5, y - 1); c.stroke(); return; }
    if (kind === 'frown') { c.beginPath(); c.arc(x, y + 4, 4, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); return; }
    c.beginPath(); c.arc(x, y - 3, 4, Math.PI * .15, Math.PI * .85); c.stroke();
  }
  const FACES = { // 얼굴 = 눈 + 입
    idle: ['open', 'smile'], blink: ['blink', 'smile'], happy: ['happy', 'open'], great: ['sparkle', 'open'], good: ['open', 'open'],
    effort: ['effort', 'grit'], sad: ['sad', 'frown'], fail: ['swirl', 'wave'], tired: ['tired', 'flat'], bad: ['tired', 'frown'], focus: ['focus', 'flat'], wow: ['open', 'o'], calm: ['closed', 'smile'],
  };
  function star(c, x, y, R, r, n) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rad = i % 2 ? r : R; c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); } c.closePath(); }

  // 다른 말딸 몸통(옷) — 왼팔은 몸 뒤 · 앞 순서를 안맹과 같게
  function granBody(c, p) { // 그란 알레그리아 승부복(정답지 umamusu.wiki Race 그림 · 게임토라 chara_stand_1131_113101)
    c.fillStyle = '#c8303a'; c.beginPath(); c.moveTo(14, -92); c.quadraticCurveTo(30, -80, 26, -56); c.lineTo(18, -60); c.quadraticCurveTo(20, -78, 8, -88); c.closePath(); c.fill(); // 뒤 허리 빨간 띠
    c.fillStyle = '#1d1a22'; c.beginPath(); c.moveTo(-21, -94); c.lineTo(21, -94); c.quadraticCurveTo(25, -80, 23, -70); c.lineTo(4, -70); c.lineTo(0, -76); c.lineTo(-4, -70); c.lineTo(-23, -70); c.quadraticCurveTo(-25, -80, -21, -94); c.closePath(); c.fill(); // 검정 반바지
    c.fillStyle = '#c8303a'; c.fillRect(-21, -96, 42, 5); c.strokeStyle = '#e8b83a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-20, -89); c.quadraticCurveTo(-6, -84, 8, -89); c.stroke(); // 빨간 허리띠 · 금 사슬
    c.fillStyle = C.skin; rr(c, -18, -116, 36, 22, 6); c.fill(); // 배
    c.fillStyle = '#c8303a'; rr(c, -21, -140, 42, 28, 8); c.fill(); c.strokeStyle = 'rgba(60,10,20,.45)'; c.lineWidth = 1.2; c.beginPath(); for (let k = -16; k <= 16; k += 8) { c.moveTo(k, -139); c.lineTo(k, -113); } c.moveTo(-20, -130); c.lineTo(20, -130); c.moveTo(-20, -121); c.lineTo(20, -121); c.stroke(); // 빨간 체크 윗옷
    c.fillStyle = '#1d1a22'; c.beginPath(); c.moveTo(-23, -142); c.lineTo(-9, -142); c.lineTo(-13, -110); c.lineTo(-24, -112); c.closePath(); c.fill(); c.beginPath(); c.moveTo(23, -142); c.lineTo(9, -142); c.lineTo(13, -110); c.lineTo(24, -112); c.closePath(); c.fill(); // 검정 조끼 재킷
    c.strokeStyle = '#e8b83a'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-9, -142); c.lineTo(-13, -110); c.lineTo(-24, -112); c.moveTo(9, -142); c.lineTo(13, -110); c.lineTo(24, -112); c.stroke(); // 금 테
    c.fillStyle = '#e8b83a'; c.fillRect(-25, -143, 9, 4); c.fillRect(16, -143, 9, 4); // 견장
    c.fillStyle = '#c8303a'; c.beginPath(); c.moveTo(0, -136); c.lineTo(-9, -141); c.lineTo(-8, -130); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, -136); c.lineTo(9, -141); c.lineTo(8, -130); c.closePath(); c.fill(); c.fillStyle = '#e8b83a'; c.beginPath(); c.arc(0, -136, 2.4, 0, TAU); c.fill(); // 리본 · 금 단추
    c.fillStyle = '#f2c14e'; c.beginPath(); c.arc(-17, -122, 3.2, 0, TAU); c.fill(); c.fillStyle = '#3d8ae0'; c.beginPath(); c.arc(17, -124, 2.8, 0, TAU); c.fill(); // 배지
    if (!p.armBehindL) arm(c, -1, p.aL, p.eL, p.handL, jit(5)); }
  function gymBody(c, p) { const sv = lookOn; lookOn = { wear: 'gym' }; lookBody(c, p); lookOn = sv; } // 안맹(카드 그림 없음)도 같은 체육복 — 그리는 곳은 lookBody 한 곳
  function lookBody(c, p) { const L = lookOn;
    if (L.wear === 'gym') { // 체육복: 흰 티 + 게이트 색 블루머 · 깃 · 소매 테 + 번호천 (race_research 3-2)
      const G = p.gymCol || '#e04a3f', T = p.gymTrim || G;
      c.fillStyle = G; c.beginPath(); c.moveTo(-21, -94); c.lineTo(21, -94); c.quadraticCurveTo(26, -76, 24, -62); c.quadraticCurveTo(12, -58, 4, -66); c.lineTo(-4, -66); c.quadraticCurveTo(-12, -58, -24, -62); c.quadraticCurveTo(-26, -76, -21, -94); c.closePath(); c.fill();
      c.fillStyle = '#fbfbfd'; rr(c, -22, -140, 44, 50, 9); c.fill(); c.fillStyle = 'rgba(60,60,110,.12)'; rr(c, 6, -138, 16, 46, 7); c.fill();
      if (p.back) { c.fillStyle = T; c.fillRect(-12, -142, 24, 4); }
      else { c.strokeStyle = T; c.lineWidth = 3.2; c.beginPath(); c.moveTo(-12, -141); c.lineTo(0, -129); c.lineTo(12, -141); c.stroke();
        c.fillStyle = p.bibCol || '#ffffff'; rr(c, -13, -124, 26, 22, 3); c.fill(); c.strokeStyle = 'rgba(40,40,60,.35)'; c.lineWidth = 1; rr(c, -13, -124, 26, 22, 3); c.stroke();
        c.fillStyle = p.bibInk || '#1d1a22'; c.font = 'bold 15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(p.bib || ''), 0, -112.5); }
      if (!p.armBehindL) arm(c, -1, p.aL, p.eL, p.handL, jit(5)); return; }
    if (L.wear === 'race') { // G1 승부복: 카드 그림 옷 색(윗옷 · 치마 = o · 깃 = o2) — 모양은 감
      c.fillStyle = L.o; c.beginPath(); c.moveTo(-22, -92); c.lineTo(22, -92); c.lineTo(33, -52); c.lineTo(-33, -52); c.closePath(); c.fill();
      c.strokeStyle = L.o2; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-31, -57); c.lineTo(31, -57); c.stroke();
      c.fillStyle = L.o; rr(c, -22, -140, 44, 52, 9); c.fill(); c.fillStyle = 'rgba(20,20,50,.16)'; rr(c, 6, -138, 16, 48, 7); c.fill();
      if (!p.back) { c.fillStyle = L.o2; c.beginPath(); c.moveTo(-20, -140); c.lineTo(20, -140); c.lineTo(0, -116); c.closePath(); c.fill(); c.fillStyle = L.tie; c.beginPath(); c.moveTo(-6, -126); c.lineTo(6, -126); c.lineTo(0, -114); c.closePath(); c.fill(); }
      else { c.fillStyle = L.o2; c.fillRect(-14, -142, 28, 5); }
      if (!p.armBehindL) arm(c, -1, p.aL, p.eL, p.handL, jit(5)); return; }
    if (L.wear === 'coat') { // 시로 소장: 흰 셔츠 + 느슨한 검정 넥타이 + 체크 치마 + 큰 흰 연구 가운
      c.fillStyle = '#3a3440'; c.beginPath(); c.moveTo(-22, -92); c.lineTo(22, -92); c.lineTo(30, -54); c.lineTo(-30, -54); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1.2; for (let i = -24; i <= 24; i += 8) { c.beginPath(); c.moveTo(i, -92); c.lineTo(i * 1.25, -54); c.stroke(); }
      c.fillStyle = '#fbfbfd'; rr(c, -20, -140, 40, 50, 8); c.fill();
      c.fillStyle = L.tie; c.beginPath(); c.moveTo(-3, -134); c.lineTo(3, -134); c.lineTo(5, -104); c.lineTo(0, -98); c.lineTo(-5, -104); c.closePath(); c.fill();
      c.fillStyle = '#f2f2f7'; c.beginPath(); c.moveTo(-26, -142); c.lineTo(-12, -142); c.lineTo(-8, -60); c.lineTo(-34, -56); c.closePath(); c.fill(); c.beginPath(); c.moveTo(26, -142); c.lineTo(12, -142); c.lineTo(8, -60); c.lineTo(34, -56); c.closePath(); c.fill();
      c.fillStyle = 'rgba(60,60,110,.12)'; c.fillRect(-34, -60, 26, 4); c.fillRect(8, -60, 26, 4);
      if (!p.armBehindL) arm(c, -1, p.aL, p.eL, p.handL, jit(5)); return; }
    if (L.wear === 'vest') { // 키류인: 흰 프릴 블라우스 + 검은 조끼(금 단추) + 짙은 치마
      c.fillStyle = '#2a2830'; c.beginPath(); c.moveTo(-22, -92); c.lineTo(22, -92); c.lineTo(28, -54); c.lineTo(-28, -54); c.closePath(); c.fill();
      c.fillStyle = '#fbfbfd'; rr(c, -22, -140, 44, 52, 9); c.fill();
      c.fillStyle = '#26283a'; c.beginPath(); c.moveTo(-22, -134); c.lineTo(-6, -122); c.lineTo(0, -90); c.lineTo(-22, -90); c.closePath(); c.fill(); c.beginPath(); c.moveTo(22, -134); c.lineTo(6, -122); c.lineTo(0, -90); c.lineTo(22, -90); c.closePath(); c.fill();
      c.fillStyle = '#e0b040'; [-112, -102].forEach(y => { c.beginPath(); c.arc(-4, y, 1.8, 0, TAU); c.fill(); c.beginPath(); c.arc(4, y, 1.8, 0, TAU); c.fill(); });
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-10, -142); c.quadraticCurveTo(0, -132, 10, -142); c.lineTo(6, -134); c.quadraticCurveTo(0, -128, -6, -134); c.closePath(); c.fill();
      if (!p.armBehindL) arm(c, -1, p.aL, p.eL, p.handL, jit(5)); return; }
    if (L.wear === 'uniform') { // 교복(지능 Lv1~3 · 영상): 보라 세일러 · 흰 깃 · 치마
      c.fillStyle = C.pur; c.beginPath(); c.moveTo(-22, -92); c.lineTo(22, -92); c.lineTo(32, -52); c.lineTo(-32, -52); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-30, -58); c.lineTo(30, -58); c.stroke();
      c.fillStyle = C.pur; rr(c, -22, -140, 44, 52, 9); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-22, -140); c.lineTo(22, -140); c.lineTo(0, -114); c.closePath(); c.fill(); c.fillStyle = C.purD; c.beginPath(); c.moveTo(0, -118); c.lineTo(-9, -124); c.lineTo(-7, -110); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, -118); c.lineTo(9, -124); c.lineTo(7, -110); c.closePath(); c.fill();
      if (!p.armBehindL) arm(c, -1, p.aL, p.eL, p.handL, jit(5)); return; }
    // 체육복(빨강 저지 · 흰 줄 · 지퍼) — 바지는 다리 색
    c.fillStyle = JERSEY_D; c.beginPath(); c.moveTo(-20, -94); c.lineTo(20, -94); c.lineTo(24, -60); c.lineTo(-24, -60); c.closePath(); c.fill();
    c.fillStyle = JERSEY; rr(c, -22, -140, 44, 52, 9); c.fill();
    c.fillStyle = 'rgba(80,10,20,.16)'; rr(c, 6, -138, 16, 48, 7); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -132); c.lineTo(0, -90); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-14, -142); c.lineTo(0, -128); c.lineTo(14, -142); c.lineTo(9, -142); c.lineTo(0, -134); c.lineTo(-9, -142); c.closePath(); c.fill();
    c.fillRect(-22, -126, 3, 30); c.fillRect(19, -126, 3, 30);
    if (!p.armBehindL) arm(c, -1, p.aL, p.eL, p.handL, jit(5)); }
  // 다른 말딸 머리: 카드 그림 머리판 → 평상시엔 카드 눈 · 입, 다른 표정은 꼭두각시 눈(카드 눈 색) · 입 → 덧그림(눈썹 · 안경 · 눈 덮는 앞머리)
  function lookHead(c, p, fk, t) { const L = lookOn, I = L.img;
    drawPart(c, I.head);
    const plain = p.face === 'idle' || p.face == null;
    if (plain) { drawPart(c, I.face); drawPart(c, I.mouth); }
    else { c.fillStyle = 'rgba(240,120,150,.35)'; ell(c, -14 + p.lx, -160, 5, 3); c.fill(); ell(c, 14 + p.lx, -160, 5, 3); c.fill(); eyes(c, fk[0], p.lx, t); mouth(c, fk[1], p.lx); }
    drawPart(c, I.over);
    if (p.sweat) { c.fillStyle = '#9fd6f5'; c.beginPath(); c.moveTo(27, -190); c.quadraticCurveTo(33, -180, 29, -176); c.quadraticCurveTo(23, -180, 27, -190); c.fill(); }
    if (p.face === 'bad' || p.face === 'fail') { c.strokeStyle = 'rgba(80,90,160,.55)'; c.lineWidth = 1.6; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-14 + i * 7, -200); c.lineTo(-14 + i * 7, -186); c.stroke(); } } }

  function drawChibi(c, x, y, s, t, P) {
    const p = Object.assign({ rot: 0, by: 0, aL: .08, aR: .08, eL: 0, eR: 0, lL: 0, lR: 0, kL: 0, kR: 0, ht: 0, lx: 0, face: 'idle', dir: 0, shadowDx: 0, noLegs: false, noShadow: false, handL: null, handR: null, ear: 0, sweat: false, squash: 1 }, P || {});
    const fk = FACES[p.face] || FACES.idle; swimOn = !!p.swim; gymOn = p.wear === 'gym'; granOn = p.wear === 'gran' && !p.look; lookOn = p.look || null; if (lookOn && p.wear) lookOn = Object.assign({}, lookOn, { wear: p.wear }); eyeCol = lookOn ? lookOn.ec : null;
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    if (!p.noShadow) { c.fillStyle = 'rgba(46,44,90,.16)'; ell(c, p.shadowDx, 2, 38, 7); c.fill(); }
    c.translate(0, p.by); if (p.squash !== 1) c.scale(1 / Math.sqrt(p.squash), p.squash);
    const tailBack = () => { if (!lookOn || lookOn.human || lookOn.fox) return; const w = Math.sin(t / 110) * .16; c.save(); c.translate(8, -66); c.rotate(-Math.PI / 2 + .12 + w); c.fillStyle = lookOn.hairD; c.beginPath(); c.moveTo(-4, 0); c.bezierCurveTo(-10, 16, -7, 36, 0, 52); c.bezierCurveTo(7, 36, 10, 16, 4, 0); c.closePath(); c.fill(); c.strokeStyle = lookOn.hair; c.globalAlpha = .7; c.lineWidth = 2.2; c.beginPath(); c.moveTo(.5, 6); c.quadraticCurveTo(-2, 28, .5, 44); c.stroke(); c.globalAlpha = 1; c.restore(); }; // 뒷모습 꼬리: 엉덩이 오른쪽 옆으로 수평(race_research f_05 · f_22)
    if (lookOn && !lookOn.human && !p.noLegs && !p.back) { // 꼬리(말딸 = 머리색 말꼬리 · 시로 = 회색 여우 꼬리 끝 흰색) — 엉덩이 뒤에서 살랑
      const sw = Math.sin(t / 260) * .1, bk = p.dir ? -Math.sign(p.dir) : 1, ang = p.dir ? 1.2 + Math.sin(t / 120) * .08 : .72 + sw; c.save(); c.translate(bk * 4, -62); c.rotate(-bk * ang); if (!p.dir) c.scale(1, .8);
      if (lookOn.fox) { c.fillStyle = '#6e6a76'; c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(-22, 30, 8, 52); c.quadraticCurveTo(26, 30, 8, 0); c.closePath(); c.fill(); c.fillStyle = '#f4f2f6'; c.beginPath(); c.moveTo(-2, 40); c.quadraticCurveTo(4, 56, 8, 52); c.quadraticCurveTo(16, 44, 14, 38); c.closePath(); c.fill(); }
      else { c.fillStyle = lookOn.hairD; c.beginPath(); c.moveTo(-3.5, 0); c.bezierCurveTo(-10, 16, -8, 38, 0, 56); c.bezierCurveTo(8, 38, 10, 16, 3.5, 0); c.closePath(); c.fill(); c.strokeStyle = lookOn.hair; c.globalAlpha = .7; c.lineWidth = 2.2; c.beginPath(); c.moveTo(.5, 6); c.quadraticCurveTo(-2, 28, .5, 46); c.stroke(); c.globalAlpha = 1; }
      c.restore(); }
    if (!p.noLegs) { leg(c, -1, p.lL, p.kL, p.dir, jit(1)); leg(c, 1, p.lR, p.kR, p.dir, jit(2)); }
    c.save(); c.translate(0, -52); c.rotate(p.rot); c.translate(0, 52);
    const head = (fn) => { c.save(); c.translate(jit(3), -150 + jit(4) * .6); c.rotate(p.ht); c.translate(0, 150); fn(); c.restore(); };
    head(() => { if (lookOn) drawPart(c, lookOn.img.back); else { c.fillStyle = C.hairD; ell(c, 0, -172, 36, 40); c.fill(); } });
    if (p.armBehindL) arm(c, -1, p.aL, p.eL, p.handL, jit(5));
    if (p.armBehindR) arm(c, 1, p.aR, p.eR, p.handR, jit(6));
    if (swimOn) {
      const SW = '#252a52';
      c.fillStyle = SW; rr(c, -22, -140, 44, 52, 9); c.fill();
      c.beginPath(); c.moveTo(-22, -94); c.lineTo(22, -94); c.lineTo(23, -62); c.quadraticCurveTo(13, -55, 9, -47); c.lineTo(-9, -47); c.quadraticCurveTo(-13, -55, -23, -62); c.closePath(); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(23, -62); c.quadraticCurveTo(13, -55, 9, -47); c.moveTo(-23, -62); c.quadraticCurveTo(-13, -55, -9, -47); c.stroke();
      c.fillStyle = 'rgba(10,10,40,.22)'; rr(c, 6, -138, 16, 46, 7); c.fill(); // 몸통 그늘(빛은 왼쪽 위)
      c.fillStyle = C.skin; c.beginPath(); c.moveTo(-13, -140.5); c.quadraticCurveTo(0, -122, 13, -140.5); c.closePath(); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-13, -140); c.quadraticCurveTo(0, -122, 13, -140); c.stroke();
      if (!p.armBehindL) arm(c, -1, p.aL, p.eL, p.handL, jit(5));
    } else if (lookOn) { lookBody(c, p); } else if (gymOn) { gymBody(c, p); } else if (granOn) { granBody(c, p); } else {
    // 치마 · 몸통
    c.fillStyle = C.pur; c.beginPath(); c.moveTo(-22, -92); c.lineTo(22, -92); c.lineTo(34, -50); c.lineTo(-34, -50); c.closePath(); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-32, -56); c.lineTo(32, -56); c.stroke();
    c.fillStyle = C.pur; rr(c, -22, -140, 44, 52, 9); c.fill();
    c.fillStyle = 'rgba(40,20,90,.14)'; rr(c, 6, -138, 16, 48, 7); c.fill(); // 몸통 그늘(빛은 왼쪽 위)
    if (!p.armBehindL) arm(c, -1, p.aL, p.eL, p.handL, jit(5));
    // 칼라 · 넥타이
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-22, -140); c.lineTo(22, -140); c.lineTo(0, -112); c.closePath(); c.fill();
    c.fillStyle = C.pur; c.beginPath(); c.moveTo(-12, -140); c.lineTo(12, -140); c.lineTo(0, -124); c.closePath(); c.fill();
    c.fillStyle = C.purD; c.beginPath(); c.moveTo(0, -118); c.lineTo(-12, -124); c.lineTo(-10, -110); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, -118); c.lineTo(12, -124); c.lineTo(10, -110); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-3, -116); c.lineTo(-8, -96); c.lineTo(-1, -98); c.closePath(); c.fill(); c.beginPath(); c.moveTo(3, -116); c.lineTo(8, -96); c.lineTo(1, -98); c.closePath(); c.fill();
    }
    head(() => { if (lookOn) { lookHead(c, p, fk, t); return; }
      c.fillStyle = C.skin; rr(c, -6, -150, 12, 12, 3); c.fill(); ell(c, 0, -172, 27, 28); c.fill();
      [-1, 1].forEach(m => { c.save(); c.translate(m * 22, -196); c.rotate(m * p.ear); c.translate(-m * 22, 196);
        c.fillStyle = C.hair; c.beginPath(); c.moveTo(m * 14, -196); c.lineTo(m * 30, -232); c.lineTo(m * 34, -192); c.closePath(); c.fill();
        c.fillStyle = '#f6b3c4'; c.beginPath(); c.moveTo(m * 19, -198); c.lineTo(m * 29, -222); c.lineTo(m * 30, -198); c.closePath(); c.fill(); c.restore(); });
      c.fillStyle = '#d23a3a'; ell(c, 30, -208, 7, 10, .4); c.fill();
      c.fillStyle = '#f2c14e'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(24 + i * 5, -200); c.lineTo(27 + i * 5, -190); c.lineTo(30 + i * 5, -200); c.closePath(); c.fill(); }
      c.fillStyle = C.hair; c.beginPath(); c.moveTo(-30, -170); c.quadraticCurveTo(-32, -206, 0, -204); c.quadraticCurveTo(32, -206, 30, -170);
      c.lineTo(24, -178); c.lineTo(18, -164); c.lineTo(10, -180); c.lineTo(4, -166); c.lineTo(-4, -180); c.lineTo(-12, -164); c.lineTo(-18, -180); c.lineTo(-24, -166); c.closePath(); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-5, -204); c.quadraticCurveTo(-2, -190, -7, -172); c.lineTo(2, -170); c.quadraticCurveTo(4, -190, 5, -204); c.closePath(); c.fill();
      c.fillStyle = C.hair; c.beginPath(); c.moveTo(-30, -176); c.quadraticCurveTo(-36, -150, -28, -136); c.lineTo(-22, -150); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(30, -176); c.quadraticCurveTo(36, -150, 28, -136); c.lineTo(22, -150); c.closePath(); c.fill();
      c.fillStyle = 'rgba(240,120,150,.35)'; ell(c, -14 + p.lx, -160, 5, 3); c.fill(); ell(c, 14 + p.lx, -160, 5, 3); c.fill();
      eyes(c, fk[0], p.lx, t); mouth(c, fk[1], p.lx);
      if (p.sweat) { c.fillStyle = '#9fd6f5'; c.beginPath(); c.moveTo(27, -190); c.quadraticCurveTo(33, -180, 29, -176); c.quadraticCurveTo(23, -180, 27, -190); c.fill(); }
      if (p.face === 'bad' || p.face === 'fail') { c.strokeStyle = 'rgba(80,90,160,.55)'; c.lineWidth = 1.6; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-14 + i * 7, -200); c.lineTo(-14 + i * 7, -186); c.stroke(); } }
    });
    if (!p.armBehindR) arm(c, 1, p.aR, p.eR, p.handR, jit(6));
    if (p.back) { head(() => { const hc = lookOn ? lookOn.hair : C.hair, hd = lookOn ? lookOn.hairD : C.hairD; c.fillStyle = hc; ell(c, 0, -173, 29.5, 30.5); c.fill(); /* 아래 짙은 타원은 얼굴처럼 보여 뺌(11-09 큰 그림) */ c.strokeStyle = hd; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -200); c.quadraticCurveTo(2, -180, 0, -150); c.stroke(); });
      tailBack(); }
    if (p.prop) p.prop(c);
    c.restore(); c.restore();
  }

  // 서포트 카드 꼬마(SD): 머리색 = 카드 색. 우정이면 무지개 고리.
  function rainbow(c, x0, y0, x1, y1) { const g = c.createLinearGradient(x0, y0, x1, y1); ['#ff6b8a', '#ffb347', '#ffe66b', '#7ee081', '#6bc7ff', '#b28bff'].forEach((col, i) => g.addColorStop(i / 5, col)); return g; }
  function drawMini(c, x, y, s, t, card, P) {
    const p = Object.assign({ run: 0, swim: false, lift: 0, sit: false, face: 'idle', by: 0 }, P || {});
    const hc = card.color || '#888';
    c.save(); c.translate(x + jit(9 + x), y + p.by); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
    if (!p.swim && !p.sit) { c.fillStyle = 'rgba(46,44,90,.16)'; ell(c, 0, 2, 22, 5); c.fill(); }
    if (card.friend) { c.save(); c.globalAlpha = .9; c.strokeStyle = rainbow(c, -30, -90, 30, 0); c.lineWidth = 5; ell(c, 0, -48, 34, 52); c.stroke(); c.restore(); }
    if (!p.swim && !p.sit) { // 다리
      c.strokeStyle = '#2f2a44'; c.lineWidth = 7; const r = p.run;
      c.beginPath(); c.moveTo(-5, -26); c.lineTo(-5 + Math.sin(r) * 10, -2 - Math.max(0, Math.cos(r)) * 4); c.moveTo(5, -26); c.lineTo(5 - Math.sin(r) * 10, -2 - Math.max(0, -Math.cos(r)) * 4); c.stroke();
    }
    c.fillStyle = '#c8303a'; rr(c, -14, -50, 28, 28, 8); c.fill(); c.fillStyle = '#fff'; c.fillRect(-1, -50, 2, 28); // 체육복(영상: 빨간 저지)
    c.strokeStyle = '#c8303a'; c.lineWidth = 7; const ar = p.swim ? Math.sin(t / 220) * 2.4 : p.lift ? -2.6 + p.lift : Math.sin(p.run) * .9;
    c.beginPath(); c.moveTo(-12, -46); c.lineTo(-12 - Math.sin(ar) * 14, -46 + Math.cos(ar) * 14); c.moveTo(12, -46); c.lineTo(12 + Math.sin(-ar) * 14 * (p.swim ? -1 : 1), -46 + Math.cos(ar) * 14); c.stroke();
    // 머리
    c.fillStyle = hc; c.beginPath(); c.moveTo(-15, -74); c.lineTo(-11, -96); c.lineTo(-3, -80); c.closePath(); c.fill(); c.beginPath(); c.moveTo(15, -74); c.lineTo(11, -96); c.lineTo(3, -80); c.closePath(); c.fill();
    c.fillStyle = '#fde6da'; ell(c, 0, -66, 17, 17); c.fill();
    c.fillStyle = hc; c.beginPath(); c.moveTo(-18, -64); c.quadraticCurveTo(-19, -86, 0, -85); c.quadraticCurveTo(19, -86, 18, -64); c.lineTo(12, -72); c.lineTo(6, -64); c.lineTo(0, -73); c.lineTo(-6, -64); c.lineTo(-12, -72); c.closePath(); c.fill();
    const fk = FACES[p.face] || FACES.idle; c.save(); c.translate(0, -68 + 167 * .62); c.scale(.62, .62); eyes(c, fk[0], 0, t); c.restore();
    c.strokeStyle = C.ink; c.lineWidth = 1.4; c.beginPath(); c.arc(0, -59, 2.6, Math.PI * .15, Math.PI * .85); c.stroke();
    if (p.sit) { c.fillStyle = '#9a6a42'; c.fillRect(-28, -34, 56, 6); c.fillStyle = '#7d5434'; c.fillRect(-25, -28, 50, 30); c.fillStyle = '#fff'; c.fillRect(-12, -38, 22, 4); }
    c.restore();
  }

  // ================= 홈 대기 동작 =================
  // 영상(16040944 · 2121~2129초, 2154초~): 홈에서 캐릭터는 숨 쉬듯 살짝 흔들리고, 몇 초마다 포즈를 바꾼다(이마에 손 경례 · 브이 · 가슴 앞 두 손).
  // 훈련 고르는 화면에선 훈련마다 포즈가 다르다(스피드: 팔 스트레칭 · 수영장: 두 손 모음 · 교실: 턱에 손).
  const POSES = {
    rest:    { aL: .08, aR: .08, eL: 0, eR: 0 },
    salute:  { aR: 2.2, eR: 1.9, handR: null, ht: -.05 },
    peace:   { aR: .5, eR: 2.5, handR: 'v', ht: .06, face: 'happy' },
    chest:   { aL: -.35, eL: -1.5, aR: -.35, eR: -1.5, ht: .04, face: 'calm' },
    stretch: { aL: 2.9, aR: 2.9, eL: .1, eR: .1, by: -2, face: 'happy' },
    hop:     { aL: .9, aR: .9, by: -14, face: 'happy' },
    // 훈련 고르기
    t_wig:   { aR: -.9, eR: -.4, aL: -.2, eL: -1.7, rot: .03, face: 'idle' },
    t_make:  { aL: -.35, eL: -1.5, aR: -.35, eR: -1.5, face: 'calm' },
    t_cloth: { aR: .3, eR: 2.6, handR: 'fist', aL: .1, face: 'effort' },
    t_pose:  { aR: 2.5, eR: .6, handR: 'fist', aL: .15, face: 'good' },
    t_mind:  { aR: .1, eR: 2.75, ht: .1, face: 'focus' },
  };
  let TOFF = null;
  function moodFace(mood, hp) { if (hp != null && hp < 25) return 'tired'; return ['bad', 'tired', 'idle', 'good', 'great'][clamp(mood == null ? 2 : mood, 0, 4)]; }
  function drawHomeIdle(c, x, y, s, t, o) {
    o = o || {}; return withStyle(o.style, t, () => {
      const rm = o.reduce != null ? o.reduce : reduced(); const T = rm ? 0 : tq(t);
      let base = Object.assign({}, POSES.rest), face = o.face || moodFace(o.mood, o.hp);
      if (o.face === 'happy') face = 'happy';
      const low = (o.mood != null && o.mood <= 1) || (o.hp != null && o.hp < 25);
      // 숨 · 흔들림
      base.by = rm ? 0 : Math.sin(T / 900) * 1.4; base.rot = rm ? 0 : Math.sin(T / 2300) * .022; base.ear = rm ? 0 : Math.max(0, Math.sin(T / 3100 * TAU) - .92) * 2.2;
      base.shadowDx = o.shadowDx || 0;
      if (low) { base.rot += .05; base.ht = .12; base.aL = .02; base.aR = .02; }
      let key = o.train ? 't_' + o.train : null;
      if (!key && !rm && !low && !o.face) { // 7초마다 포즈 하나(1.8초)
        const cyc = Math.floor(T / 7000), ph = (T % 7000) / 1000;
        const list = (o.mood || 2) >= 3 ? ['salute', 'peace', 'hop', 'chest', 'stretch'] : ['salute', 'chest', 'peace'];
        if (ph > 3.6 && ph < 5.4) { key = list[Math.floor(hash(cyc) * list.length)]; base._k = Math.sin(clamp((ph - 3.6) / 1.8, 0, 1) * Math.PI); }
      }
      if (o.face === 'happy' && !key) { key = 'peace'; base._k = 1; }
      if (o.face === 'sad') { face = 'sad'; base.ht = .14; base.rot += .04; }
      if (key && POSES[key]) { const P = POSES[key], k = base._k == null ? 1 : easeInOut(base._k);
        for (const n of ['aL', 'aR', 'eL', 'eR', 'ht', 'rot', 'by']) if (P[n] != null) base[n] = lerp(base[n] || 0, P[n] + (n === 'by' ? base.by : 0), k);
        if (key === 'hop') base.by = -Math.abs(Math.sin(k * Math.PI)) * 14;
        if (k > .5) { if (P.handR) base.handR = P.handR; if (P.face && !o.face && face !== 'tired') face = P.face; } }
      // 깜빡임: 3.4~4.9초마다(가끔 두 번)
      if (!rm) { const per = 3400 + hash(Math.floor(t / 4900)) * 1500, ph = t % per; if (ph < 110 || (hash(Math.floor(t / per)) > .7 && ph > 220 && ph < 320)) { if (face === 'idle' || face === 'good' || face === 'great' || face === 'focus') face = 'blink'; } }
      base.face = face; base.swim = !!o.swim;
      if (o.tint) { const cv = c.canvas; if (!TOFF || TOFF.width !== cv.width || TOFF.height !== cv.height) { TOFF = document.createElement('canvas'); TOFF.width = cv.width; TOFF.height = cv.height; } const oc = TOFF.getContext('2d'); oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, TOFF.width, TOFF.height); oc.setTransform(c.getTransform()); drawChibi(oc, x, y, s, T, base); oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-atop'; oc.fillStyle = o.tint; oc.fillRect(0, 0, TOFF.width, TOFF.height); oc.globalCompositeOperation = 'source-over'; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(TOFF, 0, 0); c.restore(); }
      else drawChibi(c, x, y, s, T, base);
      if (face === 'great' && !rm) { c.fillStyle = '#ffd166'; for (let i = 0; i < 3; i++) { const a = T / 700 + i * 2.1; star(c, x + Math.cos(a) * 70 * s, y - 190 * s + Math.sin(a) * 30 * s, 6 * s, 2.4 * s, 4); c.fill(); } }
    });
  }

  // ================= 훈련 컷인 =================
  const STATS = [['wig', '스피드'], ['make', '스태미나'], ['cloth', '파워'], ['pose', '근성'], ['mind', '지능']];
  const TNAME = { wig: '스피드', make: '스태미나', cloth: '파워', pose: '근성', mind: '지능' };
  const FNAME = { wig: '잔디 코스', make: '수영장', cloth: '웨이트룸', pose: '언덕길', mind: '교실' };
  let playing = null;

  // 훈련마다 몸짓: (ms, fail) → {P, sc(배경 흐름), extra(c,w,h,x,y,s)}
  function motion(kind, ms, failAt) {
    const f = failAt != null && ms > failAt ? (ms - failAt) : -1; const P = { dir: 1, lx: 4 };
    if (kind === 'wig') { // 달리기: 걸음 2.6번/초, 몸 앞으로
      const ph = ms / 1000 * TAU * 2.6; P.lL = Math.sin(ph) * .85; P.lR = -Math.sin(ph) * .85; P.kL = Math.max(0, -Math.cos(ph)) * 1.3 + .2; P.kR = Math.max(0, Math.cos(ph)) * 1.3 + .2;
      P.aL = -Math.sin(ph) * .9 - .1; P.aR = Math.sin(ph) * .9 - .1; P.eL = -1.4; P.eR = 1.4; P.rot = .12; P.by = -Math.abs(Math.sin(ph)) * 7; P.face = 'effort'; P.lx = 6;
      if (f >= 0) { const k = easeOut(f / 380); P.rot = lerp(.12, 1.25, k); P.by = lerp(P.by, 30, k); P.lL = lerp(P.lL, -.6, k); P.lR = lerp(P.lR, -.9, k); P.aL = lerp(P.aL, 2.4, k); P.aR = lerp(P.aR, 2.4, k); P.face = 'fail'; }
      return { P, sc: f >= 0 ? Math.min(ms, failAt + 260) * .55 : ms * .55 };
    }
    if (kind === 'make') { // 수영: 물 위로 어깨까지, 두 팔이 번갈아 크게 돈다
      const ph = ms / 1000 * TAU * 1.4; P.aL = Math.PI + Math.sin(ph) * 2.2; P.aR = Math.PI - Math.sin(ph) * 2.2; P.eL = .2; P.eR = .2; P.by = 48 + Math.sin(ph * 2) * 3; P.noLegs = true; P.noShadow = true; P.face = (Math.sin(ph) > .5) ? 'effort' : 'idle'; P.lx = 0; P.armBehindL = Math.cos(ph) > 0; P.armBehindR = Math.cos(ph) < 0;
      if (f >= 0) { const k = easeOut(f / 300); P.by = lerp(P.by, 110, k); P.aL = lerp(P.aL, 2.8, k); P.aR = lerp(P.aR, 2.8, k); P.face = 'fail'; P.armBehindL = P.armBehindR = false; }
      return { P, sc: ms * .3, water: true };
    }
    if (kind === 'cloth') { // 웨이트: 바벨 들었다 놓기(1초에 한 번) + 무릎 굽힘
      const ph = (ms / 1000 * 1.1) % 1, up = Math.sin(ph * Math.PI); P.aL = .25; P.aR = .25; P.eL = up * 2.3; P.eR = up * 2.3; P.kL = (1 - up) * .5; P.kR = (1 - up) * .5; P.lL = -(1 - up) * .25; P.lR = (1 - up) * .25; P.by = (1 - up) * 8; P.face = up > .6 ? 'effort' : 'idle'; P.sweat = up > .5; P.lx = 0; P.dir = 1;
      P.lL = -(1 - up) * .3; P.lR = (1 - up) * .3; // 어깨넓이로 벌림
      if (f >= 0) { const k = easeOut(f / 260); P.eL = lerp(P.eL, 0, k); P.eR = lerp(P.eR, 0, k); P.by = lerp(P.by, 16, k); P.rot = Math.sin(f / 50) * .05 * (1 - k); P.face = 'fail'; }
      const [hxL, hyL] = handPos(-1, P.aL, P.eL), [hxR, hyR] = handPos(1, P.aR, P.eR);
      const shake = up > .8 && f < 0 ? Math.sin(ms / 30) * 1.2 : 0;
      P.prop = c => { const by = (hyL + hyR) / 2 + 2 + shake + (f >= 0 ? easeOut(f / 260) * 46 : 0); c.fillStyle = '#9aa0ad'; c.fillRect(hxL - 30, by - 2.5, hxR - hxL + 60, 5); c.fillStyle = '#2b2d3a'; rr(c, hxL - 34, by - 15, 9, 30, 3); c.fill(); rr(c, hxR + 25, by - 15, 9, 30, 3); c.fill(); c.fillStyle = '#e83a3a'; rr(c, hxL - 42, by - 11, 7, 22, 2); c.fill(); rr(c, hxR + 35, by - 11, 7, 22, 2); c.fill(); };
      return { P, sc: 0 };
    }
    if (kind === 'pose') { // 근성: 오르막 달리기 + 타이어 끌기(감)
      const ph = ms / 1000 * TAU * 1.9; P.lL = Math.sin(ph) * .7; P.lR = -Math.sin(ph) * .7; P.kL = Math.max(0, -Math.cos(ph)) * 1.2 + .3; P.kR = Math.max(0, Math.cos(ph)) * 1.2 + .3;
      P.aL = -Math.sin(ph) * .8; P.aR = Math.sin(ph) * .8; P.eL = -1.3; P.eR = 1.3; P.rot = .32; P.by = -Math.abs(Math.sin(ph)) * 4; P.face = 'effort'; P.sweat = true; P.lx = 6;
      if (f >= 0) { const k = easeOut(f / 380); P.rot = lerp(.32, -.5, k); P.by = lerp(P.by, 34, k); P.lL = lerp(P.lL, 1.3, k); P.lR = lerp(P.lR, 1.1, k); P.kL = P.kR = 0; P.aL = lerp(P.aL, 1.4, k); P.aR = lerp(P.aR, 1.4, k); P.face = 'fail'; }
      return { P, sc: f >= 0 ? Math.min(ms, failAt + 200) * .42 : ms * .42, tire: true };
    }
    // mind: 책상 공부 — 연필이 사각사각, 고개 끄덕, 중간에 번뜩
    const ph = ms / 1000; P.noLegs = true; P.aL = -.3; P.eL = -1.2; P.aR = -.2; P.eR = -1.5 + Math.sin(ph * 26) * .12; P.ht = .1 + Math.sin(ph * 3.2) * .03; P.face = ms > 800 && ms < 1300 ? 'wow' : 'focus'; P.lx = 0; P.by = 0;
    if (f >= 0) { P.ht = lerp(.1, .5, easeOut(f / 400)); P.rot = lerp(0, .22, easeOut(f / 400)); P.face = 'tired'; P.aR = .1; P.eR = 0; }
    return { P, sc: 0, desk: true, bulb: f < 0 && ms > 800 };
  }

  function drawGains(c, w, h, ms, gains, fail) {
    // 칸 가운데 = 아래 능력치 줄(.stats: 좌우 6px · 5칸 + 스킬 Pt 52px · 틈 3px)과 같은 자리
    const fr = (w - 12 - 52 - 15) / 5, colX = i => i < 5 ? 6 + i * (fr + 3) + fr / 2 : w - 32;
    const keys = STATS.filter(([k]) => gains && gains[k]);
    if (gains && gains.sp > 0 && !fail) keys.push(['sp', '스킬 Pt']);
    keys.forEach(([k, nm], i) => {
      const col = k === 'sp' ? 5 : STATS.findIndex(s => s[0] === k), cx = colX(col), cy = h * .87, st = ms - i * 90; if (st < 0) return;
      const sc = backOut(st / 260), v = gains[k], neg = v < 0;
      c.save(); c.translate(cx, cy - easeOut(st / 300) * 8); c.scale(sc, sc);
      // 영상(2235초 · 2128초): 주황 별 딱지 안에 「+N」, 내려가면 파란 「-N」
      c.fillStyle = neg ? '#5a9be6' : '#ff9a2a'; star(c, 0, 0, 23, 17, 12); c.fill();
      c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke();
      c.font = `bold ${v >= 10 || v <= -10 ? 16 : 18}px Jua, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 3.4; c.strokeStyle = neg ? '#2b4f8a' : '#9a4a00'; const tx = (neg ? '' : '+') + v; c.strokeText(tx, 0, 1); c.fillStyle = '#fff'; c.fillText(tx, 0, 1);
      c.font = '11px Jua, sans-serif'; c.lineWidth = 3; c.strokeStyle = '#fff'; c.strokeText(nm, 0, 28); c.fillStyle = neg ? '#2b4f8a' : '#b35a00'; c.fillText(nm, 0, 28);
      c.restore();
    });
  }
  function neon(c, txt, x, y, size, k) { // 「우정 트레이닝 성공!!」 — 영상 2128초: 분홍·하늘 번쩍이는 글씨
    c.save(); c.globalAlpha = clamp(k, 0, 1); c.font = `${size}px Jua, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = size * .28; c.strokeStyle = 'rgba(255,120,200,.55)'; c.strokeText(txt, x, y);
    c.lineWidth = size * .12; c.strokeStyle = '#6fe0ff'; c.strokeText(txt, x, y); c.fillStyle = '#fff'; c.fillText(txt, x, y); c.restore();
  }
  function stripeWipe(c, w, h, k) { // 영상(2130 · 2233초): 분홍 · 연두 둥근 사선 띠가 오른쪽 아래에서 덮는다
    if (k <= 0) return; const cols = ['#f6c2d6', '#e3f2a8']; const n = 7, L = Math.hypot(w, h) * 1.3;
    c.save(); c.translate(w, h); c.rotate(-Math.PI / 4);
    for (let i = 0; i < n; i++) { const kk = clamp(k * 1.6 - i * .08, 0, 1), len = L * easeOut(kk); if (len <= 0) continue; const bw = L / n; c.fillStyle = cols[i % 2]; rr(c, -L / 2 + i * bw - 2, -len, bw + 4, len + bw, bw / 2); c.fill(); }
    c.restore();
  }
  function edgeRainbow(c, w, h, ms) { // 영상(2129 · 2233초): 우정이면 화면 위아래 가장자리에 무지개 줄이 흐른다
    const o = (ms * .4) % w; c.save(); c.globalAlpha = .85; c.fillStyle = rainbow(c, -o, 0, w * 2 - o, 0); c.fillRect(0, 0, w, 5); c.fillRect(0, h - 5, w, 5); c.globalAlpha = .35; c.fillRect(0, 7, w, 2); c.fillRect(0, h - 9, w, 2); c.restore();
  }
  function badge(c, x, y, r, cd, ms) { // 카드 초상 동그라미 — cd.img(카드 그림 Image)가 없으면 카드 색 원
    c.save(); c.fillStyle = 'rgba(40,30,50,.22)'; c.beginPath(); c.ellipse(x + r * .12, y + r * 1.02, r * .8, r * .2, 0, 0, TAU); c.fill();
    if (cd.friend) { c.strokeStyle = rainbow(c, x - r, y - r, x + r, y + r); c.lineWidth = r * .22; c.beginPath(); c.arc(x, y, r * 1.12, 0, TAU); c.stroke(); }
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.closePath(); c.fillStyle = cd.color || '#ccc'; c.fill();
    if (cd.img && cd.img.complete && cd.img.naturalWidth) { c.save(); c.clip(); c.drawImage(cd.img, x - r * 1.05, y - r * .95, r * 2.1, r * 2.1); c.restore(); }
    c.lineWidth = r * .12; c.strokeStyle = '#fff'; c.stroke(); c.restore();
  }
  function friendIntro(c, w, h, ms, cards) { // 「우정 트레이닝 발생!」: 사선 칸에 우정 카드 얼굴(영상은 카드 그림 · 여기선 SD 얼굴 — 감)
    const fr = cards.filter(x => x.friend).slice(0, 3); if (!fr.length) fr.push({ color: '#f0508a', name: '' });
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); const n = fr.length, bh = h / n;
    fr.forEach((cd, i) => { const k = easeOut((ms - i * 70) / 260), dx = (1 - k) * w * (i % 2 ? 1 : -1);
      c.save(); c.translate(dx, 0); c.beginPath(); c.moveTo(0, i * bh + 10); c.lineTo(w, i * bh - 18); c.lineTo(w, (i + 1) * bh - 22); c.lineTo(0, (i + 1) * bh + 6); c.closePath();
      const g = c.createLinearGradient(0, i * bh, w, (i + 1) * bh); g.addColorStop(0, cd.color); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.fill(); c.clip();
      { const L = cd.id && lookOf(cd.id); if (L) { const k = bh / 120; drawChibi(c, w * (i % 2 ? .66 : .34), i * bh + bh * 1.75, k, ms, { look: L, face: 'happy', aL: i % 2 ? .2 : 2.5, aR: i % 2 ? 2.5 : .2, eL: .5, eR: .5, handR: 'v', handL: 'v', noShadow: true }); } }
      c.restore(); c.fillStyle = '#fff'; c.fillRect(0, (i + 1) * bh - 4 - 8, w, 3); });
    neon(c, '우정 트레이닝 발생!', w / 2, h * .82, Math.round(h * .085), (ms - 150) / 150);
  }

  // ================= 훈련 Lv별 장면(평소) — 서포트 조사 갈래 표 · 대조판 =================
  const fT = (ms, failAt) => failAt != null && ms > failAt ? ms - failAt : -1;
  function slump(P, f) { if (f < 0) return; const k = easeOut(f / 350); P.rot = lerp(P.rot || 0, .45, k); P.by = lerp(P.by || 0, 26, k); P.face = 'fail'; P.aL = lerp(P.aL || 0, .1, k); P.aR = lerp(P.aR || 0, .1, k); P.eL = lerp(P.eL || 0, 0, k); P.eR = lerp(P.eR || 0, 0, k); }
  function gymRoom(c, w, h, floor) { // 체육관 · 트레이닝 룸: 흰 벽 · 큰 창 · 바닥(나무 / 고무)
    c.fillStyle = '#ece8e0'; c.fillRect(0, 0, w, h * .6); c.fillStyle = '#b9dcf3'; for (let i = 0; i < 3; i++) c.fillRect(w * (.05 + i * .33), h * .07, w * .26, h * .28); c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) c.fillRect(w * (.18 + i * .33), h * .07, 2, h * .28);
    c.fillStyle = '#d4cfc4'; c.fillRect(0, h * .56, w, h * .04);
    if (floor === 'wood') { c.fillStyle = '#d2a46c'; c.fillRect(0, h * .6, w, h * .4); c.strokeStyle = 'rgba(120,80,40,.25)'; c.lineWidth = 1; for (let y = h * .64; y < h; y += h * .05) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, h * .82); c.lineTo(w, h * .8); c.stroke(); }
    else if (floor === 'checker') { for (let y = 0; y < 6; y++) for (let x = 0; x < 12; x++) { c.fillStyle = (x + y) % 2 ? '#2b2d3a' : '#f2f2f2'; c.fillRect(x * w / 12, h * .6 + y * h * .4 / 6, w / 12 + 1, h * .4 / 6 + 1); } }
    else { c.fillStyle = '#5e636f'; c.fillRect(0, h * .6, w, h * .4); c.fillStyle = '#545964'; for (let x = 0; x < w; x += 44) c.fillRect(x, h * .6, 2, h * .4); } }
  function dirtTrack(c, w, h, t, sc) { skyFill(c, w, h, ['#8cc8f0', '#e6f4fd'], .3); c.fillStyle = '#dfe3ea'; c.fillRect(0, h * .17, w, h * .13); c.fillStyle = '#4c8d3e'; c.fillRect(0, h * .3, w, h * .06);
    const g = c.createLinearGradient(0, h * .36, 0, h); g.addColorStop(0, '#b98b5a'); g.addColorStop(1, '#d6a874'); c.fillStyle = g; c.fillRect(0, h * .36, w, h * .64);
    c.fillStyle = 'rgba(120,80,40,.25)'; const W = w * 1.2; for (let i = 0; i < 30; i++) { const x = ((hash(i) * W - sc * .7) % W + W) % W - w * .1; ell(c, x, h * (.42 + hash(i + 9) * .55), 3, 1.2); c.fill(); }
    c.fillStyle = '#fff'; c.fillRect(0, h * .4, w, 4); const ps = sc % 46; for (let x = -46; x < w + 46; x += 46) c.fillRect(x - ps, h * .4, 3, h * .06); }
  function studio(c, w, h) { c.fillStyle = '#f1ebe2'; c.fillRect(0, 0, w, h * .62); c.fillStyle = '#cfe7f6'; c.fillRect(w * .04, h * .08, w * .92, h * .44); c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 4; i++) c.fillRect(w * (.12 + i * .24), h * .08, 3, h * .44); c.fillStyle = '#b48a5c'; c.fillRect(0, h * .46, w, 5); c.fillStyle = '#d9a86b'; c.fillRect(0, h * .62, w, h * .38); c.strokeStyle = 'rgba(120,80,40,.2)'; for (let x = 0; x < w; x += 30) { c.beginPath(); c.moveTo(x, h * .62); c.lineTo(x - 20, h); c.stroke(); } }
  function forestStairs(c, w, h, t, sc) { skyFill(c, w, h, ['#a8dcf0', '#e8f6ea'], .4); c.fillStyle = '#5c9a52'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(w * (i / 8), h * (.2 + hash(i) * .12), w * .12, 0, TAU); c.fill(); } c.fillStyle = '#3f7a3c'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(w * (i / 6 + .05), h * (.36 + hash(i + 3) * .08), w * .1, 0, TAU); c.fill(); }
    c.fillStyle = '#4e8c46'; c.fillRect(0, h * .45, w, h * .55); const n = 9, step = h * .07, off = (sc * .5) % step;
    for (let i = -1; i < n; i++) { const y = h * .98 - i * step + off, x0 = w * .1 + i * w * .06 - off * .85, x1 = w * .95 - i * w * .03; c.fillStyle = i % 2 ? '#b8b3a8' : '#c9c4b8'; c.fillRect(x0, y - step, x1 - x0, step); c.fillStyle = '#9a958a'; c.fillRect(x0, y - 3, x1 - x0, 3); } }
  function libraryRoom(c, w, h) { c.fillStyle = '#f3ead8'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a5a34'; c.fillRect(w * .04, h * .06, w * .5, h * .5); const cols = ['#c8303a', '#3d6fd6', '#3fa35a', '#f5b829', '#7a5bd6', '#e07a2a']; for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { c.fillStyle = cols[(i + r * 2) % 6]; c.fillRect(w * .06 + i * w * .038, h * (.09 + r * .16), w * .03, h * .13); } c.fillStyle = '#bfe3f7'; c.fillRect(w * .66, h * .06, w * .28, h * .36); c.fillStyle = '#d9b58a'; c.fillRect(0, h * .62, w, h * .38); }
  function avRoom(c, w, h, t) { c.fillStyle = '#1c2034'; c.fillRect(0, 0, w, h); c.fillStyle = '#262b44'; c.fillRect(0, h * .62, w, h * .38);
    const tx = w * .78, ty = h * .3, tw = w * .34, th = h * .26; const g = c.createRadialGradient(tx, ty + th / 2, 10, tx, ty + th / 2, w * .7); g.addColorStop(0, 'rgba(120,200,255,.35)'); g.addColorStop(1, 'rgba(120,200,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#0d0f18'; c.fillRect(tx - tw / 2 - 5, ty - 5, tw + 10, th + 10); c.fillStyle = '#3fa35a'; c.fillRect(tx - tw / 2, ty, tw, th); c.fillStyle = '#fff'; c.fillRect(tx - tw / 2, ty + th * .55, tw, 2); const tt = tq(t); for (let i = 0; i < 4; i++) { c.fillStyle = ['#e83a3a', '#3d6fd6', '#f5b829', '#fff'][i]; c.beginPath(); c.arc(tx - tw / 2 + ((tt / 9 + i * 22) % tw), ty + th * (.35 + i * .12), 3, 0, TAU); c.fill(); }
    c.fillStyle = '#3a3f5c'; c.fillRect(tx - 6, ty + th + 5, 12, h * .62 - ty - th); }
  function shogiRoom(c, w, h) { c.fillStyle = '#efe4c8'; c.fillRect(0, 0, w, h * .6); c.strokeStyle = '#c9b48a'; c.lineWidth = 2; for (let x = w * .05; x < w; x += w * .12) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h * .6); c.stroke(); } for (let y = h * .1; y < h * .6; y += h * .12) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = '#b9c98a'; c.fillRect(0, h * .6, w, h * .4); c.strokeStyle = '#8a9a5a'; c.lineWidth = 2; for (let x = 0; x < w; x += w * .25) { c.beginPath(); c.moveTo(x, h * .6); c.lineTo(x, h); c.stroke(); } }
  const LV_CUT = {
    wig: [null, (c, w, h) => gymRoom(c, w, h, 'checker'), (c, w, h) => gymRoom(c, w, h, 'rubber'), (c, w, h, t, sc) => { gymRoom(c, w, h, 'wood'); c.strokeStyle = 'rgba(120,80,40,.3)'; const o = sc % 40; for (let x = -40; x < w + 40; x += 40) { c.beginPath(); c.moveTo(x - o, h * .6); c.lineTo(x - o - 30, h); c.stroke(); } }, null],
    make: [null, null, null, null, null],
    cloth: [(c, w, h, t, sc) => dirtTrack(c, w, h, t, sc), (c, w, h) => gymRoom(c, w, h, 'rubber'), (c, w, h) => gymRoom(c, w, h, 'rubber'), (c, w, h) => gymRoom(c, w, h, 'rubber'), (c, w, h, t) => dirtTrack(c, w, h, t, 0)],
    pose: [null, (c, w, h, t, sc) => dirtTrack(c, w, h, t, sc), (c, w, h) => studio(c, w, h), (c, w, h, t, sc) => forestStairs(c, w, h, t, sc), (c, w, h, t, sc) => dirtTrack(c, w, h, t, sc)],
    mind: [null, (c, w, h) => libraryRoom(c, w, h), (c, w, h, t) => { CUT.mind(c, w, h); c.save(); c.globalAlpha = .5; const cx = w * .55, cy = h * .45; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + tq(t) / 4000; c.fillStyle = i % 2 ? '#3fa35a' : '#7cc84a'; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, w, a, a + TAU / 36); c.closePath(); c.fill(); } c.restore(); }, (c, w, h, t) => avRoom(c, w, h, t), (c, w, h) => shogiRoom(c, w, h)],
  };
  // 동작: (ms, failAt) → {P, sc, pos?:[x,y,배율], back?, front?, partner?(c,w,h,px,py,s,t,L) · pOff?}
  const LV_MOT = {
    wig: [null,
      (ms, F) => { const M = motion('wig', ms, F), f0 = fT(ms, F); M.sc = 0; if (f0 >= 0) { const k = easeOut(f0 / 320); Object.assign(M.P, { rot: lerp(.1, -1.3, k), by: lerp(0, 46, k), aL: lerp(.2, 2.6, k), aR: lerp(.2, 2.4, k), eL: 0, eR: 0, lL: lerp(0, -.9, k), lR: lerp(0, .9, k), kL: 0, kR: 0, face: 'fail' }); } M.back = (c, w, h, px, py, s, t) => { // 러닝머신: 발밑 벨트가 흐르고 앞에 손잡이 · 계기판
          c.fillStyle = '#2b2d3a'; rr(c, px - 70 * s, py - 6 * s, 140 * s, 14 * s, 5 * s); c.fill(); c.fillStyle = '#4a4e5c'; const o = (t * .3) % 18; for (let x = -70 + 4; x < 70; x += 18) c.fillRect(px + (x - o) * s, py - 4 * s, 8 * s, 2 * s);
          c.strokeStyle = '#9aa0ad'; c.lineWidth = 4 * s; c.beginPath(); c.moveTo(px + 62 * s, py - 4 * s); c.lineTo(px + 66 * s, py - 120 * s); c.lineTo(px + 30 * s, py - 120 * s); c.stroke(); c.fillStyle = '#3a3f5c'; rr(c, px + 50 * s, py - 140 * s, 34 * s, 22 * s, 4 * s); c.fill(); c.fillStyle = '#6fe0ff'; c.fillRect(px + 55 * s, py - 135 * s, 24 * s, 8 * s); c.fillStyle = f0 >= 0 ? '#e83a3a' : '#0d3a4a'; c.font = `${Math.max(7, Math.round(8 * s))}px monospace`; c.fillText(f0 >= 0 ? '^182' : '^061', px + 56 * s, py - 128 * s); };
        M.partnerProp = M.back; return M; },
      (ms, F) => { const f = fT(ms, F), ph = ms / 1000 * TAU * 1.6, P = { dir: 1, lx: 4, by: 30, rot: .2, aL: .55, aR: .55, eL: -.35, eR: -.35, face: 'effort', sweat: true, lL: .9 + Math.sin(ph) * .45, lR: .9 - Math.sin(ph) * .45, kL: 1.4 - Math.sin(ph) * .55, kR: 1.4 + Math.sin(ph) * .55 }; slump(P, f);
        const bike = (c, w, h, px, py, s) => { c.strokeStyle = '#3a3f5c'; c.lineWidth = 6 * s; c.beginPath(); c.moveTo(px, py - 26 * s); c.lineTo(px + 10 * s, py + 2 * s); c.moveTo(px - 20 * s, py + 2 * s); c.lineTo(px + 60 * s, py + 2 * s); c.moveTo(px + 30 * s, py - 10 * s); c.lineTo(px + 48 * s, py - 96 * s); c.stroke(); c.fillStyle = '#2b2d3a'; rr(c, px - 16 * s, py - 32 * s, 32 * s, 8 * s, 4 * s); c.fill(); c.fillRect(px + 38 * s, py - 100 * s, 26 * s, 6 * s); c.fillStyle = '#9aa0ad'; c.beginPath(); c.arc(px + 30 * s, py - 12 * s, 16 * s, 0, TAU); c.fill(); c.fillStyle = '#585d69'; c.beginPath(); c.arc(px + 30 * s, py - 12 * s, 7 * s, 0, TAU); c.fill(); };
        return { P, sc: 0, back: bike, partnerProp: bike }; },
      (ms, F) => { const f = fT(ms, F), ph = ms / 1000 * TAU * 2.4, P = { dir: 1, lx: 6, rot: 1.15, by: 30, aL: .1, aR: -.1, eL: -.2, eR: .2, face: 'effort', sweat: true, lL: Math.sin(ph) * .9, lR: -Math.sin(ph) * .9, kL: Math.max(0, -Math.cos(ph)) * 1.2 + .2, kR: Math.max(0, Math.cos(ph)) * 1.2 + .2 };
        if (f >= 0) { const k = easeOut(f / 300); P.rot = lerp(1.15, 1.5, k); P.by = lerp(30, 70, k); P.face = 'fail'; }
        const rag = (c, w, h, px, py, s) => { c.fillStyle = '#fff'; c.save(); c.translate(px + 64 * s, py - 4 * s); c.rotate(-.05); rr(c, -14 * s, -5 * s, 28 * s, 9 * s, 2 * s); c.fill(); c.restore(); };
        return { P, sc: f >= 0 ? Math.min(ms, F + 200) * .8 : ms * .8, front: rag, partnerProp: rag }; },
      (ms, F) => { const f = fT(ms, F), hit = 820, ph = ms / 1000 * TAU * 2.6, P = { dir: 1, lx: 6, face: 'effort' };
        if (ms < hit - 260) { P.lL = Math.sin(ph) * .8; P.lR = -Math.sin(ph) * .8; P.kL = Math.max(0, -Math.cos(ph)) * 1.2 + .2; P.kR = Math.max(0, Math.cos(ph)) * 1.2 + .2; P.aL = -Math.sin(ph) * .8; P.aR = Math.sin(ph) * .8; P.eL = -1.3; P.eR = 1.3; P.rot = .14; }
        else { const k = easeOut(Math.min(1, (ms - (hit - 260)) / 260)); P.rot = lerp(.14, 1.32, k); P.by = lerp(0, 52, k); P.aL = lerp(.3, 2.9, k); P.aR = lerp(.3, 2.9, k); P.eL = P.eR = 0; P.lL = lerp(0, -.8, k); P.lR = lerp(0, -.6, k); P.face = ms > hit && F == null ? 'happy' : 'effort'; }
        if (f >= 0) P.face = 'fail';
        const ball = (c, w, h, px, py, s) => { const a = clamp((ms - 200) / (hit - 200), 0, 1.25), x0 = w * .12, y0 = py - 120 * s, x1 = px + 92 * s, y1 = py - 46 * s, miss = F != null; const bx = lerp(x0, miss ? x1 + 70 * s : x1, a), by = lerp(y0, y1, a) - Math.sin(Math.min(a, 1) * Math.PI) * 60 * s;
          if (ms > 200 && (a < 1 || F == null)) { c.fillStyle = '#fff'; c.beginPath(); c.arc(bx, by, 9 * s, 0, TAU); c.fill(); c.strokeStyle = '#3d6fd6'; c.lineWidth = 2 * s; c.beginPath(); c.arc(bx, by, 9 * s, .3, 2.2); c.stroke(); }
          if (F != null && ms > hit - 60) { const a = Math.min(1, (ms - hit + 60) / 420); c.fillStyle = `rgba(190,150,100,${.85 - a * .3})`; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(px + 50 * s + (hash(i) - .5) * 150 * s * a, py - 24 * s - hash(i + 3) * 100 * s * a, (14 + hash(i + 7) * 22) * s * (.4 + a), 0, TAU); c.fill(); } } };
        return { P, sc: 0, front: ball, partner: (c, w, h, px, py, s, t, L) => { const thr = clamp((ms - 60) / 180, 0, 1); drawChibi(c, w * .16, py - 4 * s, s * .82, t, { look: L, aR: lerp(2.7, .4, easeOut(thr)), eR: lerp(-1.2, 0, thr), aL: .4, face: 'happy', lx: 6 }); } }; },
    ],
    make: [
      (ms, F) => { const M = motion('make', ms, F), ph = ms / 1000 * TAU * 1.1; if (F == null || ms < F) { M.P.aL = M.P.aR = 2.3 + Math.sin(ph) * .7; M.P.eL = M.P.eR = .3 + Math.cos(ph) * .6; M.P.by = 50 + Math.sin(ph) * 9; M.P.armBehindL = M.P.armBehindR = false; } return M; },
      null,
      (ms, F) => { const M = motion('make', ms, F); if (F == null || ms < F) { M.P.by = 58; M.P.ht = -.18; M.P.face = 'calm'; } return M; },
      (ms, F) => { const M = motion('make', ms, F), ph = ms / 1000 * TAU * 1.3; if (F == null || ms < F) { const a = 1.2 + (1 - Math.cos(ph)) * 1.05; M.P.aL = M.P.aR = a; M.P.eL = M.P.eR = .2; M.P.armBehindL = M.P.armBehindR = false; M.P.by = 44 + Math.sin(ph) * 15; M.splash = true; } return M; },
      (ms, F) => { const M = motion('make', ms, F), ph = ms / 1000 * TAU * 4.2; if (F == null || ms < F) { M.P.aL = 2.2 + Math.sin(ph) * .35; M.P.aR = 2.2 - Math.sin(ph) * .35; M.P.eL = -1.7; M.P.eR = 1.7; M.P.armBehindL = M.P.armBehindR = false; M.P.by = 50 + Math.sin(ph * 2) * 2; M.P.face = 'effort'; M.sc = ms * .9; M.splash = true; M.lines = true; } return M; },
    ],
    cloth: [
      (ms, F) => { const M = motion('wig', ms * .85, F); M.sc = (F != null && ms > F ? Math.min(ms, F + 200) : ms) * .45; M.dust = F == null || ms < F; return M; },
      (ms, F) => { const f = fT(ms, F), ph = ms / 1000 * TAU * .9, dn = (1 - Math.cos(ph)) / 2, P = { dir: 1, lx: 0, aL: 2.6, aR: 2.6, eL: 2.2, eR: 2.2, lL: -dn * .55, lR: dn * .55, kL: -dn * 1.1, kR: dn * 1.1, by: dn * 20, face: dn > .6 ? 'effort' : 'idle', sweat: dn > .5 }; if (f >= 0) { const k = easeOut(f / 300); Object.assign(P, { rot: lerp(0, -.25, k), by: lerp(P.by, 46, k), lL: lerp(P.lL, -1.25, k), lR: lerp(P.lR, 1.25, k), kL: 0, kR: 0, aL: lerp(2.6, .7, k), aR: lerp(2.6, .7, k), eL: 0, eR: 0, face: 'fail' }); } return { P, sc: 0 }; },
      (ms, F) => { const M = CAMP_MOTION.cloth(ms, F); M.P.swim = false; M.noSwim = true; return M; },
      (ms, F) => { const f = fT(ms, F), ph = ms / 1000 * TAU * 2.2, pr = Math.max(0, -Math.sin(ph)), P = { dir: 1, lx: 4, aL: .55, eL: -2.4, handL: 'fist', aR: .6 + pr * 1.0, eR: -1.7 * (1 - pr), handR: 'fist', lL: -.15, lR: .2, face: 'effort', sweat: true }; if (f >= 0) { const k = easeOut(f / 260); Object.assign(P, { rot: lerp(0, -.4, k), by: lerp(0, 10, k), lx: -6, face: 'fail', aR: .9, eR: -1.6 }); }
        P.prop = c => { c.fillStyle = '#d8323a'; for (const m of [-1, 1]) { const [hx, hy] = handPos(m, m < 0 ? P.aL : P.aR, m < 0 ? P.eL : P.eR); c.beginPath(); c.arc(hx, hy, 9, 0, TAU); c.fill(); } };
        const bag = (c, w, h, px, py, s, t) => { const sw = Math.sin(t / 300) * .08 + pr * .12 - (f >= 0 ? Math.min(1, f / 200) * .35 : 0); c.save(); c.translate(px + 92 * s, py - 230 * s); c.rotate(-sw); c.strokeStyle = '#555'; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 30 * s); c.stroke(); c.fillStyle = '#23242c'; rr(c, -18 * s, 30 * s, 36 * s, 120 * s, 14 * s); c.fill(); c.strokeStyle = '#e8e8ee'; c.lineWidth = 2 * s; c.beginPath(); c.arc(0, 80 * s, 11 * s, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(-6 * s, 82 * s); c.lineTo(0, 74 * s); c.lineTo(6 * s, 82 * s); c.stroke(); c.restore(); };
        return { P, sc: 0, back: bag, partner: (c, w, h, px, py, s, t, L) => drawChibi(c, px + 170 * s, py - 6 * s, s * .8, t, { look: L, aL: 1.5 + Math.sin(t / 250) * .2, eL: -.2, aR: .2, face: 'idle', lx: -4 }) }; },
      (ms, F) => { const f = fT(ms, F), hit = 700, P = { dir: 1, lx: 3, face: 'focus', aL: .3, eL: 0, handR: 'fist', lL: -.25, lR: .25, kL: -.3, kR: .3, by: 8 };
        if (ms < hit - 150) { const k = easeOut(Math.min(1, ms / 400)); P.aR = lerp(.3, 2.9, k); P.eR = 0; }
        else { const k = easeOut(Math.min(1, (ms - (hit - 150)) / 150)); P.aR = lerp(2.9, .95, k); P.eR = lerp(0, -.35, k); P.face = F == null ? (ms > hit + 200 ? 'great' : 'effort') : 'fail'; P.by = 16; }
        const broke = F == null && ms > hit;
        const tiles = (c, w, h, px, py, s, t) => { const bx = px + 62 * s, by = py - 4 * s; c.fillStyle = '#8a8478'; c.fillRect(bx - 34 * s, by - 26 * s, 12 * s, 26 * s); c.fillRect(bx + 22 * s, by - 26 * s, 12 * s, 26 * s);
          for (let i = 0; i < 6; i++) { const y = by - 30 * s - i * 7 * s; if (broke) { const a = (ms - hit) / 1000, d = (i + 1) * 10 * s * a * 3; c.fillStyle = '#5a6070'; c.save(); c.translate(bx - 16 * s - d, y + d * .6); c.rotate(-a * 2); c.fillRect(-18 * s, -3 * s, 36 * s, 6 * s); c.restore(); c.save(); c.translate(bx + 16 * s + d, y + d * .6); c.rotate(a * 2); c.fillRect(-18 * s, -3 * s, 36 * s, 6 * s); c.restore(); } else { c.fillStyle = i % 2 ? '#5a6070' : '#646a7a'; c.fillRect(bx - 38 * s, y, 76 * s, 6 * s); } }
          if (F != null && ms > hit) { c.strokeStyle = '#f5d43c'; c.lineWidth = 3 * s; for (let i = 0; i < 3; i++) { const x0 = px + (34 + i * 12) * s, y0 = py - (128 - i * 10) * s; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + 6 * s, y0 + 8 * s); c.lineTo(x0, y0 + 12 * s); c.lineTo(x0 + 7 * s, y0 + 20 * s); c.stroke(); } } };
        return { P, sc: 0, front: tiles, partner: (c, w, h, px, py, s, t, L) => { const end = ms > hit + 300 && F == null; drawChibi(c, px - 110 * s, py - 4 * s, s * .8, t, end ? { look: L, aL: 2.4, aR: .3, eL: .5, handL: 'v', face: 'happy' } : { look: L, by: 34, kL: 2.2, kR: 2.2, lL: -.3, lR: .3, aL: 2.5 + Math.sin(t / 140) * .3, aR: 2.5 - Math.sin(t / 140) * .3, eL: .3, eR: .3, face: 'happy' }); } }; },
    ],
    pose: [null,
      (ms, F) => { const f = fT(ms, F), ph = ms / 1000 * TAU * 1.5, up = Math.abs(Math.sin(ph)), P = { dir: 1, lx: 4, aL: 2.6, aR: 2.6, eL: 2.2, eR: 2.2, lL: -.6, lR: .6, kL: -1.4, kR: 1.4, by: 22 - up * 34, face: 'effort', sweat: true }; slump(P, f); return { P, sc: f >= 0 ? Math.min(ms, F + 200) * .5 : ms * .5, dust: f < 0 && up < .2 }; },
      (ms, F) => { const f = fT(ms, F), beat = ms / 340, b = Math.floor(beat) % 4, k = easeInOut(beat % 1), POSE = [[2.6, .3, .4, .3], [1.5, 1.5, 0, 0], [.4, 2.6, .3, .4], [.6, .6, -2.2, -2.2]], A = POSE[b], B = POSE[(b + 1) % 4];
        const P = { dir: 1, lx: 0, aL: lerp(A[0], B[0], k), aR: lerp(A[1], B[1], k), eL: lerp(A[2], B[2], k), eR: lerp(A[3], B[3], k), lL: Math.sin(beat * Math.PI) * .25, lR: Math.sin(beat * Math.PI) * .25, by: -Math.abs(Math.sin(beat * Math.PI)) * 5, face: 'happy', handL: b === 2 ? 'v' : null };
        if (f >= 0) { const q = easeOut(f / 300); P.rot = lerp(0, -.6, q); P.by = lerp(0, 28, q); P.face = 'fail'; P.lL = .8; P.lR = -.4; } return { P, sc: 0 }; },
      (ms, F) => { const M = motion('pose', ms, F); M.sc = (F != null && ms > F ? Math.min(ms, F + 200) : ms) * .6; return M; },
      (ms, F) => { const M = CAMP_MOTION.pose(ms, F); M.P.swim = false; M.noSwim = true; return M; },
    ],
    mind: [null,
      (ms, F) => { const M = motion('mind', ms, F); M.book = true; M.bookFace = fT(ms, F) >= 0; return M; },
      (ms, F) => { const M = CAMP_MOTION.mind(ms, F); M.P.swim = false; M.noSwim = true; return M; },
      (ms, F) => { const f = fT(ms, F), P = { noLegs: true, lx: 6, aL: .25, aR: .3, eL: -.6, eR: -.6, face: ms > 700 && ms < 1100 ? 'wow' : 'focus', by: 0 }; if (f >= 0) { P.face = 'calm'; P.ht = .35; P.rot = .12; }
        const glow = (c, w, h, px, py, s) => { const g = c.createRadialGradient(px + 30 * s, py - 170 * s, 4, px + 30 * s, py - 170 * s, 120 * s); g.addColorStop(0, 'rgba(140,210,255,.28)'); g.addColorStop(1, 'rgba(140,210,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#3a3f5c'; rr(c, px - 70 * s, py - 70 * s, 140 * s, 70 * s, 8 * s); c.fill(); c.fillStyle = '#15161c'; rr(c, px + 22 * s, py - 122 * s, 9 * s, 22 * s, 2 * s); c.fill(); c.fillStyle = '#e83a3a'; c.fillRect(px + 24.5 * s, py - 118 * s, 4 * s, 3 * s); if (f >= 0) { c.fillStyle = '#fff'; c.font = `${Math.round(18 * s)}px Jua, sans-serif`; c.fillText('z z', px + 34 * s, py - 230 * s); } };
        return { P, sc: 0, front: glow, pos: [.36, .76, 1.2], partner: (c, w, h, px, py, s, t, L) => drawChibi(c, px - 110 * s, py, s * .9, t, { look: L, noLegs: true, aL: .25, aR: .3, eL: -.6, eR: -.6, face: f >= 0 ? 'calm' : 'focus', ht: f >= 0 ? .35 : 0 }) }; },
      (ms, F) => { const f = fT(ms, F), mv = ms > 600 && ms < 900, P = { noLegs: true, lx: -6, aL: .3, eL: -.5, aR: mv ? 1.3 : .4, eR: mv ? -.2 : -.9, face: ms > 900 && F == null ? 'happy' : 'focus', by: 0 }; if (f >= 0) { P.face = 'sad'; P.ht = .2; }
        const board = (c, w, h, px, py, s) => { const bx = w * .5, by = py - 70 * s; c.fillStyle = '#7a5434'; c.fillRect(bx - 64 * s, by + 10 * s, 128 * s, 60 * s); c.fillStyle = '#e8c88a'; c.beginPath(); c.moveTo(bx - 60 * s, by); c.lineTo(bx + 60 * s, by); c.lineTo(bx + 74 * s, by + 18 * s); c.lineTo(bx - 74 * s, by + 18 * s); c.closePath(); c.fill(); c.strokeStyle = '#8a6a3a'; c.lineWidth = 1; for (let i = 1; i < 9; i++) { c.beginPath(); c.moveTo(bx - 60 * s + i * 120 * s / 9 - i * 1.5 * s, by); c.lineTo(bx - 74 * s + i * 148 * s / 9, by + 18 * s); c.stroke(); }
          c.fillStyle = '#f6e6b8'; for (let i = 0; i < 7; i++) { c.fillRect(bx - 50 * s + i * 15 * s, by + 3 * s + (i % 2) * 8 * s, 7 * s, 5 * s); } if (ms > 700 && ms < 1000) { c.fillStyle = '#3a2a35'; c.font = `${Math.round(16 * s)}px Jua, sans-serif`; c.fillText('탁!', bx + 10 * s, by - 10 * s); }
          if (ms > 1150 && F == null) { c.strokeStyle = '#3a2a35'; c.lineWidth = 1.8 * s; for (const ex of [-10, 10]) { c.beginPath(); c.arc(px + (ex - 6) * s, py - 167 * s, 7 * s, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(px - 9 * s, py - 167 * s); c.lineTo(px - 3 * s, py - 167 * s); c.stroke(); }
          if (f >= 0) { c.strokeStyle = 'rgba(120,90,200,.85)'; c.lineWidth = 2; for (const hx of [px, w * .22]) { c.beginPath(); for (let a = 0; a < 12; a += .3) { const r = a * 1.2 * s; c.lineTo(hx + Math.cos(a + ms / 120) * r, py - 248 * s + Math.sin(a + ms / 120) * r * .5); } c.stroke(); } } };
        return { P, sc: 0, front: board, pos: [.78, .8, 1.05], partner: (c, w, h, px, py, s, t, L) => drawChibi(c, w * .22, py, s, t, { look: L, noLegs: true, lx: 6, aL: .4, aR: .3, eL: -.9, eR: -.5, face: f >= 0 ? 'happy' : 'focus' }) }; },
    ],
  };
  function swimFail(M, ms, F) { const f = fT(ms, F); if (f < 0) return M; const P = M.P, ph = f / 85; P.by = 40; P.aL = 2.5 + Math.sin(ph) * .55; P.aR = 2.5 - Math.sin(ph) * .55; P.eL = .4; P.eR = .4; P.armBehindL = P.armBehindR = false; P.face = f > 520 ? 'sad' : 'fail'; M.splash = true; M.cramp = f < 380; return M; }
  function lvMotion(kind, lv, ms, F) { const fn = LV_MOT[kind] && LV_MOT[kind][clamp(lv || 1, 1, 5) - 1], M = fn ? fn(ms, F) : motion(kind, ms, F); return kind === 'make' ? swimFail(M, ms, F) : M; }

  // ---- 같이 훈련하는 짝(영상: 1명 · 같은 옷 · 같은 동작 · 옆이나 한 걸음 뒤 · 실패해도 계속) ----
  let campPartner = null, campSwim = true;
  function drawPartner(c, w, h, kind, o, t, px, py, s) { const L = lookOf(o.partner); if (!L) return; const ph = 230;
    if (o.swim && kind !== 'wig') { const S0 = Math.min(h / 300, w / 260);
      if (kind === 'make') { const M2 = CAMP_MOTION.make(t + ph, null); M2.P.look = L; c.save(); c.translate(-w * .14, -h * .22); M2.draw(c, w, h, S0 * .78, t + ph); c.restore(); return; }
      if (kind === 'cloth') { drawChibi(c, w * .5 + 118 * S0 * .8, h * .86, S0 * .7, t, { look: L, swim: true, noShadow: true, by: 34, kL: 2.2, kR: 2.2, lL: -.3, lR: .3, aL: .5, aR: .5, eL: -.9, eR: -.9, face: 'happy' }); return; } // 발을 잡아 준다
      if (kind === 'pose') return; // 타이어 위 응원은 타이어를 그린 뒤(campPartner)
      if (kind === 'mind') { const M2 = motion('mind', t + 400, null); M2.P.look = L; M2.P.swim = true; drawChibi(c, w * .18, h * .78 + 92 * S0 * 1.02, S0 * 1.02, t, M2.P); return; }
    }
    const LVp = clamp(o.lv || 1, 1, 5), Mx = lvMotion(kind, LVp, t, o.fail ? 520 : null);
    if (Mx.partner) { Mx.partner(c, w, h, px, py, s, t, L); return; }
    const M2 = lvMotion(kind, LVp, t + ph, null); M2.P.look = L; M2.P.swim = !!o.swim || kind === 'make'; if (kind === 'mind' && LVp <= 3) M2.P.wear = 'uniform';
    if (!o.swim) { const S0 = Math.min(h / 300, w / 260); // 합숙 그림 틀을 쓰는 평소 장면: 타이어 위 응원(근성 5) · 발 잡기(파워 3) · 옆 버저(지능 3 · 교복)
      if (kind === 'pose' && LVp === 5) return;
      if (kind === 'cloth' && LVp === 3) { drawChibi(c, w * .5 + 118 * S0 * .8, h * .86, S0 * .7, t, { look: L, noShadow: true, by: 34, kL: 2.2, kR: 2.2, lL: -.3, lR: .3, aL: .5, aR: .5, eL: -.9, eR: -.9, face: 'happy' }); return; }
      if (kind === 'mind' && LVp === 3) { const Q = motion('mind', t + 400, null).P; Q.look = L; Q.wear = 'uniform'; drawChibi(c, w * .18, h * .78 + 92 * S0 * 1.02, S0 * 1.02, t, Q); return; } }
    const off = { wig: [-72, -12, .86], make: [-124, -36, .84], cloth: [98, -10, .8], pose: [-80, -6, .86], mind: [-132, 0, .9] }[kind] || [-72, -12, .86];
    const x = px + off[0] * s, y = py + off[1] * s, ss = s * off[2];
    if (M2.partnerProp) M2.partnerProp(c, w, h, x, y, ss, t);
    drawChibi(c, x, y, ss, t, M2.P);
    if (kind === 'mind') { c.fillStyle = '#9a6a42'; c.fillRect(x - 70 * ss, y - 92 * ss, 140 * ss, 14 * ss); c.fillStyle = '#7d5434'; c.fillRect(x - 64 * ss, y - 78 * ss, 128 * ss, 90 * ss); }
  }

  function bigWord(c, w, h, txt, cols, k, dy) { if (k <= 0) return; const sz = Math.round(h * .14), y = h * .72 + dy, sc = .6 + .4 * backOut(Math.min(1, k)); c.save(); c.translate(w / 2, y); c.scale(sc, sc); c.rotate(-.06); c.globalAlpha = Math.min(1, k * 1.4); c.font = `${sz}px Jua, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = sz * .22; c.strokeStyle = '#fff'; c.strokeText(txt, 0, 0); const g = c.createLinearGradient(0, -sz / 2, 0, sz / 2); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); c.fillStyle = g; c.fillText(txt, 0, 0); c.restore(); }
  function frame(c, w, h, ms, kind, o, failAt, plan) {
    const fx = plan;
    if (o.friend && ms < fx.intro) { friendIntro(c, w, h, ms, o.cards || []); return; }
    const LV = clamp(o.lv || 1, 1, 5), m = ms - fx.intro, M = o.swim && CAMP_MOTION[kind] ? CAMP_MOTION[kind](tq(m), failAt) : lvMotion(kind, LV, tq(m), failAt);
    (o.swim ? (CAMP_CUT[kind] || cutTrack) : ((LV_CUT[kind] && LV_CUT[kind][LV - 1]) || CUT[kind] || cutTrack))(c, w, h, tq(m), M.sc);
    let s = Math.min(h / 300, w / 260) * (kind === 'mind' ? 1.3 : kind === 'make' ? 1.1 : .9);
    let px = w * (kind === 'cloth' ? .5 : kind === 'mind' ? .56 : kind === 'make' ? .62 : .58), py = kind === 'mind' ? h * .76 + 92 * s : h * (kind === 'make' ? .98 : .84);
    if (M.pos) { s = Math.min(h / 300, w / 260) * M.pos[2]; px = w * M.pos[0]; py = h * M.pos[1] + (M.P.noLegs ? 92 * s : 0); }
    if (M.back) M.back(c, w, h, px, py, s, tq(m));
    // 서포트는 그리지 않음 (제작자 2026-11-08: 꼬마 → 노근본 · 카드 배지 → 「안 뜨는 게 낫다」)
    const cards = (o.cards || []).slice(0, 3), br = Math.min(w, h) * .085;
    cards.forEach((cd, i) => {
      const bx = w * .1 + br + i * br * 2.35, by = h * .2 + Math.sin((tq(m) + i * 210) / 260) * 3;
    });
    campPartner = kind === 'pose' && (o.swim || clamp(o.lv || 1, 1, 5) === 5) && o.partner ? lookOf(o.partner) : null; campSwim = !!o.swim;
    if (o.partner) drawPartner(c, w, h, kind, o, tq(m), px, py, s);
    if (M.tire) { const t0 = px - 120 * s, ty = py - 4 * s; c.strokeStyle = '#6b5a44'; c.lineWidth = 2; c.beginPath(); c.moveTo(px - 10 * s, py - 70 * s); c.lineTo(t0 + 16 * s, ty - 12 * s); c.stroke(); c.fillStyle = '#2b2d3a'; ell(c, t0, ty - 10 * s, 22 * s, 12 * s); c.fill(); c.fillStyle = '#4a4d5a'; ell(c, t0, ty - 12 * s, 11 * s, 5 * s); c.fill(); }
    M.P.swim = !!o.swim || kind === 'make';
    if (M.draw) M.draw(c, w, h, Math.min(h / 300, w / 260), tq(m)); else drawChibi(c, px, py, s, tq(m), M.P);
    if (M.front) M.front(c, w, h, px, py, s, tq(m));
    if (M.book && M.bookFace) { c.fillStyle = '#8a4a2a'; c.save(); c.translate(px, py - 168 * s); c.rotate(-.08); rr(c, -27 * s, -22 * s, 54 * s, 38 * s, 3 * s); c.fill(); c.fillStyle = '#f2e6c8'; c.fillRect(-25 * s, 13 * s, 50 * s, 3 * s); c.restore(); c.fillStyle = '#fff'; c.font = `${Math.round(16 * s)}px Jua, sans-serif`; c.fillText('z z', px + 34 * s, py - 222 * s); }
    else if (M.book) { c.fillStyle = '#fff'; c.save(); c.translate(px - 4 * s, py - 104 * s); const fl = Math.sin(tq(m) / 260) > .85; c.fillRect(-26 * s, -8 * s, 24 * s, 16 * s); c.fillRect(2 * s, -8 * s, 24 * s, 16 * s); c.fillStyle = '#c8303a'; c.fillRect(-27 * s, 7 * s, 54 * s, 3 * s); if (fl) { c.fillStyle = '#f2f2f2'; c.beginPath(); c.moveTo(0, -8 * s); c.quadraticCurveTo(12 * s, -20 * s, 22 * s, -8 * s); c.lineTo(0, 8 * s); c.closePath(); c.fill(); } c.restore();
      c.fillStyle = '#3d6fd6'; c.fillRect(px + 46 * s, py - 120 * s, 34 * s, 9 * s); c.fillStyle = '#3fa35a'; c.fillRect(px + 48 * s, py - 129 * s, 30 * s, 9 * s); c.fillStyle = '#f5b829'; c.fillRect(px + 44 * s, py - 138 * s, 36 * s, 9 * s); }
    if (M.splash) { c.fillStyle = 'rgba(255,255,255,.85)'; const tt = tq(m); for (let i = 0; i < 9; i++) { const a = ((tt / 5 + i * 31) % 90) / 90; c.beginPath(); c.arc(px + (hash(i) - .5) * 120 * s, py - 70 * s - Math.sin(a * Math.PI) * 40 * s, (1 - a) * 4 * s + 1, 0, TAU); c.fill(); } }
    if (M.cramp) { c.strokeStyle = '#fff'; c.lineWidth = 3; const cx = px - 46 * s, cy = py - 36 * s; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(cx + Math.cos(a) * 8 * s, cy + Math.sin(a) * 8 * s); c.lineTo(cx + Math.cos(a) * 22 * s, cy + Math.sin(a) * 22 * s); c.stroke(); } } // 발에 쥐
    if (M.lines) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const y = h * (.4 + hash(i) * .4), x = ((w - (tq(m) * 1.4 + hash(i + 4) * w)) % w + w) % w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 50, y); c.stroke(); } }
    if (M.dust) { const tt = tq(m), bx = kind === 'pose' ? w * .7 : px, by = kind === 'pose' ? h * .9 : py; c.fillStyle = 'rgba(214,186,130,.75)'; for (let i = 0; i < 5; i++) { const a = ((tt / 6 + i * 23) % 110) / 110; c.beginPath(); c.arc(bx - 14 - a * 46, by - 4 - Math.sin(a * Math.PI) * 18 - i * 2, (1 - a) * 5 + 1.5, 0, TAU); c.fill(); } } // 모래 튐
    if (M.water) { // 앞 물결(가슴 높이)
      const wy = py - (M.P.by > 70 ? 30 : 76) * s; const tt = tq(m); const g = c.createLinearGradient(0, wy, 0, h); g.addColorStop(0, 'rgba(60,175,230,.92)'); g.addColorStop(1, 'rgba(37,133,200,.96)'); c.fillStyle = g;
      c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 10) c.lineTo(x, wy + Math.sin(x / 18 + tt / 180) * 3); c.lineTo(w, h); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 5; i++) { const a = tt / 140 + i * 1.3, k = (Math.sin(a) + 1) / 2; c.beginPath(); c.arc(px + (i % 2 ? 1 : -1) * (36 + i * 6) * s, wy - k * 14 * s, (2 + i % 3) * s * 1.4, 0, TAU); c.fill(); }
    }
    if (M.desk) { c.fillStyle = '#9a6a42'; c.fillRect(px - 92 * s, py - 92 * s, 184 * s, 14 * s); c.fillStyle = '#7d5434'; c.fillRect(px - 84 * s, py - 78 * s, 168 * s, 90 * s);
      c.fillStyle = '#fff'; c.save(); c.translate(px - 18 * s, py - 96 * s); c.rotate(-.05); c.fillRect(-30 * s, -6 * s, 60 * s, 8 * s); c.strokeStyle = '#c4ccd6'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -6 * s); c.lineTo(0, 2 * s); c.stroke(); c.restore();
      if (M.bulb) { const k = backOut((tq(m) - 800) / 200); c.save(); c.translate(px + 44 * s, py - 250 * s); c.scale(k, k); c.fillStyle = '#ffe36b'; c.beginPath(); c.arc(0, 0, 13 * s, 0, TAU); c.fill(); c.fillStyle = '#c9cbd6'; c.fillRect(-6 * s, 11 * s, 12 * s, 7 * s); c.strokeStyle = '#ffd13b'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .55; c.beginPath(); c.moveTo(Math.cos(a) * 17 * s, Math.sin(a) * 17 * s); c.lineTo(Math.cos(a) * 24 * s, Math.sin(a) * 24 * s); c.stroke(); } c.restore(); } }
    if (kind === 'wig' && failAt == null) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { const y = h * (.3 + hash(i) * .5), x = ((w - (tq(m) * .9 + hash(i + 4) * w)) % w + w) % w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40, y); c.stroke(); } }
    if (o.friend) edgeRainbow(c, w, h, m);
    // 라벨(영상: 왼쪽 위 초록 띠에 훈련 이름)
    { const lv = clamp(o.lv || 1, 1, 5), nm = o.swim ? CAMP_NAME[kind] : (o.lvName || FNAME[kind]); // 영상: 위 작은 글씨 「스피드 Lv5」 + 큰 이름 · 띠 색은 Lv마다
      c.save(); c.fillStyle = LV_COL[lv - 1]; c.beginPath(); c.moveTo(0, 8); c.lineTo(w * .6, 8); c.lineTo(w * .55, 46); c.lineTo(0, 46); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.92)'; c.font = '11px Jua, sans-serif'; c.textBaseline = 'middle'; c.fillText(`${TNAME[kind]} Lv${lv}`, 10, 17); c.fillStyle = '#fff'; c.font = '18px Jua, sans-serif'; c.fillText(nm, 10, 34); c.restore(); }
    if (o.friend && failAt == null) neon(c, '우정 트레이닝 성공!!', w / 2, h * (kind === 'make' ? .24 : .64), Math.round(h * .095), Math.min((m - 120) / 120, (760 - m) / 160));
    if (failAt != null && m > failAt) { const k = clamp((m - failAt) / 300, 0, 1); c.fillStyle = `rgba(70,84,130,${.14 * k})`; c.fillRect(0, 0, w, h);
      c.strokeStyle = `rgba(150,170,230,${.5 * k})`; c.lineWidth = 2; for (let i = 0; i < 6; i++) { const x = w * (.1 + i * .16); c.beginPath(); c.moveTo(x, 40); c.lineTo(x, 40 + h * .22 * k); c.stroke(); }
      bigWord(c, w, h, '실패', ['#b48cff', '#6a3fd0'], k, (1 - k) * 20); }
    else if (m > 380) bigWord(c, w, h, '성공!', ['#ffd166', '#f0782a'], clamp((m - 380) / 180, 0, 1), 0);
    if (m > fx.gainAt) drawGains(c, w, h, m - fx.gainAt, o.gains, failAt != null);
    if (m < 160) { c.fillStyle = `rgba(255,255,255,${1 - m / 160})`; c.fillRect(0, 0, w, h); } // 영상: 누르면 흰 번쩍 뒤 장면
  }

  // 시간표(ms) — 한 곳에만. 영상: 우정 컷인 ~1초 · 3D 장면 ~2초 · 띠 넘김 ~1.5초 → 우리는 짧게 줄임(감: 매 턴 보니까)
  function planOf(o) {
    const intro = o.friend ? 650 : 0, act = o.fail ? 1600 : 1450, wipe = 380, failAt = o.fail ? 520 : null;
    return { intro, act, wipe, failAt, total: intro + act + wipe, plan: { intro, gainAt: o.fail ? 900 : o.friend ? 700 : 520 } };
  }
  function playTrainScene(kind, opts, done) {
    const o = opts || {}; let called = false; const fin = () => { if (called) return; called = true; cleanup(); try { done && done(); } catch (e) { setTimeout(() => { throw e; }); } };
    if (window.__fast) { called = true; done && done(); return { skip() { } }; }
    if (playing) playing.skip(); // 겹치면 앞 것을 끝낸다
    const stage = o.stage || document.getElementById('stage'); if (!stage) { called = true; done && done(); return { skip() { } }; }
    const cv = document.createElement('canvas'); cv.className = 'trainCut'; cv.setAttribute('aria-label', `${TNAME[kind] || ''} 트레이닝${o.fail ? ' 실패' : o.friend ? ' · 우정 트레이닝' : ''}`); cv.setAttribute('role', 'img');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:6;cursor:pointer;touch-action:manipulation';
    stage.appendChild(cv); const c = cv.getContext('2d'); const r = stage.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2), w = r.width || 400, h = r.height || 320;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d); c.setTransform(d, 0, 0, d, 0, 0);
    const { intro, failAt, plan, total } = planOf(o);
    const st = o.style || api.style; let raf = 0, t0 = performance.now(), timer = 0;
    const onTap = e => { e.preventDefault(); e.stopPropagation(); fin(); }; cv.addEventListener('pointerdown', onTap);
    const onKey = e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); fin(); } }; addEventListener('keydown', onKey, true);
    function cleanup() { cancelAnimationFrame(raf); clearTimeout(timer); cv.removeEventListener('pointerdown', onTap); removeEventListener('keydown', onKey, true); cv.remove(); if (playing === handle) playing = null; }
    const handle = { skip: fin, el: cv };
    playing = handle;
    if (o.reduce != null ? o.reduce : reduced()) { // 움직임 줄이기: 한 장(동작 한가운데 + 숫자)만 보여 주고 1초 뒤 끝
      withStyle('smooth', 0, () => { const p2 = Object.assign({}, plan, { intro: 0 }); frame(c, w, h, 700 + plan.gainAt, kind, Object.assign({}, o, { friend: o.friend }), failAt == null ? null : 0, p2); });
      timer = setTimeout(fin, 1100); return handle;
    }
    const tick = now => { if (called) return; const ms = now - t0; if (ms >= total) { fin(); return; }
      renderAt(c, w, h, ms, kind, Object.assign({}, o, { style: st }));
      raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return handle;
  }

  // 시험용: 컷인의 ms 시점 한 장을 그린다(rAF 없이) — demo의 장면 띠 · 시험에서 쓴다
  function renderAt(c, w, h, ms, kind, opts) {
    const o = opts || {}, { intro, act, wipe, failAt, plan, total } = planOf(o);
    return withStyle(o.style, ms, () => { ms = tq(ms); c.clearRect(0, 0, w, h); const a = intro + act; frame(c, w, h, Math.min(ms, a), kind, o, failAt, plan); if (ms > a) stripeWipe(c, w, h, (ms - a) / (wipe * .7)); return total; });
  }
  api.renderAt = renderAt;
  api.lookOf = lookOf;
  api.drawPuppet = (c, x, y, s, t, P, id) => drawChibi(c, x, y, s, t, Object.assign({}, P || {}, { look: id ? lookOf(id) : null }));

  // ================= 턴 → 배경 =================
  // info: {turn, m, h, yi, summer, fin, event, tod, weather}
  //   event: 'rest'(기숙사) · 'out'(거리) · 'shrine'(신사) · 'med'(양호실) · 'race' · 그 밖은 정문.
  //   tod · weather를 안 주면 턴으로 정한다(감 — 실제 게임 홈은 영상에서 낮만 봄).
  function seasonOf(m) { return m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter'; }
  function bgFor(info) {
    const I = info || {}, turn = I.turn || 0, m = I.m || 4, season = I.season || seasonOf(m);
    let tod = I.tod || (I.h === '후반' && hash(turn * 3.1) < .3 ? 'sunset' : 'day');
    const rain = I.weather ? I.weather === 'rain' : (!I.summer && !I.fin && ((m === 6 && I.h === '전반') || hash(turn * 5.7) < .08));
    let draw, key, lx;
    if (I.fin || I.event === 'race') { draw = (c, w, h, t) => bgRaceDay(c, w, h, t); key = 'race'; lx = -1; }
    else if (I.summer || I.event === 'summer') { draw = (c, w, h, t) => bgBeach(c, w, h, t, { tod }); key = 'beach-' + tod; lx = TOD[tod].lx; }
    else if (I.event === 'rest') { tod = I.tod || 'night'; draw = (c, w, h, t) => bgDorm(c, w, h, t, { tod }); key = 'dorm-' + tod; lx = 1; }
    else if (I.event === 'out') { draw = (c, w, h, t) => bgTown(c, w, h, t, { tod }); key = 'town-' + tod; lx = TOD[tod].lx; }
    else if (I.event === 'shrine') { draw = (c, w, h, t) => bgShrine(c, w, h, t, { tod, season }); key = 'shrine-' + season; lx = TOD[tod].lx; }
    else if (I.event === 'med') { draw = (c, w, h, t) => bgInfirmary(c, w, h, t, { tod }); key = 'infirmary'; lx = -1; }
    else { draw = (c, w, h, t) => bgGate(c, w, h, t, { season, tod, rain }); key = `gate-${season}-${rain ? 'rain' : tod}`; lx = rain ? 0 : TOD[tod].lx; }
    const L = TOD[rain && key.startsWith('gate') ? 'rain' : tod] || TOD.day;
    const f = (c, w, h, t, st) => withStyle(st, t || 0, () => draw(c, w, h, t || 0));
    f.key = key; f.light = { lx, shadowDx: -lx * 10 * (L.shLen || 0) };
    f.tint = key.startsWith('dorm-night') ? 'rgba(30,36,80,.30)' : key.startsWith('race') ? null : L.tint; // 캐릭터에도 같은 빛을 입힌다(밤인데 캐릭터만 밝으면 AI 티)
    return f;
  }

  Object.defineProperty(api, 'playing', { get: () => !!playing });
  return Object.assign(api, {
    playTrainScene, drawHomeIdle, drawChibi, drawMini, bgFor,
    BG: { gate: bgGate, dorm: bgDorm, town: bgTown, shrine: bgShrine, infirmary: bgInfirmary, beach: bgBeach, raceDay: bgRaceDay },
    CUT, TOD, SEASON, POSES,
  });
})();