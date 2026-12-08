// 맨 아래 바닥 — 필수 고지 · 참고 출처 · 주의사항을 세 칸으로 모아 한눈에 보게 합니다.
// 참고자료(트윈쉽스 R1) 2절(학습용 결과물 표시 · 권리) · 1절(공식 링크)을 따릅니다.
import Link from "next/link";
import { ConsentFooter } from "./ConsentFooter";
import { JEJUEO_LINKS, OFFICIAL_LINKS, REF_LINKS, WORDS } from "@/lib/explorer-data";
import type { UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";

function FootBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <h2 className="text-base text-kid-ink">{title}</h2>
      <div className="mt-1.5 flex flex-col gap-1 text-[15px] leading-snug">{children}</div>
    </div>
  );
}

export function SiteFooter({ lang, t }: { lang: Lang; t: UiText }) {
  // 낱말 카드 이야기 출처(한국문화원연합회 · UNESCO · 제주어왓)는 겹치지 않게 한 번씩만
  const storySources = WORDS.map((w) => w.ref).filter((r, i, all) => all.findIndex((x) => x.href === r.href) === i);
  const sources: [string, string][] = [
    ...OFFICIAL_LINKS.filter((l) => l.href).map((l) => [l.href as string, t[l.id]] as [string, string]),
    ...JEJUEO_LINKS.map((l) => [l.href, t[l.id]] as [string, string]),
    [REF_LINKS.dolphinLaw, t.linkLaw],
    [REF_LINKS.jejuGov, t.linkJeju],
    ...storySources.filter((r) => ![...OFFICIAL_LINKS, ...JEJUEO_LINKS].some((l) => l.href === r.href)).map((r) => [r.href, r.source[lang]] as [string, string]),
  ];
  const link = "text-kid-ink underline underline-offset-2";

  return (
    <footer className="border-t-[2.5px] border-kid-ink bg-white text-kid-ink/75">
      <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6 px-6 pb-36 pt-8">
        <FootBlock title={t.footNoticeT}>
          <p className="text-[17px] text-kid-ink">{t.foot1}</p>
          {/* footRights 에 '참고: 트윈쉽스 … 참고자료(R1)'가 이미 들어 있어 따로 적지 않아요 */}
          <p>{t.footRights}</p>
        </FootBlock>
        {/* AI 실사화 이미지 · AI 생성 영상은 따로 한 칸에 모아 밝혀요 */}
        <FootBlock title={t.footAiT}>
          <p>{t.footAiPhoto}</p>
          <p>{t.videoAi}</p>
          <p>{t.aiUse}</p>
        </FootBlock>
        <FootBlock title={t.footSrcT}>
          <ul className="flex flex-wrap gap-x-3 gap-y-1">
            {sources.map(([href, label]) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer" className={link}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </FootBlock>
        <FootBlock title={t.footCautionT}>
          <p>{t.footCaution}</p>
          <ConsentFooter />
          <p>
            {t.foot2} ·{" "}
            <a href={REF_LINKS.jejueo} target="_blank" rel="noopener noreferrer" className={link}>
              {t.footJejueo}
            </a>
          </p>
          <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
            <Link href="/explore" className={link}>
              {t.footExplore}
            </Link>
            <Link href="/admin" className={link}>
              {t.footAdmin}
            </Link>
          </p>
        </FootBlock>
      </div>
    </footer>
  );
}
