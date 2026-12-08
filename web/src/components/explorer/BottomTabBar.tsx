"use client";

// 휴대폰(768px 미만) 화면 아래에 늘 붙어 있는 탭 다섯 개 — 앱 하단 탭과 같아요. 넓은 화면에서는 머리말 메뉴를 씁니다.
// 엄지로 누르기 쉽게 칸 높이는 64px, 글자는 13px 이상(탭 이름은 짧은 라벨이라 본문 16px 기준과 따로 둡니다).
import { NavIcon } from "./NavIcon";
import { useActiveTab } from "@/hooks/useActiveTab";
import { BOTTOM_TABS, tabLabel } from "@/lib/bottom-tabs";
import type { UiText } from "@/lib/explorer-i18n";
import type { Lang } from "@/lib/explorer-types";

export function BottomTabBar({ lang, t }: { lang: Lang; t: UiText }) {
  const active = useActiveTab();
  return (
    <nav
      aria-label={t.navLabel}
      className="fixed inset-x-0 bottom-0 z-40 border-t-[2.5px] border-kid-ink bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {BOTTOM_TABS.map((b) => {
          const on = b.id === active;
          return (
            <li key={b.id}>
              <a
                href={b.href}
                aria-current={on ? "location" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-0.5 px-0.5 text-center text-[15px] leading-tight no-underline keep-ko ${on ? "bg-kid-yellow-light font-bold" : ""}`}
              >
                <NavIcon name={b.icon} size={on ? 30 : 26} />
                {tabLabel(b.id, t, lang)}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
