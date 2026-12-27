// Наскрізна перевірка в tests/app.html. Консоль: await import('/tests/e2e.js').then(m => m.run())
// Стирає localStorage цієї локальної адреси.
const sleep = ms => new Promise(r => setTimeout(r, ms));
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const log = [];
function check(name, v, extra = '') { log.push((v ? 'ok   ' : 'FAIL ') + name + (v ? '' : ' ' + extra)); }
async function click(s) { const e = typeof s === 'string' ? $(s) : s; if (!e) throw new Error('немає ' + s + ' на екрані ' + $('h1').textContent); e.click(); await sleep(30); }
async function form(name, values) {
  Object.entries(values).forEach(([k, v]) => { $(`form[data-form=${name}] [name=${k}]`).value = v; });
  $(`form[data-form=${name}]`).requestSubmit(); await sleep(60);
}
const h1 = () => $('h1').textContent;
const data = () => JSON.parse(localStorage.getItem('dmp:data:user-1'));
const nav = t => click(`.nav [data-to=${t}]`);
const task = () => { const i = VERBS.find(v => v.gap && $('.sentence') ? $('.sentence').textContent.replace(/\s+/g, ' ').trim() === v.gap.replace('___', ' ').replace(/\s+/g, ' ').trim() : $('.verb') && v.verb.replace('sich ', '') === $('.verb').textContent.replace(/^sich/, '') && v.translation === $('.mean').textContent); return i; };

async function answerOne(ok) {
  if ($('[data-act=show]')) { await click('[data-act=show]'); await click(ok ? '[data-act=know][data-ok="1"]' : '[data-act=know][data-ok=""]'); return 'card'; }
  const heard = $('.say.big button');   // режими на слух: текст, який звучить, видно лише в кнопці
  if (heard && $('form[data-form=gap]')) {
    const s = VERBS.flatMap(v => Core.sentences(v)).find(x => x.text === heard.dataset.t); const [p, a = ''] = s.answer.split(' ');
    check('ears: речення приховано', !$('.sentence').textContent.includes(s.b.trim()) && !!$('[data-act=showtext]'));
    if (!ok) { $('[name=p]').value = 'xx'; await click('[data-act=showtext]'); check('ears: підказка показує текст і не стирає введене', $('.sentence').textContent.includes(s.b.trim()) && $('[name=p]').value === 'xx'); }
    await form('gap', { p: ok ? p : 'xx', a }); check('ears: пояснення ' + s.text, $('.note').classList.contains(ok ? 'ok' : 'bad') && $('.ex mark').textContent === s.answer && !!$('.ex .say')); await click('[data-act=next]'); return 'ears';
  }
  if (heard) {
    const w = WORDS.concat(Object.values(data().custom).map(c => c.data)).find(x => x.word === heard.dataset.t); check('quizears: слово приховано', !$('#app').textContent.includes(w.word));
    await click($$('[data-act=quiz]').find(b => (b.textContent === w.translation) === ok)); check('quizears: пояснення ' + w.word, $('.note').classList.contains(ok ? 'ok' : 'bad') && h1() === w.word); await click('[data-act=next]'); return 'quizears';
  }
  if ($('form[data-form=gap]')) {
    const v = task(); const [p, a = ''] = v.answer.split(' ');
    await form('gap', { p: ok ? p : 'xx', a }); check('gap: пояснення ' + v.id, $('.note').classList.contains(ok ? 'ok' : 'bad')); await click('[data-act=next]'); return 'gap';
  }
  if ($('[data-act=pick]')) {
    const v = task(); await click(`[data-k=p][data-v="${v.prep}"]`); await click(`[data-k=c][data-v="${ok ? v.case : v.case === 'Akk' ? 'Dat' : 'Akk'}"]`);
    await click('[data-act=check]'); check('choice: пояснення ' + v.id, $('.note').classList.contains(ok ? 'ok' : 'bad')); await click('[data-act=next]'); return 'choice';
  }
  const q = h1(), w = WORDS.concat(Object.values(data().custom).map(c => c.data)).find(x => x.word === q || x.translation === q), right = w.word === q ? w.translation : w.word;
  await click($$('[data-act=quiz]').find(b => (b.textContent === right) === ok)); check('quiz: пояснення ' + w.word, $('.note').classList.contains(ok ? 'ok' : 'bad')); await click('[data-act=next]'); return 'quiz';
}
async function session(wrongFirst) { let n = 0; const types = []; while ($('.bar') && n < 80) { types.push(await answerOne(!(wrongFirst && n === 0))); n++; } return types; }

