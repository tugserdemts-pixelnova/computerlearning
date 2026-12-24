/* game2d.js — 2D drag-and-drop build simulator + clickable diagram (shared layout) */
(function () {
  'use strict';
  const P = window.PARTS, ORDER = window.BUILD_ORDER, MAP = window.SLOT_TO_LESSON || {};
  const byId = Object.fromEntries(P.map(p => [p.id, p]));
  const part = id => byId[MAP[id] || id];            // slot id -> lesson data
  const $ = s => document.querySelector(s);

  // Slot rectangles in % of the stage (x, y, width, height). Edit to change the picture.
  const SLOTS = {
    mobo:    { x: 20, y: 6,  w: 58, h: 88 },
    cpu:     { x: 38, y: 40, w: 12, h: 15 },
    cooler:  { x: 35, y: 20, w: 18, h: 15 },
    ram:     { x: 58, y: 16, w: 7,  h: 36 },
    storage: { x: 38, y: 60, w: 18, h: 8 },
    gpu:     { x: 24, y: 74, w: 42, h: 10 },
    psu:     { x: 81, y: 68, w: 16, h: 24 },
    fan:     { x: 81, y: 8,  w: 16, h: 22 }
  };

  let mode = 'step', step = 0, placed = {}, points = 0, selected = null, ready = false, showNames = false;

  /* ---------- drawing ---------- */
  function slotEl(id, filled, tag) {
    const s = SLOTS[id], p = part(id), el = document.createElement(tag || 'button');
    el.className = 'slot' + (filled ? ' filled' : '');
    el.dataset.id = id;
    el.style.cssText = `left:${s.x}%;top:${s.y}%;width:${s.w}%;height:${s.h}%;--c:${p.color}`;
    el.setAttribute('aria-label', filled ? p.name : 'Хоосон байр');
    if (filled) el.innerHTML = `<span class="ic" aria-hidden="true">${p.icon}</span><span class="nm">${p.name}</span>`;
    else if (showNames) el.innerHTML = `<span class="nm">${p.name}</span>`;
    return el;
  }

  function draw() {
    const st = $('#game-stage'); st.innerHTML = '';
    ORDER.forEach(id => st.appendChild(slotEl(id, !!placed[id])));
    const tray = $('#game-tray'); tray.innerHTML = '';
    ORDER.filter(id => !placed[id]).forEach(id => {
      const p = part(id), b = document.createElement('button');
      b.className = 'chip'; b.dataset.id = id; b.style.setProperty('--c', p.color);
      b.textContent = p.icon + ' ' + p.name;
      if (mode === 'step' && id !== ORDER[step]) { b.classList.add('locked'); b.setAttribute('aria-disabled', 'true'); }
      if (selected === id) b.classList.add('sel');
      tray.appendChild(b);
    });
    $('#g-points').textContent = 'Оноо: ' + points;
  }

  function say(t, cls) { const m = $('#g-msg'); m.textContent = t; m.className = 'msg ' + (cls || ''); }
  function stepMsg() {
    if (mode === 'step' && step < ORDER.length) say(`Алхам ${step + 1} / ${ORDER.length}: ${part(ORDER[step]).step}`);
    else if (mode === 'free') say('Чөлөөт горим: хэсэг бүрийг тохирох байр руу нь аваачаарай.');
  }

  /* ---------- sound (WebAudio, no files needed) ---------- */
  let ac;
  function beep(ok) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = 'sine'; g.gain.value = 0.08; o.connect(g); g.connect(ac.destination);
      o.frequency.setValueAtTime(ok ? 660 : 220, t);
      if (ok) o.frequency.setValueAtTime(880, t + 0.12);
      o.start(t); o.stop(t + 0.28);
    } catch (e) { /* sound is optional */ }
  }

  /* ---------- placing logic ---------- */
  function tryPlace(id, slotId) {
    const p = part(id);
    if (!slotId) { say('Хэсгийг байр руу нь чирж аваачаарай.', 'bad'); return; }
    if (slotId !== id) { beep(false); say(`${p.icon} ${p.name} энд тохирохгүй байна. Зөвлөгөө: ${p.where}`, 'bad'); return; }
    if (mode === 'step' && id !== ORDER[step]) { say('Одоо өөр алхам байна. Дээрх зааврыг дахин унш.', 'bad'); return; }
    placed[id] = true; points += 10; selected = null;
    if (window.App) App.addPoints(10);
    beep(true); draw();
    if (mode === 'step') step++;
    if (ORDER.every(k => placed[k])) { say(`🏆 Баяр хүргэе! Компьютер бүрэн угсарлаа. Нийт ${points} оноо авлаа.`, 'ok'); return; }
    say(`✅ Зөв! +10 оноо. ` + (mode === 'step' ? `Дараагийн алхам: ${part(ORDER[step]).step}` : ''), 'ok');
  }

  /* ---------- pointer drag (works with mouse, touch and pen) ---------- */
  function slotAt(ev) {
    const r = $('#game-stage').getBoundingClientRect();
    const px = (ev.clientX - r.left) / r.width * 100, py = (ev.clientY - r.top) / r.height * 100, m = 2;
    let best = null, area = 1e9;
    ORDER.forEach(id => {
      const s = SLOTS[id];
      if (px >= s.x - m && px <= s.x + s.w + m && py >= s.y - m && py <= s.y + s.h + m && s.w * s.h < area) { best = id; area = s.w * s.h; }
    });
    return best;
  }
  function highlight(ev) {
    const id = slotAt(ev);
    document.querySelectorAll('#game-stage .slot').forEach(el => el.classList.toggle('near', el.dataset.id === id));
  }
  function startDrag(chip, e) {
    const id = chip.dataset.id, p = part(id), g = document.createElement('div');
    g.className = 'ghost'; g.style.background = p.color; if (id === 'psu') g.style.color = '#14213d';
    g.textContent = p.icon + ' ' + p.name; document.body.appendChild(g);
    const x0 = e.clientX, y0 = e.clientY; let moved = false;
    const place = ev => { g.style.left = ev.clientX + 'px'; g.style.top = ev.clientY + 'px'; };
    place(e);
    const mv = ev => { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 8) moved = true; place(ev); highlight(ev); };
    const up = ev => {
      window.removeEventListener('pointermove', mv); g.remove();
      document.querySelectorAll('#game-stage .slot').forEach(el => el.classList.remove('near'));
      if (moved) tryPlace(id, slotAt(ev));
      else { selected = selected === id ? null : id; draw(); }  // a tap selects the chip
    };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up, { once: true });
  }

  function init() {
    if (ready) return; ready = true;
    $('#game-tray').addEventListener('pointerdown', e => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      if (chip.classList.contains('locked')) { say('Эхлээд дээр заасан алхмыг хий.', 'bad'); return; }
      e.preventDefault(); startDrag(chip, e);
    });
    // keyboard: Enter on a chip selects it, Enter on a slot places it
    $('#game-tray').addEventListener('click', e => {
      const chip = e.target.closest('.chip');
      if (chip && e.detail === 0 && !chip.classList.contains('locked')) { selected = chip.dataset.id; draw(); }
    });
    $('#game-stage').addEventListener('click', e => {
      const s = e.target.closest('.slot');
      if (s && selected && !placed[s.dataset.id]) tryPlace(selected, s.dataset.id);
    });
    const setMode = m => { mode = m; $('#g-step').setAttribute('aria-pressed', m === 'step'); $('#g-free').setAttribute('aria-pressed', m === 'free'); reset(); };
    $('#g-step').onclick = () => setMode('step');
    $('#g-free').onclick = () => setMode('free');
    $('#g-reset').onclick = reset;
    $('#g-names').onchange = e => { showNames = e.target.checked; draw(); };
  }
  function reset() { step = 0; placed = {}; points = 0; selected = null; draw(); stepMsg(); }
  function start() { init(); reset(); }

  /* ---------- clickable diagram (everything is filled in) ---------- */
  function renderDiagram(el) {
    el.innerHTML = ''; el.classList.add('diag');
    ORDER.forEach(id => { const s = slotEl(id, true); s.onclick = () => App.openCard(part(id).id); el.appendChild(s); });
    const extra = document.getElementById('diagram-extra'); extra.innerHTML = '';
    ['case', 'cables', 'periph'].forEach(id => {
      const p = byId[id], b = document.createElement('button');
      b.className = 'btn'; b.style.background = p.color; b.textContent = p.icon + ' ' + p.name;
      b.onclick = () => App.openCard(id); extra.appendChild(b);
    });
  }

  window.Game2D = { start, renderDiagram, SLOTS };
})();