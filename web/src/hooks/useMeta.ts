"use client";

// 서버의 /meta 선택지(테마 · 지역 · 분류)를 한 번 불러옵니다.
// 서버가 꺼져 있어도 null 만 돌려주고 화면이 죽지 않습니다.
import { useEffect, useState } from "react";
import { fetchMeta } from "@/lib/api";
import type { Meta } from "@/lib/spots";

export function useMeta(): Meta | null {
  const [data, setData] = useState<Meta | null>(null);

  useEffect(() => {
    let alive = true;
    fetchMeta()
      .then((meta) => alive && setData(meta))
      .catch(() => alive && setData(null));
    return () => {
      alive = false;
    };
  }, []);

  return data;
}
