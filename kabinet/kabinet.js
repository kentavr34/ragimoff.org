/* Личный кабинет тестов ragimoff.org/kabinet/ (слово Кенана 18.12.2026).
   Регистрация — только логин и пароль (+ имя, фамилия); вторым шагом — группа из тех, на которые
   администратор открыл регистрацию (нет открытых — шаг без выбора). В кабинете — тесты, назначенные
   лично и группе. Вопросы приходят с сервера без ключа ответов; проверка и хранение — на сервере
   (api.ragimoff.org, exam_routes.py). Черновик ответов — в localStorage до отправки. */
(function () {
  'use strict';

  var API = 'https://api.ragimoff.org';
  try {   // локальная проверка: ?api=http://127.0.0.1:9631 (только на localhost)
    var o = new URLSearchParams(location.search).get('api');
    if (o && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) API = o;
  } catch (e) {}

  var TK = 'ragimoff_exam_token', LK = 'ragimoff_exam_lang';
  var L = {
    az: {
      cab: 'Şəxsi kabinet', tests: 'Testlər', login: 'Daxil ol', reg: 'Qeydiyyat', lg: 'Login', pw: 'Şifrə',
      pw2: 'Şifrəni təkrarlayın', fn: 'Ad', ln: 'Soyad', next: 'Davam et', back: 'Geri', finish: 'Qeydiyyatı tamamla',
      lgHint: '3–40 simvol: latın hərfləri, rəqəmlər, . _ - @', pwHint: 'Ən azı 6 simvol',
      step1: 'Addım 1 / 2 — giriş məlumatları', step2: 'Addım 2 / 2 — qrup',
      grp: 'Qrupunuz', grpNone: '— qrupu seçin —',
      grpHint: 'Qrup seçsəniz, həmin qrupa təyin olunmuş testlər dərhal kabinetinizdə görünəcək.',
      logout: 'Çıxış', group: 'Qrup: ', noTests: 'Hələ sizə test təyin olunmayıb. Administrator test təyin etdikdə burada görünəcək.',
      start: 'Başla', again: 'Yenidən keç', done: 'Tamamlanıb', fresh: 'Yeni', q: 'Sual', of: '/', answered: 'Cavablandırılıb',
      send: 'Göndər', sending: 'Göndərilir…', toList: '← Testlərə qayıt', thanks: 'Təşəkkür edirik!',
      sent: 'Cavablarınız göndərildi və qeydə alındı.', score: 'Düzgün cavablar: ', unanswered: 'Cavablandırılmayan suallar: ',
      optional: 'istəyə bağlı', questions: 'sual', survey: 'anket', left: 'qalıb', testN: 'Test',
      grpFree: '— qrupsuz —', comT: 'Hamı üçün açıq', grpT: 'Qrupun testləri',
      grpHint2: 'Təhsil qrupundansınızsa, qrupunuzu seçin — onun testləri kabinetinizdə görünəcək. Ümumi testlər hamıya açıqdır.',
      chg: 'Qrupu dəyiş', chgTitle: 'Qrupunuzu seçin', save: 'Yadda saxla', cancel: 'Ləğv et', noGroup: 'qrup seçilməyib',
      chgHint: 'Yalnız test təyin olunmuş qruplar göstərilir. Qrupu dəyişəndən sonra həmin qrupun testləri siyahıda görünəcək.',
      noOpen: 'Hazırda keçid üçün açıq qrup yoxdur.',
      noReg: 'Hazırda heç bir təyin edilmiş test yoxdur. Qeydiyyat müvəqqəti bağlıdır; artıq hesabınız varsa, «Daxil ol» bölməsindən daxil olun.',
      result: 'Nəticə: ', grade: { excellent: 'əla', good: 'yaxşı', repeat: 'mövzunu təkrarlamaq lazımdır' },
      review: 'Səhv cavablar', yours: 'Sizin cavabınız: ', right: 'Düzgün cavab: ', allRight: 'Bütün cavablar düzgündür.',
      e: { login: 'Login yanlışdır (3–40 simvol: latın hərfləri, rəqəmlər, . _ - @).', password: 'Şifrə ən azı 6 simvol olmalıdır.',
        name: 'Ad və soyadı yazın.', login_taken: 'Bu login artıq tutulub — başqasını seçin.', bad_login: 'Login və ya şifrə yanlışdır.',
        too_many: 'Çox cəhd edildi. 15 dəqiqədən sonra yenidən yoxlayın.', group_closed: 'Bu qrupa qeydiyyat bağlıdır.',
        pw2: 'Şifrələr eyni deyil.', group_required: 'Qrupunuzu seçin.',
        no_groups: 'Hazırda heç bir təyin edilmiş test yoxdur. Qeydiyyat müvəqqəti bağlıdır.', net: 'Bağlantı xətası. İnterneti yoxlayıb yenidən cəhd edin.', required: 'Məcburi suallara cavab verin.' }
    },
    ru: {
      cab: 'Личный кабинет', tests: 'Тесты', login: 'Войти', reg: 'Регистрация', lg: 'Логин', pw: 'Пароль',
      pw2: 'Повторите пароль', fn: 'Имя', ln: 'Фамилия', next: 'Далее', back: 'Назад', finish: 'Завершить регистрацию',
      lgHint: '3–40 знаков: латиница, цифры, . _ - @', pwHint: 'Не меньше 6 знаков',
      step1: 'Шаг 1 из 2 — данные для входа', step2: 'Шаг 2 из 2 — группа',
      grp: 'Ваша группа', grpNone: '— выберите группу —',
      grpHint: 'Если выберете группу, назначенные ей тесты сразу появятся в вашем кабинете.',
      logout: 'Выйти', group: 'Группа: ', noTests: 'Вам пока не назначено тестов. Когда администратор назначит тест, он появится здесь.',
      start: 'Начать', again: 'Пройти снова', done: 'Пройден', fresh: 'Новый', q: 'Вопрос', of: '/', answered: 'Отвечено',
      send: 'Отправить', sending: 'Отправка…', toList: '← К списку тестов', thanks: 'Спасибо!',
      sent: 'Ваши ответы отправлены и сохранены.', score: 'Верных ответов: ', unanswered: 'Без ответа вопросы: ',
      optional: 'необязательно', questions: 'вопр.', survey: 'анкета', left: 'осталось', testN: 'Тест',
      grpFree: '— без группы —', comT: 'Открыто всем', grpT: 'Тесты группы',
      grpHint2: 'Если вы учитесь в группе — выберите её, и её тесты появятся в кабинете. Общие тесты открыты всем.',
      chg: 'Сменить группу', chgTitle: 'Выберите группу', save: 'Сохранить', cancel: 'Отмена', noGroup: 'группа не выбрана',
      chgHint: 'Показаны только группы, которым назначены тесты. После смены группы в списке появятся её тесты.',
      noOpen: 'Сейчас нет групп, открытых для перехода.',
      noReg: 'В настоящее время нет ни одного назначенного теста. Регистрация временно закрыта; если у вас уже есть учётная запись, войдите через «Войти».',
      result: 'Результат: ', grade: { excellent: 'отлично', good: 'хорошо', repeat: 'нужно повторить тему' },
      review: 'Ошибки', yours: 'Ваш ответ: ', right: 'Верный ответ: ', allRight: 'Все ответы верные.',
      e: { login: 'Неверный логин (3–40 знаков: латиница, цифры, . _ - @).', password: 'Пароль — не меньше 6 знаков.',
        name: 'Укажите имя и фамилию.', login_taken: 'Такой логин уже занят — выберите другой.', bad_login: 'Неверный логин или пароль.',
        too_many: 'Слишком много попыток. Повторите через 15 минут.', group_closed: 'Регистрация в эту группу закрыта.',
        pw2: 'Пароли не совпадают.', group_required: 'Выберите группу.',
        no_groups: 'В настоящее время нет ни одного назначенного теста. Регистрация временно закрыта.', net: 'Ошибка связи. Проверьте интернет и повторите.', required: 'Ответьте на обязательные вопросы.' }
    }
  };
  // По умолчанию — азербайджанский (студенты школы в Баку); выбор переключателем запоминается.
  var lang = localStorage.getItem(LK) === 'ru' ? 'ru' : 'az';
  var T = L[lang];
  var app = document.getElementById('k-app');
  var state = { view: 'auth', tab: 'login', reg: {}, test: null, me: null };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function token() { return localStorage.getItem(TK) || ''; }

  function api(path, opt) {
    opt = opt || {};
    var h = { 'Content-Type': 'application/json' };
    if (token()) h.Authorization = 'Bearer ' + token();
    return fetch(API + path, { method: opt.method || 'GET', headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined })
      .then(function (r) { return r.json().catch(function () { return { ok: false, error: 'net' }; }).then(function (j) { j._status = r.status; return j; }); })
      .catch(function () { return { ok: false, error: 'net' }; });
  }
  function errText(e) { return T.e[e] || T.e.net; }

  function setLang(l) {
    lang = l; T = L[l]; localStorage.setItem(LK, l); document.documentElement.lang = l;
    [].forEach.call(document.querySelectorAll('.k-lang button'), function (b) { b.classList.toggle('on', b.dataset.lang === l); });
    render();
  }
  [].forEach.call(document.querySelectorAll('.k-lang button'), function (b) { b.onclick = function () { setLang(b.dataset.lang); }; });

  function field(id, label, type, val, hint) {
    return '<label class="k-field" id="f-' + id + '"><span>' + esc(label) + '</span><input id="' + id + '" type="' + type + '" value="' + esc(val || '') +
      '" autocomplete="' + (type === 'password' ? 'current-password' : 'off') + '">' + (hint ? '<div class="k-hint">' + esc(hint) + '</div>' : '') + '</label>';
  }
  function v(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
  function msg(t) { var m = document.getElementById('k-msg'); if (m) m.textContent = t || ''; }

  // ── Вход и регистрация ──────────────────────────────────────────────
  function renderAuth() {
    var t = state.tab, html = '<p class="k-kicker">' + esc(T.tests) + '</p><h1 class="k-title">' + esc(T.cab) + '</h1>' +
      '<div class="k-tabs"><button type="button" data-t="login" class="' + (t === 'login' ? 'on' : '') + '">' + esc(T.login) + '</button>' +
      '<button type="button" data-t="reg" class="' + (t !== 'login' ? 'on' : '') + '">' + esc(T.reg) + '</button></div><div class="k-card">';
    if (t === 'login') {
      html += field('lg', T.lg, 'text') + field('pw', T.pw, 'password') + '<button class="k-btn" id="go">' + esc(T.login) + '</button>';
    } else if (t === 'reg' && state.regOpen === false) {
      html += '<p class="k-muted" style="margin:0">' + esc(T.noReg) + '</p>';
    } else if (t === 'reg' && state.regOpen == null) {
      html += '<p class="k-muted" style="margin:0">…</p>';
    } else if (t === 'reg') {
      var r = state.reg;
      html += '<div class="k-steps">' + esc(T.step1) + '</div>' + field('fn', T.fn, 'text', r.fname) + field('ln', T.ln, 'text', r.lname) +
        field('lg', T.lg, 'text', r.login, T.lgHint) + field('pw', T.pw, 'password', '', T.pwHint) + field('pw2', T.pw2, 'password') +
        '<button class="k-btn" id="go">' + esc(T.next) + '</button>';
    } else {
      html += '<div class="k-steps">' + esc(T.step2) + '</div><div id="grp-box"><p class="k-muted">…</p></div>' +
        '<button class="k-btn ghost" id="bk" type="button">' + esc(T.back) + '</button> <button class="k-btn" id="go">' + esc(T.finish) + '</button>';
    }
    html += '<p class="k-msg" id="k-msg"></p></div>';
    app.innerHTML = html;
    [].forEach.call(app.querySelectorAll('.k-tabs button'), function (b) { b.onclick = function () { state.tab = b.dataset.t; if (state.tab === 'reg') state.regOpen = null; render(); }; });
    if (t === 'reg' && state.regOpen !== true) {
      if (state.regOpen == null) checkReg();
      return;
    }
    var go = document.getElementById('go');
    if (t === 'login') go.onclick = doLogin;
    else if (t === 'reg') go.onclick = regStep1;
    else { go.onclick = doRegister; document.getElementById('bk').onclick = function () { state.tab = 'reg'; render(); }; loadGroups(); }
    app.onkeydown = function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') go.click(); };
  }

  function doLogin() {
    msg('');
    api('/api/exam/login', { method: 'POST', body: { login: v('lg'), password: document.getElementById('pw').value } }).then(function (j) {
      if (!j.ok) return msg(errText(j.error));
      localStorage.setItem(TK, j.token); state.view = 'list'; render();
    });
  }

  function regStep1() {
    var r = { fname: v('fn'), lname: v('ln'), login: v('lg'), password: document.getElementById('pw').value };
    if (!r.fname || !r.lname) return msg(T.e.name);
    if (!/^[A-Za-z0-9._@\-]{3,40}$/.test(r.login)) return msg(T.e.login);
    if (r.password.length < 6) return msg(T.e.password);
    if (r.password !== document.getElementById('pw2').value) return msg(T.e.pw2);
    state.reg = r; state.tab = 'reg2'; render();
  }

  // Слово Кенана 18.12.2026: нет открытых групп — регистрации нет.
  function checkReg() {
    api('/api/exam/groups').then(function (j) {
      state.groups = (j && j.groups) || [];
      state.common = (j && j.common) || [];
      state.regOpen = !!(j && j.ok && (state.groups.length || state.common.length));
      if (state.view === 'auth' && state.tab !== 'login') render();
    });
  }

  // Слово Кенана 19.12.2026: видны только группы с назначенными тестами — и сами тесты; общие тесты (анкета) — всем.
  function testList(ts) { return ts.map(function (x) { return esc(x.title) + ' (' + esc(String(x.lang || '').toUpperCase()) + ')'; }).join(', '); }
  function loadGroups() {
    api('/api/exam/groups').then(function (j) {
      var box = document.getElementById('grp-box');
      if (!box) return;
      var gs = (j && j.groups) || [], com = (j && j.common) || [];
      state.common = com;
      if (!gs.length && !com.length) { state.regOpen = false; state.tab = 'reg'; render(); return; }
      var html = '';
      if (gs.length) {
        html += '<label class="k-field"><span>' + esc(T.grp) + '</span><select id="grp"><option value="">' + esc(com.length ? T.grpFree : T.grpNone) + '</option>' +
          gs.map(function (g) { return '<option value="' + g.id + '"' + (String(state.reg.group_id) === String(g.id) ? ' selected' : '') + '>' + esc(g.name) +
            (g.descr ? ' — ' + esc(g.descr) : '') + '</option>'; }).join('') + '</select><div class="k-hint">' + esc(com.length ? T.grpHint2 : T.grpHint) + '</div></label>';
      }
      html += '<div class="k-hint" id="grp-tests"></div>';
      box.innerHTML = html;
      var sel = document.getElementById('grp');
      function show() {
        var g = sel && gs.filter(function (x) { return String(x.id) === sel.value; })[0];
        document.getElementById('grp-tests').innerHTML =
          (com.length ? '<p style="margin:6px 0"><b>' + esc(T.comT) + ':</b> ' + testList(com) + '</p>' : '') +
          (g && g.tests && g.tests.length ? '<p style="margin:6px 0"><b>' + esc(T.grpT) + ':</b> ' + testList(g.tests) + '</p>' : '');
      }
      if (sel) sel.onchange = show;
      show();
    });
  }

  function doRegister() {
    var r = state.reg, sel = document.getElementById('grp');
    r.group_id = sel && sel.value ? Number(sel.value) : null;
    if (!r.group_id && !(state.common && state.common.length)) return msg(T.e.group_required);
    var go = document.getElementById('go'); go.disabled = true; msg('');
    api('/api/exam/register', { method: 'POST', body: r }).then(function (j) {
      go.disabled = false;
      if (!j.ok) {
        if (j.error === 'login_taken' || j.error === 'login' || j.error === 'password' || j.error === 'name') state.tab = 'reg';
        if (j.error === 'no_groups') { state.regOpen = false; state.tab = 'reg'; }
        render(); return msg(errText(j.error));
      }
      localStorage.setItem(TK, j.token); state.reg = {}; state.view = 'list'; render();
    });
  }

  // ── Список тестов ───────────────────────────────────────────────────
  function fmtDate(iso) {
    try {
      var d = new Date(iso), p = function (n) { return (n < 10 ? '0' : '') + n; };
      return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
    } catch (e) { return ''; }
  }
  function renderList() {
    app.innerHTML = '<p class="k-muted">…</p>';
    api('/api/exam/me').then(function (j) {
      if (!j.ok) { if (j._status === 401) { localStorage.removeItem(TK); state.view = 'auth'; state.tab = 'login'; } render(); return; }
      state.me = j;
      var u = j.user, html = '<p class="k-kicker">' + esc(T.cab) + '</p><h1 class="k-title">' + esc(T.tests) + '</h1>' +
        '<div class="k-user"><div><b>' + esc(u.fname + ' ' + u.lname) + '</b><div class="k-muted">' + esc(u.login) +
        ' · ' + esc(T.group) + esc(u.group || T.noGroup) + ' · <a href="#" id="chg">' + esc(T.chg) + '</a></div></div>' +
        '<button class="k-btn ghost" id="out">' + esc(T.logout) + '</button></div><div id="chg-box"></div>';
      if (!j.tests.length) html += '<div class="k-card"><p class="k-muted" style="margin:0">' + esc(T.noTests) + '</p></div>';
      j.tests.forEach(function (t, i) {
        var done = t.attempts > 0;
        html += '<div class="k-card k-test"><div><h3>' + esc(t.title || (T.testN + ' ' + (i + 1))) + '</h3><div class="k-muted">' + esc(t.subtitle || '') +
          (t.subtitle ? ' · ' : '') + t.n + ' ' + esc(t.kind === 'survey' ? T.questions + ' · ' + T.survey : T.questions) + '</div>' +
          '<div style="margin-top:8px"><span class="k-badge ' + (done ? 'done' : 'new') + '">' + esc(done ? T.done + ' · ' + fmtDate(t.last.ts) : T.fresh) + '</span>' +
          (done && t.last.total ? ' <span class="k-badge">' + esc(T.score) + t.last.score + ' / ' + t.last.total + '</span>' : '') + '</div></div>' +
          '<button class="k-btn' + (done ? ' ghost' : '') + '" data-s="' + esc(t.slug) + '">' + esc(done ? T.again : T.start) + '</button></div>';
      });
      app.innerHTML = html;
      document.getElementById('out').onclick = function () { api('/api/exam/logout', { method: 'POST' }); localStorage.removeItem(TK); state.view = 'auth'; state.tab = 'login'; render(); };
      [].forEach.call(app.querySelectorAll('[data-s]'), function (b) { b.onclick = function () { openTest(b.dataset.s); }; });
      document.getElementById('chg').onclick = function (e) { e.preventDefault(); openGroupChange(u); };
      if (!u.group_id) openGroupChange(u);          // без группы — сразу предложить выбрать
    });
  }

  // Слово Кенана 19.12.2026: ошибся группой — сам меняет её в профиле, выбор из групп с назначенными тестами.
  function openGroupChange(u) {
    var box = document.getElementById('chg-box');
    if (!box) return;
    box.innerHTML = '<div class="k-card"><p class="k-muted">…</p></div>';
    api('/api/exam/groups').then(function (j) {
      var gs = (j && j.groups) || [];
      if (!gs.length) { box.innerHTML = '<div class="k-card"><p class="k-muted" style="margin:0">' + esc(T.noOpen) + '</p></div>'; return; }
      box.innerHTML = '<div class="k-card"><label class="k-field"><span>' + esc(T.chgTitle) + '</span><select id="chg-sel">' +
        (u.group_id ? '' : '<option value="">' + esc(T.grpNone) + '</option>') +
        gs.map(function (g) { return '<option value="' + g.id + '"' + (String(g.id) === String(u.group_id) ? ' selected' : '') + '>' + esc(g.name) +
          (g.descr ? ' — ' + esc(g.descr) : '') + '</option>'; }).join('') + '</select><div class="k-hint">' + esc(T.chgHint) + '</div></label>' +
        '<button class="k-btn ghost" id="chg-no" type="button">' + esc(T.cancel) + '</button> <button class="k-btn" id="chg-ok" type="button">' + esc(T.save) + '</button>' +
        '<p class="k-msg" id="k-msg"></p></div>';
      document.getElementById('chg-no').onclick = function () { box.innerHTML = ''; };
      document.getElementById('chg-ok').onclick = function () {
        var v = document.getElementById('chg-sel').value;
        if (!v) return msg(T.e.group_required);
        this.disabled = true;
        api('/api/exam/me/group', { method: 'POST', body: { group_id: Number(v) } }).then(function (r) {
          if (!r.ok) { document.getElementById('chg-ok').disabled = false; return msg(errText(r.error)); }
          renderList();
        });
      };
    });
  }

  // ── Прохождение теста ───────────────────────────────────────────────
  function draftKey(slug) { return 'ragimoff_exam_draft_' + slug; }
  function openTest(slug) {
    app.innerHTML = '<p class="k-muted">…</p>';
    api('/api/exam/test/' + encodeURIComponent(slug)).then(function (j) {
      if (!j.ok) { state.view = 'list'; return render(); }
      var d = {}; try { d = JSON.parse(localStorage.getItem(draftKey(slug)) || '{}'); } catch (e) {}
      state.test = j; state.answers = d.answers || {}; state.started = d.started || Date.now(); state.view = 'test';
      window.scrollTo(0, 0); render();
    });
  }
  function saveDraft() {
    localStorage.setItem(draftKey(state.test.slug), JSON.stringify({ answers: state.answers, started: state.started }));
  }
  function isAnswered(q) { var a = state.answers[q.n]; return a != null && String(a).trim() !== ''; }
  function updateProgress() {
    var qs = state.test.questions, n = qs.filter(isAnswered).length;
    var p = document.getElementById('k-prog');
    if (p) p.innerHTML = esc(T.answered) + ': <b>' + n + '</b>' + T.of + qs.length + ' · ' + esc(T.left) + ': <b>' + (qs.length - n) + '</b><div class="k-bar"><i style="width:' + (100 * n / qs.length) + '%"></i></div>';
  }
  function renderTest() {
    var t = state.test, vis = t.vis || {};
    var html = '<a href="#" id="bk" class="k-muted">' + esc(T.toList) + '</a><p class="k-kicker" style="margin-top:18px">' + esc(t.subtitle || T.tests) +
      '</p><h1 class="k-title">' + esc(t.title || T.testN) + '</h1>' + (t.intro ? '<p class="k-intro">' + esc(t.intro) + '</p>' : '') +
      (vis.show_progress === false ? '' : '<div class="k-progress" id="k-prog"></div>') + '<form id="k-form" novalidate>';
    t.questions.forEach(function (q) {
      var a = state.answers[q.n] || '';
      var head = (vis.show_numbers === false ? '' : esc(T.q) + ' ' + q.n + T.of + t.questions.length) +
        (q.required === false ? (vis.show_numbers === false ? '' : ' · ') + esc(T.optional) : '');
      html += '<fieldset class="k-q" data-n="' + q.n + '"><legend>' + (head ? '<small>' + head + '</small>' : '') + '<span>' + esc(q.q) + '</span></legend>';
      if (q.options) {
        q.options.forEach(function (o, i) {
          var on = a === o.k;
          html += '<label class="k-opt' + (on ? ' on' : '') + '"><input type="radio" name="q' + q.n + '" value="' + esc(o.k) + '"' + (on ? ' checked' : '') +
            '><span class="l">' + 'ABCDEFGHIJ'.charAt(i) + '</span><span>' + esc(o.t) + '</span></label>';
        });
      } else if (q.type === 'longtext') {
        html += '<label class="k-field"><textarea name="q' + q.n + '" maxlength="6000">' + esc(a) + '</textarea></label>';
      } else {
        html += '<label class="k-field"><input type="text" name="q' + q.n + '" maxlength="500" value="' + esc(a) + '"></label>';
      }
      html += '</fieldset>';
    });
    html += '<button class="k-btn" id="send" type="submit">' + esc(T.send) + '</button><p class="k-msg" id="k-msg"></p></form>';
    app.innerHTML = html;
    updateProgress();
    document.getElementById('bk').onclick = function (e) { e.preventDefault(); state.view = 'list'; render(); };
    var form = document.getElementById('k-form');
    form.addEventListener('input', function (e) {
      var n = Number((e.target.name || '').slice(1));
      if (!n) return;
      state.answers[n] = e.target.value;
      if (e.target.type === 'radio') {
        [].forEach.call(form.querySelectorAll('input[name="' + e.target.name + '"]'), function (x) { x.closest('.k-opt').classList.toggle('on', x.checked); });
      }
      var fs = e.target.closest('.k-q'); if (fs) fs.classList.remove('bad');
      saveDraft(); updateProgress();
    });
    form.onsubmit = function (e) { e.preventDefault(); submitTest(); };
  }
  function submitTest() {
    var t = state.test, miss = t.questions.filter(function (q) { return q.required !== false && !isAnswered(q); });
    [].forEach.call(app.querySelectorAll('.k-q'), function (fs) { fs.classList.toggle('bad', miss.some(function (q) { return String(q.n) === fs.dataset.n; })); });
    if (miss.length) {
      msg(T.unanswered + miss.map(function (q) { return q.n; }).join(', '));
      var first = app.querySelector('.k-q.bad'); if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    var btn = document.getElementById('send'); btn.disabled = true; btn.textContent = T.sending; msg('');
    api('/api/exam/test/' + encodeURIComponent(t.slug) + '/submit', { method: 'POST',
      body: { answers: state.answers, elapsed: Math.round((Date.now() - state.started) / 1000) } }).then(function (j) {
      if (!j.ok) {
        btn.disabled = false; btn.textContent = T.send;
        return msg(j.error === 'required' ? T.unanswered + (j.missing || []).join(', ') : errText(j.error));
      }
      localStorage.removeItem(draftKey(t.slug));
      var res = '';
      if (j.total) res += '<p style="font-size:20px;margin:14px 0 4px"><b>' + esc(T.score) + j.score + ' / ' + j.total + '</b></p>';
      if (j.percent != null) res += '<p style="font-size:18px;margin:4px 0"><b>' + esc(T.result) + j.percent + '% — ' + esc(T.grade[j.grade] || '') + '</b></p>';
      if (j.review) {
        res += '<div class="k-review"><h3>' + esc(T.review) + '</h3>' + (j.review.length ? j.review.map(function (x) {
          return '<div class="k-rv"><div class="k-rq"><b>' + x.n + '.</b> ' + esc(x.q) + '</div><div class="k-ry">' + esc(T.yours) + esc(x.answer || '—') +
            '</div><div class="k-rr">' + esc(T.right) + esc(x.correct) + '</div></div>';
        }).join('') : '<p class="k-muted">' + esc(T.allRight) + '</p>') + '</div>';
      }
      app.innerHTML = '<div class="k-card k-done"><h2>' + esc(T.thanks) + '</h2><p class="k-muted">' + esc(T.sent) + '</p>' + res +
        '<p><button class="k-btn" id="bk2">' + esc(T.toList) + '</button></p></div>';
      document.getElementById('bk2').onclick = function () { state.view = 'list'; render(); };
      window.scrollTo(0, 0);
    });
  }

  function render() {
    [].forEach.call(document.querySelectorAll('.k-lang button'), function (b) { b.classList.toggle('on', b.dataset.lang === lang); });
    if (!token()) state.view = 'auth';
    else if (state.view === 'auth') state.view = 'list';
    if (state.view === 'auth') renderAuth();
    else if (state.view === 'test' && state.test) renderTest();
    else renderList();
  }
  document.documentElement.lang = lang;
  render();
})();
