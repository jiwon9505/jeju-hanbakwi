import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BRAND } from "@/lib/brand";
import { doldam } from "@/lib/fonts";

export const metadata: Metadata = {
  title: { default: `${BRAND.name} - ${BRAND.tagline}`, template: `%s | ${BRAND.name}` },
  description: BRAND.description,
};

export const viewport: Viewport = { themeColor: "#FF4D12" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // 돌담체 변수(--font-doldam)를 html 에 걸어 globals.css 의 --font-sans 가 쓰게 합니다.
    <html lang="ko" className={doldam.variable}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
