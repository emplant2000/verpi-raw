import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pi Demo | Testnet ログイン・決済",
  description: "Pi NetworkログインとTestnet少額決済のデモ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
