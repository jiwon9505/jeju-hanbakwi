"use client";

// 화면 오른쪽 아래에 늘 떠 있는 '바당이의 허니-팁!' 단추. 맨 끝까지 내리지 않는 사람도 맛집 · 어린이 혜택을 찾게 해요.
// 누르면 #honey-tip(KidFoodTip)으로 넘어가고, 그 칸이 화면에 보이는 동안엔 가려지지 않게 숨어요.
import { HoneyPot } from "./HoneyPot";
import { useOnScreen } from "@/hooks/useOnScreen";
import type { UiText } from "@/lib/explorer-i18n";
import { HONEY_TIP_ID } from "@/lib/explorer-intro";

export function HoneyTipFab({ t }: { t: UiText }) {
  const tipVisible = useOnScreen(HONEY_TIP_ID);
  return (
    <a
      href={`#${HONEY_TIP_ID}`}
      aria-hidden={tipVisible}
      tabIndex={tipVisible ? -1 : undefined}
      className={`honey-fab fixed bottom-4 right-4 z-40 flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-pill border-[2.5px] border-kid-ink bg-kid-yellow py-1.5 pl-1.5 pr-4 no-underline shadow-pop-lg transition-[opacity,transform] duration-300 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none ${
        tipVisible ? "pointer-events-none translate-y-4 opacity-0" : "opacity-100"
      }`}
    >
      <HoneyPot className="honey-sticker h-11 w-11 shrink-0" />
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="font-display text-[17px]">{t.foodFab}</span>
        <span className="text-[12px] text-kid-ink/80">{t.foodFabSub}</span>
      </span>
    </a>
  );
}
