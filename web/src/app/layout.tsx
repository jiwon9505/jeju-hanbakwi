import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { Header } from "@/components/Header";
import { BRAND } from "@/lib/brand";
import { doldam } from "@/lib/fonts";

export const metadata: Metadata = {
  title: { default: `${BRAND.name} - ${BRAND.tagline}`, template: `%s | ${BRAND.name}` },
  description: BRAND.description,
};

export const viewport: Viewport = { themeColor: "#F26B1D" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // 돌담체 변수(--font-doldam)를 html 에 걸어 globals.css 의 --font-sans 가 쓰게 합니다.
    <html lang="ko" className={doldam.variable}>
      <body className="min-h-screen antialiased">
        <AuthProvider>
          <Header />
          {/* 아래 pb-24 는 좁은 화면에서 하단 탭에 내용이 가리지 않게 하는 여백 */}
          <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 md:pb-12">{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
