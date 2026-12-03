"use client";

// 걸어 다니는 바당이의 자리(왼쪽에서 몇 px)를 정해요. 잠깐마다, 그리고 화면을 내린 뒤에
// 바당이가 설 수 있는 칸마다 그 아래에 누르는 것(단추 · 링크 · 입력 칸 · 영상)이 있는지 보고, 빈 칸으로만 옮겨요.
// 빈 칸이 없으면 hidden=true — 바당이가 아래로 쏙 숨어 가리지 않아요.
import { useEffect, useRef, useState, type RefObject } from "react";
import { laneSlots, pickSlot } from "@/lib/badang-lane";

const CLICKABLE = "a, button, input, select, textarea, label, summary, video, [role='button'], [tabindex]:not([tabindex='-1'])";
const STEP = 48; // 칸 사이 간격(px)
const SIDE = 12; // 화면 양옆 여백(px)
const TICK_MS = 2600; // 이만큼마다 다음 칸으로

/** box: 바당이(말풍선 포함) 크기, bottom: 화면 아래에서 바당이 발까지 거리 */
export function useBadangDodge(self: RefObject<HTMLElement | null>, active: boolean, box = { w: 88, h: 104 }, bottom = 88) {
  const [x, setX] = useState(SIDE);
  const [hidden, setHidden] = useState(false);
  const slot = useRef(0);

  useEffect(() => {
    if (!active) return;
    // 그 칸에 바당이가 서면 아래에 누르는 것이 있는지 — 모서리 넷과 가운데를 찍어 봐요
    function isFree(left: number): boolean {
      const top = window.innerHeight - bottom - box.h;
      const xs = [left + 4, left + box.w / 2, left + box.w - 4];
      const ys = [top + 4, top + box.h / 2, top + box.h - 4];
      for (const px of xs)
        for (const py of ys)
          for (const el of document.elementsFromPoint(px, py)) {
            if (self.current?.contains(el)) continue;
            if (el.closest(CLICKABLE)) return false;
          }
      return true;
    }
    function move() {
      const lane = window.innerWidth - SIDE * 2 - box.w;
      const n = laneSlots(lane, STEP);
      const lefts = Array.from({ length: n }, (_, i) => SIDE + Math.min(i * STEP, lane));
      const next = pickSlot(lefts.map(isFree), Math.min(slot.current, n - 1));
      if (next === null) return setHidden(true);
      slot.current = next;
      setHidden(false);
      setX(lefts[next]);
    }
    move();
    const timer = window.setInterval(move, TICK_MS);
    // 화면을 내리면 아래 내용이 바뀌니, 멈춘 뒤 한 번 더 살펴요
    let wait = 0;
    const onScroll = () => {
      window.clearTimeout(wait);
      wait = window.setTimeout(move, 180);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(wait);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [active, self, box.w, box.h, bottom]);

  return { x, hidden };
}
