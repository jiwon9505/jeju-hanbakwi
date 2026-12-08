"use client";

// 화면 오른쪽 아래에 늘 떠 있는 '바당이의 허니-팁!' 단추. 맨 끝까지 내리지 않는 사람도 맛집 · 어린이 혜택을 찾게 해요.
// 누르면 #honey-tip(KidFoodTip)으로 넘어가고, 그 칸이 화면에 보이는 동안엔 가려지지 않게 숨어요.
// 늘 떠 있어서 화면을 가리지 않게 작게 · 투명하게(55%) 두고, 손가락을 올리거나 키보드로 고르면 또렷해져요.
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
      className={`honey-fab fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-3 md:bottom-3 z-40 flex min-h-12 max-w-[calc(100vw-1.5rem)] items-center gap-1 rounded-pill border-2 border-kid-ink bg-kid-yellow py-0.5 pl-0.5 pr-2.5 no-underline shadow-pop transition-[opacity,transform] duration-300 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none ${
        tipVisible ? "pointer-events-none translate-y-4 opacity-0" : "opacity-55 hover:opacity-100 focus-visible:opacity-100 active:opacity-100"
      }`}
    >
      <HoneyPot className="honey-sticker h-6 w-6 shrink-0" />
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="font-display text-[14px]">{t.foodFab}</span>
        {/* 휴대폰에선 한 줄만 — 작게 떠 있어 아래 글을 덜 가리게 */}
        <span className="hidden text-[14px] text-kid-ink/80 sm:block">{t.foodFabSub}</span>
      </span>
    </a>
  );
}
