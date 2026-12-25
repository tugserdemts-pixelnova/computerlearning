import "./globals.css";

export const metadata = {
  title: "Компьютер хэрхэн бүтдэг вэ?",
  description: "Компьютерийн эд ангийг таньж, угсарч сурцгаая.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="mn">
      <body>{children}</body>
    </html>
  );
}
