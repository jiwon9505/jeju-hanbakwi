// 메뉴에 들어가는 음식 그림 — 이름만으로는 어떤 음식인지 모르는 아이도 그림으로 알아보게 해요. 꾸밈 그림이라 읽어 주지 않아요.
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
      {pic === "sushi" && (
        // 초밥: 하얀 밥 위에 줄무늬 생선 한 점
        <g stroke={INK} strokeWidth="2">
          <rect x="7" y="20" width="26" height="12" rx="6" fill="#fff" />
          <path d="M5 21 Q6 13 20 13 Q34 13 35 21 Q20 25 5 21 Z" fill="var(--color-kid-coral)" />
          <path d="M14 15 L12 21 M21 14 L20 22 M28 15 L28 21" fill="none" stroke="#fff" strokeWidth="1.6" />
        </g>
      )}
      {pic === "meatNoodle" && (
        // 고기국수: 그릇에 뽀얀 국물 · 면 · 돼지고기 두 점
        <g stroke={INK} strokeWidth="2">
          <path d="M4 18 H36 Q35 33 20 34 Q5 33 4 18 Z" fill="var(--color-kid-sky)" />
          <path d="M8 18 Q12 14 16 18 Q20 14 24 18 Q28 14 32 18" fill="#fff" />
          <rect x="11" y="10" width="9" height="6" rx="2" fill="var(--color-kid-coral-light)" transform="rotate(-12 15 13)" />
          <rect x="20" y="9" width="9" height="6" rx="2" fill="var(--color-kid-coral-light)" transform="rotate(10 24 12)" />
        </g>
      )}
      {pic === "mackerel" && (
        // 고등어 · 전갱이: 등에 파란 물결무늬가 있는 날씬한 물고기
        <g stroke={INK} strokeWidth="2">
          <path d="M5 21 Q10 12 22 13 Q30 14 33 19 L38 14 L38 28 L33 23 Q29 29 20 29 Q10 29 5 21 Z" fill="#fff" />
          <path d="M8 18 Q12 13 22 13 Q30 14 33 19 Q24 17 16 19 Q11 20 8 18 Z" fill="var(--color-kid-blue)" />
          <path d="M14 15 Q16 17 18 15 M20 14.5 Q22 16.5 24 14.5" fill="none" strokeWidth="1.4" />
          <circle cx="10.5" cy="21" r="1.6" fill={INK} stroke="none" />
        </g>
      )}
      {pic === "buckwheat" && (
        // 순메밀 냉면: 그릇에 잿빛 메밀면 · 삶은 달걀 반쪽 · 얼음
        <g stroke={INK} strokeWidth="2">
          <path d="M4 19 H36 Q35 33 20 34 Q5 33 4 19 Z" fill="var(--color-kid-sky)" />
          <path d="M8 19 Q11 15 14 19 Q17 15 20 19 Q23 15 26 19 Q29 15 32 19" fill="#c9bfae" />
          <path d="M14 13 Q19 6 24 13 Z" fill="#fff" />
          <circle cx="19" cy="11.5" r="2" fill="var(--color-kid-yellow)" strokeWidth="1.4" />
          <rect x="27" y="10" width="6" height="6" rx="1.5" fill="#fff" transform="rotate(15 30 13)" strokeWidth="1.6" />
        </g>
      )}
      {pic === "beefSoup" && (
        // 맑은 해장국: 뚝배기에 맑은 국물 · 콩나물 · 파
        <g stroke={INK} strokeWidth="2">
          <path d="M5 18 H35 L33 32 Q20 36 7 32 Z" fill="var(--color-kid-ink)" />
          <ellipse cx="20" cy="18" rx="15" ry="4" fill="var(--color-kid-yellow-light)" />
          <path d="M12 17 q2 -4 4 -1 M20 16 q2 -4 4 -1" fill="none" strokeWidth="1.6" />
          <circle cx="16" cy="19" r="1.2" fill="var(--color-kid-lime)" strokeWidth="1" />
          <circle cx="26" cy="18.5" r="1.2" fill="var(--color-kid-lime)" strokeWidth="1" />
          <path d="M14 10 q-2 -3 0 -5 M20 10 q-2 -3 0 -5 M26 10 q-2 -3 0 -5" fill="none" strokeWidth="1.6" />
        </g>
      )}
      {pic === "sashimi" && (
        // 회: 접시 위에 생선회 세 점
        <g stroke={INK} strokeWidth="2">
          <ellipse cx="20" cy="25" rx="17" ry="9" fill="#fff" />
          <path d="M8 24 Q12 16 17 22 Q13 28 8 24 Z" fill="var(--color-kid-coral)" />
          <path d="M15 25 Q20 15 25 23 Q20 30 15 25 Z" fill="#fff" />
          <path d="M23 23 Q28 15 33 23 Q28 29 23 23 Z" fill="var(--color-kid-coral-light)" />
          <path d="M18 20 L22 26 M26 19 L30 24" fill="none" strokeWidth="1.2" />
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
