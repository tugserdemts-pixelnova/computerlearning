"use client";

import { useEffect } from "react";

const legacyScripts = [
  "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js",
  "/legacy/parts-data.js",
  "/legacy/game2d.js",
  "/legacy/viewer3d.js",
  "/legacy/app.js",
];

function loadScript(src) {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = resolve;
    document.body.appendChild(script);
  });
}

export default function HomePage() {
  useEffect(() => {
    if (window.__computerLearningScriptsLoaded) return;
    window.__computerLearningScriptsLoaded = true;
    legacyScripts.reduce((queue, src) => queue.then(() => loadScript(src)), Promise.resolve());
  }, []);

  return (
    <>
      <a className="skip" href="#main">Үндсэн агуулга руу очих</a>

      <header className="top">
        <button className="brand" data-page="home" aria-label="Нүүр хуудас">
          <span className="logo" aria-hidden="true">🖥️</span> Компьютер хэрхэн бүтдэг вэ?
        </button>
        <nav aria-label="Үндсэн цэс">
          <button data-page="home">Нүүр</button>
          <button data-page="diagram">Диаграм</button>
          <button data-page="viewer">3D харагдац</button>
          <button data-page="game">Угсрах тоглоом</button>
          <button data-page="quiz">Эцсийн тест</button>
          <button data-page="glossary">Толь бичиг</button>
          <button id="theme" aria-pressed="false">🌙 Харанхуй</button>
        </nav>
        <div className="hbar" role="progressbar" aria-label="Нийт явц" aria-valuemin="0" aria-valuemax="100">
          <i id="hbar" />
        </div>
      </header>

      <main id="main">
        <section className="page" id="page-home">
          <div className="hero">
            <h1>Өөрийн компьютерээ угсарцгаая!</h1>
            <p>Компьютер хэдэн хэсгээс бүтдэг вэ? Хэсэг бүр юу хийдэг вэ? Хичээлээ үзээд, тоглоомоор угсарч, шалгалт өгөөрэй.</p>
            <p className="prog-text" id="prog-text" />
            <div className="bigbar" aria-hidden="true"><i id="bigbar" /></div>
          </div>
          <h2>Хичээлүүд</h2>
          <div className="grid" id="lesson-grid" />
        </section>

        <section className="page" id="page-lesson" hidden><div id="lesson-body" /></section>

        <section className="page" id="page-diagram" hidden>
          <h1>Компьютерийн диаграм</h1>
          <p>Дурын хэсэг дээр дарж тайлбарыг нь уншаарай.</p>
          <div className="stage" id="diagram" />
          <div className="row" id="diagram-extra" />
        </section>

        <section className="page" id="page-viewer" hidden>
          <h1>3D харагдац</h1>
          <p>Хулганаар чирж эргүүл. Дугуйгаар (эсвэл + / − товчоор) ойртуул. «Тусгаарлах» товч хэсгүүдийг салгаж харуулна.</p>
          <div className="v3d-wrap">
            <div className="v3d" id="v3d" tabIndex="0" aria-label="3D загвар. Сумны товчоор эргүүлнэ, плюс минусаар ойртуулна.">
              <canvas id="v3d-canvas" />
              <div id="v3d-labels" aria-hidden="true" />
              <p id="v3d-fallback" className="warn" hidden>Three.js ачаалагдсангүй. Интернэт холболтоо шалгаарай.</p>
            </div>
            <aside className="v3d-side">
              <div className="row">
                <button className="btn" id="v-explode" aria-pressed="false">Тусгаарлах</button>
                <button className="btn alt" id="v-zoomin" aria-label="Ойртуулах">＋</button>
                <button className="btn alt" id="v-zoomout" aria-label="Холдуулах">－</button>
                <button className="btn alt" id="v-spin" aria-pressed="false">Өөрөө эргэх</button>
              </div>
              <div id="v-list" className="vlist" />
              <div id="v-info" className="vinfo" aria-live="polite">Жагсаалтаас хэсэг сонгоод тайлбарыг нь уншаарай.</div>
            </aside>
          </div>
        </section>

        <section className="page" id="page-game" hidden>
          <h1>Компьютер угсрах тоглоом</h1>
          <div className="row">
            <button className="btn" id="g-step" aria-pressed="true">Алхам алхмаар</button>
            <button className="btn alt" id="g-free" aria-pressed="false">Чөлөөт горим</button>
            <label className="chk"><input type="checkbox" id="g-names" /> Нэрийг харуулах</label>
            <button className="btn alt" id="g-reset">Дахин эхлэх</button>
            <strong className="pts" id="g-points" aria-live="polite">Оноо: 0</strong>
          </div>
          <p id="g-msg" className="msg" role="status" aria-live="polite" />
          <div className="stage game" id="game-stage" />
          <h2>Хэсгүүд</h2>
          <p className="muted">Хэсгийг чирж байр руу нь аваачаарай. Эсвэл хэсэг дээр дараад, дараа нь байр дээр дарж болно.</p>
          <div className="tray" id="game-tray" />
        </section>

        <section className="page" id="page-quiz" hidden><div id="quiz-area" /></section>

        <section className="page" id="page-glossary" hidden>
          <h1>Толь бичиг</h1>
          <label htmlFor="gl-search" className="muted">Үг хайх:</label>
          <input id="gl-search" type="search" placeholder="Жишээ нь: процессор, RAM..." />
          <dl id="gl-list" />
        </section>
      </main>

      <div className="modal" id="modal" hidden>
        <div className="card-pop" role="dialog" aria-modal="true" aria-labelledby="m-title">
          <button className="close" id="m-close" aria-label="Хаах">✕</button>
          <div id="m-body" />
        </div>
      </div>
    </>
  );
}
