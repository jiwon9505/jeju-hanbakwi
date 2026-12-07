"use client";

// 관리자 AI 비서 상태: 자연어 명령 → 초안 생성 → 관리자가 확인 후 기존 CRUD API 로 안전하게 적용.
import { useEffect, useState } from "react";
import {
  createAdminCoastSpot,
  createAdminSpot,
  errorMessage,
  patchAdminCoastSpot,
  patchAdminSpot,
  requestAdminAiPlan,
} from "@/lib/api";
import type { SpotCreate, SpotPatch } from "@/lib/admin";
import type { CoastSpotCreate, CoastSpotPatch } from "@/lib/adminCoast";
import {
  isValidGeminiKey,
  loadSavedGeminiKey,
  saveGeminiKey,
  type AdminAiAction,
  type AdminAiPlanReply,
  type AdminAiTarget,
} from "@/lib/adminAi";

export function useAdminAi(token: string, onApplied: () => void) {
  const [instruction, setInstruction] = useState("");
  const [target, setTarget] = useState<AdminAiTarget>("auto");
  const [geminiKey, setGeminiKeyState] = useState("");
  const [planning, setPlanning] = useState(false);
  const [plan, setPlan] = useState<AdminAiPlanReply | null>(null);
  const [applied, setApplied] = useState<Record<number, boolean>>({});
  const [applyingIndex, setApplyingIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.resolve().then(() => {
      if (alive) setGeminiKeyState(loadSavedGeminiKey());
    });
    return () => {
      alive = false;
    };
  }, []);

  function setGeminiKey(value: string) {
    setGeminiKeyState(value);
    saveGeminiKey(value);
  }

  async function runPlan(customInstruction?: string) {
    const text = (customInstruction ?? instruction).trim();
    if (!text) {
      setError("AI에게 시킬 내용을 입력해 주세요.");
      return;
    }
    if (!isValidGeminiKey(geminiKey)) {
      setError("Gemini 키 형식을 확인해 주세요. (영문·숫자·_·-·. 20자 이상, 비워 두면 서버 키 사용)");
      return;
    }
    setPlanning(true);
    setError(null);
    setPlan(null);
    setApplied({});
    try {
      const reply = await requestAdminAiPlan(token, { instruction: text, target }, geminiKey || undefined);
      setPlan(reply);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPlanning(false);
    }
  }

  async function executeAction(action: AdminAiAction) {
    if (action.target === "coast") {
      if (action.op === "create") {
        await createAdminCoastSpot(token, action.payload as CoastSpotCreate);
      } else {
        await patchAdminCoastSpot(token, String(action.spot_id), action.payload as CoastSpotPatch);
      }
      return;
    }
    if (action.op === "create") {
      await createAdminSpot(token, action.payload as SpotCreate);
    } else {
      await patchAdminSpot(token, Number(action.spot_id), action.payload as SpotPatch);
    }
  }

  async function applyOne(index: number) {
    if (!plan || applied[index] || applyingIndex !== null) return;
    const action = plan.actions[index];
    if (!action) return;
    setApplyingIndex(index);
    setError(null);
    try {
      await executeAction(action);
      setApplied((prev) => ({ ...prev, [index]: true }));
      onApplied();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setApplyingIndex(null);
    }
  }

  async function applyAll() {
    if (!plan || applyingIndex !== null) return;
    setError(null);
    let anyDone = false;
    for (let i = 0; i < plan.actions.length; i += 1) {
      if (applied[i]) continue;
      setApplyingIndex(i);
      try {
        await executeAction(plan.actions[i]);
        setApplied((prev) => ({ ...prev, [i]: true }));
        anyDone = true;
      } catch (err) {
        setError(errorMessage(err));
        break;
      }
    }
    setApplyingIndex(null);
    if (anyDone) onApplied();
  }

  function clearPlan() {
    setPlan(null);
    setApplied({});
    setError(null);
  }

  return {
    instruction,
    setInstruction,
    target,
    setTarget,
    geminiKey,
    setGeminiKey,
    planning,
    plan,
    applied,
    applyingIndex,
    error,
    runPlan,
    applyOne,
    applyAll,
    clearPlan,
  };
}
