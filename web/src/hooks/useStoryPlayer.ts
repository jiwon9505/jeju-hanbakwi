// 그림 영상의 재생 상태. 시간 계산은 lib/story-timeline.ts 의 순수 함수에 맡깁니다.
// 0.1초마다 시계를 한 번 읽습니다 — 매 프레임 다시 그리지 않아도 그림은 CSS 애니메이션이 움직입니다.
"use client";

import { useEffect, useRef, useState } from "react";
import { advance, progressOf, shotAt, shotStart, stepShot, totalMs } from "@/lib/story-timeline";

const TICK_MS = 100;

export function useStoryPlayer(shots: number[]) {
  const [elapsed, setElapsedState] = useState(0);
  const [playing, setPlaying] = useState(true); // 영상 보기 버튼을 누르고 열리므로 바로 재생
  const last = useRef(0);
  const now = useRef(0); // 시계 콜백 안에서 최신 시각을 읽으려고 따로 둡니다
  // 장면을 건너뛸 때마다 늘어나는 번호. 같은 컷으로 돌아가도 그림 움직임을 처음부터 다시 그리게 합니다.
  const [seek, setSeek] = useState(0);

  /** 사용자가 시각을 옮길 때(다시 보기 · 장면 넘기기) */
  function setElapsed(ms: number) {
    now.current = ms;
    setElapsedState(ms);
    setSeek((n) => n + 1);
  }

  useEffect(() => {
    if (!playing) return;
    last.current = Date.now();
    const id = window.setInterval(() => {
      const t = Date.now();
      const next = advance(shots, now.current, t - last.current);
      last.current = t;
      now.current = next.elapsed;
      setElapsedState(next.elapsed);
      if (next.ended) setPlaying(false);
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [playing, shots]);

  const total = totalMs(shots);
  const ended = elapsed >= total;

  return {
    elapsed,
    total,
    playing,
    ended,
    shot: shotAt(shots, elapsed),
    seek,
    progress: progressOf(shots, elapsed),
    /** 재생 ↔ 일시정지. 끝난 뒤에 누르면 처음부터 */
    toggle() {
      if (ended) setElapsed(0);
      setPlaying(ended ? true : !playing);
    },
    restart() {
      setElapsed(0);
      setPlaying(true);
    },
    step(dir: 1 | -1) {
      setElapsed(stepShot(shots, Math.min(elapsed, total - 1), dir));
    },
    jump(index: number) {
      setElapsed(shotStart(shots, index));
    },
  };
}
