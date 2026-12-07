"use client";

// 지금 보고 있는 구역의 탭 — 아래 탭(휴대폰)에 불을 켜려고 써요. 계산은 lib/bottom-tabs.ts 의 activeTab.
import { useEffect, useState } from "react";
import { activeTab, SECTION_TAB, type TabId } from "@/lib/bottom-tabs";

export function useActiveTab(): TabId {
  const [tab, setTab] = useState<TabId>("home");
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const tops = SECTION_TAB.map(([id, t]) => {
        const el = document.getElementById(id);
        return { tab: t, top: el ? el.getBoundingClientRect().top + window.scrollY : null };
      });
      // 화면 위에서 1/3 쯤 되는 선을 지난 구역을 '보고 있는' 구역으로
      setTab(activeTab(tops, window.scrollY + window.innerHeight / 3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return tab;
}
