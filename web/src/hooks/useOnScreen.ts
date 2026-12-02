"use client";

// 어떤 칸이 지금 화면에 보이는지 — 허니-팁 칸이 보이는 동안엔 떠 있는 단추를 숨기려고 써요.
import { useEffect, useState } from "react";

export function useOnScreen(id: string): boolean {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = document.getElementById(id);
    // IntersectionObserver 가 없는 옛 브라우저에서는 그냥 단추를 계속 보여 줘요
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, [id]);
  return visible;
}
