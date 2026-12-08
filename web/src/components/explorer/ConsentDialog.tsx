"use client";

// 개인정보 수집·이용 동의 창 — 글을 서버로 보내기 전(플래너)에 한 번 띄워요. 필수 두 칸을 모두 체크해야 [동의하고 계속]이 눌려요.
// 동의하지 않아도 지도 · 낱말 · 영상 · 게임은 그대로 쓸 수 있어요(닫으면 창만 사라져요).
import { useState } from "react";
import { canAgree } from "@/lib/consent";
import { PRIVACY } from "@/lib/privacy-text";

export function ConsentDialog({ onAgree, onCancel }: { onAgree: (guardian: boolean) => void; onCancel: () => void }) {
  const [collect, setCollect] = useState(false);
  const [age, setAge] = useState(false);
  const [guardian, setGuardian] = useState(false);
  const ok = canAgree({ collect, age });
  const box = "mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-kid-orange)]";

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="consent-title" className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-2 sm:items-center">
      <div className="flex max-h-[calc(100dvh-1rem)] w-full max-w-[460px] flex-col overflow-hidden rounded-card border-[2.5px] border-kid-ink bg-white shadow-pop-lg">
        <h2 id="consent-title" className="border-b-[2.5px] border-kid-ink bg-kid-sky px-4 py-3 font-display text-2xl">
          개인정보 수집·이용 동의
        </h2>
        <div className="flex flex-col gap-3 overflow-y-auto p-4 text-[18px] leading-snug">
          <p>바당이가 일정을 짜려면 쓴 글을 서버로 보내야 해요. 아래 내용을 보호자와 함께 읽어 주세요.</p>
          <dl className="flex flex-col gap-2 rounded-[14px] border-2 border-kid-ink bg-kid-yellow-light p-3">
            {PRIVACY.summary.map(([k, v]) => (
              <div key={k}>
                <dt className="font-display text-base">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <a href="/privacy" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            개인정보 처리방침 전문 보기
          </a>
          <label className="flex gap-2">
            <input type="checkbox" checked={collect} onChange={(e) => setCollect(e.target.checked)} className={box} />
            <span>
              <b>(필수)</b> 위 내용으로 개인정보를 수집·이용하는 것에 동의합니다.
            </span>
          </label>
          <label className="flex gap-2">
            <input type="checkbox" checked={age} onChange={(e) => setAge(e.target.checked)} className={box} />
            <span>
              <b>(필수)</b> 만 14세 이상이거나, 만 14세 미만이면 보호자가 함께 읽고 동의합니다.
            </span>
          </label>
          <label className="flex gap-2">
            <input type="checkbox" checked={guardian} onChange={(e) => setGuardian(e.target.checked)} className={box} />
            <span>(선택) 만 14세 미만이라 보호자와 함께 동의해요.</span>
          </label>
        </div>
        <div className="flex gap-2 border-t-[2.5px] border-kid-ink p-3">
          <button type="button" onClick={onCancel} className="min-h-11 grow rounded-pill border-2 border-kid-ink bg-white px-4">
            동의하지 않고 닫기
          </button>
          <button type="button" disabled={!ok} onClick={() => onAgree(guardian)} className="min-h-11 grow rounded-pill border-2 border-kid-ink bg-kid-orange px-4 text-white shadow-pop disabled:opacity-40 disabled:shadow-none">
            동의하고 계속
          </button>
        </div>
      </div>
    </div>
  );
}
