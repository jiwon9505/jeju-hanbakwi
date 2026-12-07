// 여러 곳에서 반복해서 쓰는 Tailwind 클래스 묶음. 칩 · 단추 모양을 바꾸려면 여기만 고치세요.

/** 칩(테마 · 실내/실외 선택). selected 면 주황색으로 채워집니다. */
export function chip(selected: boolean) {
  return `inline-flex shrink-0 items-center rounded-pill border px-4 py-2 text-sm font-medium transition-colors ${
    selected
      ? "border-primary bg-primary text-white"
      : "border-line bg-surface text-ink hover:border-primary"
  }`;
}

/** 테두리 보조 단추("더 보기", "다시 시도" 등). */
export const btnOutline =
  "inline-flex items-center justify-center rounded-pill border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50";

/** 주요 행동 단추("여행지 추가", "저장" 등). */
export const btnPrimary =
  "inline-flex items-center justify-center rounded-pill bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50";

/** 표 안의 작은 단추("수정", "숨김", "정지" 등). */
export const btnSmall =
  "inline-flex items-center justify-center whitespace-nowrap rounded-pill border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50";
