# 🖥️ Компьютер хэрхэн бүтдэг вэ? / How Is a Computer Built?

Монгол хэлээр бичсэн, 6-р ангийн сурагчдад зориулсан интерактив сургалтын вэбсайт. Компьютерийн үндсэн хэсэг бүр юу хийдэг, хэрхэн угсардгийг хичээл, тоглоом, 3D загвар, шалгалтаар сурна.

An interactive learning website in Mongolian for 6th graders (ages 11–12). Students learn what each main part of a computer does and how to assemble it, through lessons, a game, 3D models and quizzes.

**Live demo / Онлайнаар үзэх:** https://tugserdemts-pixelnova.github.io/computerlearning/ *(after enabling GitHub Pages)*

---

## ✨ Онцлог / Features

| Онцлог | Тайлбар |
|---|---|
| 📚 11 хичээл | Корпус, эх хавтан, процессор, хөргөгч, санах ой, хатуу диск, видео карт, тэжээлийн блок, кабель, сэнс, захын төхөөрөмж |
| 🛠️ Угсрах тоглоом | Хэсгийг чирж байранд нь тавина. Алхам алхмаар болон чөлөөт горимтой |
| 🖱️ Дарж болдог диаграм | Хэсэг дээр дарахад мэдээллийн карт нээгдэнэ |
| 🧊 3D харагдац | Three.js, эргүүлэх, ойртуулах, тусгаарлах (explode) |
| 🎬 Видео | Хичээл бүрт нэг холбоос ба бичвэр |
| 📝 Эцсийн тест | 15 асуулт (сонгох, холбох, дарааллаар байрлуулах) ба хэвлэж болох гэрчилгээ |
| 🏅 Явц | Тэмдэг, явцын шугам. Хөтөч дээр (localStorage) хадгална |
| 📖 Толь бичиг | Хайлттай |
| 🌙 Харанхуй горим | Сонголтоор |

Accessibility: keyboard navigation, readable fonts with Cyrillic support, good contrast, no flashing animations.

## 🚀 Ажиллуулах / Run

Хуулж аваад `index.html` файлыг хөтчөөр (Chrome, Edge, Firefox) нээхэд л болно. Угсаргаа шаардлагагүй (no build step).

```bash
git clone https://github.com/tugserdemts-pixelnova/computerlearning.git
cd computerlearning
# open index.html in your browser
```

> 3D хэсэг Three.js-ийг интернэтээс ачаалдаг. Интернэтгүй ажиллуулах бол [Three.js r128](https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js)-ийг `three.min.js` нэрээр хавтсанд хадгалаад `index.html` дахь `<script>` мөрийг `<script src="three.min.js"></script>` болгоно.

## 📁 Бүтэц / Project structure

```
index.html     Page skeleton (all sections)
style.css      Themes, layout, game stage, 3D viewer, quiz, certificate
parts-data.js  ALL lesson text, build order, glossary extras (edit this!)
app.js         Navigation, lessons, quizzes, certificate, glossary, progress
game2d.js      2D build simulator + clickable diagram
viewer3d.js    Three.js low-poly 3D viewer
```

## 👩‍🏫 Багшид / For teachers

- **Агуулга засах:** `parts-data.js` файлд хичээл бүрийн бичвэр байна. Хашилтын доторх текстийг л засна.
- **Видео нэмэх:** хичээл бүрийн `video: ""` хэсэгт YouTube-ийн embed холбоос бичнэ.
  `video: "https://www.youtube.com/embed/VIDEO_ID"`
  Видеоны доорх бичвэрийг `transcript` хэсэгт солино.
- **Өөрийн асуулт нэмэх:** хичээлд
  `quiz: [{ text: "Асуулт?", options: ["А", "Б", "В"], answer: 0 }]` нэмнэ (`answer` нь 0-ээс эхэлнэ). Нэмэхгүй бол 3 асуултыг автоматаар үүсгэнэ.
- **Явцыг шинэчлэх:** хөтчийн сайтын өгөгдлийг (site data) цэвэрлэнэ.

## 🔧 Дараа солих зүйлс / Things to replace later

- [ ] YouTube видео холбоосууд (`video` in `parts-data.js`), одоогоор хоосон
- [ ] Видеоны бичвэрүүд (`transcript`), одоогоор түр бичвэр
- [ ] Жинхэнэ 3D загвар (`.glb`), одоогоор кодоор зурсан загвар. `viewer3d.js` доторх `build()`-г засна
- [ ] Зураг ба зургийн тайлбар (alt text), одоо emoji ашигласан
- [ ] Хэл найруулгыг Монгол хэлний багшаар нэг удаа шалгуулах

## 🌐 GitHub Pages

**Settings → Pages → Deploy from a branch → `main` / `(root)`**. Нэг минутын дараа сайт дээрх хаягаар нээгдэнэ.

## 🧰 Technology

Plain HTML, CSS and JavaScript. [Three.js](https://threejs.org/) r128 from CDN. No framework and no build step.

## 📄 License

Add a license of your choice (for example MIT) before sharing publicly.