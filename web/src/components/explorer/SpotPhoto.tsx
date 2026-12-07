// 고른 해안 명소의 사진. 저작권 없는 사진이나 직접 그린 그림만 쓰고, 아래에 만든 사람과 라이선스를 늘 적습니다.
// 사진 정보는 서버(/coast-spots)에서 오고, 불러오는 중 · 오류 · 사진 없음을 따로 보여 줍니다.
// 직접 그린 그림은 /coast/C001.svg 같은 상대 경로라 웹이 web/public 에서 바로 내줍니다.
// next/image 는 SVG 를 최적화하지 않고 그대로 보여 주므로(dangerouslyAllowSVG 를 켜지 않아도 됨) 따로 설정할 것이 없습니다.
import Image from "next/image";
import type { LoadStatus } from "@/hooks/useCoastSpots";
import type { SpotPhotoInfo } from "@/lib/coast-spots";
import type { UiText } from "@/lib/explorer-i18n";

const BOX = "flex aspect-[16/9] w-full items-center justify-center rounded-2xl border-2 border-dashed border-kid-ink bg-kid-sky px-4 text-center text-[15px] text-kid-ink/70";

/** badge: 사진 위 '실제 사진' · '그림' · 'AI 이미지' 표시(lib/spot-info.ts 의 imageKindFor). 모르면 그리지 않아요 */
export function SpotPhoto({ status, photo, alt, t, badge }: { status: LoadStatus; photo: SpotPhotoInfo | null; alt: string; t: UiText; badge?: string | null }) {
  // 사진이 없는 경우에도 자리를 비워 두지 않고 대체 그림을 보여 줍니다(카드 높이가 들쭉날쭉하지 않게).
  if (status === "loading") return <div className={`${BOX} animate-pulse`} aria-busy="true">📷 {t.photoLoading}</div>;
  if (status === "error") return <div className={BOX} role="status">🔌 {t.photoError}</div>;
  if (!photo) return <div className={BOX}>🌊 {t.noPhoto}</div>;

  return (
    <figure className="flex flex-col gap-1">
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border-2 border-kid-ink">
        <Image src={photo.url} alt={alt} fill sizes="(max-width: 768px) 100vw, 640px" className="object-cover" />
        {badge && <span className="absolute left-2 top-2 rounded-pill bg-kid-ink/80 px-2.5 py-0.5 text-[12px] text-white">{badge}</span>}
      </div>
      <figcaption className="text-right text-[13px] text-kid-ink/70">
        {/* 우리가 직접 그린 그림(/coast/… 상대 경로)은 출처 글을 고른 언어로, 다른 사진은 저작자 이름 그대로 */}
        {t.photoBy}: {photo.url.startsWith("/") ? t.photoOwn : photo.credit} ·{" "}
        <a href={photo.sourceUrl} target="_blank" rel="noreferrer" className="underline">
          {photo.license}
        </a>
      </figcaption>
    </figure>
  );
}