export async function run() {
  try {
    check('старт: реєстрація', h1().startsWith('Вивчіть'));
    check('завдання закриті', !$('.nav') && !$('[data-act=train]'));
    await form('signup', { login: 'Ім’я', password: 'test-pass-1' }); check('кирилиця в логіні: пояснення', $('.error').textContent.includes('латинськ'), $('.error').textContent);
    await form('signup', { login: 'x@example.com', password: 'test-pass-1' }); check('пошта замість логіна: пояснення', $('.error').textContent.includes('латинськ')); check('на сервер нічого не пішло', !mockSupabase.load().users.length);
    await form('signup', { login: 'Oksana', password: 'test-pass-1' }); await sleep(200); check('після реєстрації одразу сьогодні 5 слів', h1() === 'Сьогодні5 слів', h1());

    await click('[data-mode=cards]'); let t = await session(true); check('картки: 5 + 1 повтор помилки', t.length === 6 && t.every(x => x === 'card'), t); check('підсумок 4 з 5', $('.lead').textContent.startsWith('4 з 5'), $('.lead').textContent);
    await click('[data-to=today]'); check('помилка в списку', $('[data-mode=mistakes]').textContent.includes('1')); check('порцію зроблено', h1().includes('все готово'));
    const boxes = JSON.stringify(Object.values(data().progress).map(p => p.box));
    await click('[data-mode=choice]'); t = await session(); check('вибір: додаткова практика', t.length === 5 && t.every(x => x === 'choice'), t); check('практика не змінила коробок', JSON.stringify(Object.values(data().progress).map(p => p.box)) === boxes);
    await click('[data-to=today]'); await click('[data-mode=gaps]'); t = await session(true); check('пропуски', t.every(x => x === 'gap') && t.length === 6, t);
    await click('[data-to=today]'); await click('[data-mode=ears]'); t = await session(true); check('на слух', t.length === 6 && t.every(x => x === 'ears'), t);
    await click('[data-to=today]'); const before = $('[data-mode=mistakes]').textContent; await click('[data-mode=mistakes]'); t = await session(); await click('[data-to=today]'); check('мої помилки очищено: ' + before, $('[data-mode=mistakes]').textContent.endsWith('0'));
    await click('[data-mode=mistakes]'); check('порожній список помилок', h1() === 'Помилок немає'); await nav('today');

    await click('[data-to=wordform]'.replace('wordform', 'words')); check('слова: 10', $('.stage p').textContent.startsWith('10 слів'));
    await click('[data-to=wordform]'); await form('word', { word: 'Vorschlag', translation: 'пропозиція' }); check('без артикля не приймає', $('.error').textContent.includes('артиклем'));
    await form('word', { word: 'der Vorschlag', translation: '<b>пропозиція</b>' }); check('слово додано', h1() === 'Нові слова' && Object.keys(data().custom).length === 1);
    await click('[data-to=bulk]'); await form('bulk', { list: 'das Rathaus; ратуша; B1\nbeeindrucken; вражати; B2\nHaus; дім' }); check('список: 2 з 3', $('h2').textContent === 'Розпізнано 2 з 3', $('h2').textContent); await click('[data-act=savebulk]');
    await click('[data-mode=quiz]'); check('власні слова перші в черзі', h1() === 'der Vorschlag', h1()); check('HTML екрановано', !$('.ans b')); t = await session(true); check('квіз: 10 + 1', t.length === 11 && t.every(x => x === 'quiz'), t); await click('[data-to=words]'); check('слова на сьогодні все', $('.stage p').textContent.startsWith('На сьогодні все'));
    await click('[data-mode=quizears]'); t = await session(true); check('квіз на слух', t.length >= 9 && t.every(x => x === 'quizears'), t); await click('[data-to=words]');
    await click('[data-to=wordlist]'); $('[data-search]').value = 'Rathaus'; $('[data-search]').dispatchEvent(new Event('input', { bubbles: true })); check('пошук слів', $$('details').length === 1);
    window.confirm = () => true; await click('details [data-act=delete]'); check('видалення', Object.values(data().custom).filter(c => c.deleted).length === 1);

    await nav('today'); await nav('verbs'); check('усі картки в списку', $$('details').length === 53, $$('details').length); await click('[data-to=verbform]');
    await form('verb', { verb: 'sich wundern', prep: 'über', case: 'Akk', translation: 'дивуватися', gap: 'Er wundert sich ___ Preis.', answer: 'auf den' }); check('хибна відповідь у формі', $('.error').textContent.includes('über'));
    await form('verb', { answer: 'über den' }); check('власне дієслово', $$('details').length === 54);
    await nav('stats'); check('статистика', h1() === 'Вивчено 0 з 54' && $$('.rows li').length > 0, h1());

    await sleep(2000); let srv = mockSupabase.load(); check('на сервері весь прогрес', srv.progress.length === Object.keys(data().progress).length, srv.progress.length); check('dirty порожній', !Object.keys(data().dirty.progress).length && !Object.keys(data().dirty.custom).length);
    // другий пристрій піднімає слово; наш офлайн-запис старіший за чужий
    const row = srv.progress[0]; row.box = 5; row.updated_at = new Date(Date.now() + 1000).toISOString(); mockSupabase.save(srv); await Sync.sync(); check('зміна з іншого пристрою прийшла', data().progress[row.item_id].box === 5); check('екран оновився сам', h1().startsWith('Вивчено 1'), h1());
    mockSupabase.offline = true; await nav('profile'); const n = $('[data-set=newPerDay]'); n.value = '7'; n.dispatchEvent(new Event('change', { bubbles: true })); await Sync.sync(); check('офлайн: статус', $('#sync').textContent.startsWith('Без інтернету'), $('#sync').textContent); check('офлайн: зміна чекає', data().dirty.settings === true);
    mockSupabase.offline = false; await Sync.sync(); check('онлайн: надіслано', mockSupabase.load().settings[0].data.newPerDay === 7 && $('#sync').textContent.startsWith('Усі'));

    const dump = JSON.parse(JSON.stringify(Store.exportData())); const id = Object.keys(dump.progress)[1]; dump.progress[id].box = 4; dump.progress.bad = { box: 99 };
    const r = Store.importData(dump, WORD_TOPICS); check('імпорт', data().progress[id].box === 4 && r.skipped === 1); let threw = false; try { Store.importData({ x: 1 }); } catch (e) { threw = true; } check('чужий файл відхилено', threw);
    await Sync.sync(); await click('[data-act=signout]'); await sleep(100); check('вихід: екран входу', h1() === 'З поверненням'); check('локальну копію стерто', !data());
    await click('[data-to=forgot]'); check('забутий пароль: пояснення', h1() === 'Забули пароль?'); await click('[data-to=login]');
    await click('[data-to=signup]'); await form('signup', { login: 'oksana', password: 'test-pass-9' }); check('зайнятий логін', $('.error').textContent.includes('зайнятий')); await click('[data-to=login]');
    await form('login', { login: 'oksana', password: 'wrong-pass' }); check('хибний пароль', $('.error').textContent.includes('Неправильний логін'));
    await form('login', { login: ' OKSANA ', password: 'test-pass-1' }); await sleep(400); check('новий вхід: прогрес повернувся', data().progress[id].box === 4 && data().settings.newPerDay === 7);
    await nav('profile'); check('у профілі логін', $('.stage p').textContent === 'oksana', $('.stage p').textContent); await click('[data-to=newpass]'); await click('[data-to=profile]'); await click('[data-to=newpass]'); await form('newpass', { password: 'test-pass-3' });
    check('зміна пароля з профілю', h1() === 'Профіль' && mockSupabase.load().users[0].password === 'test-pass-3', h1());
    mockSupabase.recover(); await sleep(50); check('відновлення пароля', h1() === 'Задайте новий пароль'); await form('newpass', { password: 'test-pass-2' }); check('пароль змінено', h1().startsWith('Сьогодні'));
    // акаунт, створений раніше поштою
    const s2 = mockSupabase.load(); s2.users.push({ id: 'user-2', email: 'old@example.com', password: 'test-pass-1' }); mockSupabase.save(s2);
    await Sync.sync(); await nav('profile'); await click('[data-act=signout]'); await sleep(100); await form('login', { login: 'Old@example.com', password: 'test-pass-1' }); await sleep(300); await nav('profile'); check('вхід старою поштою', $('.stage p').textContent === 'old@example.com');
    await click('[data-act=signout]'); await sleep(100); mockSupabase.confirmEmail = true; await click('[data-to=signup]'); await form('signup', { login: 'taras', password: 'test-pass-1' }); check('Confirm email увімкнено: пояснення', $('.error').textContent.includes('Confirm email')); mockSupabase.confirmEmail = false;
  } catch (e) { check('збій', false, e.stack); }
  const bad = log.filter(l => l.startsWith('FAIL')); return `${log.length - bad.length} з ${log.length}\n${bad.join('\n')}`;
}
