// 메뉴에 들어가는 해물 그림 — 이름만으로는 어떤 해물인지 모르는 아이도 그림으로 알아보게 해요. 꾸밈 그림이라 읽어 주지 않아요.
import type { SeafoodPicKey } from "@/lib/explorer-data";

const INK = "var(--color-kid-ink)";

export function SeafoodPic({ pic, className }: { pic: SeafoodPicKey; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={className} strokeLinejoin="round" strokeLinecap="round">
      {pic === "abalone" && (
        // 전복: 납작한 타원 껍데기 + 소용돌이 + 숨구멍 줄
        <g stroke={INK} strokeWidth="2">
          <ellipse cx="20" cy="21" rx="16" ry="12" fill="var(--color-kid-mint)" />
          <path d="M27 24 Q30 17 23 15 Q16 14 16 21 Q17 26 23 25" fill="none" />
          <g fill={INK} stroke="none">
            <circle cx="9" cy="19" r="1.4" />
            <circle cx="11.5" cy="14.5" r="1.4" />
            <circle cx="15.5" cy="11.5" r="1.4" />
          </g>
        </g>
      )}
      {pic === "tilefish" && (
        // 옥돔: 분홍빛 통통한 물고기 + 이마가 둥근 머리
        <g stroke={INK} strokeWidth="2">
          <path d="M6 21 Q8 11 20 11 Q29 11 32 19 L38 13 L37 27 L32 22 Q28 31 18 30 Q8 29 6 21 Z" fill="var(--color-kid-coral)" />
          <circle cx="12.5" cy="18" r="1.8" fill={INK} stroke="none" />
          <path d="M17 13 Q16 21 18 29" fill="none" />
          <path d="M22 11 Q24 7 28 9" fill="none" />
        </g>
      )}
      {pic === "hairtail" && (
        // 갈치: 은빛으로 길쭉한 띠 모양 물고기
        <g stroke={INK} strokeWidth="2">
          <path d="M3 27 Q8 18 18 17 Q28 16 37 6 Q33 16 24 21 Q14 26 3 27 Z" fill="var(--color-kid-sky)" />
          <circle cx="8" cy="23.5" r="1.4" fill={INK} stroke="none" />
          <path d="M14 20 Q22 18.5 30 12" fill="none" strokeDasharray="2 2.5" />
        </g>
      )}
      {pic === "urchin" && (
        // 성게: 까만 가시 공 + 노란 성게알
        <g stroke={INK} strokeWidth="2">
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            // 서버와 브라우저 그림이 같도록 소수 한 자리로 맞춰요
            const r = (n: number) => Math.round(n * 10) / 10;
            return <line key={i} x1={r(20 + Math.cos(a) * 9)} y1={r(21 + Math.sin(a) * 9)} x2={r(20 + Math.cos(a) * 17)} y2={r(21 + Math.sin(a) * 17)} />;
          })}
          <circle cx="20" cy="21" r="10" fill={INK} />
          <path d="M14 21 Q20 15 26 21 Q20 26 14 21 Z" fill="var(--color-kid-yellow)" />
        </g>
      )}
      {pic === "snail" && (
        // 보말: 뾰족한 작은 고둥
        <g stroke={INK} strokeWidth="2">
          <path d="M20 4 L32 30 Q20 37 8 30 Z" fill="var(--color-kid-yellow)" />
          <path d="M14.5 17 Q21 20 26.5 16.5" fill="none" />
          <path d="M11 24 Q21 28 29.5 23" fill="none" />
          <ellipse cx="20" cy="31" rx="5" ry="2.5" fill="#fff" />
        </g>
      )}
    </svg>
  );
}
