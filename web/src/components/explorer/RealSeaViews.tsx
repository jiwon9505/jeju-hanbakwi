// 해안 지도(그림) 뒤에 붙는 '실제 해안 풍경 보기' — 참고자료(트윈쉽스 R1) 4.1 AI 실사화 예시 이미지 3장.
// 원색 일러스트와 부딪치지 않게 굵은 테두리 · 튀는 그림자 대신 흰 바탕 · 얇은 테두리의 차분한 액자로 따로 감쌉니다.
// 이용 조건대로 사진마다 'AI 실사화 이미지' 표시와 출처를 원문 그대로 붙여요.
import Image from "next/image";
import { COPERNICUS_CREDIT, REAL_VIEWS } from "@/lib/explorer-data";
import type { UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";

export function RealSeaViews({ lang, t }: { lang: Lang; t: UiText }) {
  return (
    <section aria-labelledby="real-views-title" className="mx-auto max-w-[1200px] px-6 pb-14">
      <div className="rounded-card border border-kid-ink/25 bg-white p-5 sm:p-7">
        <h3 id="real-views-title" className="font-display text-[clamp(22px,3vw,30px)] leading-tight">
          {t.realTitle}
        </h3>
        <p className="mt-2 text-base leading-relaxed text-kid-ink/80">{t.realLead}</p>
        <ul className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
          {REAL_VIEWS.map((v) => (
            <li key={v.src}>
              <figure className="flex h-full flex-col overflow-hidden rounded-[14px] border border-kid-ink/20 bg-white">
                <div className="relative">
                  <Image src={v.src} alt={`${v.caption[lang]} (${t.realAi})`} width={1672} height={941} sizes="(max-width: 640px) 100vw, 380px" className="h-auto w-full" />
                  <span className="absolute left-2 top-2 rounded-pill bg-kid-ink/80 px-2.5 py-0.5 text-[12px] text-white">{t.realAi}</span>
                </div>
                <figcaption className="flex flex-1 flex-col gap-1 px-3.5 py-3">
                  <span className="text-lg">{v.title[lang]}</span>
                  <span className="text-sm text-kid-ink/70">{v.caption[lang]}</span>
                  <span lang="ko" className="mt-auto pt-1 text-[12px] leading-snug text-kid-ink/60">
                    {v.credit}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-relaxed text-kid-ink/70">{t.realNote}</p>
        <p className="mt-1 text-sm leading-relaxed text-kid-ink/70">{t.realTerms}</p>
        <p lang="en" className="mt-1 text-[12px] leading-snug text-kid-ink/50">
          {COPERNICUS_CREDIT}
        </p>
      </div>
    </section>
  );
}
