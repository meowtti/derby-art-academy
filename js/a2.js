
(function () {
  var NS = 'http://www.w3.org/2000/svg', step = 1;
  function A() { return window.ANG.get(); }
  function $(id) { return document.getElementById(id); }
  function sfx(k) { if (window.ANG_SFX) window.ANG_SFX(k); }
  // 몇 단계까지 갈 수 있나 — 상태로만 정함
  var ORD = [1, 2, 3, 8, 6, 7];
  function lv() { var s = A(); return s.level || (s.exam ? { grade: s.exam.score + '점', type: '옛 입학 실기', at: s.exam.at } : null); }
  function reach() { var s = A(); return !s.paid ? 2 : !s.shipped ? 3 : !lv() ? 8 : 7; }
  // 갈 수 있는 단계: ①② 늘 · ③④ 결제 · 배송 뒤 · ⑤ 방금 채점한 때만 · ⑥⑦ 실기를 본 뒤
  function allowed(n) { var s = A(); if (n === 5) return examDone; if (n <= 2) return true; if (n === 3 || n === 4) return !!s.paid; if (n === 8) return !!(s.paid && s.shipped); return !!lv(); }
  function show(n) {
    if (!allowed(n)) n = lv() ? 6 : reach();
    step = n;
    document.querySelectorAll('#apply .stage').forEach(function (s) { s.hidden = +s.getAttribute('data-stage') !== n; });
    var pv = document.querySelector('.view[data-view="pay"]'); if (pv) pv.classList.toggle('exam-wide', n === 4);   // 12-07 응시 화면은 넓고 한 화면에 들어오게
    document.querySelectorAll('#steps li').forEach(function (li) {
      var k = +li.getAttribute('data-s');
      // 12-07: ② 결제는 아직 안 냈으면 체크(✓)를 달지 않는다(옛 코드는 「갈 수 있으면 done」이라 처음 온 사람에게도 ② ✓가 보였음)
      li.className = k === n ? 'on' : (ORD.indexOf(k) < ORD.indexOf(n) || (k === 2 ? !!A().paid : allowed(k))) ? 'done' : '';
    });
    var ex = n === 4 || n === 5; $('steps').hidden = ex; $('exam-lead').hidden = !ex;
    alreadyBar();
    if (n === 8) startLevel();
    if (n === 4) startExam();
    if (n === 6) fillCard();
    if (n === 7) loadReviews();
    paintFoxes();
    var ap = $('apply'); if (ap.getBoundingClientRect().top < 0) ap.scrollIntoView({ block: 'start' });
  }
  function alreadyBar() {
    var s = A(), box = $('already'), go = $('already-go');
    box.hidden = !(s.paid && step <= 2);
    if (box.hidden) return;
    $('already-t').textContent = '결제 수단: ' + (s.method === 'tears' ? '눈물(건너뛰기)' : s.method === 'auto' ? '땀 자동이체' : '땀 직접 납부') + ' · 다음 할 일부터 이어서 하세요.';
    go.textContent = '';
    var nx = reach(), b = document.createElement('button'); b.type = 'button'; b.className = 'go2';
    b.textContent = nx === 3 ? '교재 배송 조회 ›' : nx === 8 ? '안맹감각 유형 테스트 ›' : '수강증 보기 ›';
    b.addEventListener('click', function () { show(nx === 7 ? 6 : nx); }); go.appendChild(b);
    var c = document.createElement('a'); c.className = 'ghost'; c.href = '#/class/' + (s.last || 9); c.textContent = '강의실로'; go.appendChild(c);
  }
  // 주소: #/pay → 이어서 할 단계 · #/pay/exam → 실기 · #/pay/card → 수강증
  window.ANG_PAY_ROUTE = function (sub) {
    var s = A();
    if (sub === 'exam') return show(s.paid ? 4 : 1);
    if (sub === 'card') return show(lv() ? 6 : reach());
    show(!s.paid ? 1 : reach() === 7 ? 6 : reach());
  };
  window.ANG_APPLY_OPEN = function () { location.hash = '#/pay'; };
  document.querySelectorAll('#steps li').forEach(function (li) { li.addEventListener('click', function () { if (li.classList.contains('done')) show(+li.getAttribute('data-s')); }); });
  document.querySelectorAll('#apply [data-go]').forEach(function (b) { b.addEventListener('click', function () { show(+b.getAttribute('data-go')); }); });
  // 흰 여우(장치도감 drawFox) — 그려 둔 칸은 다시 안 그림
  function paintFoxes() { if (!window.drawFox) return; document.querySelectorAll('#apply .fox-cv').forEach(function (c) { if (!c.dataset.p) { try { window.drawFox(c); c.dataset.p = 1; } catch (e) { } } }); }

  // ① 약관 동의
  var ags = [].slice.call(document.querySelectorAll('#agree .ag')), agAll = $('ag-all');
  function agUpd() {
    var req = ags.filter(function (c) { return c.dataset.req; }), ok = req.filter(function (c) { return c.checked; }).length;
    agAll.checked = ags.every(function (c) { return c.checked; });
    $('why1').textContent = '필수 ' + req.length + '개 중 ' + ok + '개 동의';
    $('to2').disabled = ok < req.length;
  }
  ags.forEach(function (c) { c.addEventListener('change', agUpd); });
  agAll.addEventListener('change', function () { ags.forEach(function (c) { c.checked = agAll.checked; }); agUpd(); });
  $('to2').addEventListener('click', function () { show(2); });

  // ② 결제 — 땀 자리는 EP.01에서 센 DROPS(맨 끝 대본이 정함 → 쓸 때마다 다시 읽음)
  var paidSet = {}, n = 0, miss = 0;
  var MISS = ['하늘은 땀을 안 흘립니다 · 결제 거절', '그건 머리카락입니다 · 결제 거절', '구름은 습기지 땀이 아닙니다', '결제 실패: 땀이 아님'];
  var payimg = $('payimg'), paysvg = $('paysvg'), msg = $('paymsg'), row = $('drops-row');
  for (var i = 0; i < 17; i++) row.appendChild(document.createElement('i'));
  function drops() { return window.ANG_DROPS || []; }
  function ring(d, cls, fill) {
    var c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', d[0]); c.setAttribute('cy', d[1]); c.setAttribute('r', 34);
    c.setAttribute('fill', fill || 'none'); c.setAttribute('stroke', cls === 'hintc' ? '#ffd23f' : '#2a6fb8'); c.setAttribute('stroke-width', cls === 'hintc' ? 8 : 5);
    if (cls) c.setAttribute('class', cls); paysvg.appendChild(c); return c;
  }
  var hinted = false;
  function hint() {
    if (hinted || n >= 17) return; hinted = true;
    drops().forEach(function (d, k) { if (!paidSet[k]) { var c = ring(d, 'hintc'); c.setAttribute('data-k', k); } });
    $('fox-say2').textContent = '흰 여우: 노랗게 반짝이는 곳이 땀이에요.';
  }
  $('hint-btn').addEventListener('click', hint);
  function payOne(k) {
    if (paidSet[k] || n >= 17) return;
    paidSet[k] = 1; n++;
    var h = paysvg.querySelector('[data-k="' + k + '"]'); if (h) h.remove();
    ring(drops()[k], '', 'rgba(70,150,230,.35)');
    row.children[n - 1].classList.add('on');
    msg.textContent = n + ' / 17방울 납부'; sfx('pop');
    if (n === 17) finishPay();
  }
  $('paybox').addEventListener('click', function (ev) {
    if (n >= 17 || A().paid) return;
    var r = payimg.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 1116, y = (ev.clientY - r.top) / r.height * 1477, hit = -1;
    drops().forEach(function (d, k) { if (!paidSet[k] && Math.hypot(d[0] - x, d[1] - y) < 50) hit = k; });
    if (hit < 0) { miss++; sfx('fail'); msg.textContent = MISS[miss % MISS.length] + '  (' + n + ' / 17)'; if (miss >= 2) hint(); return; }
    payOne(hit);
  });
  document.querySelectorAll('input[name="pm"]').forEach(function (r) {
    r.addEventListener('change', function () { var auto = r.value === 'auto' && r.checked; $('auto-btn').hidden = !auto; $('pay-sub').textContent = auto ? '오른쪽 「자동이체 하기」를 누르면 17방울이 한 번에 빠져나갑니다.' : '대가의 첫 창작 〈팔코, 땀〉에서 땀방울을 눌러 납부합니다.'; });
  });
  var method = 'direct';
  $('auto-btn').addEventListener('click', function () {
    method = 'auto'; this.disabled = true; var ks = [];
    drops().forEach(function (d, k) { if (!paidSet[k]) ks.push(k); });
    ks.forEach(function (k, j) { setTimeout(function () { payOne(k); }, j * 90); });
  });
  function finishPay() {
    msg.textContent = '결제 완료!'; sfx('ok');
    $('paybox').classList.add('done'); $('payctl').hidden = true;
    var d = new Date();
    $('receipt').textContent = '[영 수 증]  시로 연구소 클래스\n상품   안맹체 완전 정복(평생소장)\n정가   990,000원\n할인   -990,000원\n결제   땀 17방울(' + (method === 'auto' ? '자동이체' : '직접 납부') + ')\n헛손질  ' + miss + '회\n일시   ' + d.toLocaleString('ko-KR') + '\n※ 땀은 환불되지 않습니다';
    $('paid-box').hidden = false; $('to3').disabled = false;
    window.ANG.set({ paid: 1, method: method, payAt: d.toISOString(), miss: miss });
  }
  function payRestore() { // 이미 낸 사람: 방울을 다 채운 꼴로
    var s = A(); if (!s.paid) return;
    drops().forEach(function (d, k) { if (!paidSet[k]) { paidSet[k] = 1; ring(d, '', 'rgba(70,150,230,.35)'); } });
    n = 17; [].forEach.call(row.children, function (x) { x.classList.add('on'); });
    msg.textContent = s.method === 'tears' ? '눈물로 결제됨(건너뛰기)' : '결제 완료'; $('paybox').classList.add('done'); $('payctl').hidden = true; $('to3').disabled = false;
  }
  $('to3').addEventListener('click', function () { show(3); });
  var fsrc = document.querySelector('img[data-falco]'); if (fsrc) { payimg.src = fsrc.src; $('ref-img').src = fsrc.src; }

  // ③ 교재 배송 — 조회 단계가 차례로 켜지고, 뽁뽁이 32알(또는 한 번에 뜯기)
  var shipStarted = false, popped = 0, NB = 32;
  function shipTrack() {
    if (shipStarted) return; shipStarted = true;
    var lis = $('track').children;
    [].forEach.call(lis, function (li, k) { setTimeout(function () { li.classList.add('on'); }, A().shipped ? 0 : k * 450); });
  }
  var wb = $('wrapbox');
  for (var b = 0; b < NB; b++) {
    var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'bub'; bt.setAttribute('aria-label', '뽁뽁이 ' + (b + 1));
    bt.addEventListener('click', function () { popB(this); }); wb.appendChild(bt);
  }
  function popB(el) {
    if (el.classList.contains('pop')) return;
    el.classList.add('pop'); popped++; sfx(popped === NB ? 'goal' : 'pop');
    $('shipmsg').textContent = popped < NB ? '뽁! · ' + popped + ' / ' + NB : '다 터뜨렸다! 교재가 나왔어요.';
    if (popped === NB) unbox();
  }
  $('rip-btn').addEventListener('click', function () { [].slice.call(wb.children).forEach(function (el, k) { setTimeout(function () { popB(el); }, k * 25); }); this.disabled = true; });
  function unbox() {
    var t = document.createElement('div'); t.className = 'tablet';
    t.innerHTML = '<div class="tab-face"><span>TABLET</span></div><div><b>펜 태블릿 1개</b><br><span class="note">기종: 제보 대기 중 · 동봉: 뽁뽁이 ' + NB + '알(전부 터짐)</span></div>';
    if (wb.parentNode) wb.replaceWith(t); $('rip-btn').hidden = true;
    $('to4').disabled = false; if (!A().shipped) window.ANG.set({ shipped: 1 });
  }
  $('to4').addEventListener('click', function () { show(8); });

  // ④ 입학 실기 — 시험지 · 도구 · 조건 · 확인 창 · 제한 시간
  var ecv = $('examcv'), eg = ecv.getContext('2d'), tool = 'pen', drawing = false, last = null;
  var D = { strokes: 0, pink: 0, drops: [], hearts: [] }, hist = [], undos = 0, examDone = false, timerId = null, left = 300, timedOut = false;
  function blank() { eg.fillStyle = '#fff'; eg.fillRect(0, 0, 600, 600); eg.strokeStyle = '#eef0f5'; eg.lineWidth = 1; for (var g = 50; g < 600; g += 50) { eg.beginPath(); eg.moveTo(g, 0); eg.lineTo(g, 600); eg.moveTo(0, g); eg.lineTo(600, g); eg.stroke(); } }
  blank();
  function copyD() { return { strokes: D.strokes, pink: D.pink, drops: D.drops.slice(), hearts: D.hearts.slice() }; }
  function snap() { hist.push([eg.getImageData(0, 0, 600, 600), copyD()]); if (hist.length > 40) hist.shift(); }
  function reqUpd() {
    var ok = { stroke: D.strokes >= 10, drop: D.drops.length >= 1, pink: D.pink >= 1, heart: D.hearts.length >= 1 };
    $('r-stroke').textContent = '(' + D.strokes + ')'; $('r-drop').textContent = '(' + D.drops.length + ')'; $('r-pink').textContent = '(' + D.pink + ')'; $('r-heart').textContent = '(' + D.hearts.length + ')';
    document.querySelectorAll('#reqs li').forEach(function (li) { li.classList.toggle('ok', ok[li.getAttribute('data-r')]); });
    var can = ok.stroke && ok.drop;
    $('submit').disabled = !can || examDone;
    $('why4').textContent = can ? '제출할 수 있어요 · 땀 17방울이면 만점' : '선 ' + Math.max(0, 10 - D.strokes) + '획 · 땀방울 ' + (D.drops.length ? 0 : 1) + '개 더 필요해요';
  }
  function pos(ev) { var r = ecv.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * 600, (ev.clientY - r.top) / r.height * 600]; }
  function dropAt(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s || 1, s || 1); c.beginPath(); c.moveTo(0, -16); c.bezierCurveTo(8, -4, 11, 5, 0, 12); c.bezierCurveTo(-11, 5, -8, -4, 0, -16); c.fillStyle = '#bfe6f5'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#5d9fd0'; c.stroke(); c.restore(); }
  function heartAt(c, x, y) { c.save(); c.translate(x, y); c.beginPath(); c.moveTo(0, 10); c.bezierCurveTo(-22, -4, -12, -22, 0, -10); c.bezierCurveTo(12, -22, 22, -4, 0, 10); c.fillStyle = '#e8456b'; c.fill(); c.restore(); }
  ecv.addEventListener('pointerdown', function (ev) {
    if (examDone) return; ev.preventDefault(); snap(); var p = pos(ev);
    if (tool === 'drop') { dropAt(eg, p[0], p[1]); D.drops.push(p); reqUpd(); return; }
    if (tool === 'heart') { heartAt(eg, p[0], p[1]); D.hearts.push(p); reqUpd(); return; }
    drawing = true; last = p; try { ecv.setPointerCapture(ev.pointerId); } catch (e) { }
    if (tool === 'pink') D.pink++; else D.strokes++; reqUpd();
  });
  ecv.addEventListener('pointermove', function (ev) {
    if (!drawing) return; var p = pos(ev);
    if (tool === 'pink') { eg.strokeStyle = 'rgba(240,120,150,.8)'; eg.lineWidth = 5; } else { eg.strokeStyle = '#1d1b22'; eg.lineWidth = 3.8; }
    eg.lineCap = 'round'; eg.beginPath(); eg.moveTo(last[0], last[1]); eg.lineTo(p[0], p[1]); eg.stroke(); last = p;
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (k) { ecv.addEventListener(k, function () { drawing = false; }); });
  document.querySelectorAll('.tools [data-tool]').forEach(function (b) {
    b.addEventListener('click', function () { tool = b.getAttribute('data-tool'); document.querySelectorAll('.tools [data-tool]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); });
  });
  var SCOLD = ['「컨트롤 재트 하지마」', '「너?」', '「너 아까 배웠잖아」', '「인간은 학습 능력을 갖고 있다고」'];
  function undo() {
    if (examDone) return; undos++;
    $('scold').textContent = SCOLD[(undos - 1) % SCOLD.length] + '  · 대가 말씀 · 되돌리기 ' + undos + '회' + (undos > 3 ? ' · 태도 감점' : '');
    var h = hist.pop(); if (!h) return; eg.putImageData(h[0], 0, 0); D = h[1]; reqUpd();
  }
  $('t-undo').addEventListener('click', undo);
  document.addEventListener('keydown', function (ev) { if ((ev.ctrlKey || ev.metaKey) && (ev.key === 'z' || ev.key === 'Z') && step === 4 && !$('apply').closest('[hidden]')) { ev.preventDefault(); undo(); } });
  $('t-clear').addEventListener('click', function () { if (examDone) return; snap(); blank(); D = { strokes: 0, pink: 0, drops: [], hearts: [] }; reqUpd(); });
  function startExam() {
    var s = A(); if (!s.no) window.ANG.set({ no: String(Date.now() % 100000).padStart(5, '0') });
    $('exam-no').textContent = '수험번호 AN-' + A().no;
    var pi = document.querySelector('#face-shiro img'); if (pi) $('proctor-img').src = pi.src;
    reqUpd();
    if (timerId || examDone) return;
    timerId = setInterval(function () {
      if (step !== 4 || !$('confirm').hidden) return; // 다른 화면 · 확인 창에선 멈춤
      left--; var m = Math.floor(left / 60), sx = left % 60;
      $('timer').textContent = (m < 10 ? '0' : '') + m + ':' + (sx < 10 ? '0' : '') + sx; $('timer').classList.toggle('low', left <= 30);
      if (left <= 0) { clearInterval(timerId); timedOut = true; grade(); }
    }, 1000);
  }
  $('submit').addEventListener('click', function () {
    $('cf-sum').textContent = '선 ' + D.strokes + '획 · 볼터치 ' + D.pink + '획 · 땀방울 ' + D.drops.length + '개 · 하트 ' + D.hearts.length + '개 · 되돌리기 ' + undos + '회';
    $('confirm').hidden = false; $('cf-yes').focus();
  });
  $('cf-no').addEventListener('click', function () { $('confirm').hidden = true; });
  $('cf-yes').addEventListener('click', function () { $('confirm').hidden = true; grade(); });

  // ⑤ 채점 — 항목별 점수가 한 줄씩 · 위원 셋 · 내 답안 위 빨간 펜
  function rows() {
    var d = D.drops.length, R = [];
    var ds = Math.max(0, 40 - Math.abs(d - 17) * 3);
    R.push(['표현력 · 땀방울', d + '방울', ds, 40, d === 17 ? '대가와 똑같은 17방울' : d > 17 ? '과유불급(' + (d - 17) + '방울 넘침)' : '긴장감 부족(' + (17 - d) + '방울 모자람)']);
    var ps = D.pink >= 3 ? 20 : D.pink >= 1 ? 10 : 0;
    R.push(['조형 구성 · 볼터치', D.pink + '획', ps, 20, ps === 20 ? '빗금 홍조 합격' : ps ? '빗금이 모자람' : '볼터치 없음 · EP.02 복습']);
    var hs = D.hearts.length ? 20 : 0;
    R.push(['발상 · 하트', D.hearts.length + '개', hs, 20, hs ? '빈손에 하트 · 대가의 해석력' : '빈손 그대로 · EP.03 위반']);
    var ls = Math.min(20, D.strokes);
    R.push(['선', D.strokes + '획', ls, 20, ls === 20 ? '선 따기 성실' : '선이 모자람 · 「선 다시」 레이어 권장']);
    var pen = undos > 3 ? -Math.min(10, undos - 3) : 0;
    R.push(['태도', '되돌리기 ' + undos + '회', pen, 0, pen ? '「인간은 학습 능력을 갖고 있다고」' : '감점 없음']);
    if (timedOut) R.push(['시간', '시간 종료', 0, 0, '종 치자 걷어 감']);
    var sn = (A().seen || []).length, bs = Math.min(16, sn * 2);
    R.push(['수강 가산', '강의 ' + sn + '개 들음', bs, 16, sn >= 8 ? '전 회차 수강 · 원장 「항상 열심히 성장 중입니다.」' : sn ? '들은 만큼 가산' : '강의를 하나도 안 듣고 응시 · 「꼭 본인이 뉴비라고 하면 다 고인물이더라」']);
    return R;
  }
  function verdictOf(t) { return t >= 90 ? '수석 합격' : t >= 70 ? '합격' : t >= 50 ? '조건부 합격' : '재수강'; }
  function loopAt(c, x, y, r) { c.beginPath(); for (var k = 0; k <= 30; k++) { var a = -1.7 + k / 27 * Math.PI * 2.1, f = 1 + Math.sin(k * 2.3 + x) * .06; c[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r * f, y + Math.sin(a) * r * f * .92); } c.stroke(); }
  function redPen(R, total) {
    var gc = $('gradecv'), g = gc.getContext('2d');
    g.drawImage(ecv, 0, 0);
    g.strokeStyle = '#d8232a'; g.fillStyle = '#d8232a'; g.lineWidth = 4; g.lineCap = 'round';
    g.font = '30px "Nanum Pen Script", cursive';
    D.drops.forEach(function (p, k) { loopAt(g, p[0], p[1], 24); if (k < 20) g.fillText(String(k + 1), p[0] + 20, p[1] - 16); });
    D.hearts.forEach(function (p) { loopAt(g, p[0], p[1], 30); g.fillText('하트 추가!', p[0] + 26, p[1] + 34); });
    g.font = '34px "Nanum Pen Script", cursive';
    var notes = R.filter(function (r) { return r[2] < r[3] || r[2] < 0; }).map(function (r) { return r[0] + ': ' + r[4]; }).slice(0, 3);
    notes.forEach(function (t, k) { g.fillText(t, 18, 44 + k * 38); });
    g.font = '44px "Nanum Pen Script", cursive'; g.fillText(total + '점 · ' + verdictOf(total), 18, 580);
    g.save(); g.translate(572, 40); g.font = '32px "Nanum Pen Script", cursive'; '빨간펜실례합니다!'.split('').forEach(function (ch, k) { g.fillText(ch, 0, k * 30); }); g.restore();
  }
  function say(id, t, delay) { setTimeout(function () { $(id).textContent = t; }, delay); }
  function grade() {
    if (examDone) return; examDone = true; reqUpd(); show(5);
    var R = rows(), total = Math.max(0, Math.min(100, R.reduce(function (a, r) { return a + r[2]; }, 0))), vd = verdictOf(total);
    var tb = $('score'); tb.innerHTML = '<tr class="show"><th>항목</th><th>답안</th><th style="text-align:right">점수</th></tr>';
    R.forEach(function (r, k) {
      var tr = document.createElement('tr'), a = document.createElement('td'), b2 = document.createElement('td'), c = document.createElement('td');
      a.textContent = r[0]; b2.textContent = r[1]; var sm = document.createElement('small'); sm.textContent = r[4]; b2.appendChild(sm);
      c.className = 'pt'; c.textContent = r[3] ? r[2] + ' / ' + r[3] : (r[2] ? String(r[2]) : '0');
      tr.appendChild(a); tr.appendChild(b2); tr.appendChild(c); tb.appendChild(tr);
      setTimeout(function () { tr.classList.add('show'); sfx('pop'); $('total').textContent = String(Math.max(0, R.slice(0, k + 1).reduce(function (x, y) { return x + y[2]; }, 0))); }, 500 + k * 650);
    });
    var end = 500 + R.length * 650 + 300;
    // 위원석
    var an = $('j-an'); if (window.ANG_GRIA) window.ANG_GRIA(an, 'focus', true);
    var si = document.querySelector('#face-shiro img'), sf = document.querySelector('#face-shiro-sad img'); if (si) $('j-siro').src = si.src;
    var gm = document.querySelector('img[alt^="제미나이 조교가 그린 하루우라라. 승부복"]'); if (gm) $('j-gem').src = gm.src;
    say('say-an', '…(채점 중)', 200); say('say-siro', '채점 대본 도는 중…', 200); say('say-gem', '저도 아직 재수강이라…', 200);
    setTimeout(function () {
      $('total').textContent = String(total); var stp = $('stamp'); stp.textContent = vd; stp.classList.add('show'); sfx(total >= 70 ? 'ok' : 'fail');
      if (window.ANG_GRIA) window.ANG_GRIA(an, total >= 70 ? 'great' : 'wow', true);
      $('say-an').textContent = total >= 90 ? '「이거 내가 그렸다고 안 믿겨요」급' : total >= 70 ? '「원큐에 되는 그림은 절대 없어」 · 합격' : '「수정하고 수정하고 계속 수정해야지」';
      if (total < 50 && sf) $('j-siro').src = sf.src;
      $('say-siro').textContent = total >= 90 ? '땀 수까지 대가와 같다니. 붓끝을 읽었군요.' : total >= 70 ? '합격. 땀은 조금 더 아끼지 마세요.' : total >= 50 ? '조건부 합격. EP.01부터 다시 들으세요.' : '저랑 같이 재수강합시다.';
      $('say-gem').textContent = D.hearts.length ? '하트가 있으니 대가 해석력 인정이에요.' : '하트가 없어요. 빈손은 EP.03 위반이에요.';
      redPen(R, total);
      var img = ''; try { img = $('gradecv').toDataURL('image/jpeg', .7); } catch (e) { }
      window.ANG.set({ exam: { score: total, verdict: vd, at: new Date().toISOString(), img: img } });
      $('to6').disabled = false;
    }, end);
  }
  $('to6').addEventListener('click', function () { location.hash = '#/works'; setTimeout(function () { var w = document.getElementById('ac-wall'); if (w) w.scrollIntoView({ block: 'start' }); }, 300); });

  var LVQ = [
    ['관찰력', '원장이 세상에서 처음 그린 그림의 주인공은?', ['그란 알레그리아', '스마트 팔콘', '니시노 플라워', '하루 우라라'], 0, '「그랑은 제가 첫번째로」 · 「그 모작으로 했었고요」 — 원장 그림 방송 3:10:02'],
    ['색감', '입시 미술 답안에서 앞쪽 핵심 사물(주제부)에 거의 늘 쓰는 색은?', ['회색 마커 2~4번', '빨강 · 노랑', '파란 장미색', '형광 연두'], 1, '입시생들 말: 주제부는 빨강 · 노랑, 배경은 회색 마커로 쓱쓱(나무위키 「입시미술」)'],
    ['창의력', '다음 중 실제 대학 실기 기출 시제는?', ['「땀방울이 떨어져서 태블릿에 닿는 소리」를 표현하시오', '「가챠 90연째의 마음」을 표현하시오', '「먼지가 떨어져서 바닥에 닿는 소리」를 표현하시오', '「인자 0개인 육성 마지막 날」을 표현하시오'], 2, '성신여대 2010~2012 수시 실기 안내(공식 문서). 나머지는 이 학원 다음 회차 시제 후보'],
    ['구성력', '입시 시험지 「4절」의 크기는?', ['30 × 21cm', '54 × 39cm', '78.8 × 54.5cm', '정해진 크기 없음'], 1, '4절 = 54×39cm · 2절 = 54.5×78.8cm(나무위키 「입시미술」) · 「4절에 4시간」이 기본'],
    ['표현력', '원장이 정한 수업 철칙은?', ['「땀은 17방울까지만」', '「팔은 처음부터 그려라」', '「단츠는 언제나 왔을때 눌러라」', '「레이어는 하나만 써라」'], 2, '원장 육성 방송 181일차 0:56:47(받아쓰기)']
  ], lvAns = [];
  function startLevel() {
    var ol = $('lvq'); if (ol.childElementCount) return;
    LVQ.forEach(function (q, i) {
      var li = document.createElement('li'), h = document.createElement('b'); h.textContent = '[' + q[0] + '] ' + q[1]; li.appendChild(h);
      q[2].forEach(function (o, j) {
        var lb = document.createElement('label'), r = document.createElement('input'); r.type = 'radio'; r.name = 'lv' + i; r.value = j;
        r.addEventListener('change', function () { lvAns[i] = j; var n = lvAns.filter(function (x) { return x !== undefined; }).length; $('why8').textContent = '5문제 중 ' + n + '문제 고름'; $('lv-go').disabled = n < 5; });
        lb.appendChild(r); lb.appendChild(document.createTextNode(' ' + o)); li.appendChild(lb);
      });
      var src = document.createElement('small'); src.className = 'note lvsrc'; src.hidden = true; src.textContent = '정답: ' + q[2][q[3]] + ' · ' + q[4]; li.appendChild(src);
      ol.appendChild(li);
    });
    var L = A().level; if (L) showLevel(L);
  }
  function showLevel(L) {
    var r = $('lvres'); r.hidden = false; r.textContent = '';
    var g = document.createElement('div'); g.className = 'lvgrade'; g.textContent = L.grade; r.appendChild(g);
    var t = document.createElement('p'); t.textContent = '유형: ' + L.type + ' · ' + L.pass; r.appendChild(t);
    document.querySelectorAll('.lvsrc').forEach(function (x) { x.hidden = false; });
    $('lv-next').hidden = false; $('lv-go').hidden = true;
  }
  $('lv-go').addEventListener('click', function () {
    var n = LVQ.filter(function (q, i) { return lvAns[i] === q[3]; }).length;
    var grade = ['C', 'C+', 'B', 'B+', 'A', 'A+'][n], type = n === 5 ? '수석형 · 원장 애제자' : n === 4 ? '발상파' : n === 3 ? '사고파' : '땀 과다형';
    var L = { score: n, grade: grade, type: type, pass: n >= 3 ? '합격(B+ 이상)' : '정원 미달로 합격', at: new Date().toISOString() };
    window.ANG.set({ level: L }); sfx(n >= 3 ? 'ok' : 'fail'); showLevel(L);
  });

  // ⑥ 수강증
  function fillCard() {
    var s = A(), L = lv(); if (!L) return;
    if (!s.no) window.ANG.set({ no: String(Date.now() % 100000).padStart(5, '0') }); s = A();
    $('c-no').textContent = 'AN-' + (s.no || '-');
    $('c-exam').textContent = L.grade + ' · ' + L.type;
    $('c-date').textContent = new Date(L.at || Date.now()).toLocaleDateString('ko-KR');
    if (s.exam && s.exam.img) { $('c-pic').src = s.exam.img; $('c-pic').hidden = false; }
    if (s.name) { $('nm').value = s.name; $('c-name').textContent = s.name; $('seal').classList.add('show'); }
    $('enter').href = '#/class/' + (s.last || 9);
    if (window.ANG_GRIA) window.ANG_GRIA($('gria6'), s.name ? 'happy' : 'idle');
  }
  $('nmok').addEventListener('click', function () {
    var v = $('nm').value.trim().slice(0, 16); if (!v) { $('nm').focus(); return; }
    $('c-name').textContent = v; window.ANG.set({ name: v });
    var sl = $('seal'); sl.classList.remove('show'); void sl.offsetWidth; sl.classList.add('show'); sfx('goal');
    if (window.ANG_GRIA) window.ANG_GRIA($('gria6'), 'great');
  });

  // ⑦ 수강 후기 — 공유 저장소(db) · 읽기는 모두, 쓰기는 권한 있는 사람만(링크로 온 바깥 시청자는 읽기만)
  var revStarted = false;
  function loadReviews() {
    if (revStarted) return; revStarted = true;
    var list = $('revlist'), note = $('revnote'), form = $('revform');
    function say1(t) { list.innerHTML = ''; var p = document.createElement('p'); p.className = 'note'; p.textContent = t; list.appendChild(p); }
    var timer = setTimeout(function () { say1('후기를 아직 못 불러왔어요. 로그인한 상태에서 다시 열어 보세요.'); }, 10000);
    Promise.all([window.claude && claude.use ? claude.use('db') : null, window.claude && claude.use ? claude.use('user') : null]).then(function (r) {
      var db = r[0], user = r[1];
      if (!db) { clearTimeout(timer); say1('후기판은 claude.ai에 로그인한 상태에서만 보여요.'); return; }
      db.collection('reviews').orderBy('at', 'desc').limit(50).onSnapshot(function (snap) {
        if (!snap.metadata.fromCache) clearTimeout(timer);
        list.innerHTML = '';
        if (snap.empty) say1('아직 후기가 없어요.');
        snap.docs.forEach(function (d) {
          var v = d.data() || {}, box = document.createElement('div'), who = document.createElement('div'), t = document.createElement('p');
          box.className = 'rv-card'; who.className = 'note';
          who.textContent = (typeof v.name === 'string' && v.name ? v.name : '익명 수강생') + ' · ' + (typeof v.at === 'string' ? v.at.slice(0, 10) : '');
          t.textContent = typeof v.text === 'string' ? v.text.slice(0, 80) : '';
          box.appendChild(who); box.appendChild(t); list.appendChild(box);
        });
      }, function () { clearTimeout(timer); });
      (user ? user.can('data.write') : Promise.resolve(null)).then(function (ok) {
        if (ok === false) { note.textContent = '후기 남기기는 이 페이지 편집 권한이 있는 사람만 할 수 있어요.'; return; }
        form.hidden = false;
        form.addEventListener('submit', function (ev) {
          ev.preventDefault(); var tx = $('revtxt').value.trim().slice(0, 80); if (!tx) return;
          db.collection('reviews').add({ text: tx, name: (A().name || '').slice(0, 16), at: new Date().toISOString() }).then(function () { $('revtxt').value = ''; note.textContent = '후기를 남겼어요.'; }, function () { form.hidden = true; note.textContent = '이 계정은 후기를 남길 수 없어요(읽기 전용).'; });
        });
      });
    });
  }
  // 첨삭 신청 — 내 그림 + 땀 찍기 → 빨간 펜
  var rcv = $('redocv'), rg = rcv.getContext('2d'), uimg = null, marks = [];
  function rpaint() {
    rg.fillStyle = '#fff'; rg.fillRect(0, 0, rcv.width, rcv.height);
    if (uimg) rg.drawImage(uimg, 0, 0, rcv.width, rcv.height);
    else { rg.fillStyle = '#6d6873'; rg.font = '28px sans-serif'; rg.textAlign = 'center'; rg.fillText('그림을 올려 주세요', 400, 400); rg.textAlign = 'left'; }
    marks.forEach(function (m) { dropAt(rg, m[0], m[1]); });
  }
  rpaint();
  $('upfile').addEventListener('change', function (ev) {
    var f = ev.target.files && ev.target.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () { var im = new Image(); im.onload = function () { uimg = im; rcv.width = 800; rcv.height = Math.min(Math.round(800 * im.height / im.width), 1400); marks = []; rpaint(); $('redo-btn').disabled = false; $('redomsg').textContent = '땀방울 자리를 눌러 찍으세요'; }; im.src = rd.result; };
    rd.readAsDataURL(f);
  });
  rcv.addEventListener('click', function (ev) { if (!uimg) return; var r = rcv.getBoundingClientRect(); marks.push([(ev.clientX - r.left) / r.width * rcv.width, (ev.clientY - r.top) / r.height * rcv.height]); rpaint(); $('redomsg').textContent = '땀방울 ' + marks.length + '개'; });
  $('redo-btn').addEventListener('click', function () {
    rpaint(); rg.strokeStyle = '#d8232a'; rg.lineWidth = 5; rg.fillStyle = '#d8232a'; rg.font = '40px "Nanum Pen Script", cursive';
    marks.forEach(function (m) { loopAt(rg, m[0], m[1], 30); });
    var k = marks.length, line = k === 17 ? '17방울. 대가와 똑같음. 수석.' : k > 17 ? k + '방울. 과유불급.' : k === 0 ? '땀 0방울. 긴장감 없음.' : k + '방울. ' + (17 - k) + '방울 모자람.';
    rg.fillText(line, 24, 56); rg.fillText('빨간 펜 실례합니다!', 24, rcv.height - 28);
    $('redomsg').textContent = line;
  });

  // 상태가 바뀌면(예: 강의실에서 「눈물로 결제」) 결제 칸 · 막대를 맞춤
  document.addEventListener('ang:state', function () { if (A().paid) payRestore(); if (!$('apply').closest('[hidden]')) alreadyBar(); });
  if (A().paid) setTimeout(payRestore, 0);
  if (A().shipped) { shipStarted = false; setTimeout(function () { shipTrack(); unbox(); }, 0); }
  // 결제 화면이 처음 보일 때 배송 조회 차례 켜기
  var _show = show; show = function (n) { _show(n); if (step === 3) shipTrack(); };
  show(1);
})();
