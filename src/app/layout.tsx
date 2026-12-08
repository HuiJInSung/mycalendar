import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "互動式行事曆",
  description: "可切換年份的互動式行事曆：找日期、算間隔、看日曆。",
};

export const viewport: Viewport = {
  themeColor: "#2EA7FF",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
