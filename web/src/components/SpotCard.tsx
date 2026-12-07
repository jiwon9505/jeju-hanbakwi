// 관광지 한 곳 카드. 사진이 없어도 글자 정보만으로 깔끔하게 보입니다.
import { MapPin } from "lucide-react";
import type { Spot } from "@/lib/spots";

export function SpotCard({ spot }: { spot: Spot }) {
  return (
    <article className="flex flex-col justify-between gap-3 rounded-card border border-line bg-surface p-4 shadow-sm">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="rounded-pill bg-sand px-2.5 py-0.5 font-semibold text-ink">{spot.area}</span>
          <span className="rounded-pill bg-sand px-2.5 py-0.5 text-muted">{spot.category}</span>
          {spot.indoor && (
            <span className="rounded-pill border border-secondary/30 bg-surface px-2.5 py-0.5 font-semibold text-secondary">
              실내
            </span>
          )}
        </div>

        <h2 className="text-base font-bold text-ink">{spot.title}</h2>

        {spot.one_liner && <p className="line-clamp-2 text-sm text-muted">{spot.one_liner}</p>}
      </div>

      <div className="space-y-2 pt-1">
        {spot.address && (
          <p className="flex items-start gap-1 text-xs text-muted">
            <MapPin size={14} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
            <span className="min-w-0 break-words">{spot.address}</span>
          </p>
        )}

        {spot.theme_tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {spot.theme_tags.map((tag) => (
              <span key={tag} className="rounded-pill border border-line px-2.5 py-0.5 text-xs text-muted">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
