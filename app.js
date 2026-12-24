/* app.js — navigation, lessons, mini quizzes, final quiz, certificate, glossary, progress (localStorage) */
(function () {
  'use strict';
  const P = window.PARTS, ORDER = window.BUILD_ORDER, MAP = window.SLOT_TO_LESSON || {};
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const byId = Object.fromEntries(P.map(p => [p.id, p]));
  const part = id => byId[MAP[id] || id];

  /* ---------- progress (saved in the browser) ---------- */
  const KEY = 'pcbuild.progress.v1';
  let prog = { done: {}, points: 0, final: null, name: '' };
  try { Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* ignore */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function updateProgress() {
    const n = P.filter(p => prog.done[p.id]).length, pct = Math.round(n / P.length * 100);
    $('#hbar').style.width = $('#bigbar').style.width = pct + '%';
    $('.hbar').setAttribute('aria-valuenow', pct);
    $('#prog-text').textContent = `Дууссан хичээл: ${n} / ${P.length}. Тоглоомын оноо: ${prog.points}.` + (prog.final ? ` Эцсийн тест: ${prog.final.score} / ${prog.final.total}.` : '');
    $('#lesson-grid').innerHTML = P.map(p =>
      `<button class="lcard" data-lesson="${p.id}" style="--c:${p.color}"><span class="ic" aria-hidden="true">${p.icon}</span><b>${p.name}</b><span class="muted">${p.en}</span>` +
      (prog.done[p.id] ? `<span class="badge" title="Хичээл дууссан" aria-label="Хичээл дууссан">🏅</span>` : '') + `</button>`).join('');
  }

  /* ---------- navigation ---------- */
  function go(name, arg) {
    $$('.page').forEach(s => s.hidden = s.id !== 'page-' + name);
    $$('nav [data-page]').forEach(b => b.setAttribute('aria-current', b.dataset.page === name ? 'page' : 'false'));
    if (name !== 'viewer') Viewer3D.stop();
    if (name === 'home') updateProgress();
    if (name === 'lesson') renderLesson(arg);
    if (name === 'diagram') Game2D.renderDiagram($('#diagram'));
    if (name === 'viewer') Viewer3D.start();
    if (name === 'game') Game2D.start();
    if (name === 'quiz') quizIntro();
    if (name === 'glossary') renderGlossary('');
    window.scrollTo(0, 0);
  }
  document.addEventListener('click', e => {
    const n = e.target.closest('[data-page]'); if (n) return go(n.dataset.page);
    const l = e.target.closest('[data-lesson]'); if (l) go('lesson', l.dataset.lesson);
  });

  /* ---------- question generators (used by lesson quizzes and the final quiz) ---------- */
  const others = (p, n) => shuffle(P.filter(x => x.id !== p.id)).slice(0, n);
  function qAnalogy(p) { const o = shuffle([p, ...others(p, 2)]); return { type: 'mcq', text: `Энэ зүйрлэл аль хэсгийг хэлж байна вэ? «${p.analogy}»`, options: o.map(x => x.name), answer: o.indexOf(p) }; }
  function qJob(p) { const o = shuffle([p, ...others(p, 2)]); return { type: 'mcq', text: `«${p.name}» ямар үүрэгтэй вэ?`, options: o.map(x => x.job), answer: o.indexOf(p) }; }
  function qFact(p) { const o = shuffle([p, ...others(p, 2)]); const f = p.facts[Math.floor(Math.random() * p.facts.length)]; return { type: 'mcq', text: `Энэ баримт аль хэсгийн тухай вэ? «${f}»`, options: o.map(x => x.name), answer: o.indexOf(p) }; }
  const GENS = [qAnalogy, qJob, qFact];

  /* ---------- lesson page ---------- */
  function renderLesson(id) {
    const p = byId[id], i = P.indexOf(p), c = p.color;
    const video = p.video
      ? `<iframe class="video" src="${p.video}" title="${p.name} — видео хичээл" allowfullscreen loading="lazy"></iframe>`
      : `<div class="video vph"><div><div style="font-size:3rem">🎬</div>Видео энд гарна.<br>parts-data.js файлд «video» холбоосыг бичнэ үү.</div></div>`;
    $('#lesson-body').innerHTML = `
      <p><button class="btn alt" data-page="home">← Хичээлүүд</button></p>
      <h1><span aria-hidden="true">${p.icon}</span> ${p.name} <span class="tag" style="--c:${c}">${p.en}</span></h1>
      <div class="box" style="--c:${c}"><h3>Энэ юу вэ?</h3><p>${p.what}</p></div>
      <div class="box" style="--c:${c}"><h3>Юу хийдэг вэ?</h3><p>${p.does}</p><p><b>🏠 Жишээ нь: ${p.analogy}</b></p></div>
      <div class="box" style="--c:${c}"><h3>Сонирхолтой 3 баримт</h3><ol>${p.facts.map(f => `<li>${f}</li>`).join('')}</ol></div>
      <div class="box" style="--c:${c}"><h3>Хаана байрлах вэ, яаж холбогдох вэ?</h3><p>${p.where}</p></div>
      <div class="box safe"><h3>⚠️ Түгээмэл алдаа ба аюулгүй байдал</h3><p>${p.safety}</p>
        <p>Ерөнхий дүрэм: цахилгааны утсыг заавал салга. Хэсгийг хэзээ ч хүчээр бүү шахаж суулга. Эхлээд металл зүйлд хүрч статик цахилгаанаа тайл.</p></div>
      <h2>Видео хичээл</h2>${video}
      <details open><summary>Видеоны бичвэр</summary><p>${p.transcript}</p></details>
      <h2>Богино шалгалт</h2><div id="mini"></div>
      <div class="row">${i > 0 ? `<button class="btn alt" data-lesson="${P[i - 1].id}">← ${P[i - 1].name}</button>` : ''}
        ${i < P.length - 1 ? `<button class="btn" data-lesson="${P[i + 1].id}">${P[i + 1].name} →</button>` : `<button class="btn" data-page="quiz">Эцсийн тест рүү →</button>`}</div>`;
    miniQuiz(p);
  }

  function miniQuiz(p) {
    const qs = p.quiz ? p.quiz.map(q => Object.assign({ type: 'mcq' }, q)) : GENS.map(g => g(p));
    const box = $('#mini');
    box.innerHTML = qs.map((q, i) => `<fieldset><legend>${i + 1}. ${q.text}</legend>` +
      q.options.map((o, k) => `<label><input type="radio" name="q${i}" value="${k}"> ${o}</label>`).join('') + `<span class="fb" role="status"></span></fieldset>`).join('') +
      `<button class="btn" id="mini-check">Шалгах</button> <span id="mini-res" role="status"></span>`;
    $('#mini-check').onclick = () => {
      let s = 0;
      qs.forEach((q, i) => {
        const v = box.querySelector(`input[name=q${i}]:checked`), fb = box.querySelectorAll('.fb')[i], ok = v && +v.value === q.answer;
        if (ok) s++;
        fb.className = 'fb ' + (ok ? 'ok' : 'bad');
        fb.textContent = ok ? '✅ Зөв!' : `❌ Зөв хариулт: ${q.options[q.answer]}`;
      });
      const r = $('#mini-res');
      if (s >= 2) { prog.done[p.id] = true; save(); updateProgress(); r.className = 'ok'; r.textContent = `🏅 ${s} / ${qs.length}. Сайн байна! Энэ хичээлийн тэмдэг авлаа.`; }
      else { r.className = 'bad'; r.textContent = `${s} / ${qs.length}. Хичээлээ дахин уншаад оролдоорой.`; }
    };
  }

  /* ---------- info card (from the diagram) ---------- */
  function openCard(id) {
    const p = byId[id];
    $('.card-pop').style.setProperty('--c', p.color);
    $('#m-body').innerHTML = `<h2 id="m-title">${p.icon} ${p.name} (${p.en})</h2><p>${p.what}</p><p><b>${p.analogy}</b></p><p>${p.where}</p>
      <button class="btn" id="m-go">Хичээлийг үзэх</button>`;
    $('#modal').hidden = false; $('#m-close').focus();
    $('#m-go').onclick = () => { closeCard(); go('lesson', id); };
  }
  function closeCard() { $('#modal').hidden = true; }
  $('#m-close').onclick = closeCard;
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeCard(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCard(); });

  /* ---------- glossary ---------- */
  function renderGlossary(q) {
    q = q.toLowerCase();
    const terms = P.map(p => [`${p.name} (${p.en})`, p.what]).concat(window.EXTRA_TERMS || []);
    const hit = terms.filter(t => (t[0] + ' ' + t[1]).toLowerCase().includes(q));
    $('#gl-list').innerHTML = hit.length ? hit.map(t => `<dt>${t[0]}</dt><dd>${t[1]}</dd>`).join('') : '<p class="muted">Юу ч олдсонгүй. Өөр үгээр хайгаарай.</p>';
  }
  $('#gl-search').addEventListener('input', e => renderGlossary(e.target.value));

  /* ---------- final quiz ---------- */
  function buildFinal() {
    const qs = shuffle(P).slice(0, 10).map((p, i) => GENS[i % 3](p));
    for (let i = 0; i < 3; i++) qs.push({ type: 'match', text: 'Хэсэг бүрийг үүрэгтэй нь холбоорой.', pairs: shuffle(P).slice(0, 3).map(p => ({ left: p.icon + ' ' + p.name, right: p.job })) });
    for (let i = 0; i < 2; i++) {
      const ids = shuffle(ORDER).slice(0, 4).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
      qs.push({ type: 'order', text: 'Угсралтын алхмуудыг зөв дарааллаар байрлуулаарай.', items: ids.map(id => part(id).step) });
    }
    return shuffle(qs);
  }

  function quizIntro() {
    const f = prog.final;
    $('#quiz-area').innerHTML = `<h1>Эцсийн тест</h1><p>15 асуулт байна: сонгох, холбох, дарааллаар нь байрлуулах. Эхлээд нэрээ бичээрэй.</p>
      <label for="q-name">Таны нэр:</label><br><input type="text" id="q-name" maxlength="40" value="${(prog.name || '').replace(/"/g, '')}" autocomplete="off">
      <p id="q-warn" class="warn" role="alert"></p><button class="btn" id="q-start">Тест эхлэх</button>` +
      (f ? `<p class="muted">Өмнөх дүн: ${f.score} / ${f.total} (${f.date}).</p><button class="btn alt" id="q-cert">Үнэмлэхээ харах</button>` : '');
    $('#q-start').onclick = startFinal;
    if (f) $('#q-cert').onclick = () => certificate(f);
  }

  function startFinal() {
    const name = $('#q-name').value.trim();
    if (!name) { $('#q-warn').textContent = 'Эхлээд нэрээ бичээрэй.'; $('#q-name').focus(); return; }
    prog.name = name; save();
    const qs = buildFinal(); let i = 0, score = 0;
    const area = $('#quiz-area');
    (function show() {
      if (i >= qs.length) return finish();
      const q = qs[i];
      area.innerHTML = `<p class="muted">Асуулт ${i + 1} / ${qs.length}</p><h2>${q.text}</h2><div id="qbody"></div><p id="fb" role="status"></p><button class="btn" id="qnext" hidden>${i === qs.length - 1 ? 'Дуусгах' : 'Дараагийн →'}</button>`;
      const next = $('#qnext'), fb = $('#fb');
      next.onclick = () => { i++; show(); };
      const done = ok => { if (ok) score++; fb.className = ok ? 'ok' : 'bad'; fb.textContent = ok ? '🎉 Зөв!' : 'Алдлаа. Зөв хариултыг харуулав.'; next.hidden = false; next.focus(); };
      ({ mcq: renderMcq, match: renderMatch, order: renderOrder })[q.type](q, $('#qbody'), done);
    })();
    function finish() {
      prog.final = { name, score, total: qs.length, date: new Date().toISOString().slice(0, 10) }; save(); updateProgress();
      certificate(prog.final);
    }
  }

  function renderMcq(q, body, done) {
    body.innerHTML = q.options.map((o, k) => `<button class="opt" data-k="${k}">${o}</button>`).join('');
    body.onclick = e => {
      const b = e.target.closest('.opt'); if (!b) return;
      body.onclick = null; const k = +b.dataset.k;
      body.querySelectorAll('.opt')[q.answer].classList.add('good');
      if (k !== q.answer) b.classList.add('wrong');
      done(k === q.answer);
    };
  }

  function renderMatch(q, body, done) {
    body.innerHTML = q.pairs.map((p, i) => `<div class="mrow"><span>${p.left}</span><div class="mslot" data-i="${i}" tabindex="0" role="button" aria-label="Байр ${i + 1}"></div></div>`).join('') +
      `<div id="pool">${shuffle(q.pairs).map(p => `<button class="mchip" draggable="true" data-r="${p.right}">${p.right}</button>`).join('')}</div><button class="btn" id="mcheck">Шалгах</button>`;
    let sel = null;
    const pool = $('#pool');
    const put = (chip, slot) => { const old = slot.querySelector('.mchip'); if (old) pool.appendChild(old); slot.appendChild(chip); chip.classList.remove('sel'); sel = null; };
    body.addEventListener('click', e => {
      const c = e.target.closest('.mchip'), s = e.target.closest('.mslot');
      if (c && !c.closest('.mslot.good,.mslot.wrong')) { if (sel) sel.classList.remove('sel'); sel = c; c.classList.add('sel'); }
      else if (s && sel) put(sel, s);
    });
    body.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('mslot') && sel) put(sel, e.target); });
    let drag = null;   // mouse drag-and-drop (tap-to-place above works on touch screens)
    body.addEventListener('dragstart', e => { drag = e.target.closest('.mchip'); });
    body.addEventListener('dragover', e => { if (e.target.closest('.mslot')) e.preventDefault(); });
    body.addEventListener('drop', e => { const s = e.target.closest('.mslot'); if (s && drag) { e.preventDefault(); put(drag, s); } });
    $('#mcheck').onclick = e => {
      const slots = [...body.querySelectorAll('.mslot')];
      if (slots.some(s => !s.querySelector('.mchip'))) { $('#fb').textContent = 'Бүх байрыг бөглөөрэй.'; return; }
      let all = true;
      slots.forEach((s, i) => { const ok = s.querySelector('.mchip').dataset.r === q.pairs[i].right; all = all && ok; s.classList.add(ok ? 'good' : 'wrong'); if (!ok) s.insertAdjacentHTML('afterend', `<small class="muted">Зөв: ${q.pairs[i].right}</small>`); });
      e.target.hidden = true; done(all);
    };
  }

  function renderOrder(q, body, done) {
    let items = shuffle(q.items); while (items.join() === q.items.join()) items = shuffle(q.items);
    const draw = () => { body.innerHTML = `<ol class="olist">${items.map((t, i) => `<li><span>${t}</span><button data-m="${i}" data-d="-1" aria-label="Дээш">▲</button><button data-m="${i}" data-d="1" aria-label="Доош">▼</button></li>`).join('')}</ol><button class="btn" id="ocheck">Шалгах</button>`; };
    draw();
    body.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.id === 'ocheck') {
        body.querySelectorAll('li').forEach((li, i) => li.classList.add(items[i] === q.items[i] ? 'good' : 'wrong'));
        body.onclick = null; b.hidden = true;
        if (items.join() !== q.items.join()) body.insertAdjacentHTML('beforeend', `<p class="muted">Зөв дараалал: ${q.items.map((t, i) => `${i + 1}) ${t}`).join(' ')}</p>`);
        return done(items.join() === q.items.join());
      }
      const i = +b.dataset.m, j = i + +b.dataset.d; if (j < 0 || j >= items.length) return;
      [items[i], items[j]] = [items[j], items[i]]; draw();
      body.querySelectorAll('li')[j].querySelector(`button[data-d="${b.dataset.d}"]`).focus();
    };
  }

  function certificate(f) {
    const stars = f.score >= 13 ? '🏆🏆🏆' : f.score >= 9 ? '🥈🥈' : '🥉';
    $('#quiz-area').innerHTML = `<div class="cert"><div style="font-size:2.4rem" aria-hidden="true">${stars}</div><h1>ГЭРЧИЛГЭЭ</h1>
      <p>Компьютерийн хэсгүүдийг амжилттай судалсан</p><p class="nm" id="c-name"></p>
      <p>15 асуултаас <b>${f.score}</b> зөв хариуллаа.</p><p>Огноо: ${f.date}</p></div>
      <div class="row" style="justify-content:center"><button class="btn" id="c-print">Хэвлэх</button><button class="btn alt" data-page="quiz" id="c-again">Дахин өгөх</button></div>`;
    $('#c-name').textContent = f.name;   // textContent so a typed name can never inject HTML
    $('#c-print').onclick = () => window.print();
    $('#c-again').onclick = e => { e.stopPropagation(); quizIntro(); };
  }

  /* ---------- theme ---------- */
  function setTheme(t) {
    document.documentElement.dataset.theme = t; $('#theme').setAttribute('aria-pressed', t === 'dark');
    $('#theme').textContent = t === 'dark' ? '☀️ Гэрэлтэй' : '🌙 Харанхуй';
    try { localStorage.setItem('pcbuild.theme', t); } catch (e) { /* ignore */ }
  }
  $('#theme').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  let t0 = 'light'; try { t0 = localStorage.getItem('pcbuild.theme') || 'light'; } catch (e) { /* ignore */ }
  setTheme(t0);

  /* public API used by game2d.js */
  window.App = { openCard, addPoints: n => { prog.points += n; save(); } };
  go('home');
})();