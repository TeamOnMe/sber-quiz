/* СберТренажёр — логика квиза */
(function () {
  'use strict';

  var TOPICS = {
    all:       { label: 'Все темы',             emoji: '🎯' },
    bank:      { label: 'Банковские продукты',  emoji: '🏦' },
    analytics: { label: 'Аналитика и метрики',  emoji: '📊' },
    sql:       { label: 'SQL и данные',         emoji: '🗄️' },
    python:    { label: 'Python и AI',          emoji: '🐍' }
  };
  var QUIZ_LEN = 10;

  var QUESTIONS = Array.isArray(window.SBER_QUESTIONS) ? window.SBER_QUESTIONS : [];

  var session = null; // { topicKey, list, idx, correct, wrong: [] }

  function $(id) { return document.getElementById(id); }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function show(screenId) {
    ['scr-home', 'scr-quiz', 'scr-results'].forEach(function (id) {
      $(id).hidden = (id !== screenId);
    });
    window.scrollTo(0, 0);
  }

  /* ---------- Главная ---------- */

  function topicQuestions(key) {
    return key === 'all' ? QUESTIONS : QUESTIONS.filter(function (q) { return q.topic === key; });
  }

  function renderHome() {
    var box = $('topics');
    box.innerHTML = '';
    Object.keys(TOPICS).forEach(function (key) {
      var t = TOPICS[key];
      var n = topicQuestions(key).length;
      var btn = document.createElement('button');
      btn.className = 'topic-btn';
      btn.innerHTML = '<span class="t-emoji">' + t.emoji + '</span>' +
                      '<span>' + t.label + '</span>' +
                      '<span class="t-count">' + n + ' вопр.</span>';
      btn.addEventListener('click', function () { startQuiz(key); });
      box.appendChild(btn);
    });

    var note = $('bank-note');
    if (QUESTIONS.length === 0) {
      note.textContent = '⚠️ Не удалось загрузить вопросы. Обновите страницу.';
    } else {
      note.textContent = 'В банке ' + QUESTIONS.length + ' вопросов с разборами. Обновляется и дополняется.';
    }
    show('scr-home');
  }

  /* ---------- Квиз ---------- */

  function startQuiz(topicKey) {
    var pool = topicQuestions(topicKey);
    if (pool.length === 0) { renderHome(); return; }
    session = {
      topicKey: topicKey,
      list: shuffle(pool).slice(0, Math.min(QUIZ_LEN, pool.length)),
      idx: 0,
      correct: 0,
      wrong: []
    };
    show('scr-quiz');
    renderQuestion();
  }

  function renderQuestion() {
    var q = session.list[session.idx];
    $('q-topic').textContent = TOPICS[q.topic] ? TOPICS[q.topic].label : 'Вопрос';
    $('q-prog').textContent = 'Вопрос ' + (session.idx + 1) + ' из ' + session.list.length;
    $('q-text').textContent = q.q;

    var box = $('q-opts');
    box.innerHTML = '';
    q.options.forEach(function (text, i) {
      var b = document.createElement('button');
      b.className = 'opt';
      b.textContent = text;
      b.addEventListener('click', function () { answer(i); });
      box.appendChild(b);
    });

    $('q-expl').hidden = true;
    $('q-expl-text').textContent = q.expl;
    $('btn-next').hidden = true;
  }

  function answer(i) {
    var q = session.list[session.idx];
    var opts = $('q-opts').children;
    for (var k = 0; k < opts.length; k++) {
      opts[k].disabled = true;
      if (k === q.correct) opts[k].classList.add('correct');
      if (k === i && i !== q.correct) opts[k].classList.add('wrong');
    }

    if (i === q.correct) {
      session.correct++;
    } else {
      session.wrong.push(q);
    }

    $('q-expl').hidden = false;
    var next = $('btn-next');
    next.hidden = false;
    next.textContent = (session.idx + 1 >= session.list.length) ? 'Показать результат' : 'Дальше';
  }

  function next() {
    session.idx++;
    if (session.idx >= session.list.length) {
      renderResults();
    } else {
      renderQuestion();
      window.scrollTo(0, 0);
    }
  }

  /* ---------- Результаты ---------- */

  function renderResults() {
    var total = session.list.length;
    $('res-score').textContent = session.correct + ' из ' + total;

    var pct = session.correct / total;
    var msg = pct === 1 ? 'Идеально! Вопросы явно по силам 🎉'
            : pct >= 0.8 ? 'Отличный результат — почти готово 💪'
            : pct >= 0.5 ? 'Хорошая база. Разберите ошибки ниже 👇'
            : 'Есть над чем поработать. Начните с разборов ниже 📖';
    $('res-msg').textContent = msg;

    var rev = $('res-review');
    rev.innerHTML = '';
    if (session.wrong.length > 0) {
      var h = document.createElement('div');
      h.className = 'review-title';
      h.textContent = 'Разобрать ошибки (' + session.wrong.length + ')';
      rev.appendChild(h);

      session.wrong.forEach(function (q) {
        var item = document.createElement('div');
        item.className = 'review-item';
        var correctText = q.options[q.correct];
        item.innerHTML = '<div class="r-q"></div>' +
                         '<div class="r-a"></div>' +
                         '<div class="r-e"></div>';
        item.children[0].textContent = q.q;
        item.children[1].textContent = '✔ Правильный ответ: ' + correctText;
        item.children[2].textContent = q.expl;
        rev.appendChild(item);
      });
    }

    show('scr-results');
  }

  /* ---------- Инициализация ---------- */

  $('btn-next').addEventListener('click', next);
  $('btn-again').addEventListener('click', function () {
    startQuiz(session ? session.topicKey : 'all');
  });
  $('btn-home').addEventListener('click', renderHome);

  renderHome();
})();
