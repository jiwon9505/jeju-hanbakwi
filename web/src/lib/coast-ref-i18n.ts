// 해안 명소 자세히 보기의 '주의' · '공식 안내' 문구 — 한국어 · 영어 · 일본어 · 중국어(번체). (번역 검수 전)
// 첫 화면 문구(explorer-i18n.ts)가 길어서 따로 둡니다. 주의 한 줄은 서버 자료라 한국어뿐이에요.
import type { Lang } from "./explorer-types";

export interface CoastRefText {
  caution: string; // 주의 한 줄 앞 이름표
  official: string; // 공식 안내 링크 단추
  koOnly: string; // 다른 언어 화면에서 한국어 원문 앞에 붙이는 말
  source: string; // 어디서 온 자료인지
}

export const COAST_REF_TEXT: Record<Lang, CoastRefText> = {
  ko: { caution: "주의", official: "공식 안내", koOnly: "", source: "트윈쉽스 참고자료 · 운항 · 개방은 공식 안내에서 확인" },
  en: { caution: "Caution", official: "Official info", koOnly: "Korean only", source: "Check ferries and opening on the official site" },
  ja: { caution: "注意", official: "公式案内", koOnly: "韓国語のみ", source: "運航・開放状況は公式案内で確認" },
  zh: { caution: "注意", official: "官方資訊", koOnly: "僅有韓文", source: "航班與開放情況請以官方資訊為準" },
};
