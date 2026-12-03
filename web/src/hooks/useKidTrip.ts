"use client";

// 바당이 플래너의 상태: 아직 안 물어봄 · 짜는 중 · 짬 · 오류. 서버가 꺼져 있어도 오류 상태로만 알리고 던지지 않아요.
import { useRef, useState } from "react";
import { planKidTrip } from "@/lib/api";
import type { KidTripPlan, KidTripRequest } from "@/lib/kid-trip";

export type TripStatus = "idle" | "loading" | "ok" | "error";

export function useKidTrip() {
  const [state, setState] = useState<{ status: TripStatus; plan: KidTripPlan | null; asked: KidTripRequest | null }>({
    status: "idle",
    plan: null,
    asked: null,
  });
  // 여러 번 눌렀을 때 마지막 요청의 답만 보여 줘요(늦게 온 앞의 답은 버려요)
  const last = useRef(0);

  async function submit(req: KidTripRequest) {
    const id = ++last.current;
    setState({ status: "loading", plan: null, asked: req });
    try {
      const plan = await planKidTrip(req);
      if (id === last.current) setState({ status: "ok", plan, asked: req });
    } catch {
      if (id === last.current) setState({ status: "error", plan: null, asked: req });
    }
  }

  function reset() {
    last.current++;
    setState({ status: "idle", plan: null, asked: null });
  }

  return { ...state, submit, reset };
}
