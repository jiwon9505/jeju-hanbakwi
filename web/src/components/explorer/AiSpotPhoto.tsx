// 해안 명소의 AI 실사화 이미지. 원색 일러스트(굵은 검은 테두리 · 튀는 그림자)와 부딪치지 않게
// 흰 바탕 · 얇은 테두리의 차분한 액자 카드로 따로 감싸고, 'AI 생성 이미지'와 출처를 늘 함께 적습니다.
// 실제 풍경과 다를 수 있는 근사 이미지라서 그 사실도 사진 바로 아래에 밝혀요.
import Image from "next/image";
import type { AiPhotoInfo } from "@/lib/coast-spots";
import type { UiText } from "@/lib/explorer-i18n";

export function AiSpotPhoto({ photo, alt, t }: { photo: AiPhotoInfo; alt: string; t: UiText }) {
  return (
    <figure className="flex flex-col gap-2 rounded-[14px] border border-kid-ink/20 bg-white p-2.5">
      {/* 사진마다 가로세로 비율이 달라(가로로 긴 사진이 많음) 16:9 로 잘라 키우면 흐려져요. 제 비율 그대로, 화질 90 으로 */}
      <div className="relative w-full overflow-hidden rounded-[10px]">
        <Image src={photo.url} alt={`${alt} (${t.aiPhotoBadge})`} width={0} height={0} quality={90} sizes="(max-width: 768px) 100vw, 640px" className="block h-auto w-full" />
        <span className="absolute left-2 top-2 rounded-pill bg-kid-ink/80 px-2.5 py-0.5 text-[12px] text-white">{t.aiPhotoBadge}</span>
      </div>
      <figcaption className="flex flex-col gap-0.5 px-1 text-[13px] leading-snug text-kid-ink/70">
        <span>{t.aiPhotoNote}</span>
        <span className="text-kid-ink/60">
          {t.aiPhotoSource}: {photo.tool} · {t.aiPhotoMade}
        </span>
        {/* 과제 목적 외 사용 제한 · 공식 링크 확인(참고자료 R1 2절) */}
        <span className="text-kid-ink/60">{t.aiUse}</span>
      </figcaption>
    </figure>
  );
}
