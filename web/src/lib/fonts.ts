import localFont from "next/font/local";

/*
  학교안심 돌담체(KERIS, OFL — 웹 임베딩·상업 이용 가능).
  굵기 세 개를 한 가족으로 묶어, 화면에서는 font-weight 만으로 고릅니다.
    L(300) = 부제·보조 설명, M(500) = 본문, B(700) = 제목·굵은 라벨·숫자
  파일은 TTF(약 2.8MB)를 woff2(약 0.3MB)로 줄여 src/fonts 에 두었습니다.
  글꼴 이름·자간·줄바꿈 같은 쓰임새 값은 globals.css 에서만 정합니다.
*/
export const doldam = localFont({
  src: [
    { path: "../fonts/HakgyoansimDoldamL.woff2", weight: "300", style: "normal" },
    { path: "../fonts/HakgyoansimDoldamM.woff2", weight: "500", style: "normal" },
    { path: "../fonts/HakgyoansimDoldamB.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-doldam",
  display: "swap",
  // 돌담체는 같은 크기에서 다른 고딕보다 작아 보여 글자 모양만 8% 키웁니다(줄 간격·여백은 그대로).
  declarations: [{ prop: "size-adjust", value: "108%" }],
  fallback: ["system-ui", "Malgun Gothic", "sans-serif"],
});
