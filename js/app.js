// Екрани та події. Розмітка будується рядками; усе введене людиною проходить через esc().
(function () {
  'use strict';
  const C = window.Core, Store = window.Store, Sync = window.Sync, Sound = window.Sound;
  const root = document.getElementById('app'), toastBox = document.getElementById('toast');
  const USER_KEY = 'dmp:user', KNOWN_KEY = 'dmp:known';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)];

  let user = null, view = 'loading', arg = null, session = null, syncStatus = 'pending', recovery = false;
  let pending = null;      // уведений логін, щоб не зникав між екранами входу
  let authError = '', statKind = 'verb', search = '', preview = null, toastTimer = null, lastPlanDay = '';

  // ---------- малюнки ----------
  const box = '<rect class="b" x="33" y="45" width="54" height="36" rx="7"/>';
  const ball = (x, y) => `<circle class="ball" cx="${x}" cy="${y}" r="12"/>`;
  const PICS = {
    '?': box + '<circle class="q" cx="60" cy="24" r="12"/>',
    auf: box + ball(60, 30),
    'über': '<rect class="b" x="33" y="57" width="54" height="24" rx="7"/>' + ball(60, 20),
    unter: '<path class="b" d="M22 34H98M33 34V81M87 34V81"/>' + ball(60, 69),
    an: '<rect class="b" x="52" y="33" width="50" height="48" rx="7"/>' + ball(37, 69),
    aus: '<path class="b" d="M66 33H29V81H66"/>' + ball(88, 57),
    in: '<path class="b" d="M32 33V81H88V33"/>' + ball(60, 66),
    mit: '<circle class="b" cx="45" cy="57" r="14"/>' + ball(74, 57),
    bei: '<circle class="b" cx="42" cy="57" r="16"/>' + ball(82, 61),
    vor: '<rect class="b" x="40" y="29" width="54" height="42" rx="7"/>' + ball(50, 71),
    um: '<rect class="b" x="48" y="45" width="24" height="24" rx="5"/><path class="b" d="M84 77A34 34 0 1 1 93 50"/>' + ball(91, 57),
    zu: '<rect class="b" x="78" y="33" width="26" height="48" rx="6"/><path class="b" d="M42 57H64M56 48L65 57L56 66"/>' + ball(24, 57),
    nach: '<path class="b" d="M44 57H92M80 45L93 57L80 69"/>' + ball(26, 57),
    von: '<rect class="b" x="16" y="33" width="26" height="48" rx="6"/><path class="b" d="M52 57H72M64 48L73 57L64 66"/>' + ball(94, 57),
    'für': '<path class="b" d="M30 68V72Q30 81 39 81H81Q90 81 90 72V68"/>' + ball(60, 62),
    gegen: '<path class="b" d="M84 27V83M30 57H34"/>' + ball(68, 57)
  };
  const pic = (p, mini) => (PICS[p] ? `<svg class="pic${mini ? ' mini' : ''}" viewBox="0 0 120 90" aria-hidden="true">${PICS[p]}</svg>` : mini ? '<span class="pic mini"></span>' : '');
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const NAV = [
    ['today', 'Сьогодні', '<path d="M4 11l8-7 8 7v9H4z"/>'], ['verbs', 'Дієслова', '<path d="M5 6h14M5 12h14M5 18h9"/>'],
    ['stats', 'Статистика', '<path d="M5 20v-6M12 20V5M19 20v-9"/>'], ['profile', 'Профіль', '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>']
  ];
  const ICON = {
    cards: '<rect x="4" y="9" width="19" height="21" rx="4"/><path d="M11 4h15a4 4 0 0 1 4 4v16"/>',
    choice: '<circle cx="9" cy="17" r="6"/><circle class="f" cx="25" cy="17" r="7"/>',
    gaps: '<path d="M3 24h7M24 24h7M14 28h6M17 7v21M13 7h8"/>',
    ears: '<path d="M5 21v-4a12 12 0 0 1 24 0v4"/><rect x="4" y="19" width="6" height="10" rx="3"/><rect x="24" y="19" width="6" height="10" rx="3"/>',
    mistakes: '<path d="M28 17a11 11 0 1 1-3.500-8M26 3v7h-7"/>',
    words: '<path d="M5 6h24v17H16l-7 6v-6H5z"/><path d="M12 12h10M12 17h6"/>'
  };

  // ---------- дані ----------
  const customOf = kind => Object.entries(Store.state.custom).filter(([, e]) => e.kind === kind && !e.deleted)
    .sort((a, b) => (a[1].u < b[1].u ? -1 : 1)).map(([id, e]) => Object.assign({ id, custom: true }, e.data));
  // Власні записи стоять першими, тому й у чергу на вивчення потрапляють першими.
  const verbs = () => customOf('verb').concat(window.VERBS);
  const words = () => customOf('word').concat(window.WORDS);
  const progress = () => Store.state.progress;
  const settings = () => Store.state.settings;
  const missed = () => verbs().concat(words()).filter(i => progress()[i.id] && progress()[i.id].missed);
  const isVerb = i => !!i.verb;
  const verbPlan = () => C.verbPlan(verbs(), progress(), C.dayStr(), settings().newPerDay);
  const chosenWords = () => C.filterWords(words(), settings().wordLevels, settings().wordTopic);
  const wordPlan = () => C.wordPlan(words(), chosenWords(), progress(), C.dayStr(), settings().wordsPerDay);

  function plural(n, one, few, many) {
    const a = n % 10, b = n % 100;
    return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
  }
  const nWords = n => `${n} ${plural(n, 'слово', 'слова', 'слів')}`;

  // ---------- спільні шматки ----------
  const tag = v => `<span class="tag ${v.case.toLowerCase()}">${esc(v.prep)} ${v.case}</span>`;
  const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h4l5 4v-13l-5 4zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/></svg>';
  // Кнопки озвучення. Якщо вимовити нічим (власне слово, немає німецького голосу), кнопок немає.
  const say = (text, big) => (Sound.can(text) ? `<div class="say${big ? ' big' : ''}" lang="uk"><button type="button" data-act="say" data-t="${esc(text)}" aria-label="Послухати">${SPEAKER}</button><button type="button" data-act="say" data-slow="1" data-t="${esc(text)}">Повільніше</button></div>` : '');
  const example = (e, kase, small) => `<div class="ex${kase === 'Dat' ? ' d' : ''}${small ? ' s' : ''}" lang="de">${esc(e.de).replace(/\[([^\]]+)\]/g, '<mark>$1</mark>')}${e.uk ? `<span lang="uk">${esc(e.uk)}</span>` : ''}${say(C.plain(e.de))}</div>`;
  function verbSlab(v) {
    const m = v.verb.match(/^sich\s+(.+)$/i), w = m ? m[1] : v.verb;
    return `<div class="verb${w.length > 13 ? ' long' : ''}" lang="de">${m ? '<small>sich</small>' : ''}${esc(w)}</div>`;
  }
  const joint = (v, open) => `<div class="joint">${verbSlab(v)}${open
    ? `<div class="piece" lang="de">${esc(v.prep)}<small>${v.case}</small></div>` : '<div class="piece empty">?</div>'}</div>`;
  const nav = on => `<nav class="nav" aria-label="Розділи">${NAV.map(([id, t, d]) =>
    `<button data-act="go" data-to="${id}"${id === on ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>${t}</button>`).join('')}</nav>`;
  const field = (label, name, value, extra = '') => `<label>${label}<input name="${name}" value="${esc(value)}" ${extra}></label>`;
  const select = (label, name, value, list) => `<label>${label}<select name="${name}">${list.map(([v, t]) => `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  const errorBox = m => `<div class="error" role="alert">${esc(m || '')}</div>`;

  function toast(m) {
    toastBox.textContent = m; clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastBox.textContent = ''; }, 4000);
  }

  // ---------- екрани входу ----------
  const authScreen = (kase, picture, title, body) =>
    `<div class="stage ${kase}">${pic(picture)}<h1 tabindex="-1">${title}</h1></div><div class="sheet">${body}</div>`;
  const loginField = v => field('Логін', 'login', v || '', 'type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="254" required');
  const passField = (label, mode) => field(label, 'password', '', `type="password" autocomplete="${mode}" minlength="${mode === 'new-password' ? 8 : 1}" required`);

  const SCREENS = {
    loading: () => '<div class="sheet full"><p class="muted">Завантаження…</p></div>',

    setup: () => authScreen('', '?', 'Залишилося під’єднати Supabase', `
      ${arg === 'secret' ? errorBox('У js/config.js вставлено секретний ключ. Негайно приберіть його, створіть у Supabase новий секретний ключ, а сюди вставте публічний: sb_publishable_…')
        : arg === 'bad' ? errorBox('Перевірте адресу та ключ у js/config.js: ключ має починатися з sb_publishable_, адреса – з https://.') : ''}
      <p class="lead">Реєстрація і завдання запрацюють, щойно у файлі <b>js/config.js</b> з’являться адреса проєкту та публічний ключ.</p>
      <p class="gap">Кроки описано в README.md, розділ «Налаштування Supabase».</p>`),

    signup: () => authScreen('dat', 'mit', 'Вивчіть, який прийменник іде з дієсловом', `
      <form data-form="signup">${loginField(pending && pending.login)}${passField('Пароль', 'new-password')}<p class="muted small" style="margin-top:6px">Щонайменше 8 символів. Збережіть пароль: відновити його листом не можна.</p>${errorBox(authError)}
      <button class="btn gap">Створити акаунт</button></form><button class="btn link" data-act="go" data-to="login">Уже маю акаунт</button>`),

    login: () => authScreen('akk', 'auf', 'З поверненням', `
      <form data-form="login">${loginField(pending && pending.login)}${passField('Пароль', 'current-password')}
      <button type="button" class="btn link left" data-act="go" data-to="forgot">Забули пароль?</button>${errorBox(authError)}
      <button class="btn">Увійти</button></form><button class="btn link" data-act="go" data-to="signup">Створити акаунт</button>`),

    forgot: () => authScreen('', 'zu', 'Забули пароль?', `
      <p class="lead">Новий пароль може задати лише власник тренажера.</p><p class="gap">Напишіть людині, яка дала вам посилання, і назвіть свій логін. Прогрес збережеться.</p>
      <button class="btn push" data-act="go" data-to="login">Назад до входу</button>`),

    newpass: () => authScreen('dat', 'in', 'Задайте новий пароль', `
      <form data-form="newpass"><input type="text" autocomplete="username" value="${esc(user && C.loginName(user.email))}" hidden>${passField('Новий пароль', 'new-password')}<p class="muted small" style="margin-top:6px">Щонайменше 8 символів</p>${errorBox(authError)}<button class="btn gap">Зберегти пароль</button></form>
      ${recovery ? '' : '<button class="btn link" data-act="go" data-to="profile">Скасувати</button>'}`),

    // ---------- головні ----------
    today() {
      const p = verbPlan(), n = p.due.length + p.fresh.length, w = wordPlan(), wn = w.due.length + w.fresh.length, bad = missed().length;
      return `<div class="stage"><h1 tabindex="-1" style="margin-top:14px">Сьогодні<br>${n ? nWords(n) : 'все готово'}</h1>
        ${n ? `${balls(p)}<button class="btn" data-act="train" data-mode="mix">Почати тренування</button>`
          : '<p class="lead" style="margin:14px 0 20px">Нові дієслова з’являться завтра. Можна потренуватися ще, коробки від цього не зміняться.</p><button class="btn" data-act="train" data-mode="mix">Потренуватися ще</button>'}</div>
        <div class="sheet hasnav"><div class="modes">
        ${[['cards', 'Картки'], ['choice', 'Вибір'], ['gaps', 'Пропуски'], ['ears', 'На слух'], ['mistakes', `Мої помилки: ${bad}`]].map(([m, t]) =>
          `<button class="mode${m === 'mistakes' ? ' wide' : ''}" data-act="train" data-mode="${m}"><svg viewBox="0 0 34 34" aria-hidden="true">${ICON[m]}</svg>${t}</button>`).join('')}
        <button class="mode wide" data-act="go" data-to="words"><svg viewBox="0 0 34 34" aria-hidden="true">${ICON.words}</svg><div>Нові слова<span>Квіз B1–B2, ${wn ? `${wn} на сьогодні` : 'на сьогодні все'}</span></div></button>
        </div></div>${nav('today')}`;
    },

    words() {
      const s = settings(), p = wordPlan(), n = p.due.length + p.fresh.length, all = words(), pr = progress();
      const row = (id, name) => {
        const list = C.filterWords(all, s.wordLevels, id), started = list.filter(w => pr[w.id]).length;
        return `<li><button class="rowbtn" data-act="topic" data-topic="${id}" aria-pressed="${s.wordTopic === id}"><span>${esc(name)}</span><span class="muted">${started} з ${list.length}</span></button></li>`;
      };
      return `<div class="stage"><h1 tabindex="-1" style="margin-top:14px">Нові слова</h1><p style="margin-top:6px">${n ? `${nWords(n)} на сьогодні` : 'На сьогодні все. Можна потренуватися ще.'}</p>
        ${n ? balls(p) : '<div style="height:20px"></div>'}<button class="btn" data-act="train" data-mode="quiz">${n ? 'Почати квіз' : 'Потренуватися ще'}</button><button class="btn soft" data-act="train" data-mode="quizears">Квіз на слух</button></div>
        <div class="sheet hasnav"><div class="opts c" style="margin-top:0">${['B1', 'B2'].map(l => `<button class="opt" data-act="level" data-level="${l}" aria-pressed="${s.wordLevels.includes(l)}">${l}</button>`).join('')}</div>
        <ul class="rows pick">${row('all', 'Усі теми')}${Object.entries(window.WORD_TOPICS).map(([id, t]) => row(id, t)).join('')}${customOf('word').length ? row('mine', 'Мої слова') : ''}</ul>
        <div class="two gap"><button class="btn quiet" data-act="go" data-to="wordform">Додати слово</button><button class="btn quiet" data-act="go" data-to="bulk">Додати списком</button></div>
        <button class="btn link" data-act="go" data-to="wordlist">Переглянути всі слова</button></div>${nav('today')}`;
    },

    verbs() {
      return `<div class="sheet full hasnav"><h1 tabindex="-1">Дієслова</h1><label>Пошук<input data-search type="search" value="${esc(search)}" placeholder="Дієслово або переклад"></label>
        <div id="list">${verbList()}</div><button class="btn quiet gap" data-act="go" data-to="verbform">Додати дієслово</button></div>${nav('verbs')}`;
    },
    wordlist() {
      return `<div class="sheet full hasnav"><h1 tabindex="-1">Усі слова</h1><label>Пошук<input data-search type="search" value="${esc(search)}" placeholder="Слово або переклад"></label>
        <div id="list">${wordList()}</div><button class="btn quiet gap" data-act="go" data-to="words">Назад до розділу</button></div>${nav('today')}`;
    },

    stats() {
      const items = statKind === 'verb' ? verbs() : words(), s = C.stats(items, progress());
      const p = statKind === 'verb' ? verbPlan() : wordPlan(), left = p.due.length + p.fresh.length;
      const per = Math.max(1, Math.ceil(Math.max(...s.boxes) / 15));
      return `<div class="stage"><h1 tabindex="-1" style="margin-top:14px">Вивчено ${s.learned} з ${s.total}</h1><p style="margin-top:6px">На сьогодні ${left ? `залишилося ${left}` : 'все готово'}</p>
        <div class="boxes">${s.boxes.map((n, i) => `<div><b>${n}</b><p aria-hidden="true">${'<i></i>'.repeat(Math.ceil(n / per))}</p>${C.INTERVALS[i]} ${plural(C.INTERVALS[i], 'день', 'дні', 'днів')}</div>`).join('')}</div>
        ${per > 1 ? `<p class="small gap">Одна кулька – до ${per} слів</p>` : ''}</div>
        <div class="sheet hasnav"><div class="opts c" style="margin-top:0">${[['verb', 'Дієслова'], ['word', 'Нові слова']].map(([k, t]) => `<button class="opt" data-act="statkind" data-kind="${k}" aria-pressed="${statKind === k}">${t}</button>`).join('')}</div>
        <h2 style="margin-top:4px">Найважчі</h2>${s.hardest.length ? `<ul class="rows">${s.hardest.map(i => {
          const n = progress()[i.id].wrong;
          return `<li><div><b lang="de">${esc(i.verb || i.word)}</b><span class="muted small">${n} ${plural(n, 'помилка', 'помилки', 'помилок')}</span></div>${isVerb(i) ? tag(i) : `<span class="muted">${esc(i.translation)}</span>`}</li>`;
        }).join('')}</ul>` : '<p class="muted">Поки що помилок немає. Тут з’являться слова, які даються найважче.</p>'}</div>${nav('stats')}`;
    },

    profile() {
      const s = settings();
      return `<div class="stage"><h1 tabindex="-1" style="margin-top:14px">Профіль</h1><p style="margin-top:6px">${esc(C.loginName(user.email))}</p><p class="small gap" id="sync" role="status">${statusText()}</p></div>
        <div class="sheet hasnav"><ul class="rows">
        <li><label for="npd" style="margin:0;font-size:16px;font-weight:400">Нових дієслів на день</label><input id="npd" class="num" type="number" inputmode="numeric" min="0" max="100" data-set="newPerDay" value="${s.newPerDay}"></li>
        <li><label for="wpd" style="margin:0;font-size:16px;font-weight:400">Слів у квізі на день</label><input id="wpd" class="num" type="number" inputmode="numeric" min="0" max="100" data-set="wordsPerDay" value="${s.wordsPerDay}"></li></ul>
        ${select('Тема', 'theme', s.theme, [['system', 'Як у системі'], ['light', 'Світла'], ['dark', 'Темна']]).replace('<select', '<select data-set="theme"')}
        <h2>Прогрес у файлі</h2><div class="two"><button class="btn quiet" data-act="export">Зберегти</button><button class="btn quiet" data-act="import">Відновити</button></div><input type="file" id="file" accept=".json,application/json" hidden>
        <p class="muted small gap">Записи з файлу замінять поточні. Те, чого у файлі немає, залишиться.</p>
        ${Sound.canSave() ? `<h2>Озвучення без інтернету</h2><p class="muted small" id="audiostate" role="status">Прослухане зберігається саме. Можна завантажити все одразу: ${String(window.AUDIO.mb).replace('.', ',')} МБ.</p><button class="btn quiet gap" style="margin-bottom:24px" data-act="saveaudio">Завантажити все</button>` : ''}
        <button class="btn quiet push" data-act="syncnow">Синхронізувати зараз</button><button class="btn quiet gap" data-act="go" data-to="newpass">Змінити пароль</button><button class="btn link" data-act="signout">Вийти</button></div>${nav('profile')}`;
    },

    // ---------- форми ----------
    verbform() {
      const v = arg ? verbs().find(x => x.id === arg) || {} : {}, e = v.examples || [];
      const ex = i => e[i] || { de: '', uk: '' };
      return `<div class="sheet full"><h1 tabindex="-1">${v.id ? 'Змінити дієслово' : 'Нове дієслово'}</h1><form data-form="verb" novalidate>
        ${field('Дієслово', 'verb', v.verb, 'lang="de" autocapitalize="none" placeholder="sich gewöhnen"')}
        <div class="two">${field('Прийменник', 'prep', v.prep, 'lang="de" autocapitalize="none" placeholder="an"')}${select('Відмінок', 'case', v.case || 'Akk', [['Akk', 'Akkusativ'], ['Dat', 'Dativ']])}</div>
        <div class="two">${field('Переклад', 'translation', v.translation, 'placeholder="звикати до"')}${select('Рівень', 'level', v.level || 'B1', [['B1', 'B1'], ['B2', 'B2']])}</div>
        <h2>Приклади</h2><p class="muted small">Необов’язково. Прийменник і артикль можна взяти у [дужки], вони будуть виділені.</p>
        ${field('Приклад 1', 'de0', ex(0).de, 'lang="de"')}${field('Переклад прикладу 1', 'uk0', ex(0).uk)}${field('Приклад 2', 'de1', ex(1).de, 'lang="de"')}${field('Переклад прикладу 2', 'uk1', ex(1).uk)}
        <h2>Речення з пропуском</h2><p class="muted small">Необов’язково. Замість прийменника й артикля поставте ___</p>
        ${field('Речення', 'gap', v.gap, 'lang="de" placeholder="Ich gewöhne mich ___ Klima."')}${field('Переклад речення', 'gapUk', v.gapUk)}${field('Правильна відповідь', 'answer', v.answer, 'lang="de" autocapitalize="none" placeholder="an das"')}
        ${errorBox()}<button class="btn gap">Зберегти дієслово</button><button type="button" class="btn link" data-act="go" data-to="verbs">Скасувати</button></form></div>`;
    },
    wordform() {
      const w = arg ? words().find(x => x.id === arg) || {} : {}, e = w.example || {};
      return `<div class="sheet full"><h1 tabindex="-1">${w.id ? 'Змінити слово' : 'Нове слово'}</h1><form data-form="word" novalidate>
        ${field('Слово німецькою', 'word', w.word, 'lang="de" autocapitalize="none" placeholder="die Erfahrung"')}<p class="muted small" style="margin-top:6px">Іменник пишіть з артиклем.</p>${field('Переклад', 'translation', w.translation, 'placeholder="досвід"')}
        <h2>Необов’язково</h2><div class="two">${select('Рівень', 'level', w.level || '', [['', 'Не вказано'], ['B1', 'B1'], ['B2', 'B2']])}${select('Тема', 'topic', w.topic || '', [['', 'Мої слова']].concat(Object.entries(window.WORD_TOPICS)))}</div>
        ${field('Множина', 'plural', w.plural, 'lang="de" placeholder="die Erfahrungen"')}${field('Приклад', 'de', e.de, 'lang="de"')}${field('Переклад прикладу', 'uk', e.uk)}
        ${errorBox()}<button class="btn gap">Зберегти слово</button><button type="button" class="btn link" data-act="go" data-to="words">Скасувати</button></form></div>`;
    },
    bulk() {
      const good = preview ? preview.filter(r => !r.error).length : 0;
      return `<div class="sheet full"><h1 tabindex="-1">Додати списком</h1><p class="gap">Одне слово в рядку: слово; переклад; рівень. Рівень можна не писати.</p>
        <form data-form="bulk"><label>Список слів<textarea name="list" lang="de" placeholder="die Erfahrung; досвід; B1&#10;beeinflussen; впливати на; B2">${esc(arg || '')}</textarea></label><button class="btn quiet gap">Перевірити список</button></form>
        ${preview ? `<h2>Розпізнано ${good} з ${preview.length}</h2><ul class="preview">${preview.map(r => `<li>${r.error ? `${esc(r.line)}<span class="err">${esc(r.error)}</span>` : `<b lang="de">${esc(r.value.word)}</b>: ${esc(r.value.translation)}${r.value.level ? `, ${r.value.level}` : ''}`}</li>`).join('')}</ul>
        ${good ? `<button class="btn" data-act="savebulk">Додати ${nWords(good)}</button>` : ''}` : ''}<button class="btn link" data-act="go" data-to="words">Назад</button></div>`;
    },

    train: () => trainScreen(),
    done() {
      const n = session.total, r = session.right;
      return `<div class="stage"><h1 tabindex="-1" style="margin-top:14px">Готово</h1><p class="lead" style="margin:8px 0 14px">${r} з ${n} правильно з першого разу</p>
        <div class="balls${n > 24 ? ' many' : ''}" aria-hidden="true">${'<i></i>'.repeat(r)}${'<i class="n"></i>'.repeat(n - r)}</div></div>
        <div class="sheet">${session.failed.length ? `<h2 style="margin-top:0">Варто повторити</h2><ul class="rows">${session.failed.map(i => `<li><div><b lang="de">${esc(i.verb || i.word)}</b><span class="muted small">${esc(i.translation)}</span></div>${isVerb(i) ? tag(i) : ''}</li>`).join('')}</ul>` : '<p class="lead">Жодної помилки.</p>'}
        <button class="btn push" data-act="go" data-to="${isQuiz(session.mode) ? 'words' : 'today'}">Завершити</button>${session.failed.length && session.mode !== 'mistakes' ? '<button class="btn quiet" data-act="train" data-mode="mistakes">Повторити помилки</button>' : ''}</div>`;
    },
    nomistakes: () => `<div class="stage">${pic('?')}<h1 tabindex="-1">Помилок немає</h1></div><div class="sheet hasnav"><p class="lead">Коли ви помилитеся, слово з’явиться тут і чекатиме на повторення.</p><button class="btn push" data-act="go" data-to="today">Назад</button></div>${nav('today')}`
  };

  function balls(p) {
    const n = p.due.length + p.fresh.length;
    return `${n <= 60 ? `<div class="balls${n > 24 ? ' many' : ''}" aria-hidden="true">${'<i></i>'.repeat(p.due.length)}${'<i class="n"></i>'.repeat(p.fresh.length)}</div>` : '<div style="height:14px"></div>'}
      <div class="key"><span><i></i>${p.due.length} повторити</span><span><i class="n"></i>${p.fresh.length} ${plural(p.fresh.length, 'нове', 'нові', 'нових')}</span></div>`;
  }
  const own = (kind, i) => (i.custom ? `<div class="two"><button class="btn quiet" data-act="edit" data-kind="${kind}" data-id="${esc(i.id)}">Змінити</button><button class="btn quiet" data-act="delete" data-kind="${kind}" data-id="${esc(i.id)}">Видалити</button></div>` : '');
  const found = (...f) => !search.trim() || f.some(x => String(x).toLowerCase().includes(search.trim().toLowerCase()));

  function verbList() {
    const all = verbs(), list = all.filter(v => found(v.verb, v.translation, `${v.verb} ${v.prep}`));
    const count = {}; all.forEach(v => { count[v.verb] = (count[v.verb] || 0) + 1; });
    const row = v => `<details><summary>${pic(v.prep, true)}<div><b lang="de">${esc(v.verb)}</b><span class="muted small">${esc(v.translation)}</span></div>${tag(v)}</summary>
      <div class="in">${say(v.verb)}${v.examples.map(e => example(e, v.case, true)).join('')}<p class="muted small">Рівень ${v.level}. ${esc(C.explainCase(v))}${v.note ? ' ' + esc(v.note) : ''}</p>${own('verb', v)}</div></details>`;
    const group = (t, l) => (l.length ? `<h2>${t}</h2>${l.map(row).join('')}` : '');
    const mine = list.filter(v => v.custom), twins = list.filter(v => !v.custom && count[v.verb] > 1).sort((a, b) => a.verb.localeCompare(b.verb, 'de'));
    return group('Різні прийменники', twins) + group('Мої дієслова', mine) + group('Один прийменник', list.filter(v => !v.custom && count[v.verb] === 1)) || '<p class="muted gap">Нічого не знайдено. Спробуйте інше слово або додайте власне.</p>';
  }
  function wordList() {
    const list = words().filter(w => found(w.word, w.translation));
    return list.map(w => `<details><summary><div><b lang="de">${esc(w.word)}</b><span class="muted small">${esc(w.translation)}</span></div><span class="muted small">${w.level || ''}</span></summary>
      <div class="in">${say(w.word)}${w.example && w.example.de ? example(w.example, '', true) : ''}${w.plural ? `<p class="muted small">Множина: ${esc(w.plural)}</p>` : ''}${own('word', w)}</div></details>`).join('') || '<p class="muted gap">Нічого не знайдено. Спробуйте інше слово або додайте власне.</p>';
  }
  const statusText = () => ({
    synced: 'Усі зміни синхронізовано', syncing: 'Синхронізація…', pending: 'Є зміни, які ще не надіслано',
    offline: 'Без інтернету. Зміни збережено тут, вони синхронізуються пізніше',
    notables: 'У Supabase немає таблиць або доступу до них. Виконайте supabase/schema.sql',
    error: 'Не вдалося синхронізувати. Зміни збережено на цьому пристрої'
  }[syncStatus]);

  // ---------- тренування ----------
  const isQuiz = mode => mode === 'quiz' || mode === 'quizears';
  const heard = v => C.sentences(v).filter(s => Sound.can(s.text));
  function startTraining(mode) {
    const pr = progress(), usable = i => (mode === 'ears' ? heard(i).length > 0 : mode !== 'quizears' || Sound.can(i.word));
    let items, practice = false;
    if (mode === 'mistakes') items = missed();
    else {
      const quiz = isQuiz(mode), p = quiz ? wordPlan() : verbPlan();
      items = p.due.concat(p.fresh).filter(usable);
      if (!items.length) {   // денну порцію зроблено: 10 найслабших із уже початих
        practice = true;
        const pool = quiz ? chosenWords() : verbs(), begun = pool.filter(i => pr[i.id] && usable(i));
        items = C.shuffle(begun).sort((a, b) => pr[a.id].box - pr[b.id].box).slice(0, 10);
      }
    }
    if (!items.length) {
      if (mode === 'mistakes') return go('nomistakes');
      return toast(isQuiz(mode) ? 'Для цього вибору слів немає. Змініть рівень, тему або денну кількість.' : 'Ще немає початих слів. Збільште кількість нових слів у профілі.');
    }
    session = { mode, practice, queue: items.map(i => i.id), i: 0, total: items.length, right: 0, failed: [], task: null };
    nextTask(); go('train');
  }
  const findItem = id => verbs().find(v => v.id === id) || words().find(w => w.id === id);

  function nextTask() {
    const s = session;
    let item;
    while (s.i < s.queue.length && !(item = findItem(s.queue[s.i]))) s.i++;   // слово могли видалити на іншому пристрої
    if (!item) { s.task = null; return; }
    const p = progress()[item.id];
    let type = { cards: 'card', choice: 'choice', gaps: 'gap', ears: 'ears', quiz: 'quiz', quizears: 'quiz' }[s.mode];
    if (!type) type = !isVerb(item) ? 'quiz' : s.mode === 'mistakes' ? 'choice' : !p ? 'card' : p.box <= 2 ? 'choice' : 'gap';
    if (type === 'gap' && !item.gap) type = 'choice';
    if (type === 'ears' && !heard(item).length) type = item.gap ? 'gap' : 'choice';   // запис щойно змінили
    const t = { item, type, done: false, ok: null, pick: {} };
    if (type === 'gap') t.sent = C.sentences(item)[0];
    if (type === 'ears') { t.sent = C.shuffle(heard(item))[0]; t.say = t.sent.text; }
    if (type === 'choice') t.preps = C.prepOptions(item, verbs());
    if (type === 'quiz') {
      if (s.mode === 'quizears' && Sound.can(item.word)) t.say = item.word;
      t.reverse = !t.say && !!p && Math.random() < 0.5;
      t.options = C.wordOptions(item, words(), t.reverse ? 'word' : 'translation');
    }
    s.task = t;
  }
  function record(ok) {
    const t = session.task, id = t.item.id;
    t.done = true; t.ok = ok;
    const again = session.queue.indexOf(id) < session.i;
    Store.setProgress(id, C.answer(progress()[id], ok, C.dayStr(), session.mode === 'mistakes' && !again));
    if (!again) { if (ok) session.right++; else { session.failed.push(t.item); session.queue.push(id); } }
    syncStatus = 'pending'; Sync.schedule();
  }
  function advance() {
    session.i++; nextTask();
    if (!session.task) { view = 'done'; }
    render(true);
  }

  function trainScreen() {
    const s = session, t = s.task, v = t.item, open = t.done || t.type === 'card' && t.shown;
    const head = `<div class="top"><button class="close" data-act="go" data-to="${isQuiz(s.mode) ? 'words' : 'today'}" aria-label="Завершити тренування">${X}</button><div class="bar"><i style="width:${Math.round(100 * (s.i + (t.done ? 1 : 0)) / s.queue.length)}%"></i></div>${s.i + 1} з ${s.queue.length}</div>`;
    const kase = open && t.type !== 'quiz' ? ` go ${v.case.toLowerCase()}` : '';
    const next = '<button class="btn push" data-act="next">Далі</button>';
    const good = '<b>Правильно</b>';

    if (t.type === 'quiz') {
      const right = t.reverse ? v.word : v.translation;
      if (t.say && !t.done) {
        return `<div class="stage">${head}<h1 tabindex="-1" class="ask">Що ви чуєте?</h1>${say(t.say, true)}</div>
          <div class="sheet"><div class="ans" lang="uk">${t.options.map((o, i) => `<button class="opt" data-act="quiz" data-i="${i}">${esc(o)}</button>`).join('')}</div></div>`;
      }
      return `<div class="stage">${head}<p style="margin-top:44px">${t.reverse ? 'Як це німецькою?' : 'Що це означає?'}</p><h1 tabindex="-1" style="margin:6px 0 ${t.reverse && !t.done ? 26 : 10}px" lang="${t.reverse ? 'uk' : 'de'}">${esc(t.reverse ? v.translation : v.word)}</h1>${!t.reverse || t.done ? say(v.word) : ''}</div>
        <div class="sheet"><div class="ans" lang="${t.reverse ? 'de' : 'uk'}">${t.options.map((o, i) => `<button class="opt${t.done ? (o === right ? ' right' : o === t.pick.o ? ' wrong' : '') : ''}" data-act="quiz" data-i="${i}"${t.done ? ' disabled' : ''}>${esc(o)}</button>`).join('')}</div>
        ${t.done ? `<div class="note ${t.ok ? 'ok' : 'bad'}" role="status">${t.ok ? good : `<b>Правильна відповідь: ${esc(right)}</b><p>${esc(v.word)} – ${esc(v.translation)}.${wrongMeaning(t)}</p>`}</div>${v.example && v.example.de ? example(v.example, '') : ''}${v.plural ? `<p class="muted small">Множина: ${esc(v.plural)}</p>` : ''}${next}` : ''}</div>`;
    }

    const note = v.note ? ' ' + v.note : '';
    if (t.type === 'gap' || t.type === 'ears') {
      const ears = t.type === 'ears', { a, b, answer, uk } = t.sent, about = t.sent.gap ? v : Object.assign({}, v, { hint: '' });   // іменник-підказка стосується лише речення з пропуском
      const input = n => `<input name="${n}" lang="de" aria-label="${n === 'p' ? 'Прийменник' : 'Артикль'}" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(t.pick[n] || '')}"${t.done ? ' readonly' : ''}>`;
      const full = `${esc(a)}<mark>${esc(answer)}</mark>${esc(b)}`;
      return `<form data-form="gap" style="display:contents"><div class="stage${kase}">${head}${ears && !t.done ? `<h1 tabindex="-1" class="ask">Що ви чуєте?</h1>${say(t.say, true)}` : pic(open ? v.prep : '?')}<p class="sentence${ears && !t.done && !t.text ? ' mid' : ''}" lang="de">${ears && !open && !t.text ? `… ${input('p')} ${input('a')} …` : `${esc(a)}${input('p')} ${input('a')}${esc(b)}`}</p></div>
        <div class="sheet">${ears && !t.done ? `<p class="lead">Впишіть прийменник і артикль.</p><p class="muted small" style="margin:8px 0">Артикля може не бути. Злиту форму, наприклад am або zum, впишіть у перше поле.</p>${t.text ? '' : '<button type="button" class="btn link left" data-act="showtext">Показати речення</button>'}${errorBox()}<button class="btn push">Перевірити</button></div></form>` : `<p class="lead">${esc(uk)}</p><p class="muted" style="margin:8px 0 18px"><span lang="de">${esc(v.verb)}</span>: ${esc(v.translation)}${about.hint ? `<br>Поставте в потрібну форму: <b lang="de">${esc(v.hint)}</b>${v.gender === 'pl' ? ' (множина)' : ''}` : ''}</p>
        ${t.done ? `<div class="note ${t.ok ? 'ok' : 'bad'}" role="status">${t.ok ? `${good}<p>${esc(C.explainGap(about))}</p>` : `<b>Правильна відповідь: ${esc(answer)}</b><p>${esc(C.explainGap(about, t.pick.all) + note)}</p>`}</div><div class="ex${v.case === 'Dat' ? ' d' : ''}" lang="de">${full}${say(t.sent.text)}</div>${next}`
          : `<p class="muted small">Злиту форму, наприклад am або zum, впишіть у перше поле.</p>${errorBox()}<button class="btn push">Перевірити</button>`}</div></form>`}`;
    }

    const stage = `<div class="stage${kase}">${head}${pic(open ? v.prep : '?')}<h1 tabindex="-1" class="sr">${esc(v.verb)}</h1>${joint(v, open)}<p class="mean">${esc(v.translation)}</p>${say(v.verb)}</div>`;
    if (t.type === 'card') {
      return `${stage}<div class="sheet">${open ? `${v.examples.map(e => example(e, v.case)).join('')}<p class="muted">${esc(C.explainCase(v) + note)}</p><div class="two push"><button class="btn quiet" data-act="know" data-ok="">Не знаю</button><button class="btn" data-act="know" data-ok="1">Знаю</button></div>`
        : '<p class="muted">Пригадайте прийменник і відмінок.</p><button class="btn push" data-act="show">Показати відповідь</button>'}</div>`;
    }
    const opt = (k, val, label) => {
      const right = val === (k === 'p' ? v.prep : v.case), mine = t.pick[k] === val;
      return `<button class="opt${t.done ? (right ? ' right' : mine ? ' wrong' : '') : ''}" data-act="pick" data-k="${k}" data-v="${esc(val)}" aria-pressed="${!t.done && mine}"${t.done ? ' disabled' : ''}>${esc(label)}</button>`;
    };
    return `${stage}<div class="sheet"><p class="small muted">Прийменник</p><div class="opts" lang="de">${t.preps.map(p => opt('p', p, p)).join('')}</div>
      <p class="small muted">Відмінок</p><div class="opts c" lang="de">${opt('c', 'Akk', 'Akkusativ')}${opt('c', 'Dat', 'Dativ')}</div>
      ${t.done ? `<div class="note ${t.ok ? 'ok' : 'bad'}" role="status">${t.ok ? good : `<b>Правильна відповідь: ${esc(v.prep)} + ${C.CASES[v.case]}</b><p>${esc(C.explainCase(v) + note)}</p>`}</div>${v.examples[0] ? example(v.examples[0], v.case) : ''}${next}`
        : `<button class="btn push" data-act="check"${t.pick.p && t.pick.c ? '' : ' disabled'}>Перевірити</button>`}</div>`;
  }
  // Пояснення, що насправді означає вибраний хибний варіант.
  function wrongMeaning(t) {
    const key = t.reverse ? 'word' : 'translation', w = words().find(x => x[key] === t.pick.o);
    return w ? ` А ${esc(w.word)} – ${esc(w.translation)}.` : '';
  }

  // ---------- перемикання екранів ----------
  const PUBLIC = ['signup', 'login', 'forgot', 'newpass', 'setup', 'loading'];
  function go(to, param = null, push = true) {
    if (!user && !PUBLIC.includes(to)) to = 'signup';   // без входу завдання закриті
    if ((to === 'train' || to === 'done') && !session) to = 'today';
    if (to !== view) { authError = ''; search = ''; }
    if (to !== 'bulk') preview = null;
    if (push && to !== view) history.pushState({ to, param }, '');
    view = to; arg = param; render(true);
  }
  function render(top) {
    if (user && view !== 'train') lastPlanDay = C.dayStr();
    if (user && view === 'train' && !session.task) view = 'done';
    root.innerHTML = SCREENS[view]();
    if (top) {
      scrollTo(0, 0);
      const f = view === 'train' ? $('input:not([readonly])') || $('h1') : $('h1');
      if (f) f.focus({ preventScroll: true });
      const t = view === 'train' && session.task;
      if (t && t.say && !t.done) Sound.play(t.say); else Sound.stop();
    }
  }
  // Після відповіді малюємо на місці й ставимо фокус на головну кнопку.
  function reveal() {
    render(false);
    const b = $('[data-act=next], [data-act=know][data-ok="1"]');
    if (b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' }); }
  }

  // ---------- дії ----------
  const ACTIONS = {
    go: d => go(d.to),
    train: d => startTraining(d.mode),
    show() { session.task.shown = true; reveal(); },
    know(d) { record(!!d.ok); advance(); },
    pick(d) {
      session.task.pick[d.k] = d.v; render(false);
      $(`[data-k="${d.k}"][data-v="${CSS.escape(d.v)}"]`).focus({ preventScroll: true });
    },
    check() { const t = session.task; record(t.pick.p === t.item.prep && t.pick.c === t.item.case); reveal(); },
    quiz(d) { const t = session.task; t.pick.o = t.options[d.i]; record(t.pick.o === (t.reverse ? t.item.word : t.item.translation)); reveal(); },
    say: d => Sound.play(d.t, !!d.slow),
    showtext() {
      const t = session.task;
      t.pick = { p: $('[name=p]').value, a: $('[name=a]').value }; t.text = true;
      render(false); $('[name=p]').focus({ preventScroll: true });
    },
    async saveaudio() {
      const put = s => { const el = $('#audiostate'); if (el) el.textContent = s; }, b = $('[data-act=saveaudio]');
      b.disabled = true;
      try { await Sound.save(p => put(`Завантажено ${p}%`)); put('Усе озвучення збережено на цьому пристрої.'); }
      catch (e) { console.error(e); put('Завантажено не все: перевірте інтернет і вільне місце, потім спробуйте ще раз.'); }
      b.disabled = false;
    },
    next: () => advance(),
    level(d) {
      const cur = settings().wordLevels, next = cur.includes(d.level) ? cur.filter(l => l !== d.level) : cur.concat(d.level).sort();
      if (!next.length) return toast('Потрібен хоча б один рівень.');
      saveSettings({ wordLevels: next }); render(false);
    },
    topic(d) { saveSettings({ wordTopic: d.topic }); render(false); },
    statkind(d) { statKind = d.kind; render(false); },
    edit: d => go(d.kind === 'verb' ? 'verbform' : 'wordform', d.id),
    delete(d) {
      const i = findItem(d.id);
      if (!i || !confirm(`Видалити «${i.verb || i.word}» з вашого списку на всіх пристроях?`)) return;
      Store.deleteCustom(d.id); Sync.schedule(); render(false); toast('Видалено');
    },
    savebulk() {
      const good = preview.filter(r => !r.error);
      Store.saveCustom(good.map(r => ({ id: Store.newId(), kind: 'word', data: r.value })));
      Sync.schedule(); go('words'); toast(`Додано ${nWords(good.length)}`);
    },
    export() {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(Store.exportData(), null, 2)], { type: 'application/json' }));
      a.download = `deutsch-progress-${C.dayStr()}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      toast('Файл збережено');
    },
    import: () => $('#file').click(),
    syncnow: () => Sync.sync(),
    async signout() {
      if (Store.hasDirty()) await Sync.sync();
      if (Store.hasDirty() && !confirm('Частину змін ще не надіслано. Вони залишаться на цьому пристрої до наступного входу. Вийти?')) return;
      const r = await Sync.signOut();
      if (r.error) toast('Щоб вийти, потрібен інтернет.');
    },
  };
  function showError(m) { authError = m; const b = $('.error'); if (b) b.textContent = m; }
  function saveSettings(p) { Store.setSettings(p); if (p.theme) window.applyTheme(p.theme); Sync.schedule(); }

  const FORMS = {
    async signup(f) {
      pending = { login: f.login.trim() };
      const { email, error } = C.loginToEmail(pending.login, true);
      if (error) return showError(error);
      const r = await Sync.signUp(email, f.password);
      if (r.error) return showError(r.error);
      if (!r.data.session) showError('Реєстрація не працює: у Supabase ввімкнено Confirm email, див. README.');
    },
    async login(f) {
      pending = { login: f.login.trim() };
      const { email, error } = C.loginToEmail(pending.login);
      if (error) return showError(error);
      const r = await Sync.signIn(email, f.password);
      if (r.error) showError(r.error);
    },
    async newpass(f) {
      const r = await Sync.setPassword(f.password);
      if (r.error) return showError(r.error);
      const to = recovery ? 'today' : 'profile';
      recovery = false; go(to); toast('Пароль змінено');
    },
    gap(f) {
      const t = session.task;
      if (t.done) return;
      const all = `${f.p} ${f.a}`.trim();
      if (!all) return showError('Впишіть прийменник і артикль.');
      if (!f.a.trim() && !f.p.trim().includes(' ') && !C.isContraction(f.p) && t.sent.answer.includes(' ')) {
        const a = $('[name=a]');
        if (document.activeElement !== a) return a.focus();
        return showError('Впишіть ще артикль.');
      }
      t.pick = { p: f.p, a: f.a, all };
      record(C.checkGap(t.type === 'ears' ? { answer: t.sent.answer } : t.item, all)); reveal();   // на слух правильне лише те, що прозвучало
    },
    verb(f) {
      const { value, error } = C.cleanVerb({ verb: f.verb, prep: f.prep, case: f.case, translation: f.translation, level: f.level, gap: f.gap, gapUk: f.gapUk, answer: f.answer,
        examples: [{ de: f.de0, uk: f.uk0 }, { de: f.de1, uk: f.uk1 }] });
      const twin = verbs().find(v => v.id !== arg && v.verb.toLowerCase() === value.verb.toLowerCase() && v.prep === value.prep);
      if (error || twin) return showError(error || 'Таке дієслово з цим прийменником уже є.');
      Store.saveCustom([{ id: arg || Store.newId(), kind: 'verb', data: value }]);
      Sync.schedule(); go('verbs'); toast('Дієслово збережено');
    },
    word(f) {
      const { value, error } = C.cleanWord({ word: f.word, plural: f.plural, translation: f.translation, level: f.level, topic: f.topic, example: { de: f.de, uk: f.uk } }, window.WORD_TOPICS);
      const twin = words().find(w => w.id !== arg && w.word.toLowerCase() === value.word.toLowerCase());
      if (error || twin) return showError(error || 'Таке слово вже є.');
      Store.saveCustom([{ id: arg || Store.newId(), kind: 'word', data: value }]);
      Sync.schedule(); go('words'); toast('Слово збережено');
    },
    bulk(f) { arg = f.list; preview = C.parseWordList(f.list, words()); if (!preview.length) { preview = null; return toast('Вставте хоча б один рядок.'); } render(false); }
  };

  // ---------- події ----------
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (b && !b.disabled) ACTIONS[b.dataset.act](b.dataset);
  });
  root.addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.target, b = $('button:not([type=button])', form), auth = !['gap', 'verb', 'word', 'bulk'].includes(form.dataset.form);
    if (auth && b) { showError(''); b.disabled = true; }
    try { await FORMS[form.dataset.form](Object.fromEntries(new FormData(form))); } finally { if (auth && b) b.disabled = false; }
  });
  root.addEventListener('input', e => {
    if ('search' in e.target.dataset) { search = e.target.value; $('#list').innerHTML = view === 'verbs' ? verbList() : wordList(); }
  });
  root.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.set) {
      const value = C.cleanSettings(Object.assign({}, settings(), { [t.dataset.set]: t.value }))[t.dataset.set];
      t.value = value; saveSettings({ [t.dataset.set]: value });
    }
    if (t.id === 'file' && t.files[0]) importFile(t.files[0]).finally(() => { t.value = ''; });
  });
  async function importFile(file) {
    try {
      const r = Store.importData(JSON.parse(await file.text()), window.WORD_TOPICS);
      window.applyTheme(settings().theme); Sync.schedule(); render(false);
      toast(`Відновлено: прогрес ${r.progress}, власні записи ${r.custom}${r.skipped ? `, пропущено ${r.skipped}` : ''}`);
    } catch (e) { console.error(e); toast('Це не файл прогресу тренажера або він пошкоджений.'); }
  }
  window.addEventListener('popstate', e => { const s = e.state; if (user && s && !PUBLIC.includes(s.to)) go(s.to, s.param, false); else if (user) go('today', null, false); else if (s) go(s.to, s.param, false); });
  // Інша вкладка щось змінила або настав новий день.
  const calm = () => user && !recovery && ['today', 'words', 'stats'].includes(view);
  window.addEventListener('storage', e => { if (user && Store.owns(e.key)) { Store.reload(); if (calm()) render(false); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && calm() && lastPlanDay !== C.dayStr()) render(false); });

  // ---------- старт ----------
  function enter(u) {
    user = u; pending = null; session = null;
    localStorage.setItem(USER_KEY, JSON.stringify(u)); localStorage.setItem(KNOWN_KEY, '1');
    Store.open(u.id); window.applyTheme(settings().theme);
    syncStatus = Store.hasDirty() ? 'pending' : 'syncing';
    view = recovery ? 'newpass' : 'today'; arg = null;
    history.replaceState({ to: view, param: null }, ''); render(true);
  }
  function leave() {
    if (user) Store.close(!Store.hasDirty());   // ненадіслані зміни залишаємо до наступного входу
    const was = user;
    user = null; session = null; recovery = false; localStorage.removeItem(USER_KEY);
    if (was || view === 'loading') go(localStorage.getItem(KNOWN_KEY) ? 'login' : 'signup', null, false);
  }

  window.App = {
    start(makeClient) {
      Store.onError = () => toast('Не вистачає місця: зміни не збережено на пристрої. Збережіть прогрес у файл.');
      Sound.onError = () => toast('Не вдалося відтворити. Без інтернету звучить лише збережене озвучення.');
      const problem = Sync.init({
        onUser: enter, onSignedOut: leave,
        onRecovery() { recovery = true; if (user) go('newpass', null, false); },
        onStatus(s) { if (!user && view === 'loading') go('login', null, false); syncStatus = s; const el = $('#sync'); if (el) el.textContent = statusText(); },
        onData() { window.applyTheme(settings().theme); if (calm()) render(false); }
      }, makeClient);
      if (typeof problem === 'string' && problem) { view = 'setup'; arg = problem; render(true); return; }
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem(USER_KEY)); } catch (e) { /* пошкоджений запис: просто вхід заново */ }
      if (saved && saved.id) { Sync.resume(saved.id); enter(saved); } else render(true);
      if (problem && !user) { go('login', null, false); showError(problem.linkError); }
      if (/^https?:$/.test(location.protocol) && !makeClient) {
        document.head.insertAdjacentHTML('beforeend', '<link rel="manifest" href="manifest.webmanifest">');
        if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.error('Service worker', e));
      }
    }
  };
})();
