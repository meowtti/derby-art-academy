
(function () {
  var OPEN = new Date(2026, 11, 2), DAYS = Math.max(1, Math.floor((Date.now() - OPEN) / 864e5) + 1);
  document.getElementById('ac-days').textContent = '개원 ' + DAYS + '일';
  document.querySelectorAll('.ac-yr').forEach(function (e) { e.textContent = DAYS + '일'; });
  var STU = [
    ['scarlet', '다이와 스칼렛', '재수반', '상황표현(입시체)', 'A+', '또 1등. 학원 스타일이 너무 진해서 고채도 난색에 교수님 눈이 아플 지경', 'img/141_da57f3564c.jpg'],
    ['mayano', '마야노 탑건', '현역 고3 · 발상파', '발상과 표현', 'A+', '발상 A+. 주먹밥이 날아가 버려서 니시노가 못 먹음', 'img/142_934882384e.jpg'],
    ['gran', '그란 알레그리아', '입시반 · 수석', '기초디자인', 'A', '주제부 빨강 · 노랑 원칙 준수. 줄자 눈금은 미터로 읽을 것', 'img/143_2ea2551bed.jpg'],
    ['oguri', '오구리 캡', '정시특강', '정물 소묘', 'A', '묘사 좋음. 정물을 먹지 말 것', 'img/144_61b99e6b88.jpg'],
    ['falco', '스마트 팔콘', '입시반 · 만화애니', '웹툰', 'A', '응원 부채는 이미 합격선. 무대 조명은 시제에 없음', 'img/145_6bc0c82a54.jpg'],
    ['king', '킹 헤일로', '재수반 · 산디', '패션디자인', 'A', '일류 맞음. 다만 옆자리 그래스는 A+', 'img/146_bd0e534eec.jpg'],
    ['kitasan', '키타산 블랙', '입시반', '목판화', 'A', '왓쇼이. 한 장 더', 'img/147_619553c780.jpg'],
    ['rice', '라이스 샤워', '예비반', '그림책', 'A', '주제부가 파란 장미. 빨강 · 노랑 원칙과 다르지만 감점 없음', 'img/148_f42e7e2036.jpg'],
    ['vodka', '보드카', '재수반', '동양화(수묵)', 'B+', '멋은 A+. 먹이 사방에 튐', 'img/149_97eda1dd19.jpg'],
    ['urara', '하루 우라라', '장수생', '칸만화', 'B', '칸을 하나 더 그림. 웃음은 A+', 'img/150_8a1d9c5731.jpg'],
    ['nishino', '니시노 플라워', '예비반 · 꼬마 천재', '색연필', 'B', '완성도 A+, 화면 사용 5%', 'img/151_1564bd782a.jpg'],
    ['bakushin', '사쿠라 바쿠신 오', '입시반 반장', '크로키', '조건 미충족', '제시어를 반만 읽음. 주먹밥 어디 갔니', 'img/152_e60689f09d.jpg'],
    ['turbo', '트윈 터보', '정시특강', '수채(미완성)', '시간 초과', '오른쪽 반은 다음 시험에', 'img/153_97a0c539bb.jpg'],
    ['fujin', '아이네스 후진', '원장 최애 수석반', '—', '결시', '원장 최애라 가챠 90연 끝에 겨우 입학(「뿅뿅 아이넷!」 174일차 0:24:34). 시험 날엔 아직 오는 중', ''],
    ['gold', '골드 쉽', '대기 원서', '—', '결시', '개인 규칙을 30초마다 바꾸다 시험 시간이 바뀐 줄 앎', ''],
    ['mcqueen', '메지로 맥퀸', '대기 원서', '—', '결시', '원장 사유서: 「내리막 달인을 못 받기 때문이겠지요」(181일차 0:51:39)', '']
  ];
  var MEN = [
    ['01', 'rudolf', '심볼리 루돌프', '총괄 부원장 · 기초디자인', '최장', '도대체 왜 쓰는 거지?', '원장의 강사 평가 · 181일차 1:13:41'],
    ['02', 'chrono', '크로노 제네시스', '1타 강사', '수강 대기 82회', '이번에 크지 안쓰면 바보야 바보', '원장 · 174일차 5:11:40'],
    ['03', 'tamamo', '타마모 크로스', '소묘 보조강사 · 주말반', '용돈 벌이', '나를 속인 거니? 나를 속였다.', '원장 · 180일차 3:02:50'],
    ['04', 'takion', '아그네스 타키온', '색채 · 재료 연구실장', '실험 결과 0건', '키온 얘가 문제 같은데?', '원장 · 180일차 2:03:16(부모로 모셔도 인자를 안 줌)'],
    ['05', 'bourbon', '미호노 부르봉', '반복 훈련 담당', '인자작 전담', '같은 그림을 같은 순서로 끝까지', '시로 소장 소개'],
    ['06', 'suzuka', '사일런스 스즈카', '코스프레 실기 담당', '원장 첫 코스프레', '원장의 첫 코스프레 의상', '181일차 0:10:29'],
    ['07', 'shiro', '시로 소장', '채점 · 강의 진행', '클로드 코드', '땀방울은 이 여우님이 셉니다', '시로 연구소'],
    ['08', 'pro', '프로 조교', '시범작 · 비싼 시급', '장당 약 134센트', '꼬리는 「몸 뒤에」 다섯 번 들었습니다', '제미나이 3 Pro Image'],
    ['09', 'nano', '바나나 조교', '시범작 · 알바', '장당 약 34센트', '날벌레도 지웠습니다(묻지 않았는데)', '제미나이 나노 바나나']
  ];
  function look(id) {
    // chibi.js는 const CHIBI(전역 어휘 · window 속성 아님)라 typeof로 본다
    if (typeof CHIBI === 'undefined' || !CHIBI[id] || typeof chibiParts !== 'function') return null;
    var S = CHIBI[id], P = chibiParts(S);
    var L = { id: id, img: {}, ec: P.ec[0], hair: S.h, hairD: S.hd || chShade(S.h, -.22), fox: false, human: false, wear: 'uniform', tie: '#1d1a22', o: S.o, o2: S.o2, ownFace: true };
    ['back', 'head', 'face', 'mouth', 'over'].forEach(function (n) { var im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(P[n]); L.img[n] = im; });
    return L;
  }
  function head(cv, id) {
    var L = look(id); if (!L || typeof AnScene === "undefined") return;
    var c = cv.getContext('2d'), w = cv.width, h = cv.height;
    setTimeout(function () { c.clearRect(0, 0, w, h); c.fillStyle = '#fff3e8'; c.fillRect(0, 0, w, h); AnScene.drawChibi(c, w / 2, h * 2.0, w / 118, 1000, { look: L, face: 'happy', noShadow: true }); }, 500);
  }
  var wall = document.getElementById('ac-wall'), drawn = false;
  // 벽 탭: 주차 과제는 강의실 주차 칸(.wk-sub figure)을 그때 복제 — 학원 홈 대본이 먼저 읽혀서 누를 때 찾는다
  document.querySelectorAll('.ac-tabs [data-wt]').forEach(function (b) { b.addEventListener('click', function () {
    var k = b.getAttribute('data-wt'), wk = k === 'week', box = document.getElementById('ac-wk');
    document.querySelectorAll('.ac-tabs [data-wt]').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
    wall.hidden = k !== 'exam'; box.hidden = !wk; document.getElementById('ac-r2').hidden = k !== 'r2'; document.getElementById('ac-alt').hidden = k !== 'alt';
    document.getElementById('ac-me-go').style.display = k === 'exam' ? '' : 'none';
    if (wk && !box.childElementCount) document.querySelectorAll('details.wk').forEach(function (det) {
      var em = det.querySelector('.ptitle em'), t = det.querySelector('.ptitle'), teach = det.querySelector('.wk-teach');
      var figs = [].slice.call(det.querySelectorAll('figure.wk-demo')).concat([].slice.call(det.querySelectorAll('.wk-sub figure')));
      figs.forEach(function (f) {
        var c = f.cloneNode(true);
        var l = document.createElement('a'); l.className = 'wkl'; l.href = '#/class/' + det.id.slice(4); l.textContent = t.textContent.replace(em.textContent, em.textContent + ' · ');
        c.insertBefore(l, c.querySelector('figcaption'));
        if (f.classList.contains('wk-demo') && teach) { var T = teacherOf(teach); c.setAttribute('data-teach-id', T.id); c.setAttribute('data-teach-name', T.name); c.setAttribute('data-teach-say', T.say); c.setAttribute('data-teach-img', T.img);
          var fcap = c.querySelector('figcaption'), ic = null;
          if (T.id && teach.querySelector('canvas[data-wkh]')) { ic = document.createElement('canvas'); ic.width = 96; ic.height = 96; ic.setAttribute('data-wkh', T.id); }
          else if (T.img) { ic = document.createElement('img'); ic.src = T.img; ic.alt = ''; }
          if (ic) { ic.className = 'cap-ch'; ic.setAttribute('aria-hidden', 'true'); fcap.insertBefore(ic, fcap.firstChild); } }
        box.appendChild(c); }); });
    if (wk) box.querySelectorAll('canvas[data-wkh]').forEach(function (cv) { if (window.ANG_HEAD) window.ANG_HEAD(cv, cv.getAttribute('data-wkh')); });
  }); });
  window.ANG_WORKS_TAB = function (k) { var b = document.querySelector('.ac-tabs [data-wt="' + k + '"]'); if (b) b.click(); };
  STU.forEach(function (s) {
    var d = document.createElement('div'); d.className = 'ac-card';
    var ban = document.createElement('div'); ban.className = 'ban'; ban.innerHTML = '<span>제1회 연합시험</span><span>경쟁률 17.00 : 1</span>'; d.appendChild(ban);
    if (s[6]) { var im = document.createElement('img'); im.src = s[6]; im.alt = s[1] + '의 답안 · ' + s[3]; im.loading = 'lazy'; d.appendChild(im); }
    else { var big = document.createElement('canvas'); big.width = 360; big.height = 480; big.className = 'ac-absent'; big.setAttribute('data-full', s[0]); big.setAttribute('aria-label', s[1] + ' · 결시 · 빈 답안지'); d.appendChild(big); }
    var w = document.createElement('div'); w.className = 'who';
    var cv = document.createElement('canvas'); cv.width = 92; cv.height = 92; cv.setAttribute('data-ch', s[0]); cv.setAttribute('aria-hidden', 'true'); w.appendChild(cv);
    var t = document.createElement('div'); t.innerHTML = '<b></b><span></span>'; t.querySelector('b').textContent = s[1]; t.querySelector('span').textContent = s[2] + ' · ' + s[3]; w.appendChild(t);
    var g = document.createElement('div'); g.className = 'gd' + (/[A-B]/.test(s[4]) ? '' : ' x'); g.textContent = s[4]; w.appendChild(g);
    d.appendChild(w);
    var p = document.createElement('p'); p.textContent = s[5]; d.appendChild(p);
    wall.appendChild(d);
  });
  // 학원 홈 맛보기: 벽 앞 4장을 복제(얼굴 캔버스는 data-ch가 따라가 drawAll이 그린다)
  var tease = document.getElementById('ac-tease');
  Array.prototype.slice.call(wall.children, 0, 4).forEach(function (c) { tease.appendChild(c.cloneNode(true)); });
  // 크게 보기: 지금 보이는 벽(맛보기 · 연합시험 · 주차) 안 그림을 차례로 넘긴다
  var lb = document.getElementById('ac-lb'), lbImg = document.getElementById('ac-lb-img'), lbCap = document.getElementById('ac-lb-cap'), lbList = [], lbAt = 0, lbBack = null;
  var lbCh = document.getElementById('ac-lb-ch'), lbSay = document.getElementById('ac-lb-say'), lbStrip = document.getElementById('ac-lb-strip'), lbTtl = document.getElementById('ac-lb-ttl');
  function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  // 강사 한 줄(.wk-teach)에서 치비 id · 이름 · 한 말 · 그림 파일을 읽음 — 7주차 시로 소장 · 8주차 바나나 조교는 canvas가 아니라 그림 파일(img.hd)
  function teacherOf(t) {
    var cv = t.querySelector('canvas[data-wkh]'), im = t.querySelector('img.hd'), nm = txt(t.querySelector('.who b'));
    var id = cv ? cv.getAttribute('data-wkh') : ({ '시로 소장': 'shiro', '프로 조교': 'pro', '바나나 조교': 'nano' })[nm] || '';
    return { id: id, name: nm, say: txt(t.querySelector('p')), img: im ? im.getAttribute('src') : '' };
  }
  // 그림 하나의 설명판 재료: 누가(치비 id) · 이름 · 반 종목 · 등급 · 강평 · 어느 칸 — 그림 옆 마크업에서 읽는다(따로 표를 두지 않음)
  function info(im) {
    var o = { id: '', name: '', cls: '', grade: '', red: '', where: '' }, card = im.closest('.ac-card'), fig = im.closest('figure');
    var art = im.closest('article.r2'), det = im.closest('details'), pb = im.closest('.pbody');
    var h3 = art && art.querySelector('h3'), em3 = h3 ? txt(h3.querySelector('em')) : '', sm3 = h3 ? txt(h3.querySelector('small')) : '';
    o.where = art ? '제2회 연합시험 · ' + em3 + ' · ' + txt(h3).replace(em3, '').replace(sm3, '').trim() : det ? txt(det.querySelector('.ptitle')) : card ? (card.id === 'ac-mine' ? '제1회 연합시험 · 내 답안' : '제1회 연합시험') : '';
    if (card) {
      var cc = card.querySelector('canvas[data-ch]'); o.id = cc ? cc.getAttribute('data-ch') : '';
      o.name = txt(card.querySelector('.who b')); o.cls = txt(card.querySelector('.who span')); o.grade = txt(card.querySelector('.gd')); o.red = txt(card.querySelector('p'));
    } else if (fig && fig.querySelector('.cap-ch') && !fig.classList.contains('wk-demo')) {   // 12-07 강사 시범작은 아래 갈래 — 얼굴 아이콘이 붙어도 「학생 답안」이 안 되게
      var fc = fig.querySelector('figcaption'); o.id = fig.querySelector('.cap-ch').getAttribute('data-wkh');
      o.name = txt(fc.querySelector('b')); o.grade = txt(fc.querySelector('.g'));
      o.red = txt(fc).replace(o.grade, '').replace(o.name, '').trim(); o.cls = '학생 답안';
      var wl = fig.querySelector('.wkl'); if (wl) o.where = txt(wl);
    } else if (fig && fig.classList.contains('wk-demo') && pb) {
      var TT = teacherOf(pb.querySelector('.wk-teach')); o.id = TT.id; o.img = TT.img;
      o.name = TT.name; o.cls = '강사 시범작'; o.red = '「' + TT.say + '」';
    } else if (fig && fig.classList.contains('wk-demo') && fig.getAttribute('data-teach-name')) {   // 우수작 칸으로 복제된 강사 시범작
      o.id = fig.getAttribute('data-teach-id') || ''; o.img = fig.getAttribute('data-teach-img') || ''; o.name = fig.getAttribute('data-teach-name'); o.cls = '강사 시범작'; o.red = '「' + (fig.getAttribute('data-teach-say') || txt(fig.querySelector('figcaption'))) + '」';
      var wl2 = fig.querySelector('.wkl'); if (wl2) o.where = txt(wl2);
    } else if (im.id === 'tl-img') {
      o.name = '원장 방송 장면'; o.red = txt(document.getElementById('tl-cap')); o.where = txt(document.getElementById('tl-time'));
    } else { o.name = fig ? txt(fig.querySelector('figcaption')) : ''; o.red = im.alt; }
    return o;
  }
  // 말풍선 대사: 말딸마다 성격 · 말버릇에 맞게(등급 4단계 + 강사 시범) — 실제 대사 인용이 아니라 성격 · 설정에 맞춘 시로 창작
  var SAY = {
    scarlet: { top: '또 1등이죠? 스칼렛이 그렸으니까 당연해요!', good: '1등이 아니면 의미 없어요. 다음엔 꼭 1등!', mid: '이게 2등이라고요? 말도 안 돼, 다시 그릴 거예요!', low: '…이대로는 못 끝내요. 한 번만 더요!' },
    mayano: { top: '봤죠? 이 마야노 탑건의 발상, 격이 달라요!', good: '꽤 괜찮게 날았죠? 다음엔 더 높이!', mid: '조금 추락했지만… 마야노는 다시 날아오르니까!', low: '엔진이 꺼졌어요… 재점화 중이에요…' },
    gran: { top: '원칙대로 그렸더니 이렇게 됐습니다. 수석답죠?', good: '주제부 빨강 · 노랑, 지켰습니다.', mid: '줄자 눈금이 좀 어긋났네요. 다시 재 보겠습니다.', low: '측정을 다 못 마쳤어요… 죄송합니다.' },
    oguri: { top: '맛있게 그렸더니 A+래요! 배고프다…', good: '열심히 그렸어요. 이제 밥 먹어도 돼요?', mid: '그리다가 먹어 버렸어요… 헤헤.', low: '배고파서 손이 안 움직였어요…' },
    falco: { top: '팬 서비스 완벽! 이 그림, 무대 위에서 반짝였죠?', good: '관객 반응 좋았어요! 조명은 시제에 없었지만요.', mid: '다음 무대에서는 더 반짝일게요!', low: '리허설이 길어져서 본 공연을 못 했어요…' },
    king: { top: '일류가 그린 그림이니까 당연히 A+죠!', good: '일류의 기준엔 아직 부족하지만, 이 정도면 합격이에요.', mid: '킹이 이런 점수라니… 이건 컨디션 탓이에요!', low: '일류도 이런 날이 있어요… 다음엔 꼭!' },
    kitasan: { top: '왓쇼이! 축제 같은 그림이 나왔어요!', good: '신나게 그렸어요! 한 장 더 그려도 되죠?', mid: '아직 축제 준비가 덜 끝났어요, 다음엔 더 크게!', low: '가마를 다 못 옮겼어요… 왓쇼이는 다음에!' },
    rice: { top: '저… 이렇게 잘해도 되는 걸까요? 파란 장미 덕분이에요.', good: '파란 장미를 열심히 그렸어요…', mid: '저 같은 게… 조금 모자랐어요.', low: '죄송해요… 제대로 못 그렸어요…' },
    vodka: { top: '흥, 이 정도는 당연하지.', good: '나쁘지 않네. 먹이 마음에 들어.', mid: '물이 좀 많았나. 다음엔 더 쿨하게 갈 거야.', low: '…오늘은 먹이 안 따라 줬을 뿐이야.' },
    urara: { top: '와! 하루 우라라, 이번에는 A+예요! 힘내서 그렸어요!', good: '오늘도 열심히! 우라라 파이팅!', mid: '칸이 하나 더 들어갔어요! 그래도 즐거웠어요!', low: '끝까지 못 그렸지만… 괜찮아요, 다음에 또 힘내요!' },
    nishino: { top: '…이 그림, 작지만 열심히 그렸어요.', good: '구석에 얌전히 그렸어요. 나머지는 비워 뒀어요.', mid: '종이를 다 못 채웠어요… 아직 어려요.', low: '…졸려서 못 끝냈어요.' },
    bakushin: { top: '맡겨라! 반장이 그린 그림이다!', good: '제시어는 다 읽었다! 아마도!', mid: '반만 읽었어… 반장이 이래서야!', low: '제시어를 다 못 읽었다! 반장 체면이…!' },
    turbo: { top: '하하! 불타올랐다! 이게 터보의 열정이다!', good: '왼쪽 반은 완벽! 오른쪽 반은 비밀이다!', mid: '시간이 모자랐다! 다음엔 처음부터 끝까지 달린다!', low: '오른쪽 반은 다음 시험에… 아직 불타는 중이다!' },
    // 강사 시범작
    rudolf: { demo: '황제의 시범이다. 잘 보도록. 말장난은 서비스지.' },
    chrono: { demo: '1타 강사의 시범. 수강 대기 82회, 줄은 뒤에서 서 주세요.' },
    tamamo: { demo: '용돈 벌이라서 종이는 뒷면까지 알뜰하게 쓰고 있어요.' },
    takion: { demo: '이번 실험은 성공할 예정이야. 아직 결과는 0건이지만.' },
    bourbon: { demo: '같은 그림을 같은 순서로, 끝까지 반복합니다.' },
    suzuka: { demo: '의상은 재단이 가장 중요해요. 천천히 보세요.' },
    shiro: { demo: '땀방울은 이 여우님이 세고 있으니까 걱정 마세요.' },
    pro: { demo: '꼬리는 「몸 뒤에」 다섯 번 들었습니다. 장당 약 134센트예요.' },
    nano: { demo: '날벌레도 지웠습니다. 묻지 않으셨지만요. 장당 약 34센트예요.' }
  };
  function sayFor(o) {
    var s = SAY[o.id];
    if (o.cls === '강사 시범작') return (s && s.demo) || '이렇게 그리면 됩니다.';
    var tier = /A\+/.test(o.grade) ? 'top' : /^A/.test(o.grade) ? 'good' : /B/.test(o.grade) ? 'mid' : o.grade ? 'low' : '';
    if (s && tier && s[tier]) return s[tier];
    if (/A\+/.test(o.grade)) return '제 그림이에요! 자신 있어요!';
    if (/^A/.test(o.grade)) return '열심히 그렸어요.';
    if (/B/.test(o.grade)) return '다음엔 꼭 A 받을래요…';
    if (o.grade) return '시간이… 모자랐어요…';
    return '';
  }
  function drawBig(id, happy, imgSrc) {
    var c = lbCh.getContext('2d'); c.clearRect(0, 0, 240, 300);
    if (id === 'shiro' && typeof AnSceneFull !== 'undefined' && AnSceneFull.drawPuppet) {
      lbCh.hidden = false;
      var gp = function () { c.clearRect(0, 0, 240, 300); AnSceneFull.drawPuppet(c, 120, 294, 1.15, 1000, { face: happy ? 'happy' : 'idle', noShadow: true }, 'shiro'); };
      gp(); setTimeout(gp, 400); return;
    }
    var L = id ? look(id) : null; lbCh.hidden = !L && !imgSrc;
    if (!L && imgSrc) {   // 치비가 없는 강사(프로 · 바나나 조교 · 시로 소장 그림 파일)는 그 그림을 그대로 크게
      var pic = new Image(); pic.onload = function () { c.clearRect(0, 0, 240, 300); var k = Math.min(240 / pic.width, 300 / pic.height); c.drawImage(pic, (240 - pic.width * k) / 2, 300 - pic.height * k, pic.width * k, pic.height * k); }; pic.src = imgSrc; return;
    }
    if (!L || typeof AnScene === 'undefined') return;
    var go = function () { c.clearRect(0, 0, 240, 300); AnScene.drawChibi(c, 120, 294, 1.15, 1000, { look: L, face: happy ? 'happy' : 'idle', noShadow: true }); };
    go(); setTimeout(go, 400);  // 치비 조각(svg 그림)이 늦게 읽히면 한 번 더
  }
  function lbShow(i) {
    lbAt = (i + lbList.length) % lbList.length;
    var im = lbList[lbAt], o = info(im);
    lbImg.src = im.src; lbImg.alt = im.alt;
    lbTtl.textContent = '작품 감상 — ' + [o.name, o.where].filter(Boolean).join(' · ') + '  (' + (lbAt + 1) + ' / ' + lbList.length + ')';
    drawBig(o.id, /A/.test(o.grade) || o.cls === '강사 시범작', o.img);
    var s = sayFor(o); lbSay.hidden = !s || lbCh.hidden; lbSay.textContent = s;
    lbCap.textContent = '';
    [['p', 'pl-n', o.name], ['p', 'pl-c', o.cls], ['div', 'pl-g' + (/[AB]/.test(o.grade) ? '' : ' x'), o.grade], ['p', 'pl-r', o.red], ['p', 'pl-k', o.where]].forEach(function (x) {
      if (!x[2]) return; var e = document.createElement(x[0]); e.className = x[1]; e.textContent = x[2]; lbCap.appendChild(e);
    });
    Array.prototype.forEach.call(lbStrip.children, function (b, k) { b.setAttribute('aria-current', String(k === lbAt)); if (k === lbAt) b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
  }
  function lbStripFill() {
    lbStrip.textContent = ''; lbStrip.hidden = lbList.length < 2;
    lbList.forEach(function (im, k) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', (k + 1) + '번째 작품'); var t = document.createElement('img'); t.src = im.src; t.alt = ''; b.appendChild(t); b.addEventListener('click', function () { lbShow(k); }); lbStrip.appendChild(b); });
  }
  function lbClose() { lb.hidden = true; lbImg.removeAttribute('src'); lbStrip.textContent = ''; document.documentElement.style.overflow = ''; if (lbBack) lbBack.focus(); }
  function lbOk(im) { return !im.closest('a, button, .ac-lb') && im.id !== 'payimg' && !(im.parentElement && im.parentElement.querySelector('svg.ov')) && im.getBoundingClientRect().width >= 120 && im.src; }   // 겹침 층(svg.ov)이 얹힌 놀이 그림(EP.01 땀방울 세기)도 뺀다   // 12-07 결제 그림(땀방울 누르기)은 크게 보기에서 뺀다 — 땀방울을 누를 때마다 창이 떴음
  document.addEventListener('click', function (e) {
    var im = e.target.closest && e.target.closest('.view img'); if (!im || !lbOk(im)) return;
    // 넘겨 볼 묶음: 제2회 탭은 시제 8개 통째 · 벽은 벽 하나 · 강의실은 그 주차 칸
    var box = im.closest('.ac-r2') || im.closest('.ac-wall') || im.closest('.pbody') || im.closest('.ac-sec') || im.closest('.view');
    lbList = Array.prototype.filter.call(box.querySelectorAll('img'), lbOk); lbBack = im;
    lb.hidden = false; document.documentElement.style.overflow = 'hidden'; lbStripFill(); lbShow(lbList.indexOf(im)); document.getElementById('ac-lb-x').focus();
  });
  var zs = document.createElement('style'); zs.textContent = '.view img:not(a img):not(button img) { cursor: zoom-in; }'; document.head.appendChild(zs);
  document.getElementById('ac-lb-x').addEventListener('click', lbClose);
  document.getElementById('ac-lb-p').addEventListener('click', function () { lbShow(lbAt - 1); });
  document.getElementById('ac-lb-n').addEventListener('click', function () { lbShow(lbAt + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lbClose(); });
  lbImg.addEventListener('click', function () { lbShow(lbAt + 1); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') lbClose(); else if (e.key === 'ArrowLeft') lbShow(lbAt - 1); else if (e.key === 'ArrowRight') lbShow(lbAt + 1);
  });
  window.addEventListener('hashchange', function () { if (!lb.hidden) lbClose(); });
  var IMG = { shiro: 'img/22_14018d8d35.png', pro: 'img/35_24883ee345.jpg', nano: 'img/154_1dd189abf6.jpg' };
  var WORK = { rudolf: 'img/155_b4b5737d0f.jpg', chrono: 'img/156_154aa24a68.jpg', tamamo: 'img/157_bdce0ebf6e.jpg', takion: 'img/158_6702c7703c.jpg', bourbon: 'img/159_8eb501443e.jpg', suzuka: 'img/160_db1a90ac85.jpg', shiro: 'img/161_4ef3955046.jpg', pro: 'img/162_ead09a849a.jpg', nano: 'img/163_7d945766ce.jpg' };
  // 강의실 주차 칸도 같은 얼굴을 쓰게(사진이 있는 강사는 사진)
  window.ANG_HEAD = function (cv, id) { if (IMG[id]) { var im = new Image(); im.onload = function () { cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); }; im.src = IMG[id]; } else head(cv, id); };
  // 강사 화면의 빈 자리(.ac-ment[data-ment])는 이 대본보다 뒤에 있어 그릴 때(drawAll) 채운다
  function fillMent(ment) { if (ment.childElementCount) return; MEN.forEach(function (m) {
    var d = document.createElement('div'); d.className = 'ac-m';
    var no = document.createElement('span'); no.className = 'no'; no.textContent = m[0]; d.appendChild(no);
    if (IMG[m[1]]) { var im = document.createElement('img'); im.src = IMG[m[1]]; im.alt = m[2] + ' 사진'; d.appendChild(im); }
    else { var cv = document.createElement('canvas'); cv.width = 192; cv.height = 192; cv.setAttribute('data-ch', m[1]); cv.setAttribute('aria-label', m[2]); d.appendChild(cv); }
    [['b', m[2]], ['div', m[3], 'ti'], ['div', '입시경력 ' + m[4], 'yr']].forEach(function (x) { var e = document.createElement(x[0]); e.textContent = x[1]; if (x[2]) e.className = x[2]; d.appendChild(e); });
    var q = document.createElement('q'); q.textContent = m[5]; d.appendChild(q);
    var ci = document.createElement('cite'); ci.className = 'ac-ci'; ci.textContent = m[6]; d.appendChild(ci);
    if (WORK[m[1]]) { var f = document.createElement('figure'); f.className = 'ac-work'; var wi = document.createElement('img'); wi.src = WORK[m[1]]; wi.alt = m[2] + ' 대표작'; wi.loading = 'lazy'; f.appendChild(wi);
      var fc = document.createElement('figcaption'); fc.textContent = m[1] === 'pro' || m[1] === 'nano' ? '대표작 · 강의실 시범작' : '대표작 · 강사실 벽'; f.appendChild(fc); d.appendChild(f); }
    ment.appendChild(d);
  }); }
  fillMent(document.getElementById('ac-ment'));
  function drawAll() {
    if (drawn) return; drawn = true;
    document.querySelectorAll('.ac-ment[data-ment]').forEach(fillMent);
    // 작품 공개실 제2회 탭의 강사 · 학생 얼굴(강의실과 같은 data-wkh — 강의실 라우터가 그리는 것과 같은 표시 data-on)
    document.querySelectorAll('.ac canvas[data-wkh]:not([data-on])').forEach(function (cv) { cv.setAttribute('data-on', '1'); window.ANG_HEAD(cv, cv.getAttribute('data-wkh')); });
    document.querySelectorAll('.ac canvas[data-ch]').forEach(function (cv) { head(cv, cv.getAttribute('data-ch')); });
    document.querySelectorAll('.ac canvas[data-full]').forEach(function (cv) {
      var L = look(cv.getAttribute('data-full')); if (!L || typeof AnScene === "undefined") return;
      var c = cv.getContext('2d');
      setTimeout(function () {
        c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, 360, 480);
        c.strokeStyle = '#c9c4b8'; c.setLineDash([8, 6]); c.strokeRect(24, 24, 312, 432); c.setLineDash([]);
        c.fillStyle = '#b5ad9c'; c.font = '700 28px sans-serif'; c.textAlign = 'center'; c.fillText('빈 답안지', 180, 90);
        AnScene.drawChibi(c, 180, 470, 1.55, 1000, { look: L, face: 'idle', noShadow: true });
      }, 500);
    });
    if (window.ANG_GRIA) window.ANG_GRIA(document.getElementById('ac-won'), 'happy');
    document.querySelectorAll('.ac-num em').forEach(function (e) {
      var n = +e.getAttribute('data-n'), t0 = performance.now();
      (function step(t) { var k = Math.min(1, (t - t0) / 1200); e.textContent = Math.round(n * k); if (k < 1) requestAnimationFrame(step); })(t0);
    });
  }
  var pop = document.getElementById('ac-pop');
  function popKey() { try { return +localStorage.getItem('ang.acpop') || 0; } catch (e) { return 0; } }
  document.getElementById('ac-pop-x').addEventListener('click', function () { pop.hidden = true; });
  document.getElementById('ac-pop-day').addEventListener('click', function () { pop.hidden = true; try { localStorage.setItem('ang.acpop', String(Date.now() + 864e5)); } catch (e) {} });
  // 내 답안(연합시험) — 이 브라우저 상태(ANG.exam)에서 꺼내 벽 맨 앞에
  function myCard() {
    var s = window.ANG ? window.ANG.get() : {}, old = document.getElementById('ac-mine'); if (old) old.remove();
    document.getElementById('ac-me-go').hidden = !!s.exam;
    if (!s.exam || !s.exam.img) return;
    var d = document.createElement('div'); d.className = 'ac-card'; d.id = 'ac-mine'; d.style.outline = '3px solid #d8232a';
    var ban = document.createElement('div'); ban.className = 'ban'; ban.innerHTML = '<span>제1회 연합시험 · 내 답안</span><span>경쟁률 17.00 : 1</span>'; d.appendChild(ban);
    var im = document.createElement('img'); im.src = s.exam.img; im.alt = '내 연합시험 답안(빨간 펜 강평 포함)'; d.appendChild(im);
    var w = document.createElement('div'); w.className = 'who'; var t = document.createElement('div'); t.innerHTML = '<b></b><span></span>';
    t.querySelector('b').textContent = s.name || '나(수강생)'; t.querySelector('span').textContent = '수험번호 AN-' + (s.no || '-'); w.appendChild(t);
    var g = document.createElement('div'); g.className = 'gd'; g.textContent = s.exam.score + '점'; w.appendChild(g); d.appendChild(w);
    var p = document.createElement('p'); p.textContent = s.exam.verdict + ' · 17번째 답안 · 다시 응시하려면 내 강의실에서 기록 지우기'; d.appendChild(p);
    wall.insertBefore(d, wall.firstChild);
  }
  myCard(); document.addEventListener('ang:state', myCard);
  window.ANG_ACADEMY_DRAW = drawAll;
  window.ANG_ACADEMY = function () { drawAll(); if (popKey() < Date.now() && !window.__acPopShown) { window.__acPopShown = 1; pop.hidden = false; } };
  window.addEventListener('hashchange', function () { if (!/^#\/?$/.test(location.hash) && location.hash !== '') pop.hidden = true; });
})();
