
(function () {
  // 땀방울 자리 = 2배 확대 조각에서 눈으로 잡은 원래 그림 좌표(작업\안맹강좌\재료\zoom_*.png · 장부 「센 숫자」)
  var DROPS = [
    [507, 270, 'w'], [702, 397, 'w'], [852, 397, 'w'], [335, 467, 'w'], [232, 482, 'w'],
    [515, 760, 'w'], [595, 747, 'w'],
    [485, 1015, 'w'], [480, 1220, 'w'], [660, 1262, 'w'], [540, 1427, 'w'], [717, 1435, 'w'],
    [602, 835, 's'], [482, 900, 's'], [632, 910, 's'], [815, 877, 's'], [300, 1100, 's']
  ];
  window.ANG_DROPS = DROPS;
  var NS = 'http://www.w3.org/2000/svg';
  var svg = document.getElementById('drops'), out = document.getElementById('cnt-out'), n = 0;
  function mark(i) {
    var d = DROPS[i], g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'pop');
    var c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', d[0]); c.setAttribute('cy', d[1]); c.setAttribute('r', 30);
    c.setAttribute('fill', 'none'); c.setAttribute('stroke', '#d8232a'); c.setAttribute('stroke-width', 5);
    var t = document.createElementNS(NS, 'text');
    t.setAttribute('x', d[0] + 26); t.setAttribute('y', d[1] - 22);
    t.setAttribute('font-family', 'Nanum Pen Script'); t.setAttribute('font-size', 44); t.setAttribute('fill', '#d8232a');
    t.textContent = String(i + 1);
    g.appendChild(c); g.appendChild(t); svg.appendChild(g); handLoop(c, i + 40);
  }
  function show() {
    out.textContent = n + ' / 17' + (n === 17 ? '  대가는 아끼지 않는다' : '');
    var bs = document.querySelectorAll('.counter .btn'); for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('done', n > 0);
  }
  document.getElementById('cnt-next').addEventListener('click', function () { if (n < 17) { mark(n); n++; show(); } });
  document.getElementById('cnt-all').addEventListener('click', function () { while (n < 17) { mark(n); n++; } show(); });

  // 시로의 모작: 원본 위에 땀방울 23개를 더 그림(하늘 · 구름까지 — 일부러)
  var cv = document.getElementById('mojak'), cx = cv.getContext('2d'), base = new Image();
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var EXTRA = [[110, 200], [230, 330], [150, 300], [960, 120], [1020, 260], [60, 990], [180, 1180], [90, 1330], [960, 1050], [1030, 1230], [900, 1290]];
  while (EXTRA.length < 23) EXTRA.push([380 + rnd() * 380, 300 + rnd() * 1100]);
  function drop(x, y, s) {
    cx.save(); cx.translate(x, y); cx.scale(s, s);
    cx.beginPath(); cx.moveTo(0, -18); cx.bezierCurveTo(9, -4, 12, 6, 0, 13); cx.bezierCurveTo(-12, 6, -9, -4, 0, -18);
    cx.fillStyle = 'rgba(255,255,255,.92)'; cx.fill(); cx.lineWidth = 2; cx.strokeStyle = '#8a8f9a'; cx.stroke();
    cx.beginPath(); cx.arc(-2, 4, 3.5, 0.5, 4.2); cx.strokeStyle = '#b7bcc6'; cx.stroke();
    cx.restore();
  }
  base.onload = function () {
    cx.drawImage(base, 0, 0);
    EXTRA.forEach(function (p, i) { drop(p[0], p[1], 1.1 + (i % 3) * 0.25); });
    document.getElementById('mojak-n').textContent = String(17 + EXTRA.length);
  };
  base.src = document.querySelector('#part1 figure img').src;   // 12-07 고침: #hero 그림은 나중에 채워져 주소가 비어 모작이 안 그려졌음 → EP.01 팔코 원본

  try {
    var ac = document.getElementById('an-cv').getContext('2d');
    ac.fillStyle = '#fff3e8'; ac.fillRect(0, 0, 240, 240);
    // 시로 얼굴 PNG와 같은 틀(귀 끝 ~ 어깨)이 되게 머리 가운데(꼭두각시 판 0,-172)를 칸 가운데쯤에 놓고 키움
    AnScene.drawChibi(ac, 120, 500, 2.0, 1000, { face: 'happy', noShadow: true });
  } catch (e) { }

  // 손으로 그린 빨간 펜: svg.ov 안 circle · ellipse · rect를 시작점이 조금 넘치는 흔들린 고리로 바꾼다(감사 2바퀴 「도형처럼 보임」)
  function wob(seed) { var x = seed; return function () { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }
  function handLoop(el, i) {
    var t = el.tagName, cx, cy, rx, ry, rot = 0;
    if (t === 'circle') { cx = +el.getAttribute('cx'); cy = +el.getAttribute('cy'); rx = ry = +el.getAttribute('r'); }
    else if (t === 'ellipse') { cx = +el.getAttribute('cx'); cy = +el.getAttribute('cy'); rx = +el.getAttribute('rx'); ry = +el.getAttribute('ry'); }
    else { var x = +el.getAttribute('x'), y = +el.getAttribute('y'), w = +el.getAttribute('width'), h = +el.getAttribute('height'); cx = x + w / 2; cy = y + h / 2; rx = w / 2 + 6; ry = h / 2 + 6; }
    var r = wob(i * 97 + Math.round(cx + cy)), a0 = -1.9 + r() * .6, n = 26, d = '';
    for (var k = 0; k <= n + 3; k++) {
      var a = a0 + k / n * Math.PI * 2.12, f = 1 + (r() - .5) * .09 + (k > n ? .06 : 0);
      var px = cx + Math.cos(a) * rx * f, py = cy + Math.sin(a) * ry * f * (1 + (k / n) * .05);
      d += (k ? ' L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1);
    }
    var pth = document.createElementNS(NS, 'path'); pth.setAttribute('d', d);
    var tf = el.getAttribute('transform'); if (tf) pth.setAttribute('transform', tf);
    ['stroke', 'fill'].forEach(function (k) { var v = el.getAttribute(k); if (v) pth.setAttribute(k, v); });
    pth.setAttribute('stroke-width', String(4 + r() * 3));
    el.parentNode.replaceChild(pth, el);
  }
  document.querySelectorAll('svg.ov circle, svg.ov ellipse, svg.ov rect').forEach(handLoop);

  document.querySelectorAll('.toc a[data-go]').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      var d = document.getElementById(a.getAttribute('data-go')); if (!d) return;
      ev.preventDefault(); d.open = true;
      d.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    });
  });


  (function () {
    var SRC = window.ANG_TL || [];
    var CAP = [
      ['12/04 0:04', '방송 시작. 선화는 방송 전에 이미 따 둠. 머그의 하트만 빨갛다', '처음으로 혼자 그려보는 거거든요'],
      ['0:16', '시청자에게 브러시를 선물받음', '오! 뭐야 이거 신세계인데 이거 · 0:19'],
      ['0:26', '케이크 그림 자료를 캔버스에 붙임(사진 아님)', ''],
      ['0:34', '레이어가 늘어남', '어느 레이어에 내가 뭘 그렸는지 모르겠어'],
      ['0:46', '케이크 단면 확대. 키위 · 오렌지', '키위 단면을 또 찾아야 돼요. 아, 졸라 귀찮네.'],
      ['0:56', '꽃 장식', ''],
      ['1:04', '작업 내역 창을 처음 봄', '아하! 와 레전드 … 개 신기해'],
      ['1:20', '비극 발견. 선을 다시 따야 한다는 말을 들음', '여기까지 했는데 선을 다시 따라구? 다섯시간 하고 다시 하라고?'],
      ['1:24', '스케치를 반투명으로 내리고 새 레이어에서 처음부터', '가자, 갈 수 있어. 나랑 할 수 있어.'],
      ['1:36', '원인: 스케치를 「용지」에 병합했었음', '하필이면 그 하나에다가 내가 이걸 했다고? · 1:31'],
      ['1:54', '머리 · 얼굴 다시', '나는 아직도 내가 이런 걸 했다는 게 안 믿겨요 · 1:58'],
      ['2:06', '다른 작가 그림으로 공부하고 돌아옴', ''],
      ['2:12', '얼굴 · 턱 다시', ''],
      ['2:22', '되돌리기와의 싸움', '컨트롤 재트 하지마 … 너 아까 배웠잖아'],
      ['2:38', '입', '나 진짜 인생 살면서 처음으로 밤샜어'],
      ['2:50', '케이크 다시', '컨트롤 T는 딱 보자마자 외웠어 · 2:53'],
      ['2:54', '팔 비율 고침', '이래서 인체를 알아야지 · 2:56'],
      ['3:08', '거의 다 왔다', '야 이거 나 성장할 수 있는거 맞아? · 3:05'],
      ['3:20', '선 정리', '앞으로 절대 그럴일이 없을것같고요'],
      ['3:24', '스케치를 숨기고 선화만', ''],
      ['3:26', '방송 끝 무렵. 트위터에 올린 팔코 반응을 돌아봄', '트위터는 차갑다'],
      ['12/04 낮', '다음 방송에서 공개한 채색 완성본', '제가 원래 채색 안하고 방송을 했었는데 그냥 다 칠했어요']
    ];
    var img = document.getElementById('tl-img'), rg = document.getElementById('tl-range');
    if (!img || !SRC.length) return;
    rg.max = String(SRC.length - 1);
    function show(i) {
      i = Math.max(0, Math.min(SRC.length - 1, i)); rg.value = String(i);
      var c = CAP[i] || ['', '', ''];
      img.src = SRC[i]; img.alt = '니시노 플라워 그림 ' + (i + 1) + '번째 장면: ' + c[1];
      document.getElementById('tl-time').textContent = (i + 1) + ' / ' + SRC.length + ' · ' + c[0];
      var cap = document.getElementById('tl-cap'); cap.textContent = c[1] + (c[2] ? ' ' : '');
      if (c[2]) { var mm = / · ([0-9]:[0-9][0-9])$/.exec(c[2]), q = document.createElement('q'); q.textContent = mm ? c[2].slice(0, mm.index) : c[2]; cap.appendChild(q); if (mm) { var tt = document.createElement('small'); tt.className = 'tl-at'; tt.textContent = ' (그 말은 ' + mm[1] + ')'; cap.appendChild(tt); } }
    }
    rg.addEventListener('input', function () { show(+rg.value); });
    var nb = document.getElementById('tl-next');
    function step(d) { nb.classList.add('used'); show(+rg.value + d); }
    document.getElementById('tl-prev').addEventListener('click', function () { step(-1); });
    nb.addEventListener('click', function () { step(1); });
    document.getElementById('tl-ovp').addEventListener('click', function () { step(-1); });
    document.getElementById('tl-ovn').addEventListener('click', function () { step(1); });
    rg.addEventListener('input', function () { nb.classList.add('used'); });
    // ← → 키: 넘기기 칸이 화면에 보일 때만(크게 보기가 열려 있으면 그쪽이 먼저)
    document.addEventListener('keydown', function (e) {
      if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
      var lbx = document.getElementById('ac-lb'); if (lbx && !lbx.hidden) return;
      var r = img.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
      step(e.key === 'ArrowLeft' ? -1 : 1);
    });
    show(0);
  })();

  (function () {
    var Q = [
      ['여기까지 했는데 선을 다시 따라구? 다섯시간 하고 다시 하라고? 미쳤냐?', '12/04 1:18 · 용지 레이어 사건 직후'],
      ['하필이면 그 하나에다가 내가 이걸 했다고?', '12/04 1:31 · 레이어 목록을 열어 본 뒤'],
      ['막 겁나 대충한 거 올려도 사람들이 너? 재능이 있어 하면서 … 그림쟁이 하나라도 더 만들라고', '12/04 1:39 · 「나도 아마 그거에 당한 것 같긴 한데」'],
      ['절대 이거는 직업으로 하면 안돼 … 이거 직업으로 하면은 정신병 나올 것 같아', '12/04 1:42 · 그림 3일 차'],
      ['눈 그릴 때 … 불을 처음 본 원시인 같은 느낌', '12/04 1:40'],
      ['컨트롤 재트 하지마. 너? 너 아까 배웠잖아. 인간은 학습 능력을 갖고 있다고', '12/04 2:23 · 자기 손에게'],
      ['아 아직 눈이 없구나 너 아직 … 너 카카시니냐?', '12/04 2:25'],
      ['시험공부 외에 모든 것이 재미있는 학생을 보는 것 같아요. 딱 지금 제가 그 상태이긴 하죠', '12/04 0:41'],
      ['원큐에 되는 그림은 절대 없어', '12/04 0:09'],
      ['오오! 동그랗게 잘 됐어 … 약간 소소한 행복이라고 그래야 돼', '12/04 1:51'],
      ['이래서 인체를 알아야지. 나는 멍청하기 때문에 뭐를 몰라요', '12/04 2:56'],
      ['야 이거 나 성장할 수 있는거 맞아?', '12/04 3:05'],
      ['이거 하는데 6시간 걸렸어 나', '12/02 0:17 · 세상 처음 그린 그림을 보여 주며'],
      ['그림 그리는 게 너무 재밌어서 어떡하지? 나 말딸 놓아버릴 수도 있어', '12/03 0:46']
    ];
    var go = document.getElementById('qc-go'); if (!go) return;
    var order = Q.map(function (_, i) { return i; }), k = 0;
    for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
    go.addEventListener('click', function () {
      var q = Q[order[k % Q.length]]; k++;
      document.getElementById('qc-t').textContent = '「' + q[0] + '」';
      document.getElementById('qc-m').textContent = q[1] + ' · 받아쓰기';
      document.getElementById('qc-n').textContent = Math.min(k, Q.length) + ' / ' + Q.length + (k === Q.length ? '  전권 필사 완료' : '');
    });
    var tips = document.getElementById('tips');
    if (tips) tips.addEventListener('change', function () {
      var n = tips.querySelectorAll('input:checked').length;
      document.getElementById('tips-out').textContent = n === 10 ? '10개 다 체크: 시청자 특강 수료. 단, 「머리카락 그리기 어렵지 않아요」를 믿었다면 대가 말씀을 다시 들으세요: 「저런 말 하는 사람들이 절대 믿으면 안 돼」' : '체크 ' + n + ' / 10';
    });
  })();

  // 화면 갈아 끼우기(#/ · #/class/N · #/pay · #/teacher · #/board[/탭] · #/my) — 모든 판단은 window.ANG 상태 하나로
  (function () {
    var VIEWS = ['academy', 'home', 'class', 'pay', 'teacher', 'works', 'board', 'my'], NEP = 17;
    // 주차 수업(9~17)이 앞 · 원장도 수강 중(옛 EP.01~08 · 주소 그대로)이 뒤 — 순서와 무료 미리보기는 ORDER 하나로
    var ORDER = [9, 10, 11, 12, 13, 14, 15, 16, 17, 1, 2, 3, 4, 5, 6, 7, 8], FIRST = ORDER[0], LBL = [];
    window.ANG_NEP = NEP;
    function st() { return window.ANG.get(); }
    function paid() { return !!st().paid; }
    window.ANG_PAID = function (method) { window.ANG.set({ paid: 1, method: method || st().method || 'sweat', last: 0 }); };   // 12-07 결제 직후 「마지막에 본 강」을 비워 입장이 입시반 A 1주차부터(예전에 EP.01을 본 브라우저 포함)
    var list = document.getElementById('cls-list'), titles = [];
    ORDER.forEach(function (n) {
      var d = document.getElementById('part' + n), t = d.querySelector('.ptitle'), em = t.querySelector('em');
      LBL[n] = em ? em.textContent.trim() : 'EP.0' + n;
      titles[n] = t.textContent.replace(LBL[n], '').trim();
      var GRP = { 9: '입시반 A · 주차 수업', 17: '특강', 1: '원장도 수강 중 반' };
      if (GRP[n]) { var g = document.createElement('li'); g.className = 'wk-grp'; g.textContent = GRP[n]; list.appendChild(g); }
      var li = document.createElement('li'), a = document.createElement('a');
      a.href = '#/class/' + n; a.setAttribute('data-n', n);
      var ck = document.createElement('span'), tt = document.createElement('span');
      ck.className = 'ck'; tt.innerHTML = '<b></b> <span class="tt2"></span>';
      tt.querySelector('b').textContent = LBL[n];
      tt.querySelector('.tt2').textContent = titles[n];
      a.appendChild(ck); a.appendChild(tt); li.appendChild(a); list.appendChild(li);
    });
    window.ANG_LBL = LBL;
    window.ANG_TITLES = titles;
    function pct() { return Math.round(st().seen.length / NEP * 100); }
    function prog() {
      var s = st().seen, p = pct();
      document.getElementById('prog-n').textContent = String(p);
      document.getElementById('prog-bar').style.width = p + '%';
      list.querySelectorAll('a').forEach(function (a) {
        var k = +a.getAttribute('data-n');
        a.querySelector('.ck').textContent = s.indexOf(k) >= 0 ? '✓' : (k !== FIRST && !paid() ? '🔒' : '·');
      });
    }
    // 메뉴 · 구매 패널 · 아래 띠: 상태에 따라 글과 갈 곳이 바뀜
    function chrome() {
      var S = window.ANG.status(), last = st().last || FIRST;
      var nav = document.querySelector('.gnb a[data-nav="class"]');
      nav.href = '#/class/' + (S === 'guest' ? FIRST : last);
      nav.textContent = S === 'guest' ? '강의실 🔒' : '강의실';
      var go = document.querySelector('.buy-go'), cta = document.getElementById('cta-go');
      if (S === 'guest') { go.href = '#/pay'; go.textContent = '땀 17방울로 수강신청 하기'; cta.textContent = '수강 신청하기'; }
      else if (S === 'student') { go.href = '#/class/' + last; go.textContent = '이어서 학습하기 · ' + LBL[last]; cta.textContent = '이어서 학습하기'; }
      else { go.href = '#/class/' + FIRST; go.textContent = '처음부터 복습하기 · 수료 완료'; cta.textContent = '복습하기'; }
      go.classList.toggle('is-student', S !== 'guest');
      var badge = document.getElementById('buy-state');
      badge.textContent = S === 'guest' ? '' : S === 'student' ? '수강 중 · 진도율 ' + pct() + '%' : '수료 🎓 · 진도율 100%';
      badge.hidden = S === 'guest';
    }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
    function renderMy() {
      var s = st(), S = window.ANG.status(), box = document.getElementById('my');
      box.textContent = '';
      if (S === 'guest') {
        var em = el('div', 'my-empty');
        var cv = document.createElement('canvas'); cv.width = 144; cv.height = 144; cv.className = 'fox-cv'; cv.setAttribute('aria-hidden', 'true');
        em.appendChild(cv);
        var tx = el('div'); tx.appendChild(el('p', 'my-empty-t', '수강 중인 강의가 없어요'));
        tx.appendChild(el('p', 'note', '흰 여우가 지키고 있어요. 땀 17방울이면 들어갈 수 있습니다.'));
        var b1 = el('a', 'go2', '수강신청 하러 가기'); b1.href = '#/pay';
        var b2 = el('a', 'ghost', LBL[FIRST] + ' 무료 미리보기'); b2.href = '#/class/' + FIRST;
        var row = el('div', 'lock-btns'); row.appendChild(b1); row.appendChild(b2); tx.appendChild(row);
        em.appendChild(tx); box.appendChild(em);
        if (window.drawFox) try { window.drawFox(cv); } catch (e) { }
        return;
      }
      var c1 = el('div', 'my-card');
      c1.appendChild(el('h3', null, S === 'done' ? '수료한 강의' : '수강 중인 강의'));
      var p1 = el('p'); p1.appendChild(el('b', null, '온라인 대가반 · 입시반 A')); p1.appendChild(document.createTextNode(' · 평생소장 · 진도율 ' + pct() + '%')); c1.appendChild(p1);
      var bar = el('div', 'my-bar'); var bi = el('i'); bi.style.width = pct() + '%'; bar.appendChild(bi); c1.appendChild(bar);
      c1.appendChild(el('p', 'note', '결제: ' + (s.method === 'tears' ? '눈물(건너뛰기)' : s.method === 'auto' ? '땀 17방울 자동이체' : '땀 17방울 직접 납부')));
      var ul = el('ul', 'my-eps');
      ORDER.forEach(function (k) {
        var li = el('li'), a = el('a', null, LBL[k] + ' ' + titles[k]); a.href = '#/class/' + k;
        li.appendChild(a); li.appendChild(el('span', null, s.seen.indexOf(k) >= 0 ? '수강 완료' : '미수강')); ul.appendChild(li);
      });
      c1.appendChild(ul);
      var cont = el('a', 'go2', S === 'done' ? '처음부터 복습하기' : s.last ? '이어서 학습하기 · ' + LBL[s.last] : '첫 강의 듣기'); cont.href = '#/class/' + (S === 'done' ? FIRST : (s.last || FIRST)); c1.appendChild(cont);
      box.appendChild(c1);
      var c2 = el('div', 'my-card'); c2.appendChild(el('h3', null, '입학 테스트 · 연합시험'));
      if (s.exam) { var px = el('p'); px.appendChild(el('b', null, '연합시험 ' + s.exam.score + '점')); px.appendChild(document.createTextNode(' · ' + s.exam.verdict + ' · ')); var aw = el('a', null, '답안 벽에서 보기'); aw.href = '#/works'; px.appendChild(aw); c2.appendChild(px); }
      if (s.level || s.exam) {
        var p2 = el('p'); p2.appendChild(el('b', null, s.level ? '입학 ' + s.level.grade : '옛 입학 실기')); p2.appendChild(document.createTextNode(s.level ? ' · ' + s.level.type : '')); c2.appendChild(p2);
        c2.appendChild(el('p', 'note', (s.name || '이름 없음') + ' · 수강번호 AN-' + (s.no || '-')));
        var a2 = el('a', 'ghost', '수강증 다시 보기'); a2.href = '#/pay/card'; c2.appendChild(a2);
        if (!s.exam) { var a4 = el('a', 'go2', '제1회 연합시험 응시'); a4.href = '#/pay/exam'; c2.appendChild(a4); }
      } else {
        c2.appendChild(el('p', 'note', '아직 입학 테스트를 안 봤어요. 테스트를 보면 수강증이 나옵니다.'));
        var a3 = el('a', 'go2', '입학 테스트 보러 가기'); a3.href = '#/pay'; c2.appendChild(a3);
      }
      box.appendChild(c2);
      if (S === 'done') {
        var c3 = el('div', 'my-card my-done');
        var cv2 = document.createElement('canvas'); cv2.width = 200; cv2.height = 240; cv2.className = 'gria-cv'; cv2.setAttribute('aria-label', '수료를 축하하는 안맹그리아');
        c3.appendChild(cv2);
        var tx2 = el('div'); tx2.appendChild(el('h3', null, '수료 🎓'));
        tx2.appendChild(el('p', null, '주차 수업 8개 · 특강 · 원장도 수강 중 반까지 17강을 모두 들었습니다. 안맹체 검정위원회가 수료를 인정합니다. 단, 원장은 아직 수강 중이라 강의는 계속 늘어납니다.'));
        c3.appendChild(tx2); box.appendChild(c3);
        if (window.ANG_GRIA) window.ANG_GRIA(cv2, 'great');
        if (window.ANG_SFX && !window.__angSsr) { window.__angSsr = 1; window.ANG_SFX('ssr'); }
      }
      var rs = el('button', 'linkish', '이 브라우저의 수강 기록 지우기(처음 온 사람처럼 보기)'); rs.type = 'button';
      rs.addEventListener('click', function () { if (confirm('결제 · 진도 · 실기 · 수강증 기록을 지울까요? 이 브라우저에만 있는 기록입니다.')) { window.ANG.reset(); location.hash = '#/'; setTimeout(function () { location.reload(); }, 60); } }); 
      box.appendChild(rs);
    }
    function route(keepScroll) {
      var h = location.hash.replace(/^#\/?/, ''), seg = h.split('/'), v = seg[0] || 'academy'; if (v === 'vod') v = 'home';
      var legacy = /^part(\d)$/.exec(v); if (legacy) { v = 'class'; seg = ['class', legacy[1]]; }
      if (VIEWS.indexOf(v) < 0) v = 'academy';
      document.querySelectorAll('.view').forEach(function (s) { s.hidden = s.getAttribute('data-view') !== v; });
      document.querySelectorAll('.gnb a').forEach(function (a) { if (a.getAttribute('data-nav') === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      document.body.classList.toggle('on-class', v === 'class');
      document.querySelector('.cta').hidden = v !== 'home';
      chrome();
      if (v === 'class') {
        var n = ORDER.indexOf(+seg[1]) >= 0 ? +seg[1] : FIRST, locked = n !== FIRST && !paid(), at = ORDER.indexOf(n);
        document.getElementById('lock').hidden = !locked;
        document.getElementById('preview').hidden = !(n === FIRST && !paid());
        if (window.ANG_HEAD) document.querySelectorAll('canvas[data-wkh]:not([data-on])').forEach(function (cv) { cv.setAttribute('data-on', '1'); window.ANG_HEAD(cv, cv.getAttribute('data-wkh')); });
        for (var i = 1; i <= NEP; i++) document.getElementById('part' + i).hidden = locked || i !== n;
        if (!locked && paid()) window.ANG.see(n);
        var pv = document.getElementById('cls-prev'), nx = document.getElementById('cls-next');
        pv.href = '#/class/' + ORDER[Math.max(0, at - 1)]; pv.style.visibility = at > 0 ? '' : 'hidden';
        if (at < ORDER.length - 1) { nx.href = '#/class/' + ORDER[at + 1]; nx.textContent = '다음 강의 ›'; } else { nx.href = '#/my'; nx.textContent = '수강 완료 · 내 강의실 ›'; }
        list.querySelectorAll('a').forEach(function (a) { if (+a.getAttribute('data-n') === n) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
        prog();
      }
      // 게시판 탭 · 수강신청 단계는 주소가 바뀔 때만 움직인다(상태 알림으로 다시 그릴 때 처음으로 튀지 않게)
      if (v === 'board' && !keepScroll && window.ANG_BOARD) window.ANG_BOARD(seg[1] || 'notice');
      if (v === 'pay' && !keepScroll && window.ANG_PAY_ROUTE) window.ANG_PAY_ROUTE(seg[1] || '');
      if (v === 'my') renderMy();
      if (v === 'academy' && window.ANG_ACADEMY) window.ANG_ACADEMY();
      if ((v === 'teacher' || v === 'works') && window.ANG_ACADEMY_DRAW) window.ANG_ACADEMY_DRAW();
      if (v === 'works' && !keepScroll && seg[1] && window.ANG_WORKS_TAB) window.ANG_WORKS_TAB(seg[1]);
      // 그림 옆 강사 · 학생 얼굴(data-wkh)은 지금 보이는 어느 화면에서든(대가반 썸네일 · 강의실 답안 · 작품 공개실)
      if (window.ANG_HEAD) document.querySelectorAll('.view:not([hidden]) canvas[data-wkh]:not([data-on])').forEach(function (cv) { cv.setAttribute('data-on', '1'); window.ANG_HEAD(cv, cv.getAttribute('data-wkh')); });
      if (!keepScroll) window.scrollTo(0, 0);
    }
    document.getElementById('tears').addEventListener('click', function () { window.ANG_PAID('tears'); });
    document.addEventListener('ang:state', function () { route(true); });
    addEventListener('hashchange', function () { route(false); });
    window.ANG_ROUTE = route;
    route();
  })();

  // 소리: 브금 「강의실 로비」(시로 작곡 · 안맹게임 굽기 도구 render2 · 실제 녹음 악기) + 효과음(안맹게임 때 구운 sfx_*)
  // 곡은 아티팩트 곁 파일 bgm/*.ogg — 기본 켜짐(첫 클릭 · 키 입력에 재생) · 끄면 이 브라우저가 기억해 다음 방문에도 꺼 둠
  (function () {
    var S = { ac: null, buf: {}, node: null, gain: null, on: false, err: null }, btn = document.getElementById('snd');
    function ac() { S.ac = S.ac || new (window.AudioContext || window.webkitAudioContext)(); if (S.ac.state === 'suspended') S.ac.resume(); return S.ac; }
    function load(k) {
      if (S.buf[k]) return Promise.resolve(S.buf[k]);
      return fetch(new URL('bgm/' + k + '.ogg', location.href).href).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
        .then(function (a) { return ac().decodeAudioData(a); }).then(function (b) { S.buf[k] = b; return b; })
        .catch(function (e) { S.err = String(e.message || e); return null; });
    }
    var NAME = { lobby: '보사노바 상담실', study: '집중 강의', gallery: '전시', pay: '접수', my: '내 방' };
    // 화면마다 곡(12-06 새 브금 — 보사노바 꼴): 강의실 · 작품 공개실 · 결제 · 내 강의실만 따로, 나머지는 로비
    function trackFor() {
      var h = location.hash;
      if (/^#\/class/.test(h)) return 'study';
      if (/^#\/works/.test(h)) return 'gallery';
      if (/^#\/pay/.test(h)) return 'pay';
      if (/^#\/my/.test(h)) return 'my';
      return 'lobby';
    }
    function label() { btn.setAttribute('aria-pressed', S.on); btn.textContent = S.on ? (S.err ? '🎵 소리 켜짐 · 곡을 못 불러옴' : '🎵 ' + (NAME[S.cur] || '소리 켜짐')) : '🔇 소리 꺼짐'; }
    function play(k) {
      S.want = k;
      load(k).then(function (b) {
        if (!b || !S.on || S.cur === k || S.want !== k) { label(); return; }
        var c = ac(), t = c.currentTime;
        if (S.node) { var on = S.node, og = S.gain; og.gain.setValueAtTime(og.gain.value, t); og.gain.linearRampToValueAtTime(0, t + .8); setTimeout(function () { try { on.stop(); } catch (e) { } }, 900); }
        var g = c.createGain(), src = c.createBufferSource();
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.55, t + 1.2);
        src.buffer = b; src.loop = true; src.connect(g).connect(c.destination); src.start();
        S.node = src; S.gain = g; S.cur = k; label();
      });
    }
    function start() { S.on = true; label(); play(trackFor()); }
    addEventListener('hashchange', function () { if (S.on) play(trackFor()); });
    function stop() {
      S.on = false; label();
      if (S.node) { var c = ac(), n = S.node, g = S.gain; g.gain.setValueAtTime(g.gain.value, c.currentTime); g.gain.linearRampToValueAtTime(0, c.currentTime + .5); setTimeout(function () { try { n.stop(); } catch (e) { } }, 600); }
      S.node = null; S.cur = null;
    }
    btn.addEventListener('click', function () { if (S.on) stop(); else start(); try { localStorage.setItem('ang.sound', S.on ? '1' : '0'); } catch (e) { } });
    var want = true; try { want = localStorage.getItem('ang.sound') !== '0'; } catch (e) { }
    if (want) {
      start();
      var unlock = function () { removeEventListener('pointerdown', unlock, true); removeEventListener('keydown', unlock, true); removeEventListener('touchstart', unlock, true); if (S.on) ac(); };
      addEventListener('pointerdown', unlock, true); addEventListener('keydown', unlock, true); addEventListener('touchstart', unlock, true);
    }
    // 효과음: 소리를 켠 사람에게만 · 뽁은 짧아서 그 자리에서 만든 소리
    window.ANG_SFX = function (k) {
      if (!S.on) return;
      if (k === 'pop') {
        var c = ac(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
        o.type = 'sine'; o.frequency.setValueAtTime(900 + Math.random() * 500, t); o.frequency.exponentialRampToValueAtTime(180, t + .07);
        g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .09); o.connect(g).connect(c.destination); o.start(t); o.stop(t + .1);
        return;
      }
      load('sfx_' + k).then(function (b) { if (!b) return; var c = ac(), g = c.createGain(), src = c.createBufferSource(); g.gain.value = .6; src.buffer = b; src.connect(g).connect(c.destination); src.start(); });
    };
  })();

  // 마감 타이머(콜로소 · 클래스101 꼴): 17초에서 0이 되면 「마감 연장」 — 대가는 아직 뉴비라 마감이 안 옴
  (function () {
    var left = 17, ext = 0, a = document.getElementById('dl-time'), b = document.getElementById('cta-time'), tx = document.getElementById('dl-text');
    var bn = document.getElementById('bn-time');
    function fmt(s) { return '00:00:' + (s < 10 ? '0' : '') + s; }
    setInterval(function () {
      left--;
      if (left < 0) { ext++; left = 17; tx.textContent = '마감 연장 ' + ext + '회 · 대가 아직 뉴비'; }
      a.textContent = fmt(left); b.textContent = fmt(left); bn.textContent = 'D-0 ' + fmt(left) + (ext ? ' (연장 ' + ext + '회)' : '');
    }, 1000);
    // 상세 탭: 같은 화면 안에서 내려가기(주소 #/는 화면 바꾸기에 쓰므로 단추로)
    document.querySelectorAll('.ptabs [data-scroll]').forEach(function (bt) {
      bt.addEventListener('click', function () { var el = document.getElementById(bt.getAttribute('data-scroll')); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 100, behavior: 'smooth' }); });
    });
    // 구매 패널 단추들 — 진짜 사이트 흉내 · 아무 데도 안 보냄
    function toast(msg) { var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600); }
    window.ANG_TOAST = toast;
    document.getElementById('coupon').addEventListener('click', function () { toast('땀 100% 쿠폰을 받았어요. 이미 0원이라 더 깎을 게 없습니다.'); });
    document.getElementById('wish').addEventListener('click', function () { var on = this.textContent.indexOf('✓') < 0; this.textContent = on ? '🛒 담아둠 ✓' : '🛒 담아두기'; toast(on ? '수강바구니에 담았어요. 바구니는 이 브라우저에만 있어요.' : '수강바구니에서 뺐어요.'); });
    document.getElementById('beg').addEventListener('click', function () { toast('대가에게 조르기: 대가는 이미 이 강의의 원작자입니다.'); });
    window.ANG_BOARD = function (k) {
      if (!document.querySelector('.bpanel[data-bp="' + k + '"]')) k = 'notice';
      document.querySelectorAll('.btabs button').forEach(function (x) { x.setAttribute('aria-selected', x.getAttribute('data-b') === k); });
      document.querySelectorAll('.bpanel').forEach(function (p) { p.hidden = p.getAttribute('data-bp') !== k; });
    };
    // 고민있어요 · 질문 · 스터디 칸, 수강평 정렬 — 누르면 바뀜(질문 · 스터디는 글 0개)
    document.querySelectorAll('#qtabs button').forEach(function (b) { b.addEventListener('click', function () { document.querySelectorAll('#qtabs button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); var w = b.getAttribute('data-q') === 'w'; document.querySelector('.qlist').hidden = !w; document.getElementById('q-empty').hidden = w; }); });
    document.querySelectorAll('#rv-sort button').forEach(function (b) { b.addEventListener('click', function () { document.querySelectorAll('#rv-sort button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); var box = b.closest('.bpanel').querySelector('.rv-cards'), cards = [].slice.call(box.children), o = b.getAttribute('data-o'); cards.sort(function (a, c) { var sa = a.querySelectorAll('.stars')[0].textContent.split('★').length, sc = c.querySelectorAll('.stars')[0].textContent.split('★').length; return o === 'hi' || o === 'rec' ? sc - sa : o === 'lo' ? sa - sc : 0; }); cards.forEach(function (x) { box.appendChild(x); }); }); });
    document.querySelectorAll('.btabs button').forEach(function (bt) {
      bt.addEventListener('click', function () { history.replaceState(null, '', '#/board/' + bt.getAttribute('data-b')); window.ANG_BOARD(bt.getAttribute('data-b')); });
    });
    document.querySelectorAll('.rv-help').forEach(function (bt) { bt.addEventListener('click', function () { var n = +bt.getAttribute('data-n') + 1; bt.setAttribute('data-n', n); bt.textContent = '👍 ' + n + '명에게 도움 됐어요'; bt.disabled = true; }); });
    // 「최근 N명이 관심을 보였어요」(콜로소 꼴) — 숫자는 진짜: 진행자 1명
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = '최근 1명이 관심을 보였어요. (진행자)'; t.hidden = true; document.body.appendChild(t);
    setTimeout(function () { if (!document.querySelector('[data-view="home"]').hidden) { t.hidden = false; setTimeout(function () { t.hidden = true; }, 4000); } }, 2500);
  })();

  // 새 소식: 번호가 정본(날짜는 보여 주기만) · 이 브라우저가 마지막으로 본 번호보다 큰 것만 NEW
  var NEWS = [
    { n: 1, d: '12/04', t: 'EP.01~05 개강: 땀방울론 · 해부학 재해석 · 원작을 넘어서 · 미완의 미학 · 수강생 과제', go: 'part1' },
    { n: 2, d: '12/04', t: 'EP.03 속보: 대가가 케이크까지 쥐여 줌', go: 'part3' },
    { n: 3, d: '12/04', t: 'EP.06 화백의 설욕전: SVG 망둥어 → 치비 2차 시안', go: 'part6' },
    { n: 4, d: '12/04', t: 'EP.06 2차 시안에 SSR 수영복 입힘', go: 'part6' },
    { n: 5, d: '12/05', t: '회차 목록 · 목차에서 회차로 바로 가기', go: 'part1' },
    { n: 6, d: '12/05', t: '대가 근황 · 수강신청 오픈(서약서 · 땀 결제 · 입학 실기 · 수강증 · 후기 · 첨삭)', go: 'apply' },
    { n: 7, d: '12/05', t: 'EP.06 3차: 시로 소장(클로드 코드)이 AI한테 시안을 여쭤봄', go: 'part6' },
    { n: 8, d: '12/05', t: 'EP.07 선 다시: 용지 레이어의 비극 (방송 장면 22장 넘겨 보기)', go: 'part7' },
    { n: 9, d: '12/05', t: 'EP.08 대가 어록 뽑기 · 시청자 특강 · 대가 근황에 니시노 채색 완성', go: 'part8' },
    { n: 10, d: '12/05', t: '강의 사이트로 이사: 강의실 · 커뮤니티(고민있어요) · 강사(제미나이 조교 · 출간 예정 교재) · 내 강의실', go: 'near' },
    { n: 11, d: '12/06', t: '더비 아트 아카데미 개원: 1명 정원제 · 강의는 「온라인 대가반」으로 · 강사진 THE MENTORS · 민원 게시판', go: 'teacher' },
    { n: 12, d: '12/06', t: '제1회 안맹체 연합시험 결과 발표: A+ 둘 · 조건 미충족 하나 · 결시 셋', go: 'works' },
    { n: 13, d: '12/06', t: '온라인 대가반 개편: 강사 주차 수업 8 · 역전 특강 · 원장은 「원장도 수강 중」 반으로 · 강사 대표작 공개', go: 'part9' }
  ];
  (function () {
    var seen = 0; try { seen = +(localStorage.getItem('ang.seenNews') || 0); } catch (e) { }
    var list = document.getElementById('news-list'), cnt = document.getElementById('news-count'), more = document.getElementById('news-more');
    var fresh = NEWS.filter(function (x) { return x.n > seen; }).length;
    cnt.textContent = seen === 0 ? '전체 ' + NEWS.length + '개' : fresh ? '지난번에 본 뒤로 ' + fresh + '개' : '새로 바뀐 건 없어요';
    document.getElementById('ns-count').textContent = seen > 0 && fresh ? 'NEW ' + fresh : '';
    document.getElementById('ns-last').textContent = NEWS[NEWS.length - 1].d + ' · ' + NEWS[NEWS.length - 1].t;
    var rows = NEWS.slice().reverse();
    rows.forEach(function (x, i) {
      var li = document.createElement('li'), a = document.createElement('a'), d = document.createElement('span'), t = document.createElement('span'), nn = document.createElement('span');
      if (x.n > seen && seen > 0) li.className = 'is-new';
      if (i >= 3) li.hidden = true;
      a.href = x.go.indexOf('part') === 0 ? '#/class/' + x.go.slice(4) : x.go === 'near' ? '#/teacher' : x.go === 'apply' ? '#/pay' : x.go === 'academy' ? '#/' : x.go === 'works' ? '#/works' : x.go === 'teacher' ? '#/teacher' : '#/vod'; d.className = 'nd'; d.textContent = x.d; t.className = 'nt'; t.textContent = x.t; nn.className = 'nn'; nn.textContent = 'NEW';
      a.appendChild(d); a.appendChild(t); a.appendChild(nn); li.appendChild(a); list.appendChild(li);
    });
    if (rows.length > 3) { more.hidden = false; more.addEventListener('click', function () { list.querySelectorAll('li').forEach(function (li) { li.hidden = false; }); more.hidden = true; }); }
    try { localStorage.setItem('ang.seenNews', String(NEWS[NEWS.length - 1].n)); } catch (e) { }
  })();
  // 근황 · 다른 칸 그림은 페이지 안 그림 주소를 그대로 빌림
  document.querySelectorAll('img[data-from]').forEach(function (im) {
    var k = im.getAttribute('data-from'), src = k === 'falco' ? document.querySelector('img[data-falco]') : document.querySelector('img[data-img="' + k + '"]');
    if (src) im.src = src.src;
  });

  // EP.06: 시로 화백 SVG — 땀 17방울을 EP.01 좌표 그대로 붙이고, 경로 수를 세고, 겹쳐 보기
  var sfd = document.getElementById('sf-drops');
  if (sfd) DROPS.forEach(function (d) {
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', 'M' + d[0] + ' ' + (d[1] - 18) + ' C' + (d[0] + 9) + ' ' + (d[1] - 4) + ' ' + (d[0] + 12) + ' ' + (d[1] + 6) + ' ' + d[0] + ' ' + (d[1] + 13) + ' C' + (d[0] - 12) + ' ' + (d[1] + 6) + ' ' + (d[0] - 9) + ' ' + (d[1] - 4) + ' ' + d[0] + ' ' + (d[1] - 18) + ' Z');
    sfd.appendChild(p);
  });
  var sfs = document.getElementById('siro-svg');
  if (sfs) document.getElementById('sf-n').textContent = String(sfs.querySelectorAll('path,ellipse,circle,rect').length);

  // 2차 시안: 육성 게임 치비(chibi.js CHIBI.falco + anscene.js drawChibi)를 그대로 불러 씀 — 그림 코드는 안 고침
  // 팔 각도 aL=aR=2.6 · eL=eR=1.2 = 16칸 표(작업/안맹강좌/falco_try.html)에서 「두 손을 볼 옆에」에 가장 가까운 칸
  var cv = document.getElementById('sf-cv'), g = cv.getContext('2d');
  function falcoLook() {
    var S = CHIBI.falco, P = chibiParts(S);
    var L = { id: 'falco', img: {}, ec: P.ec[0], hair: S.h, hairD: S.hd || chShade(S.h, -.22), fox: false, human: false, wear: 'jersey', tie: '#1d1a22', o: S.o, o2: S.o2, ownFace: true };
    var left = 5;
    ['back', 'head', 'face', 'mouth', 'over'].forEach(function (n) { var im = new Image(); im.onload = function () { if (--left === 0) paint(L); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(P[n]); L.img[n] = im; });
  }
  function sky() {
    var gr = g.createLinearGradient(0, 0, 0, 1477); gr.addColorStop(0, '#4b97e6'); gr.addColorStop(1, '#93d3f8');
    g.fillStyle = gr; g.fillRect(0, 0, 1116, 1477); g.fillStyle = '#fff';
    [[60, 1000, 110], [190, 1120, 120], [90, 1260, 150], [300, 1380, 150], [1080, 1080, 90], [960, 1200, 110], [1060, 1290, 130], [840, 1380, 130]].forEach(function (k) { g.beginPath(); g.arc(k[0], k[1], k[2], 0, 7); g.fill(); });
    [[0, 1400, 140], [140, 1440, 120], [260, 1470, 110], [800, 1460, 110], [940, 1430, 130], [1100, 1440, 120]].forEach(function (k) { g.beginPath(); g.arc(k[0], k[1], k[2], 0, 7); g.fill(); });
  }
  // SSR 「波間のオフショット」 의상을 보고 시로가 치비 몸에 맞춰 새로 지은 옷(카드 그림을 베끼지 않음):
  // 분홍 캐미솔 꼴 수영복 · 가슴선 흰 레이스 프릴 · 가는 어깨끈 · 허리 아래 땡땡이 주름 · 옆 리본 · 손목 곱창 · 위팔 레이스 밴드
  // 좌표는 꼭두각시 판(anscene.js 학교 수영복 몸통 rr(-22,-140,44,52) · 아래 -94~-47 · 팔 handPos)과 같은 판
  function costume(o, a, e) {
    function rr(x, y, w, h, r) { o.beginPath(); o.moveTo(x + r, y); o.arcTo(x + w, y, x + w, y + h, r); o.arcTo(x + w, y + h, x, y + h, r); o.arcTo(x, y + h, x, y, r); o.arcTo(x, y, x + w, y, r); o.closePath(); }
    var PK = '#f4a6c9', PD = '#e486b3', LC = '#fff5f9', SK = '#fde6da';
    o.save(); o.translate(558, 1440); o.scale(5.2, 5.2); o.lineJoin = 'round'; o.lineCap = 'round';
    // 학교 수영복 목둘레를 살로 덮고 캐미솔 윗선을 낮춤
    o.fillStyle = SK; rr(-22, -141, 44, 13, 6); o.fill();
    o.fillStyle = PK; rr(-21, -131, 42, 44, 7); o.fill();
    o.beginPath(); o.moveTo(-22, -94); o.lineTo(22, -94); o.lineTo(23, -64); o.lineTo(-23, -64); o.closePath(); o.fill();
    o.fillStyle = 'rgba(200,80,140,.16)'; rr(7, -129, 13, 62, 6); o.fill();
    // 어깨끈
    o.strokeStyle = PD; o.lineWidth = 1.4; o.beginPath(); o.moveTo(-13, -131); o.lineTo(-15, -142); o.moveTo(13, -131); o.lineTo(15, -142); o.stroke();
    // 가슴선 레이스 프릴(반원 줄)
    o.fillStyle = LC; for (var x = -19; x <= 19; x += 4.75) { o.beginPath(); o.arc(x, -131, 2.9, 0, Math.PI); o.fill(); }
    o.strokeStyle = PD; o.lineWidth = .8; o.beginPath(); o.moveTo(-21, -131); o.lineTo(21, -131); o.stroke();
    // 허리 아래 땡땡이 주름 치마(물결 밑단)
    o.fillStyle = PK; o.beginPath(); o.moveTo(-24, -72);
    for (var k = 0; k <= 8; k++) { var xx = -27 + k * 6.75; o.quadraticCurveTo(xx - 3.4, -44 - (k % 2) * 3, xx, -47); }
    o.lineTo(27, -72); o.closePath(); o.fill();
    o.fillStyle = '#fff'; for (var dy = -68; dy < -48; dy += 6) for (var dx = -24 + ((dy / 6) % 2 ? 3 : 0); dx < 25; dx += 6) { o.beginPath(); o.arc(dx, dy, 1.1, 0, 7); o.fill(); }
    o.strokeStyle = PD; o.lineWidth = .9; for (var fx = -18; fx <= 18; fx += 9) { o.beginPath(); o.moveTo(fx, -71); o.lineTo(fx + 1.5, -49); o.stroke(); }
    o.fillStyle = LC; rr(-23, -74, 46, 3.4, 1.6); o.fill();
    // 옆 리본(땡땡이)
    o.fillStyle = PD; o.beginPath(); o.moveTo(-19, -73); o.lineTo(-29, -79); o.lineTo(-28, -67); o.closePath(); o.moveTo(-19, -73); o.lineTo(-11, -80); o.lineTo(-12, -67); o.closePath(); o.fill();
    o.fillStyle = '#fff'; [[-26, -74], [-24, -70], [-14, -76], [-15, -71]].forEach(function (p) { o.beginPath(); o.arc(p[0], p[1], .9, 0, 7); o.fill(); });
    o.fillStyle = '#c94f8a'; o.beginPath(); o.arc(-19, -73, 2.2, 0, 7); o.fill();
    // 손목 곱창 · 위팔 레이스 밴드(handPos와 같은 셈)
    [-1, 1].forEach(function (m) {
      var sx = m * 27.5, sy = -132, ex = sx + 18 * m * Math.sin(a), ey = sy + 18 * Math.cos(a);
      var wx = ex + 15 * m * Math.sin(a + e), wy = ey + 15 * Math.cos(a + e);
      o.fillStyle = '#e9a9d6'; for (var q = 0; q < 6; q++) { var an = q / 6 * Math.PI * 2; o.beginPath(); o.arc(wx + Math.cos(an) * 4.2, wy + Math.sin(an) * 2.6, 2.6, 0, 7); o.fill(); }
      var bx = sx + 8 * m * Math.sin(a), by = sy + 8 * Math.cos(a);
      o.save(); o.translate(bx, by); o.rotate(-m * a); o.fillStyle = LC; rr(-6.2, -1.6, 12.4, 3.2, 1.4); o.fill(); o.fillStyle = PD; o.beginPath(); o.arc(m * 4, 0, 1.3, 0, 7); o.fill(); o.restore();
    });
    o.restore();
  }
  function paint(L) {
    var off = document.createElement('canvas'); off.width = 1116; off.height = 1477; var o = off.getContext('2d');
    AnScene.drawChibi(o, 558, 1440, 5.2, 1000, { look: L, swim: true, noShadow: true, aL: 2.6, aR: 2.6, eL: 1.2, eR: 1.2, face: 'wow' });
    costume(o, 2.6, 1.2);
    try { // 학교 수영복 남색(#252a52 · 그늘 겹친 판) → 분홍
      var d = o.getImageData(0, 0, 1116, 1477), a = d.data;
      for (var i = 0; i < a.length; i += 4) {
        var r = a[i], gg = a[i + 1], b = a[i + 2];
        if (a[i + 3] > 0 && b > r + 25 && b > gg + 20 && r < 60) { var k = (r + gg + b) / (37 + 42 + 82); a[i] = Math.min(255, 236 * k); a[i + 1] = Math.min(255, 147 * k); a[i + 2] = Math.min(255, 195 * k); }
      }
      o.putImageData(d, 0, 0);
    } catch (e) { }
    sky(); g.drawImage(off, 0, 0);
    // 땀 17방울 — 얼굴 둘레 · 몸에 고르게(EP.01 개수 그대로)
    var SP = [[300, 330], [820, 330], [250, 470], [870, 470], [340, 230], [780, 230], [420, 160], [700, 160], [560, 130], [230, 620], [890, 620], [470, 820], [650, 820], [520, 960], [610, 1000], [480, 1120], [640, 1150]];
    SP.forEach(function (p) {
      var jx = ((p[0] * 7 + p[1] * 3) % 41) - 20, jy = ((p[0] * 5 + p[1] * 11) % 37) - 18;
      g.save(); g.translate(p[0] + jx, p[1] + jy); g.rotate(jx / 90); g.scale(1.4 + (jy % 5) / 20, 1.4 + (jy % 5) / 20);
      g.beginPath(); g.moveTo(0, -18); g.bezierCurveTo(9, -4, 12, 6, 0, 13); g.bezierCurveTo(-12, 6, -9, -4, 0, -18);
      g.fillStyle = '#bfe6f5'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#7fb5d8'; g.stroke();
      g.beginPath(); g.arc(-3, 2, 3, 0, 7); g.fillStyle = '#fff'; g.fill(); g.restore();
    });
  }
  try { sky(); falcoLook(); } catch (e) { }
  var mix = document.getElementById('sf-mix'), mixOut = document.getElementById('sf-mix-out');
  mix.addEventListener('input', function () { cv.style.opacity = mix.value / 100; mixOut.textContent = '시로 ' + mix.value + '%'; });
  (function () {
    var box = mix.closest('.mixbox'), done = false;
    function setMix(v) { mix.value = v; mix.dispatchEvent(new Event('input')); }
    function demo() {
      if (done) return; done = true; box.classList.add('hint');
      if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      var t0 = null, from = 100, to = 15, dur = 900;
      function step(ts) {
        if (t0 === null) t0 = ts; var k = Math.min(1, (ts - t0) / dur);
        setMix(Math.round(from + (to - from) * (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)));
        if (k < 1) requestAnimationFrame(step); else setTimeout(function () { var t1 = null; function back(ts2) { if (t1 === null) t1 = ts2; var k2 = Math.min(1, (ts2 - t1) / 900); setMix(Math.round(to + (100 - to) * k2)); if (k2 < 1) requestAnimationFrame(back); } requestAnimationFrame(back); }, 350);
      }
      requestAnimationFrame(step);
    }
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { demo(); io.disconnect(); } }); }, { threshold: .6 }); io.observe(box); }
  })();

  // 신청 띠: 수강신청 흐름(① 서약서부터)으로 내려감
  document.getElementById('cta-go').addEventListener('click', function () { var g = document.querySelector('.buy-go'); location.hash = g ? g.getAttribute('href') : '#/pay'; });
  if (window.ANG_ROUTE) window.ANG_ROUTE(false);
})();
