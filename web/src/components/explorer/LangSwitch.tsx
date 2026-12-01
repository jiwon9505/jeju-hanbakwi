// 언어 고르기 단추 묶음. 머리 메뉴와 시작 화면이 함께 씁니다.
import { Globe } from "lucide-react";
import { htmlLang } from "@/lib/explorer";
import { LANG_OPTIONS } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";

// 단추 글자 두께를 맞추려고: 한글 글꼴(Do Hyeon)에는 일본어 · 중국어 글자가 없어 얇은 글꼴로 바뀌므로,
// 그 두 단추는 globals.css 에서 불러오는 Noto Sans JP · TC 의 굵은 두께(800)로 그립니다.
const BUTTON_FONT: Record<Lang, string> = {
  ko: "font-kid",
  en: "font-kid",
  ja: "font-jp font-extrabold",
  zh: "font-tc font-extrabold",
};

export function LangSwitch({ lang, label, onChange }: { lang: Lang; label: string; onChange: (l: Lang) => void }) {
  return (
    <div role="group" aria-label={label} className="flex min-w-0 items-center gap-0.5 rounded-pill border-2 border-kid-ink bg-kid-sky p-1 sm:gap-1">
      <Globe size={20} className="mx-1 shrink-0" aria-hidden="true" />
      {LANG_OPTIONS.map((o) => (
        <button
          key={o.code}
          type="button"
          lang={htmlLang(o.code)}
          aria-pressed={o.code === lang}
          onClick={() => onChange(o.code)}
          className={`min-h-10 min-w-10 whitespace-nowrap rounded-pill px-2 text-[15px] sm:min-w-11 sm:px-3 ${BUTTON_FONT[o.code]} ${o.code === lang ? "bg-kid-ink text-white" : "text-kid-ink"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
