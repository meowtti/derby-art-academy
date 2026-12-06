// 좌표는 drawAn과 같은 판(머리 가운데 0,-172 · 귀 끝 -232 · 어깨 -142) — 카드 안에선 줄여서 가슴까지만 보인다.
// 특징(머리 모양 · 색 · 장식)은 옛 초상 설명 줄 그대로(출처 gametora 캐릭터 쪽) — 작게 그리니 줄인 것.
const CHIBI_INK = '#3a2a35';
const chHex = h => h.length === 4 ? '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h;
function chShade(hex, k) {
  hex = chHex(hex);
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return '#' + ((1 << 24) | (f(r) << 16) | (f(g) << 8) | f(b)).toString(16).slice(1);
}
function chMix(a, b, t) {
  const p = x => [parseInt(x.slice(1, 3), 16), parseInt(x.slice(3, 5), 16), parseInt(x.slice(5, 7), 16)];
  const A = p(chHex(a)), B = p(chHex(b));
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const CH_ACC = {
  bow: (x, y, c, c2) => `<path d="M${x} ${y}L${x - 8} ${y - 5.5}L${x - 7} ${y + 5.5}ZM${x} ${y}L${x + 8} ${y - 5.5}L${x + 7} ${y + 5.5}Z" fill="${c}"/><circle cx="${x}" cy="${y}" r="2.4" fill="${c2 || chShade(c, -.25)}"/>`,
  flower: (x, y, c) => [0, 72, 144, 216, 288].map(a => `<circle cx="${(x + 3 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(y + 3 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="2.6" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="1.6" fill="#f2c14e"/>`,
  rose: (x, y, c) => `<circle cx="${x}" cy="${y}" r="4.6" fill="${c}"/><path d="M${x - 2} ${y}Q${x} ${y - 3} ${x + 2} ${y}Q${x} ${y + 2} ${x - 1} ${y}" fill="none" stroke="${chShade(c, -.35)}" stroke-width="1.1"/>`,
  crown: (x, y, c, g) => `<path d="M${x - 8} ${y + 4}L${x - 8} ${y - 4}L${x - 4} ${y}L${x} ${y - 6}L${x + 4} ${y}L${x + 8} ${y - 4}L${x + 8} ${y + 4}Z" fill="${c}"/>` + (g ? `<circle cx="${x}" cy="${y + 1.5}" r="1.6" fill="${g}"/>` : ''),
  flame: (x, y) => `<path d="M${x - 5} ${y - 4}Q${x - 7} ${y - 12} ${x - 2} ${y - 16}Q${x - 2} ${y - 10} ${x} ${y - 9}Q${x + 1} ${y - 15} ${x + 5} ${y - 18}Q${x + 7} ${y - 9} ${x + 5} ${y - 4}Z" fill="#f08a2a"/>`,
  tiara: (c, g) => `<path d="M-14 -201Q0 -209 14 -201L10 -199L6 -205L3 -200L0 -208L-3 -200L-6 -205L-10 -199Z" fill="${c}"/><circle cx="0" cy="-203.5" r="1.8" fill="${g}"/>`,
  band: c => `<path d="M-27 -190Q0 -214 27 -190" fill="none" stroke="${c}" stroke-width="4.4"/>`,
  bandDia: (c, c2) => `<path d="M-27 -190Q0 -214 27 -190" fill="none" stroke="${c}" stroke-width="4.6"/>` + [-12, 0, 12].map(x => `<path d="M${x} ${-205 + Math.abs(x) * .32}l2.4 -2.2l2.4 2.2l-2.4 2.2Z" transform="translate(-2.4 0)" fill="${c2}"/>`).join(''),
  hachi: c => `<path d="M-28 -180Q0 -192 28 -180" fill="none" stroke="${c}" stroke-width="5"/><path d="M27 -181L38 -186L35 -178ZM27 -181L39 -176L33 -173Z" fill="${c}"/>`,
  pillbox: (c, g) => `<g transform="rotate(-12 0 -210)"><rect x="-12" y="-216" width="24" height="10" rx="2.5" fill="${c}"/><rect x="-12" y="-209" width="24" height="2.4" fill="${g}"/></g>`,
  cap: (c, s) => `<path d="M-30 -186Q-31 -218 0 -218Q31 -218 30 -186Z" fill="${c}"/><path d="M-30 -194Q0 -204 30 -194" fill="none" stroke="${s}" stroke-width="2.4"/><path d="M-26 -186Q4 -180 40 -190Q30 -194 -26 -190Z" fill="${chShade(c, -.12)}"/>`,
  minihat: (x, y, c, crown) => crown
    ? `<path d="M${x - 9} ${y + 1}Q${x} ${y + 4} ${x + 9} ${y + 1}Q${x} ${y - 2} ${x - 9} ${y + 1}Z" fill="#fff"/><rect x="${x - 5}" y="${y - 9}" width="10" height="10" rx="2" fill="${c}"/><path d="M${x - 4} ${y - 9}V${y - 14}L${x - 2} ${y - 11}L${x} ${y - 15}L${x + 2} ${y - 11}L${x + 4} ${y - 14}V${y - 9}Z" fill="#f2c14e"/>`
    : `<ellipse cx="${x}" cy="${y + 2}" rx="15" ry="4" fill="${chShade(c, -.2)}"/><path d="M${x - 10} ${y + 2}Q${x - 11} ${y - 12} ${x} ${y - 12}Q${x + 11} ${y - 12} ${x + 10} ${y + 2}Z" fill="${c}"/>`,
  goggles: c => `<path d="M-28 -198Q0 -214 28 -198" fill="none" stroke="#3a3a3a" stroke-width="3"/><circle cx="-8" cy="-206" r="5.4" fill="${c}"/><circle cx="8" cy="-206" r="5.4" fill="${c}"/><circle cx="-8" cy="-206" r="3" fill="#bfe6f5"/><circle cx="8" cy="-206" r="3" fill="#bfe6f5"/>`,
  mask: () => `<path d="M-27 -172Q-26 -180 -14 -178Q0 -170 14 -178Q26 -180 27 -172Q26 -158 14 -160Q0 -164 -14 -160Q-26 -158 -27 -172Z" fill="#d23a3a"/><path d="M-26 -170Q0 -164 26 -170" fill="none" stroke="#f2c14e" stroke-width="1.6"/><path d="M-6 -175L0 -168L6 -175" fill="none" stroke="#3aa86a" stroke-width="1.6"/><ellipse cx="-10" cy="-167" rx="5.6" ry="6" fill="#fff"/><ellipse cx="10" cy="-167" rx="5.6" ry="6" fill="#fff"/>`,
  xpin: (x, y, c) => `<path d="M${x - 3.5} ${y - 3.5}L${x + 3.5} ${y + 3.5}M${x + 3.5} ${y - 3.5}L${x - 3.5} ${y + 3.5}" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`,
  orn: (x, y, c, g) => `<path d="M${x} ${y}L${x} ${y + 6}" stroke="${c}" stroke-width="1.4"/><path d="M${x} ${y + 5}l3 4.5l-3 4.5l-3 -4.5Z" fill="${g || c}"/>`,
  feather: (x, y, c) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="9" transform="rotate(-35 ${x} ${y})" fill="${c}"/><path d="M${x + 3} ${y + 6}L${x - 3} ${y - 6}" stroke="${chShade(c, -.3)}" stroke-width=".9"/>`,
  bell: (x, y, c) => `<circle cx="${x}" cy="${y}" r="4.4" fill="${c}"/><path d="M${x - 2.6} ${y + 1}H${x + 2.6}" stroke="${chShade(c, -.4)}" stroke-width="1.1"/><circle cx="${x}" cy="${y + 2.4}" r=".9" fill="${chShade(c, -.4)}"/>`,
  veil: (x, y) => `<path d="M${x} ${y}Q${x - 14} ${y + 12} ${x - 10} ${y + 34}Q${x - 2} ${y + 18} ${x + 4} ${y + 4}Z" fill="#fff" opacity=".75"/>`,
  leaf: (x, y, c) => `<ellipse cx="${x - 3}" cy="${y}" rx="2.6" ry="5.4" transform="rotate(-30 ${x - 3} ${y})" fill="${c}"/><ellipse cx="${x + 3}" cy="${y}" rx="2.6" ry="5.4" transform="rotate(30 ${x + 3} ${y})" fill="#2a2a30"/>`,
  mech: (x, y) => `<rect x="${x - 5}" y="${y - 3}" width="10" height="6" rx="2" fill="#c9cdd6"/><circle cx="${x}" cy="${y}" r="1.6" fill="#3ac0c0"/>`,
  dia: (x, y) => `<path d="M${x} ${y - 4}l3 4l-3 4l-3 -4Z" fill="#fff"/>`,
  cord: (x, y, c) => `<path d="M${x - 4} ${y}Q${x} ${y - 4} ${x + 4} ${y}Q${x} ${y + 4} ${x - 4} ${y}M${x} ${y + 2}L${x - 2} ${y + 9}M${x} ${y + 2}L${x + 2} ${y + 9}" fill="none" stroke="${c}" stroke-width="1.6"/>`,
  checkbow: (x, y) => CH_ACC.bow(x, y, '#f07aa8', '#2a2a30') + `<path d="M${x - 6} ${y - 3}L${x - 6} ${y + 3}M${x + 6} ${y - 3}L${x + 6} ${y + 3}" stroke="#2a2a30" stroke-width="1.4"/>`,
  stripebow: (x, y) => `<path d="M${x} ${y}L${x - 13} ${y - 9}L${x - 11} ${y + 8}ZM${x} ${y}L${x + 13} ${y - 9}L${x + 11} ${y + 8}Z" fill="#2a2a30"/><path d="M${x - 4} ${y - 2.6}L${x - 4} ${y + 2.6}M${x - 8} ${y - 5.5}L${x - 8} ${y + 5}M${x + 4} ${y - 2.6}L${x + 4} ${y + 2.6}M${x + 8} ${y - 5.5}L${x + 8} ${y + 5}" stroke="#fff" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>`,
};
// 소품: 카드 오른쪽 아래 (카드 칸 0~100 좌표)
const CH_PROP = {
  medal: (shine) => `<g transform="translate(80 79)"><path d="M-5 -14L0 -4L5 -14" fill="none" stroke="#3aa86a" stroke-width="3.4"/><circle r="8.5" fill="#c8834a"/><circle r="6.2" fill="#e0a070"/><text y="3.6" text-anchor="middle" font-size="10" font-weight="900" fill="#7a4420" font-family="sans-serif">3</text>${shine ? '<path d="M9 -10l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#fff"/>' : ''}</g>`,
  mic: () => `<g transform="translate(81 80) rotate(20)"><rect x="-2" y="-2" width="4" height="15" rx="2" fill="#3a3a44"/><circle cy="-5" r="5.6" fill="#c9cdd6"/><path d="M-5 -5H5" stroke="#9aa0ad" stroke-width="1"/></g>`,
  rice: () => `<g transform="translate(80 84)"><path d="M-11 -6Q-12 -21 0 -22Q12 -21 11 -6Z" fill="#fff"/><path d="M-12 -6H12Q11 6 0 6Q-11 6 -12 -6Z" fill="#c8303a"/><path d="M-12 -6H12" stroke="#a02028" stroke-width="1.4"/></g>`,
  carrot: () => `<g transform="translate(81 81) rotate(30)"><path d="M-4 -8L4 -8L0 12Z" fill="#f08a2a"/><path d="M0 -8L-4 -15M0 -8L0 -16M0 -8L4 -15" stroke="#4aa040" stroke-width="2"/></g>`,
  tube: () => `<g transform="translate(81 80) rotate(-20)"><rect x="-3.6" y="-12" width="7.2" height="22" rx="3.6" fill="#e8f6f0" opacity=".9"/><rect x="-3.6" y="-1" width="7.2" height="11" rx="3.6" fill="#7af07a"/><circle cx="1" cy="-16" r="1.6" fill="#7af07a"/><circle cx="-2" cy="-20" r="1.1" fill="#7af07a"/></g>`,
  cake: () => `<g transform="translate(80 82)"><path d="M-11 6L11 6L11 -4L-11 -8Z" fill="#fff4dc"/><path d="M-11 -8L11 -4L11 -1L-11 -4Z" fill="#f6b3c4"/><circle cx="4" cy="-9" r="3" fill="#d23a3a"/></g>`,
  car: () => `<g transform="translate(79 85)"><path d="M-13 2Q-13 -4 -7 -5L-3 -10H6L10 -5Q14 -4 14 2Z" fill="#d23a3a"/><path d="M-2 -8.6H5L7.6 -5H-4Z" fill="#bfe6f5"/><circle cx="-7" cy="2.4" r="3" fill="#2a2a30"/><circle cx="8" cy="2.4" r="3" fill="#2a2a30"/></g>`,
  fan: () => `<g transform="translate(80 84) rotate(-15)"><path d="M0 4L-13 -10Q0 -18 13 -10Z" fill="#d23a3a"/><path d="M0 4L-6 -14M0 4L6 -14M0 4L0 -15" stroke="#f2c14e" stroke-width="1.2"/></g>`,
  bolt: () => `<path d="M83 66L74 82H80L76 96L88 77H82L86 66Z" fill="#f2d040"/>`,
  dia: () => `<g transform="translate(80 82)"><path d="M-9 -4L-5 -9H5L9 -4L0 8Z" fill="#bfe6f5"/><path d="M-9 -4H9M-5 -9L-2 -4L0 8M5 -9L2 -4L0 8" fill="none" stroke="#7ab0d0" stroke-width=".9"/></g>`,
  rose: c => `<g transform="translate(81 82)"><path d="M0 4L-2 16" stroke="#3a8a4a" stroke-width="1.8"/><circle r="6" fill="${c}"/><path d="M-3 0Q0 -4 3 0Q0 3 -1.6 0" fill="none" stroke="${chShade(c, -.35)}" stroke-width="1.3"/></g>`,
  cup: () => `<g transform="translate(80 85)"><rect x="-8" y="-9" width="14" height="12" rx="2.4" fill="#fff"/><path d="M6 -6Q11 -6 11 -2Q11 2 6 1" fill="none" stroke="#fff" stroke-width="2"/><rect x="-6.6" y="-8" width="11.2" height="3" fill="#6a4030"/><path d="M-4 -12Q-6 -15 -4 -18M1 -12Q-1 -15 1 -18" fill="none" stroke="#fff" stroke-width="1.3" opacity=".8"/></g>`,
  can: () => `<g transform="translate(80 84)"><rect x="-8" y="-8" width="13" height="12" rx="2.4" fill="#f07aa8"/><path d="M5 -4L13 -11" stroke="#f07aa8" stroke-width="2.6"/><path d="M-6 -8Q-2 -15 3 -8" fill="none" stroke="#f07aa8" stroke-width="1.8"/><circle cx="15" cy="-8" r=".9" fill="#bfe6f5"/><circle cx="16" cy="-5" r=".9" fill="#bfe6f5"/></g>`,
  petal: () => `<path d="M84 72c3 1 3 5 0 7c-3-2-3-6 0-7z" fill="#fbd0dc"/><path d="M76 86c3 1 3 5 0 7c-3-2-3-6 0-7z" fill="#fbd0dc" transform="rotate(30 76 89)"/>`,
  star: () => `<path d="M82 70l2.2 5 5.4.6-4 3.6 1.2 5.4-4.8-2.8-4.8 2.8 1.2-5.4-4-3.6 5.4-.6z" fill="#f2d040"/>`,
  zzz: () => `<text x="74" y="80" font-size="9" font-weight="900" fill="#fff" font-family="sans-serif">z</text><text x="81" y="73" font-size="7" font-weight="900" fill="#fff" font-family="sans-serif">z</text>`,
  heartv: () => `<path d="M80 92c-6-4-8-8-5-11c2-2 4-1 5 1c1-2 3-3 5-1c3 3 1 7-5 11z" fill="#f0508a"/>`,
};
function chibiBuild(S) {
  const h = S.h, hd = S.hd || chShade(h, -.22), skin = S.skin || '#fde6da', ein = S.ein || '#f6b3c4';
  const out = S.o || '#555', o2 = S.o2 || '#fff', o3 = S.o3 || chShade(out, -.3), sty = S.sty || 'bob';
  const eyes = Array.isArray(S.e) ? S.e : [S.e || '#6b3a2a', S.e || '#6b3a2a'];
  const ec = eyes.map(e => chMix(e, CHIBI_INK, .35));
  const acc = S.acc || [];
  const A = [];
  const has = k => acc.some(a => a[0] === k);
  // 1) 뒷머리
  A.push(`<ellipse cx="0" cy="-172" rx="36" ry="40" fill="${hd}"/>`);
  if (sty === 'long' || sty === 'wavy' || sty === 'braidR') A.push(sty === 'wavy'
    ? `<path d="M-36 -180Q-42 -150 -38 -136Q-46 -122 -40 -108Q-46 -98 -42 -86H42Q46 -98 40 -108Q46 -122 38 -136Q42 -150 36 -180Z" fill="${hd}"/>`
    : `<path d="M-36 -180Q-40 -130 -44 -86H44Q40 -130 36 -180Z" fill="${hd}"/>`);
  if (sty === 'bob' || sty === 'asym') A.push(`<path d="M-36 -176Q-38 -146 -31 -138H31Q38 -146 36 -176Z" fill="${hd}"/>`);
  const tip = S.tip;
  const tail = (m, y0, len) => {
    const d = `M${m * 25} ${y0}C${m * 50} ${y0 - 4} ${m * 52} ${y0 + 44} ${m * 44} ${y0 + len}C${m * 39} ${y0 + len - 26} ${m * 32} ${y0 + 36} ${m * 27} ${y0 + 20}Z`;
    let s = `<path d="${d}" fill="${h}"/>`;
    if (tip) s += `<path d="M${m * 49} ${y0 + len - 22}C${m * 49} ${y0 + len - 12} ${m * 47} ${y0 + len - 5} ${m * 44} ${y0 + len}C${m * 41} ${y0 + len - 10} ${m * 39} ${y0 + len - 16} ${m * 38} ${y0 + len - 22}Z" fill="${tip}"/>`;
    return s;
  };
  if (sty === 'twinH') { A.push(tail(-1, -204, 104)); A.push(tail(1, -204, 104)); }
  if (sty === 'twinL') { A.push(tail(-1, -170, 78)); A.push(tail(1, -170, 78)); }
  if (sty === 'twinBig') { A.push(tail(-1, -200, 120)); A.push(tail(1, -200, 120)); }
  if (S.sideTail) { A.push(tail(-1, -172, 56)); A.push(tail(1, -172, 56)); }  // 긴 머리 + 옆 작은 트윈테일(마야노 · 12-06 공식 그림과 맞춤)
  if (sty === 'ponyR') A.push(tail(1, -206, 96));
  if (sty === 'ponyHR') A.push(tail(1, -218, 92));
  if (sty === 'ponySideR') A.push(`<path d="M24 -166C44 -162 50 -136 46 -108C40 -118 32 -136 26 -150Z" fill="${h}"/>`);
  A.push('\u0001BODY');
  // 2) 몸 · 옷
  A.push(`<path d="M-48 -86Q-48 -136 -18 -143H18Q48 -136 48 -86Z" fill="${out}"/>`);
  if (S.cape) A.push(`<path d="M-48 -86Q-50 -128 -30 -140L-22 -86ZM48 -86Q50 -128 30 -140L22 -86Z" fill="${S.cape}"/>`);
  if (S.col === 'sailor') A.push(`<path d="M-26 -142L0 -116L26 -142L34 -128L0 -104L-34 -128Z" fill="${o2}"/>`);
  else if (S.col === 'coat') A.push(`<path d="M-18 -143L0 -112L18 -143L10 -143L0 -126L-10 -143Z" fill="${o2}"/><path d="M-18 -143L-6 -120L-14 -96M18 -143L6 -120L14 -96" fill="none" stroke="${o3}" stroke-width="2"/>`);
  else if (S.col === 'jersey') A.push(`<path d="M-14 -143L0 -126L14 -143Z" fill="${o2}"/><path d="M0 -126V-86" stroke="${o2}" stroke-width="2"/>`);
  else A.push(`<path d="M-22 -142H22L0 -114Z" fill="${o2}"/>`);
  if (S.tie) A.push(`<path d="M0 -122L-3.6 -112L0 -96L3.6 -112Z" fill="${S.tie}"/>`);
  if (S.rib) A.push(CH_ACC.bow(0, -124, S.rib));
  if (S.epa) A.push(`<ellipse cx="-35" cy="-132" rx="9" ry="3.6" transform="rotate(-28 -35 -132)" fill="${S.epa}"/><ellipse cx="35" cy="-132" rx="9" ry="3.6" transform="rotate(28 35 -132)" fill="${S.epa}"/>`);
  if (S.btn) A.push(`<circle cx="-8" cy="-104" r="1.8" fill="${S.btn}"/><circle cx="8" cy="-104" r="1.8" fill="${S.btn}"/>`);
  if (S.boltp) A.push(`<path d="M-30 -112L-22 -124H-26L-20 -134L-34 -120H-30L-36 -112Z" fill="#f2d040"/>`);
  A.push('\u0001HEAD');
  // 3) 목 · 얼굴
  A.push(`<rect x="-6" y="-150" width="12" height="12" rx="3" fill="${skin}"/><ellipse cx="0" cy="-172" rx="27" ry="27.5" fill="${skin}"/>`);
  if (S.choker) A.push(`<path d="M-7 -142H7" stroke="#1d1a22" stroke-width="3.2"/><circle cx="0" cy="-139.5" r="2.2" fill="none" stroke="#c8ccd6" stroke-width="1.3"/>`);
  // 4) 귀
  const ear = m => {
    const cov = acc.find(a => a[0] === 'earcov');
    const ec1 = S.earC || h;
    if (S.fox) return `<path d="M${m * 10} -196Q${m * 14} -236 ${m * 30} -250Q${m * 44} -222 ${m * 37} -190Z" fill="${ec1}"/><path d="M${m * 16} -198Q${m * 19} -228 ${m * 29} -238Q${m * 37} -218 ${m * 32} -198Z" fill="${ein}"/>`;
    let s = `<path d="M${m * 13} -195Q${m * 13} -222 ${m * 29} -234Q${m * 41} -216 ${m * 35} -191Z" fill="${cov ? cov[2] : ec1}"/>`;
    s += `<path d="M${m * 18} -197Q${m * 19} -217 ${m * 29} -226Q${m * 35} -212 ${m * 31} -197Z" fill="${cov ? chShade(cov[2], .35) : ein}"/>`;
    return s;
  };
  const ears = ear(-1) + ear(1);
  if (!has('cap') && !S.human) A.push(ears);
  // 5) 앞머리
  const bang = S.bang || 'zig';
  const top = `M-30 -170Q-32 -206 0 -204Q32 -206 30 -170`;
  const bangD = {
    zig: `${top}L24 -178L18 -164L10 -180L4 -166L-4 -180L-12 -164L-18 -180L-24 -166Z`,
    shaggy: `${top}L26 -174L20 -162L14 -178L8 -160L2 -178L-6 -161L-12 -178L-19 -162L-25 -175Z`,
    straight: `${top}L30 -177L22 -175L14 -177L6 -175L-2 -177L-10 -175L-18 -177L-26 -175L-30 -177Z`,
    parted: `${top}L26 -176Q14 -184 3 -201L-3 -201Q-14 -184 -26 -176Z`,
    swept: `${top}L26 -182L20 -172L12 -186Q-6 -184 -26 -168Z`,
    cover: `${top}L24 -178L18 -164L10 -180L4 -166L-2 -186Q-18 -170 -24 -150Q-30 -158 -30 -170Z`,
  }[bang];
  const sideLen = (sty === 'long' || sty === 'wavy' || sty === 'braidR' || S.longSide) ? -116 : -136;
  const side = `<path d="M-30 -176Q-36 -150 -28 ${sideLen}L-22 -150Z" fill="${h}"/>` + (sty === 'asym' ? `<path d="M30 -176Q38 -140 30 -120L22 -150Z" fill="${h}"/>` : `<path d="M30 -176Q36 -150 28 ${sideLen}L22 -150Z" fill="${h}"/>`);
  const bangsSvg = `<path d="${bangD}" fill="${h}"/>` + side;
  if (sty === 'braidR') A.push([0, 1, 2, 3].map(i => `<ellipse cx="${31 + i}" cy="${-130 + i * 9}" rx="5" ry="5.6" fill="${hd}"/>`).join(''));
  if (bang !== 'cover') A.push(bangsSvg);
  if (S.bangHi) A.push([-27, -18, -9, 1, 10, 19].map((x, i) => `<path d="M${x} -${i % 3 ? 183 : 185}h${i % 2 ? 5 : 6}l-1 ${i % 2 ? 4 : 6}h-${i % 2 ? 3 : 4}Z" fill="${S.bangHi}" opacity=".9"/>`).join(''));
  if (S.streak != null) {
    const x = S.streak, w = S.streakW || 5, sc = S.streakC || '#fff';
    A.push(`<path d="M${x - w} -204Q${x - 2} -190 ${x - 7} -172L${x + 2} -170Q${x + 4} -190 ${x + w} -204Z" fill="${sc}"/>`);
    if (S.streakDot) A.push(`<circle cx="${x - 2}" cy="-186" r="1.5" fill="${h}"/>`);
  }
  if (S.inner) A.push(`<path d="M-24 -150Q-28 -132 -26 -118L-22 -146Z" fill="${S.inner}"/>`);
  if (S.ahoge) A.push(`<path d="M-1 -203Q4 -226 16 -218Q7 -218 3 -203Z" fill="${S.ahoge === true ? h : S.ahoge}"/>`);
  // 6) 머리 장식 (귀 위 · 머리 위)
  const pos = { L: [-22, -199], R: [22, -199], T: [0, -207] };
  // 귀장식 자리 = 모델마 성별 (수말 → 본인 오른쪽 귀 = 화면 왼쪽 · 암말 → 화면 오른쪽) — 게임위드 「牡馬・牝馬の一覧」(向かって左 = 수말) · 성별도 그 표로 맞댐(그란 · 오르페브르 · 크로노 · 아몬드 · 젠틸 · 로즈는 표에 없어 실제 경주마 기억 = 확인 못 함)
  const EAR = new Set(['bow', 'flower', 'rose', 'cord', 'orn', 'ring', 'bell', 'veil', 'leaf', 'mech', 'crownpin', 'minihat']);
  const earSide = S.sex === 'm' ? 'L' : S.sex === 'f' ? 'R' : null;
  for (const a of acc) {
    const [k, p0, c, c2] = a, p = EAR.has(k) && earSide ? earSide : p0, P = pos[p] || [0, 0];
    if (k === 'earcov') continue;
    if (k === 'bow') A.push(CH_ACC.bow(P[0], P[1], c, c2));
    else if (k === 'bowT') A.push(CH_ACC.bow(0, -208, p, c).replace(/8/, '8'));
    else if (k === 'flower') A.push(CH_ACC.flower(P[0], P[1], c));
    else if (k === 'rose') A.push(CH_ACC.rose(P[0], P[1], c));
    else if (k === 'crownpin') A.push(CH_ACC.crown(P[0], P[1] + 2, c, c2).replace(/(\d+(\.\d+)?)/g, m => m));
    else if (k === 'crownT') A.push(CH_ACC.crown(0, -210, p, c) + (c2 ? CH_ACC.flame(0, -210) : ''));
    else if (k === 'tiara') A.push(CH_ACC.tiara(p, c));
    else if (k === 'band') A.push(CH_ACC.band(p));
    else if (k === 'bandDia') A.push(CH_ACC.bandDia(p, c));
    else if (k === 'hachi') A.push(CH_ACC.hachi(p));
    else if (k === 'pillbox') A.push(CH_ACC.pillbox(p, c));
    else if (k === 'cap') { A.push(CH_ACC.cap(p, c)); A.push(ears); }
    else if (k === 'minihat') A.push(CH_ACC.minihat(P[0] + 2, P[1] - 2, c, c2));
    else if (k === 'goggles') A.push(CH_ACC.goggles(p));
    else if (k === 'xpin') A.push(CH_ACC.xpin(P[0] + 4 * Math.sign(P[0]), P[1] + 18, c));
    else if (k === 'ring') A.push(`<circle cx="${P[0] + 6 * Math.sign(P[0])}" cy="${P[1] + 4}" r="4.2" fill="none" stroke="${c}" stroke-width="2"/>`);
    else if (k === 'orn') A.push(CH_ACC.orn(P[0] + 8 * Math.sign(P[0]), P[1] + 6, c, c2));
    else if (k === 'feather') A.push(CH_ACC.feather(P[0] - 6, P[1] - 4, c));
    else if (k === 'bell') A.push(CH_ACC.bell(P[0] - 4, P[1] + 2, c));
    else if (k === 'veil') A.push(CH_ACC.veil(P[0] - 6, P[1]));
    else if (k === 'leaf') A.push(CH_ACC.leaf(P[0], P[1], c));
    else if (k === 'mech') A.push(CH_ACC.mech(P[0] + 10, P[1] + 8));
    else if (k === 'dia') A.push(CH_ACC.dia(0, -192));
    else if (k === 'cord') A.push(CH_ACC.cord(P[0], P[1], c));
    else if (k === 'checkbow') { A.push(CH_ACC.checkbow(-26, -200)); A.push(CH_ACC.checkbow(26, -200)); }
    else if (k === 'stripebow') A.push(CH_ACC.stripebow(0, -212));
    else if (k === 'sidebow') A.push(CH_ACC.bow(-31, -146, p) + CH_ACC.bow(31, -146, p) + `<path d="M-31 -146l-3 14M-31 -146l3 13M31 -146l-3 14M31 -146l3 13" stroke="${p}" stroke-width="2.2" stroke-linecap="round"/>`);
    else if (k === 'clipR') A.push(`<path d="M12 -197L24 -200" stroke="${p}" stroke-width="2.8" stroke-linecap="round"/>`);
    else if (k === 'pins') A.push(`<path d="M-25 -193L-13 -196M-24 -188L-12 -191" stroke="#d9dce4" stroke-width="2.2" stroke-linecap="round"/>`);
  }
  // 7) 얼굴: 볼 · 눈 · 입
  if (has('mask')) A.push(CH_ACC.mask());
  if (S.mole) A.push(`<circle cx="${S.mole}" cy="-158" r="1.1" fill="${CHIBI_INK}"/>`);
  A.push('\u0001FACE');
  A.push(`<ellipse cx="-14" cy="-160" rx="5" ry="3" fill="#f07896" opacity="${S.blush ? .6 : .35}"/><ellipse cx="14" cy="-160" rx="5" ry="3" fill="#f07896" opacity="${S.blush ? .6 : .35}"/>`);
  if (S.blush) A.push(`<path d="M-17 -161L-15 -158M-13 -161L-11 -158M11 -161L13 -158M15 -161L17 -158" stroke="#e05a7a" stroke-width=".9"/>`);
  const arc = x => `<path d="M${x - 4.3} -167Q${x} -174 ${x + 4.3} -167" fill="none" stroke="${CHIBI_INK}" stroke-width="2" stroke-linecap="round"/>`;
  const open = (x, i, hl = true) => `<ellipse cx="${x}" cy="-167" rx="3.6" ry="4.8" fill="${ec[i]}"/>` + (hl ? `<circle cx="${x + 1.2}" cy="-169" r="1.4" fill="#fff"/>` : '');
  const half = (x, i) => `<path d="M${x - 3.8} -168A3.8 4.6 0 0 0 ${x + 3.8} -168Z" fill="${ec[i]}"/><path d="M${x - 4.6} -168.6L${x + 4.6} -167.6" stroke="${CHIBI_INK}" stroke-width="1.8" stroke-linecap="round"/>`;
  const ey = S.eye || 'open';
  [-10, 10].forEach((x, i) => {
    if (ey === 'happy') A.push(arc(x));
    else if (ey === 'wink') A.push(i === 1 ? arc(x) : open(x, i));
    else if (ey === 'half') A.push(half(x, i));
    else if (ey === 'sleepy') A.push(`<ellipse cx="${x}" cy="-166.2" rx="4.4" ry="5.4" fill="${ec[i]}"/><ellipse cx="${x}" cy="-164.6" rx="2.5" ry="3" fill="${chMix(ec[i], '#ffffff', .4)}"/><path d="M${x - 5.6} -168.2Q${x} -171.4 ${x + 5.6} -168.2V-173H${x - 5.6}Z" fill="${skin}"/><path d="M${x - 5.8} -168Q${x} -171.2 ${x + 5.8} -168" stroke="${CHIBI_INK}" stroke-width="2.1" fill="none" stroke-linecap="round"/><circle cx="${x + 1.7}" cy="-166.2" r="1.4" fill="#fff"/><circle cx="${x - 1.5}" cy="-163" r=".8" fill="#fff"/>`);
    else if (ey === 'calm') A.push(open(x, i, false) + `<circle cx="${x + 1}" cy="-169.4" r=".9" fill="#fff"/>`);
    else A.push(open(x, i));
  });
  A.push('\u0001BROW');
  if (S.brow === 'up') A.push(`<path d="M-15 -177L-6 -179M15 -177L6 -179" stroke="${CHIBI_INK}" stroke-width="1.4" stroke-linecap="round"/>`);
  if (S.brow === 'down') A.push(`<path d="M-15 -179L-6 -176M15 -179L6 -176" stroke="${CHIBI_INK}" stroke-width="1.5" stroke-linecap="round"/>`);
  A.push('\u0001MOUTH');
  const mo = S.mouth || 'smile', L = `stroke="${CHIBI_INK}" stroke-width="1.6" stroke-linecap="round" fill="none"`;
  A.push({
    smile: `<path d="M-3.6 -156Q0 -151.6 3.6 -156" ${L}/>`,
    grin: `<path d="M-5 -157.4Q0 -148 5 -157.4Z" fill="#b8384a"/><path d="M-2.6 -152.4Q0 -150.4 2.6 -152.4" fill="#f07896"/>`,
    fang: `<path d="M-5 -157.4Q0 -148 5 -157.4Z" fill="#b8384a"/><path d="M2 -157.4L3.4 -154.4L4.4 -157.4Z" fill="#fff"/>`,
    teeth: `<path d="M-5.4 -157.6Q0 -147.6 5.4 -157.6Z" fill="#b8384a"/><path d="M-5 -157.4H5L4.4 -155.6H-4.4Z" fill="#fff"/>`,
    flat: `<path d="M-2.4 -155.4H2.4" ${L}/>`,
    smirk: `<path d="M-3 -155.4Q1 -153.6 4.4 -157.2" ${L}/>`,
    pout: `<path d="M-3 -154.6Q-1.5 -156.6 0 -154.6Q1.5 -152.6 3 -154.6" ${L}/>`,
    oho: `<ellipse cx="0" cy="-155" rx="2.6" ry="3" fill="#b8384a"/>`,
    small: `<path d="M-1.8 -155.6Q0 -154 1.8 -155.6" ${L}/>`,
    cat: `<path d="M-4.4 -156.4Q-2.2 -152.8 0 -155.6Q2.2 -152.8 4.4 -156.4" ${L}/>`,
  }[mo]);
  A.push('\u0001OVER');
  if (S.glasses) A.push(`<circle cx="-10" cy="-167" r="6.4" fill="none" stroke="${S.glasses}" stroke-width="1.6"/><circle cx="10" cy="-167" r="6.4" fill="none" stroke="${S.glasses}" stroke-width="1.6"/><path d="M-3.6 -167H3.6" stroke="${S.glasses}" stroke-width="1.4"/>`);
  if (S.plaster) A.push(`<rect x="-5" y="-163.5" width="10" height="3.4" rx="1.2" fill="#fff" stroke="#e6d6cc" stroke-width=".6"/>`);
  // 앞머리가 눈을 덮는 꼴은 얼굴 위에
  if (bang === 'cover') A.push(bangsSvg);
  if (S.dia) A.push(CH_ACC.dia(0, -193));
  A.ec = ec; return A;
}
function chibiSvg(S, col) {
  const A = chibiBuild(S).filter(x => x[0] !== '\u0001');
  const prop = S.prop ? (CH_PROP[S.prop[0]] || (() => ''))(S.prop[1]) : '';
  const bg = col || '#ccc';
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="100" height="100" fill="${bg}"/><circle cx="50" cy="50" r="40" fill="#fff" opacity=".2"/><g stroke-linejoin="round" transform="translate(50 58) scale(.74) translate(0 172)">${A.join('')}</g>${prop}</svg>`;
}
// 꼭두각시(훈련 장면)용 판 — 좌표는 drawAn과 같다(머리 가운데 0,-172). 눈 · 입은 꼭두각시가 표정마다 그리고, 기본 얼굴(face · mouth)은 평상시에만 쓴다
const CHIBI_VB = [-64, -254, 128, 174];
function chibiParts(S) {
  const A = chibiBuild(S), part = {}; let cur = 'BACK';
  for (const x of A) { if (x[0] === '\u0001') { cur = x.slice(1); continue; } (part[cur] = part[cur] || []).push(x); }
  const svg = (...ks) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${CHIBI_VB.join(' ')}" width="${CHIBI_VB[2] * 3}" height="${CHIBI_VB[3] * 3}"><g stroke-linejoin="round">${ks.map(k => (part[k] || []).join('')).join('')}</g></svg>`;
  return { back: svg('BACK'), head: svg('HEAD'), face: svg('FACE'), mouth: svg('MOUTH'), over: svg('BROW', 'OVER'), ec: A.ec, skin: S.skin || '#fde6da' };
}
// 캐릭터 설정 (h 머리 · e 눈 · o/o2 옷 · sty 머리 모양 · bang 앞머리 · acc 장식 · eye/mouth 표정 · prop 소품)
const CHIBI = {
  shiro: { sex: 'x', fox: true, h: '#1f1b26', hd: '#17141c', earC: '#2a2530', ein: '#f4f1f6', e: '#8f7ce8', sty: 'long', bang: 'straight', longSide: true, inner: '#6b4fe0', bangHi: '#6b4fe0', mole: 14, choker: 1, acc: [['sidebow', '#5b3fd0'], ['pins']], o: '#f4f4f8', o2: '#fff', tie: '#1d1a22', eye: 'sleepy', blush: 1, mouth: 'cat' },
  // 키류인 아오이: 게임토라 카드 그림(20021 · 10022)과 맞댐 — 사람(말 귀 없음) · 남색 섞인 검은 단발 + 옆 꽁지 · 옆으로 넘긴 앞머리 · 화면 오른쪽 금색 핀 · 보라 눈 · 흰 프릴 블라우스 + 검은 조끼 금 단추
  kiryu: { sex: 'x', human: true, h: '#2b3046', hd: '#20253a', e: '#8a6ad8', sty: 'bob', bang: 'swept', acc: [['clipR', '#e8c050']], o: '#26283a', o2: '#fff', col: 'coat', btn: '#e0b040', eye: 'open', mouth: 'grin' },
  gran: { sex: 'f', h: '#7e5444', e: '#e07a2a', sty: 'ponySideR', streak: -8, streakW: 6, streakDot: 1, ahoge: true, ein: '#d23a3a', acc: [['bow', 'R', '#d23a3a']], o: '#2a2430', o2: '#c8303a', tie: '#f2c14e', eye: 'open', mouth: 'teeth' },
  nishino: { sex: 'f', h: '#5a2a48', e: '#9a6ad8', sty: 'bob', bang: 'straight', acc: [['band', '#f6a0bc'], ['bow', 'R', '#f6a0bc', '#9a5ab8']], o: '#f2d060', o2: '#fff', rib: '#f07aa8', mouth: 'smile', prop: ['can'] },
  mayano: { sex: 'm', h: '#f08a24', e: '#e07a1a', sty: 'wavy', sideTail: 1, tip: '#f0805a', acc: [['bow', 'L', '#4a2c20', '#2a1810']], o: '#5a6a3a', o2: '#f2d040', col: 'coat', o3: '#3a4a26', eye: 'wink', mouth: 'grin' },
  falco: { sex: 'm', h: '#b08060', e: '#c08a3a', sty: 'twinH', acc: [['checkbow']], o: '#d23a3a', o2: '#fff', rib: '#fff', mouth: 'grin', prop: ['mic'] },
  kitasan: { sex: 'm', h: '#24232b', e: '#d03a3a', sty: 'bob', bang: 'shaggy', streak: 10, acc: [['cord', 'L', '#d23a3a'], ['flower', 'L', '#f6a0bc']], o: '#c8303a', o2: '#f2c14e', mouth: 'teeth', prop: ['fan'] },
  nature: { sex: 'm', h: '#b8502e', e: '#7a9a80', sty: 'twinL', streak: -4, streakC: '#7a3018', streakW: 4, acc: [['bow', 'L', '#3aa86a', '#d23a3a']], o: '#2a2a30', o2: '#fff', rib: '#d23a3a', eye: 'open', mouth: 'smirk', prop: ['medal'] },
  nature2: { sex: 'm', h: '#b8502e', e: '#7a9a80', sty: 'twinL', streak: -4, streakC: '#7a3018', streakW: 4, acc: [['bow', 'L', '#3aa86a', '#d23a3a']], o: '#2a2a30', o2: '#fff', rib: '#3aa86a', eye: 'happy', mouth: 'smile', blush: 1, prop: ['medal', 1] },
  oguri: { sex: 'm', h: '#e6e8f0', hd: '#c4c8d6', e: '#6a80a8', sty: 'long', earC: '#c4c8d6', acc: [['bandDia', '#5a6a8a', '#f2d040'], ['orn', 'L', '#3d8ae0']], o: '#f6f6fa', o2: '#e0e2ea', tie: '#d23a3a', eye: 'calm', mouth: 'small', prop: ['rice'] },
  gold: { sex: 'm', h: '#d8d2e2', hd: '#b4accb', e: '#c83a3a', sty: 'long', acc: [['earcov', '', '#eceaf2'], ['pillbox', '#7a4a2c', '#f2c14e']], o: '#c8303a', o2: '#fff', btn: '#f2c14e', eye: 'open', brow: 'up', mouth: 'fang' },
  bakushin: { sex: 'm', h: '#7a4a32', e: '#b05a9a', sty: 'ponyHR', bang: 'parted', acc: [['band', '#e0b040'], ['bow', 'L', '#8a5ad8']], o: '#f07aa8', o2: '#fff', epa: '#f2c14e', eye: 'happy', mouth: 'teeth', prop: ['petal'] },
  miku: { sex: 'x', h: '#f3efe6', hd: '#d9d2c4', e: '#c8743a', sty: 'long', bang: 'straight', acc: [['flower', 'R', '#f4a6b8']], o: '#d23a3a', o2: '#fff', col: 'jersey', eye: 'half', mouth: 'flat', prop: ['zzz'] },
  special: { sex: 'm', h: '#4a2a2a', e: '#8a5ac8', sty: 'bob', streak: 4, streakW: 7, acc: [['bow', 'L', '#8a6ad8', '#3d6fd6']], o: '#8a6ad8', o2: '#fff', rib: '#f07aa8', eye: 'happy', mouth: 'grin', prop: ['carrot'] },
  orfevre: { sex: 'm', h: '#f4f0ec', hd: '#e8742a', e: '#b8a0d8', sty: 'long', acc: [['crownT', '#f2c14e', '#d23a3a', 1]], o: '#f6f2ea', o2: '#f2c14e', epa: '#f2c14e', eye: 'half', mouth: 'smirk' },
  takion: { sex: 'm', h: '#7a4a2c', e: '#d03a3a', sty: 'bob', bang: 'shaggy', ahoge: true, o: '#fff', o2: '#f2d040', col: 'coat', o3: '#d6d6dc', eye: 'half', mouth: 'smirk', prop: ['tube'] },
  teio: { sex: 'm', h: '#6e3c2a', e: '#3a7ae0', sty: 'ponyHR', streak: -6, acc: [['bow', 'L', '#f07aa8']], o: '#3d6fd6', o2: '#fff', rib: '#f07aa8', eye: 'wink', mouth: 'fang', prop: ['star'] },
  urara: { sex: 'f', h: '#f78ab0', e: '#e05a8a', sty: 'twinH', acc: [['hachi', '#f6c0d4']], o: '#fff', o2: '#f78ab0', col: 'jersey', eye: 'wink', mouth: 'grin', prop: ['petal'] },
  suzuka: { sex: 'm', h: '#d9733a', e: '#3a9a9a', sty: 'long', bang: 'straight', acc: [['earcov', '', '#3aa86a'], ['band', '#fff'], ['bow', 'L', '#3aa86a']], o: '#3aa86a', o2: '#fff', mouth: 'small' },
  scarlet: { sex: 'f', h: '#b8462e', e: '#d03a3a', sty: 'twinBig', acc: [['tiara', '#d6dae2', '#f07aa8'], ['feather', 'L', '#3d8ae0']], o: '#3d6fd6', o2: '#fff', brow: 'up', mouth: 'smirk' },
  vodka: { sex: 'f', acc: [['ring', 'R', '#f2c14e']], h: '#4a2a24', e: '#d8a830', sty: 'bob', bang: 'shaggy', longSide: 1, streak: 6, streakC: '#8a6a5a', streakW: 3, o: '#26242a', o2: '#f2d040', col: 'coat', o3: '#14141a', brow: 'down', mouth: 'fang' },
  rice: { sex: 'm', h: '#3e2a2a', e: '#9a6ad8', sty: 'long', bang: 'cover', acc: [['minihat', 'R', '#2a3a6a'], ['rose', 'L', '#4a7ad8']], o: '#2a3a6a', o2: '#fff', blush: 1, mouth: 'small', prop: ['rose', '#4a7ad8'] },
  mcqueen: { sex: 'm', h: '#b9a2de', e: '#8a5ac8', sty: 'wavy', acc: [['bow', 'L', '#2aa8a0']], o: '#26242e', o2: '#fff', rib: '#2aa8a0', mouth: 'smile', prop: ['cake'] },
  rudolf: { sex: 'm', h: '#6e3c28', e: '#8a5ac8', sty: 'long', streak: -10, streakW: 8, o: '#2f5a3a', o2: '#f2c14e', col: 'coat', o3: '#1f3a26', epa: '#f2c14e', cape: '#a8202a', mouth: 'smile' },
  condor: { sex: 'm', h: '#4a3026', e: '#3a7ae0', sty: 'long', acc: [['mask']], o: '#d23a3a', o2: '#f2d040', mouth: 'teeth' },
  king: { sex: 'm', h: '#8a5232', e: '#8a5a3a', sty: 'wavy', acc: [['earcov', '', '#3d6fd6'], ['bow', 'L', '#3aa86a']], o: '#3aa86a', o2: '#fff', eye: 'happy', brow: 'up', mouth: 'oho' },
  fujin: { sex: 'm', h: '#6a4a30', e: '#3a9a5a', sty: 'ponyR', acc: [['cap', '#fff', '#f07aa8']], o: '#e86a9a', o2: '#fff', col: 'jersey', mouth: 'teeth' },
  turbo: { sex: 'm', h: '#2a5ae8', tip: '#3ac0c0', e: ['#8a5ac8', '#3a7ae0'], sty: 'twinBig', ahoge: true, acc: [['stripebow']], o: '#26242a', o2: '#f07aa8', tie: '#a8e040', eye: 'open', brow: 'up', mouth: 'fang' },
  bourbon: { sex: 'm', h: '#9a4636', e: '#3a7ae0', sty: 'long', ahoge: true, acc: [['band', '#c9cdd6'], ['mech', 'R']], o: '#f6f6fa', o2: '#e0e2ea', tie: '#f07aa8', eye: 'calm', mouth: 'flat' },
  cafe: { sex: 'm', h: '#1f1d24', e: '#e8d040', sty: 'long', bang: 'cover', ahoge: '#f4f4f4', acc: [['bow', 'L', '#2aa8a0']], skin: '#f6e6e2', o: '#26242e', o2: '#fff', tie: '#e8d040', eye: 'calm', mouth: 'small', prop: ['cup'] },
  diamond: { sex: 'm', h: '#a89280', e: '#d89a3a', sty: 'long', dia: 1, acc: [['veil', 'L'], ['leaf', 'L', '#3a8a4a']], o: '#3a8a4a', o2: '#fff', eye: 'happy', mouth: 'grin', prop: ['dia'] },
  taishin: { sex: 'm', h: '#a86e5e', e: '#3a7ae0', sty: 'short', bang: 'swept', acc: [['crownpin', 'L', '#f2c14e']], o: '#f07aa8', o2: '#fbd0dc', col: 'jersey', eye: 'half', mouth: 'pout' },
  chiyono: { sex: 'm', h: '#9a3a56', e: '#3a7ae0', sty: 'short', bang: 'shaggy', earC: '#f4f2f6', acc: [['flower', 'L', '#fbb8cc']], o: '#f6a0bc', o2: '#2a3a6a', col: 'sailor', mouth: 'smile', prop: ['petal'] },
  groove: { sex: 'f', h: '#4a3a32', e: '#8a5ac8', sty: 'asym', bang: 'swept', acc: [['orn', 'R', '#f2c14e']], o: '#26284a', o2: '#f2c14e', eye: 'half', mouth: 'smirk' },
  maruzen: { sex: 'm', h: '#8a3a2a', e: '#8a4a3a', sty: 'wavy', o: '#d23a3a', o2: '#fff', rib: '#fff', eye: 'wink', mouth: 'smile', prop: ['car'] },
  tamamo: { sex: 'm', h: '#c9cbd6', hd: '#a8aabb', e: '#3a7ae0', sty: 'long', earC: '#d23a3a', ein: '#f0a0a0', acc: [['band', '#3d6fd6'], ['bell', 'L', '#3d8ae0']], o: '#3d6fd6', o2: '#fff', col: 'jersey', boltp: 1, mouth: 'fang', prop: ['bolt'] },
  chrono: { sex: 'f', h: '#a0a4b4', e: '#2aa8a0', sty: 'long', bang: 'straight', acc: [['orn', 'R', '#d23a3a', '#2a3a6a']], o: '#26242a', o2: '#d23a3a', mouth: 'grin' },
  almond: { sex: 'f', h: '#b08a64', e: '#6a6ad8', sty: 'long', bang: 'straight', inner: '#8ac8f0', acc: [['band', '#fff'], ['bow', 'R', '#fff', '#2a2a30']], o: '#fff', o2: '#8ac8f0', rib: '#d23a3a', mouth: 'smile' },
  gentil: { sex: 'f', h: '#7a4a30', e: '#a04a3a', sty: 'braidR', earC: '#2a2a30', ein: '#5a4a50', acc: [['minihat', 'R', '#c8303a', 1]], o: '#26242a', o2: '#c8303a', eye: 'half', mouth: 'smile' },
  rose: { sex: 'm', h: '#55505a', e: '#e05a7a', sty: 'short', bang: 'shaggy', inner: '#d23a3a', ahoge: true, acc: [['rose', 'L', '#d23a3a'], ['crownpin', 'R', '#f2c14e']], o: '#c8303a', o2: '#f2c14e', epa: '#f2c14e', eye: 'calm', mouth: 'small', prop: ['rose', '#d23a3a'] },
  // 새 SSR 10장 (2026-11-08 · 생김새 = 조사 갈래가 게임토라 초상에서 적은 것 · 색은 감 · 비교판 art3/compare_new.html로 맞댐)
  fine: { sex: 'x', h: '#8b5a3c', e: '#8a8a3a', sty: 'bob', bang: 'swept', streak: -6, acc: [['flower', 'L', '#d23a3a'], ['flower', 'R', '#d23a3a']], o: '#fff', o2: '#3a8a4a', tie: '#2a2a30', mouth: 'smile' },
  aircha: { sex: 'm', h: '#26222a', e: '#d9a441', sty: 'ponySideR', bang: 'cover', acc: [['ring', 'L', '#c9cdd6']], o: '#26242a', o2: '#3d6fd6', eye: 'half', mouth: 'smirk' },
  creek: { sex: 'm', h: '#b05a3a', e: '#4a7fd8', sty: 'braidR', bang: 'parted', acc: [['bow', 'L', '#3d6fd6']], o: '#bfe0f5', o2: '#fff', rib: '#2a3a6a', eye: 'happy', mouth: 'smile' },
  bico: { sex: 'm', h: '#a0583a', e: '#8a9be0', sty: 'short', bang: 'shaggy', acc: [['flower', 'L', '#f2d040']], o: '#8a5ad8', o2: '#fff', rib: '#d23a3a', brow: 'up', mouth: 'teeth' },
  brian: { sex: 'm', h: '#2a1f3a', e: '#d6a24a', sty: 'ponyHR', bang: 'parted', plaster: 1, acc: [['bow', 'L', '#fff', '#f08a2a']], o: '#c8b8e0', o2: '#d8b890', eye: 'half', mouth: 'smirk' },
  seiun: { sex: 'x', h: '#b7c2ba', hd: '#94a29a', e: '#5aa0e0', sty: 'bob', bang: 'swept', acc: [['flower', 'R', '#f2d040']], o: '#fff', o2: '#3aa86a', eye: 'half', mouth: 'smile' },
  grass: { sex: 'm', h: '#9a6a45', e: '#6ac0e0', sty: 'long', bang: 'straight', streak: 0, streakW: 4, acc: [['bow', 'L', '#3d6fd6', '#d23a3a']], o: '#2a3a6a', o2: '#fff', col: 'sailor', mouth: 'smile' },
  flash: { sex: 'm', h: '#1f2232', e: '#7fb5e0', sty: 'bob', bang: 'swept', acc: [['flower', 'L', '#fff']], o: '#2a2a3a', o2: '#fff', tie: '#d23a3a', eye: 'calm', mouth: 'small' },
  ikuno: { sex: 'f', h: '#c0602a', e: '#8a7a70', sty: 'braidR', bang: 'cover', streak: 6, streakW: 4, glasses: '#8a8f9a', acc: [['orn', 'R', '#c9cdd6']], o: '#3a8a4a', o2: '#fff', tie: '#d23a3a', mouth: 'small' },
  yaeno: { sex: 'm', h: '#8a5a3a', e: '#8a7a70', sty: 'short', bang: 'shaggy', streak: -4, streakW: 4, acc: [['flower', 'L', '#d23a3a'], ['feather', 'L', '#2a2a30']], o: '#fff', o2: '#d23a3a', brow: 'down', mouth: 'teeth' },
};
