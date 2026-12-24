/* viewer3d.js — low-poly 3D computer parts (Three.js r128, no external model files)
   To use real models later: load a .glb in build() and replace the matching group. */
(function () {
  'use strict';
  const P = window.PARTS, byId = Object.fromEntries(P.map(p => [p.id, p]));
  const $ = s => document.querySelector(s);
  let renderer, scene, camera, root, groups = {}, labels = {}, raf = 0, running = false, ready = false;
  let explode = 0, explodeTarget = 0, rotX = -0.35, rotY = 0.6, dist = 15, spin = false, selected = null;
  let T; // short alias for window.THREE

  const mat = c => new T.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.65, metalness: 0.1 });
  const box = (w, h, d, c, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(c)); m.position.set(x || 0, y || 0, z || 0); return m; };
  const cyl = (r, h, c, x, y, z, seg) => { // cylinder whose axis points toward the viewer (z)
    const m = new T.Mesh(new T.CylinderGeometry(r, r, h, seg || 10), mat(c)); m.rotation.x = Math.PI / 2; m.position.set(x || 0, y || 0, z || 0); return m;
  };

  // id: lesson id, label: Mongolian label, home: assembled position, dir: explode direction
  function build() {
    const defs = [
      { id: 'mobo', home: [0, 0, 0], dir: [0, 0, -1.2], make: g => { g.add(box(7, 7, 0.2, 0x2e9e5b)); g.add(box(0.5, 6, 0.3, 0x1b6b3c, -3, 0, 0.2)); } },
      { id: 'cpu', home: [0, 1, 0.25], dir: [0, 0, 1], make: g => { g.add(box(1.3, 1.3, 0.2, 0xe0453a)); g.add(box(0.8, 0.8, 0.08, 0xf6c1bb, 0, 0, 0.14)); } },
      { id: 'cooler', home: [0, 1, 1.1], dir: [0, 0, 2.6], make: g => { g.add(cyl(1.2, 0.9, 0x2aa7d6)); g.add(cyl(0.9, 0.2, 0xcfeffa, 0, 0, 0.55)); } },
      { id: 'ram', home: [2.5, 1.2, 0.7], dir: [1.4, 0, 1.6], make: g => { [0, 0.5].forEach(o => g.add(box(0.2, 2.8, 1, 0x8a4fd8, o, 0, 0))); } },
      { id: 'storage', home: [0, -0.9, 0.2], dir: [0, -1, 1.2], make: g => { g.add(box(2.2, 0.7, 0.1, 0xf08c1a)); g.add(box(0.5, 0.5, 0.12, 0x333333, -0.6, 0, 0.1)); } },
      { id: 'gpu', home: [-0.4, -2.3, 1.0], dir: [-1.2, -0.8, 2.4], make: g => { g.add(box(5, 0.6, 1.5, 0xd63fa0)); g.add(cyl(0.6, 0.15, 0x222222, -1, 0, 0.8)); g.add(cyl(0.6, 0.15, 0x222222, 1, 0, 0.8)); } },
      { id: 'psu', home: [5.2, -2.8, 1.1], dir: [1.6, -1.2, 0], make: g => { g.add(box(2.6, 2.2, 2.2, 0xe6a800)); g.add(cyl(0.8, 0.1, 0x333333, 0, 0, 1.15)); } },
      { id: 'fans', home: [5.2, 2.4, 0.5], dir: [1.6, 1.2, 0.6], make: g => { g.add(box(2.2, 2.2, 0.3, 0x1fb5a8)); g.add(cyl(0.9, 0.15, 0x0b5f58, 0, 0, 0.2)); } }
    ];
    defs.forEach(d => {
      const g = new T.Group(); d.make(g);
      g.userData = { home: new T.Vector3(...d.home), dir: new T.Vector3(...d.dir) };
      g.position.copy(g.userData.home); root.add(g); groups[d.id] = g;
      g.traverse(o => { if (o.material) o.material.transparent = true; });
      const l = document.createElement('span'); l.textContent = byId[d.id].name; l.style.setProperty('--c', byId[d.id].color);
      $('#v3d-labels').appendChild(l); labels[d.id] = l;
    });
  }

  function init() {
    if (ready) return;
    T = window.THREE;
    if (!T) { $('#v3d-fallback').hidden = false; return; }
    ready = true;
    const holder = $('#v3d');
    renderer = new T.WebGLRenderer({ canvas: $('#v3d-canvas'), antialias: true, alpha: true });
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(40, 4 / 3, 0.1, 100);
    scene.add(new T.AmbientLight(0xffffff, 0.75));
    const dl = new T.DirectionalLight(0xffffff, 0.9); dl.position.set(5, 8, 10); scene.add(dl);
    root = new T.Group(); scene.add(root);
    build();
    new ResizeObserver(resize).observe(holder); resize();

    // pointer drag = rotate
    let down = false, lx = 0, ly = 0;
    holder.addEventListener('pointerdown', e => { down = true; lx = e.clientX; ly = e.clientY; holder.setPointerCapture(e.pointerId); });
    holder.addEventListener('pointermove', e => {
      if (!down) return;
      rotY += (e.clientX - lx) * 0.01; rotX = Math.max(-1.4, Math.min(1.4, rotX + (e.clientY - ly) * 0.01)); lx = e.clientX; ly = e.clientY;
    });
    holder.addEventListener('pointerup', () => down = false);
    holder.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY * 0.01); }, { passive: false });
    holder.addEventListener('keydown', e => {   // keyboard support
      const k = e.key;
      if (k === 'ArrowLeft') rotY -= 0.1; else if (k === 'ArrowRight') rotY += 0.1;
      else if (k === 'ArrowUp') rotX -= 0.1; else if (k === 'ArrowDown') rotX += 0.1;
      else if (k === '+' || k === '=') zoom(-1); else if (k === '-') zoom(1); else return;
      e.preventDefault();
    });

    $('#v-zoomin').onclick = () => zoom(-1.5);
    $('#v-zoomout').onclick = () => zoom(1.5);
    $('#v-explode').onclick = e => { explodeTarget = explodeTarget ? 0 : 1; e.target.setAttribute('aria-pressed', !!explodeTarget); };
    $('#v-spin').onclick = e => { spin = !spin; e.target.setAttribute('aria-pressed', spin); };

    // part list
    const list = $('#v-list');
    Object.keys(groups).forEach(id => {
      const p = byId[id], b = document.createElement('button');
      b.textContent = p.icon + ' ' + p.name; b.style.setProperty('--c', p.color); b.setAttribute('aria-pressed', 'false');
      b.onclick = () => select(selected === id ? null : id);
      list.appendChild(b);
    });
  }

  function zoom(d) { dist = Math.max(7, Math.min(28, dist + d)); }
  function select(id) {
    selected = id;
    document.querySelectorAll('#v-list button').forEach((b, i) => b.setAttribute('aria-pressed', Object.keys(groups)[i] === id));
    const info = $('#v-info');
    if (!id) { info.textContent = 'Жагсаалтаас хэсэг сонгоод тайлбарыг нь уншаарай.'; return; }
    const p = byId[id];
    info.innerHTML = `<b>${p.icon} ${p.name} (${p.en})</b><br>${p.analogy} ${p.does}`;
  }
  function resize() {
    const h = $('#v3d'); if (!h.clientWidth) return;
    renderer.setSize(h.clientWidth, h.clientHeight, false);
    camera.aspect = h.clientWidth / h.clientHeight; camera.updateProjectionMatrix();
  }

  const tmp = () => new window.THREE.Vector3();
  function frame() {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    if (spin) rotY += 0.006;
    explode += (explodeTarget - explode) * 0.1;
    root.rotation.set(rotX, rotY, 0);
    camera.position.set(0, 0, dist); camera.lookAt(0, 0, 0);
    const w = $('#v3d').clientWidth, h = $('#v3d').clientHeight;
    Object.keys(groups).forEach(id => { const g = groups[id]; g.position.copy(g.userData.home).addScaledVector(g.userData.dir, explode * 2.2); });
    root.updateMatrixWorld(true);   // refresh positions before projecting labels
    Object.keys(groups).forEach(id => {
      const g = groups[id];
      const op = selected && selected !== id ? 0.15 : 1;
      g.traverse(o => { if (o.material) o.material.opacity = op; });
      const v = tmp().setFromMatrixPosition(g.matrixWorld).project(camera);
      const l = labels[id]; l.style.left = (v.x * 0.5 + 0.5) * w + 'px'; l.style.top = (-v.y * 0.5 + 0.5) * h + 'px';
      l.style.opacity = op; l.style.fontWeight = selected === id ? 800 : 400;
    });
    renderer.render(scene, camera);
  }

  function start() { init(); if (!ready) return; if (!running) { running = true; resize(); frame(); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  window.Viewer3D = { start, stop };
})();