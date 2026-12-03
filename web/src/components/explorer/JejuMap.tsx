// 제주 지도 — AI 실사화 이미지(타원으로 자른 섬 사진) 위에 고른 권역만 밝게 두고 명소 번호 점을 찍습니다.
// 원색 일러스트와 부딪치지 않게 흰 바탕 · 얇은 테두리의 차분한 액자로 따로 감싸고, 'AI 생성 이미지'와 출처를 늘 붙여요.
import { mapPercent } from "@/lib/explorer";
import type { RegionKey, Spot } from "@/lib/explorer-types";

// 섬 가운데(165,85)에서 네 모서리로 나눈 삼각형 = 네 권역
const REGION_POLYGON: Record<RegionKey, string> = {
  north: "0,0 330,0 165,85",
  east: "330,0 330,170 165,85",
  south: "330,170 0,170 165,85",
  west: "0,170 0,0 165,85",
};

export function JejuMap({
  region,
  spots,
  selected,
  label,
  badge,
  credit,
}: {
  region: RegionKey;
  spots: Spot[];
  selected: number;
  label: string;
  /** 'AI 생성 이미지' 표시 */
  badge: string;
  /** 사진 아래 출처 한 줄 */
  credit: string;
}) {
  return (
    <figure className="mx-auto w-full max-w-[660px] rounded-[14px] border border-kid-ink/20 bg-white p-2.5">
      <div className="relative aspect-[330/170] w-full">
        <svg width="100%" height="100%" viewBox="0 0 330 170" role="img" aria-label={label} className="block">
          <defs>
            <clipPath id="jeju-island">
              <ellipse cx="165" cy="85" rx="150" ry="78.4" />
            </clipPath>
          </defs>
          <g clipPath="url(#jeju-island)">
            {/* 사진 비율(1.91:1)에 맞춘 타원이라 섬 모양이 거의 찌그러지지 않아요 */}
            <image href="/real/jeju-map.jpg" x="15" y="6.6" width="300" height="156.8" preserveAspectRatio="none" />
            {/* 고르지 않은 권역만 옅은 흰 막으로 덮어요(색을 입히면 사진이 탁해져서 고른 권역은 사진 그대로) */}
            {(Object.keys(REGION_POLYGON) as RegionKey[])
              .filter((key) => key !== region)
              .map((key) => (
                <polygon key={key} points={REGION_POLYGON[key]} fill="#ffffff" opacity="0.55" />
              ))}
          </g>
          <ellipse cx="165" cy="85" rx="150" ry="78.4" fill="none" stroke="var(--color-kid-ink)" strokeOpacity="0.25" strokeWidth="1" />
        </svg>
        <span className="absolute left-1 top-0 rounded-pill bg-kid-ink/80 px-2.5 py-0.5 text-[12px] text-white">{badge}</span>
        {spots.map((s, i) => {
          const pos = mapPercent(s.x, s.y);
          const on = i === selected;
          return (
            <span
              key={s.name.ko}
              aria-hidden="true"
              style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
              className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[2.5px] border-white text-sm text-white ${
                on ? "z-10 h-9 w-9 bg-kid-orange" : "h-[26px] w-[26px] bg-kid-ink"
              }`}
            >
              {i + 1}
            </span>
          );
        })}
      </div>
      <figcaption className="px-1 pt-1.5 text-[12px] leading-snug text-kid-ink/60">{credit}</figcaption>
    </figure>
  );
}
