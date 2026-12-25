# Компьютер хэрхэн бүтдэг вэ?

Монгол хэл дээрх, 6-р ангийн сурагчдад зориулсан компьютерийн эд ангийн интерактив хичээл. Хичээл, угсрах тоглоом, 2D диаграм, 3D загвар, шалгалттай.

## Ажиллуулах

Node.js 20.9 эсвэл түүнээс шинэ хувилбар шаардлагатай.

```bash
npm install
npm run dev
```

Дараа нь `http://localhost:3000` хаягаар нээнэ. Production хувилбар үүсгэхдээ `npm run build`, ажиллуулахдаа `npm run start` ашиглана.

## Төслийн бүтэц

- `app/page.js` — Next.js хуудсын React бүтэц
- `app/layout.js` — root layout, хэл болон мета мэдээлэл
- `app/globals.css` — өнгө, layout, responsive дүрэм
- `public/legacy/parts-data.js` — хичээлийн агуулга
- `public/legacy/app.js` — lesson navigation, quiz, progress, glossary
- `public/legacy/game2d.js` — 2D угсрах тоглоом, диаграм
- `public/legacy/viewer3d.js` — Three.js 3D харагдац

Хуучин интерактив logic-ийг Next.js client page-д холбоод хадгалсан. Шинэ UI хэсгүүдийг React component болгон `app/page.js`-ээс эхэлж өргөжүүлж болно.
