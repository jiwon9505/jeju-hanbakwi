import type { Metadata } from "next";
import Link from "next/link";
import { PRIVACY } from "@/lib/privacy-text";

export const metadata: Metadata = { title: PRIVACY.title };

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-[760px] px-6 py-10 text-kid-ink">
      <Link href="/" className="text-sm underline underline-offset-2">
        ← 꼬마 탐험대로 돌아가기
      </Link>
      <h1 className="mt-4 font-display text-4xl">{PRIVACY.title}</h1>
      <p className="mt-1 text-sm text-kid-ink/70">{PRIVACY.updated} · 학습용 초안</p>
      <p className="mt-4 leading-relaxed">{PRIVACY.intro}</p>
      {PRIVACY.sections.map((s) => (
        <section key={s.h} className="mt-6">
          <h2 className="font-display text-2xl">{s.h}</h2>
          {s.p.map((line) => (
            <p key={line} className="mt-1.5 leading-relaxed">
              {line}
            </p>
          ))}
        </section>
      ))}
    </main>
  );
}
