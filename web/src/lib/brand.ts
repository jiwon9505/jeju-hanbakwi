// 서비스 이름과 문구를 한 곳에 모았습니다. 브랜드를 바꾸려면 여기만 고치세요.
export const BRAND = {
  name: "꼬마 탐험대",
  tagline: "제주 바당 비밀 낱말",
  description:
    "제주 해안의 포구·항·해변을 돌며 암호를 풀고, 해녀의 제주어 바다 낱말을 만나는 어린이 여행 길잡이예요.",
  greeting: "꼬마 탐험대의 제주 바당 비밀 낱말",
  // 이름 아래 한 줄 설명
  sub: "제주어 낱말을 풀며 떠나는 바다 탐험",
};

/** 휴대폰 아래 탭의 '홈'(앱 하단 탭과 같은 말). 다른 메뉴 이름은 explorer-i18n 의 navCoast 등을 씁니다. */
export const HOME_TAB: Record<"ko" | "en" | "ja" | "zh", string> = {
  ko: "홈",
  en: "Home",
  ja: "ホーム",
  zh: "首頁",
};
