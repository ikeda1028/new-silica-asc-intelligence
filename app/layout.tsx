import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ニューシリカASCインテリジェンス",
  description: "ニューシリカジャパン向けに、ASC素材の用途、規制、市場、研究連携、社会実装を継続監視するインテリジェンスサイト"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
