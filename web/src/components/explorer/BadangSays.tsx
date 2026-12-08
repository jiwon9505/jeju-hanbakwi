// 바당이 말풍선(왼쪽) — 바당이 플래너와 챗봇이 함께 써요.
import { BadangWink } from "./BadangWink";

export function BadangSays({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-kid-ink bg-kid-sky">
        <BadangWink className="h-9 w-9" />
      </span>
      <div className="min-w-0 rounded-[14px] rounded-tl-sm border-2 border-kid-ink bg-kid-yellow-light px-3 py-2 text-[17px] leading-snug">{children}</div>
    </div>
  );
}
