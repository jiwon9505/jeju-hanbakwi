// 관리자 AI 비서(POST /admin/ai/plan)의 자료 모양과 미리보기 표시 도우미(순수 함수).
import { COAST_KIND_LABELS, COAST_REGION_LABELS } from "./adminCoast";

export type AdminAiTarget = "coast" | "spot" | "auto";
export type AdminAiOp = "create" | "update" | "hide" | "unhide";

export type AdminAiAction = {
  target: "coast" | "spot";
  op: AdminAiOp;
  spot_id: string | number | null;
  label: string;
  reason: string;
  payload: Record<string, unknown>;
};

export type AdminAiPlanReply = {
  source: "ai" | "rule";
  summary: string;
  actions: AdminAiAction[];
};

export const OP_LABELS: Record<AdminAiOp, string> = {
  create: "새로 추가",
  update: "수정 · 정리",
  hide: "숨김",
  unhide: "다시 보이기",
};

export const TARGET_LABELS: Record<"coast" | "spot", string> = {
  coast: "해안 명소",
  spot: "일반 관광지",
};

export const ADMIN_AI_EXAMPLES = [
  "'김녕해수욕장' 동쪽 해변 새로 추가해 줘. 모래가 고워서 아이와 걷기 좋고 바람 센 날 주의 문구도 넣어 줘.",
  "이호테우해수욕장 아이와 지킬 것 문구를 더 친절하게 정리해 줘",
  "우도 해안 명소 임시 숨김 처리해 줘",
];

const FIELD_LABELS: Record<string, string> = {
  name: "이름",
  title: "이름",
  region: "권역",
  kind: "종류",
  area: "지역 · 동네",
  category: "분류",
  address: "주소",
  one_liner: "한 줄 소개",
  overview: "소개",
  kid_tip: "아이 팁",
  caution: "주의 문구",
  official_url: "공식 링크",
  theme_tags: "테마",
  indoor: "실내",
  lat: "위도",
  lng: "경도",
  hidden: "상태",
};

const GEMINI_KEY_STORAGE = "jeju_admin_gemini_key";
const GEMINI_KEY_REGEX = /^[A-Za-z0-9_.-]{20,200}$/;

export function isValidGeminiKey(raw: string): boolean {
  const value = raw.trim();
  return value === "" || GEMINI_KEY_REGEX.test(value);
}

/** 초안의 payload 칸을 사람이 읽기 좋은 "항목: 값" 줄로 바꿉니다. */
export function formatPayloadEntries(payload: Record<string, unknown>): { label: string; value: string }[] {
  const rows: { label: string; value: string }[] = [];
  for (const [key, raw] of Object.entries(payload)) {
    const label = FIELD_LABELS[key] ?? key;
    if (key === "hidden") {
      rows.push({ label, value: raw ? "숨김" : "보임" });
    } else if (key === "region" && typeof raw === "string") {
      rows.push({ label, value: COAST_REGION_LABELS[raw] ?? raw });
    } else if (key === "kind" && typeof raw === "string") {
      rows.push({ label, value: COAST_KIND_LABELS[raw] ?? raw });
    } else if (key === "indoor") {
      rows.push({ label, value: raw ? "실내" : "실외" });
    } else if (Array.isArray(raw)) {
      rows.push({ label, value: raw.join(", ") || "(없음)" });
    } else if (raw === "") {
      rows.push({ label, value: "(비움)" });
    } else if (raw !== null && raw !== undefined) {
      rows.push({ label, value: String(raw) });
    }
  }
  return rows;
}

export function loadSavedGeminiKey(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.sessionStorage.getItem(GEMINI_KEY_STORAGE) ?? "";
  } catch {
    return "";
  }
}

export function saveGeminiKey(key: string): void {
  if (typeof window === "undefined") return;
  try {
    const cleaned = key.trim();
    if (cleaned) window.sessionStorage.setItem(GEMINI_KEY_STORAGE, cleaned);
    else window.sessionStorage.removeItem(GEMINI_KEY_STORAGE);
  } catch {
    // 무시
  }
}
