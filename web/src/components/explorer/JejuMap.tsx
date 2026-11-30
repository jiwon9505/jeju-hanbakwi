// 제주를 타원으로 단순하게 그린 지도. 고른 권역만 색을 칠하고 명소 번호 점을 찍습니다.
import { mapPercent } from "@/lib/explorer";
import type { RegionKey, Spot } from "@/lib/explorer-types";

const REGION_FILL: Record<RegionKey, string> = {
  north: "var(--color-kid-mint)",
  east: "var(--color-kid-yellow)",
  south: "var(--color-kid-coral)",
  west: "var(--color-kid-lime)",
};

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
}: {
  region: RegionKey;
  spots: Spot[];
  selected: number;
  label: string;
}) {
  const fill = (key: RegionKey) => (key === region ? REGION_FILL[key] : "var(--color-kid-gray)");
  const ink = "var(--color-kid-ink)";
  return (
    <div className="relative mx-auto aspect-[330/170] w-full max-w-[660px]">
      <svg width="100%" height="100%" viewBox="0 0 330 170" role="img" aria-label={label} className="block">
        <defs>
          <clipPath id="jeju-island">
            <ellipse cx="165" cy="85" rx="150" ry="70" />
          </clipPath>
        </defs>
        <g clipPath="url(#jeju-island)">
          {(Object.keys(REGION_POLYGON) as RegionKey[]).map((key) => (
            <polygon key={key} points={REGION_POLYGON[key]} fill={fill(key)} />
          ))}
        </g>
        <ellipse cx="165" cy="85" rx="150" ry="70" fill="none" stroke={ink} strokeWidth="2" />
        <ellipse cx="324" cy="40" rx="9" ry="6" fill={fill("east")} stroke={ink} strokeWidth="1.6" />
        <ellipse cx="66" cy="164" rx="6" ry="4" fill={fill("west")} stroke={ink} strokeWidth="1.6" />
        <path d="M150 85 L165 66 L180 85 Z" fill={ink} opacity="0.25" />
      </svg>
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
  );
}
