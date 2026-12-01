// 언어 고르기 단추 묶음. 머리 메뉴와 시작 화면이 함께 씁니다.
import { Globe } from "lucide-react";
import { htmlLang } from "@/lib/explorer";
import { LANG_OPTIONS } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";

export function LangSwitch({ lang, label, onChange }: { lang: Lang; label: string; onChange: (l: Lang) => void }) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-1 rounded-pill border-2 border-kid-ink bg-kid-sky p-1">
      <Globe size={20} className="mx-1" aria-hidden="true" />
      {LANG_OPTIONS.map((o) => (
        <button
          key={o.code}
          type="button"
          lang={htmlLang(o.code)}
          aria-pressed={o.code === lang}
          onClick={() => onChange(o.code)}
          className={`min-h-10 min-w-11 rounded-pill px-3 text-[15px] ${o.code === lang ? "bg-kid-ink text-white" : "text-kid-ink"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
