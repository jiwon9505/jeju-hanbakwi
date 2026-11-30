// 핵심 구성 3 — 지킬 것과 공식 안내 링크. 배편·개방 시간은 지어내지 않고 링크로만 안내합니다.
import { ExternalLink } from "lucide-react";
import { LookOnlyIcon } from "./LookOnlyIcon";
import { OFFICIAL_LINKS } from "@/lib/explorer-data";
import type { UiText } from "@/lib/explorer-i18n";

export function Manners({ t }: { t: UiText }) {
  const rules = [
    { title: t.r1, desc: t.r1d, bg: "bg-kid-coral-light" },
    { title: t.r2, desc: t.r2d, bg: "bg-kid-mint-light" },
    { title: t.r3, desc: t.r3d, bg: "bg-kid-lime-light" },
  ];
  return (
    <section id="manners" className="scroll-mt-4 bg-kid-ink text-white">
      <div className="mx-auto flex max-w-[1200px] flex-wrap gap-10 px-6 py-14">
        <div className="min-w-0 flex-[1_1_420px]">
          <div className="text-base text-white/80">{t.sec3Label}</div>
          <div className="mt-1.5 flex flex-wrap items-center gap-6">
            <h2 className="max-w-[300px] font-display text-[clamp(30px,4vw,46px)] leading-tight">{t.sec3Title}</h2>
            <div
              role="img"
              aria-label={t.badge}
              className="flex h-[156px] w-[156px] shrink-0 rotate-[8deg] flex-col items-center justify-center gap-1 rounded-full border-[3px] border-white bg-kid-yellow p-3.5 text-center text-kid-ink outline outline-[3px] outline-kid-ink"
            >
              <LookOnlyIcon width={96} />
              <span className="font-display text-lg leading-tight">{t.badge}</span>
            </div>
          </div>
          <div className="mt-6 flex flex-col gap-2.5 text-kid-ink">
            {rules.map((r) => (
              <div key={r.title} className={`rounded-2xl px-4 py-3.5 ${r.bg}`}>
                <div className="text-xl">{r.title}</div>
                <div className="mt-0.5 text-base text-kid-ink/80">{r.desc}</div>
              </div>
            ))}
          </div>
          <p className="mt-3.5 text-base text-white/85">{t.wave}</p>
        </div>

        <div className="min-w-0 flex-[1_1_420px]">
          <h3 className="font-display text-[28px]">{t.officialTitle}</h3>
          <p className="mt-2.5 text-base leading-relaxed text-white/85">{t.officialNote}</p>
          <div className="mt-[18px] grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-2.5">
            {OFFICIAL_LINKS.map((link) => {
              const title = t[link.id];
              const desc = t[`${link.id}D` as keyof UiText];
              const body = (
                <>
                  <span className="flex items-center gap-1.5 text-lg">
                    {title}
                    {link.href && <ExternalLink size={16} aria-hidden="true" />}
                  </span>
                  <span className="text-sm text-kid-ink/70">{desc}</span>
                </>
              );
              // 주소를 정하지 못한 해운사 칸은 링크 대신 자리만 보여 줍니다.
              return link.href ? (
                <a
                  key={link.id}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 flex-col gap-1 rounded-[14px] bg-white px-4 py-3.5 text-kid-ink no-underline"
                >
                  {body}
                </a>
              ) : (
                <div key={link.id} className="flex min-h-12 flex-col gap-1 rounded-[14px] bg-kid-yellow px-4 py-3.5 text-kid-ink">
                  {body}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
