"use client";

// 푸터의 개인정보 줄 — 처리방침 링크와 '동의 철회'(브라우저에 저장된 동의 기록 지우기).
import { useState } from "react";
import { withdrawConsent } from "@/lib/consent";

export function ConsentFooter() {
  const [done, setDone] = useState(false);
  const link = "inline-flex min-h-12 items-center text-kid-ink underline underline-offset-2"; // 휴대폰에서 손가락으로 누르기 쉽게 48px
  return (
    <p>
      <a href="/privacy" className={link}>
        개인정보 처리방침
      </a>{" "}
      ·{" "}
      <button
        type="button"
        className={link}
        onClick={() => {
          withdrawConsent(window.localStorage);
          setDone(true);
        }}
      >
        동의 철회
      </button>
      {done && <span role="status"> — 동의 기록을 지웠어요. 플래너를 쓸 때 다시 물어봐요.</span>}
    </p>
  );
}
