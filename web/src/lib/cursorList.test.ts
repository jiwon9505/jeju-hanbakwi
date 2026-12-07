import { describe, expect, it } from "vitest";
import {
  appendPage,
  failedFirstPage,
  firstPage,
  prependItem,
  removeItem,
  replaceItem,
  withError,
} from "./cursorList";

type Row = { id: number; name: string };
const row = (id: number, name = `줄${id}`): Row => ({ id, name });
const ids = (list: { items: Row[] } | null) => list?.items.map((r) => r.id);

describe("firstPage & failedFirstPage", () => {
  it("첫 묶음의 items · next_cursor · total 을 기억한다", () => {
    const list = firstPage("size=2", { items: [row(1), row(2)], next_cursor: 2, size: 2, total: 5 });
    expect(ids(list)).toEqual([1, 2]);
    expect(list.nextCursor).toBe(2);
    expect(list.total).toBe(5);
    expect(list.error).toBeNull();
  });

  it("첫 묶음 실패 시 빈 목록과 오류 문구를 담는다", () => {
    const list = failedFirstPage<Row>("size=2", "연결 실패");
    expect(list.items).toEqual([]);
    expect(list.nextCursor).toBeNull();
    expect(list.error).toBe("연결 실패");
  });
});

describe("appendPage", () => {
  it("다음 묶음을 뒤에 붙이고, 이어지는 응답의 total=null 이 와도 첫 total 을 유지한다", () => {
    const first = firstPage("area=동부", { items: [row(1), row(2)], next_cursor: 2, size: 2, total: 4 });
    const next = appendPage(first, "area=동부", { items: [row(3), row(4)], next_cursor: null, size: 2, total: null });
    expect(ids(next)).toEqual([1, 2, 3, 4]);
    expect(next?.nextCursor).toBeNull();
    expect(next?.total).toBe(4);
  });

  it("같은 id 가 중복되어 와도 두 번 붙지 않는다", () => {
    const first = firstPage("k", { items: [row(1), row(2)], next_cursor: 2, size: 2, total: 3 });
    const next = appendPage(first, "k", { items: [row(2), row(3)], next_cursor: null, size: 2, total: null });
    expect(ids(next)).toEqual([1, 2, 3]);
  });

  it("응답을 기다리는 사이 필터(key)가 바뀌었다면 늦게 온 응답을 버린다", () => {
    const current = firstPage("q=폭포", { items: [row(4)], next_cursor: null, size: 20, total: 1 });
    const after = appendPage(current, "q=바다", { items: [row(1), row(3)], next_cursor: 3, size: 2, total: null });
    expect(after).toBe(current);
  });
  it("문자 커서(C005 같은 해안 명소 ID)도 동일하게 이어 붙인다", () => {
    const first = firstPage<{ id: string; name: string }, string>("region=east", {
      items: [{ id: "C001", name: "이호" }, { id: "C002", name: "용두암" }],
      next_cursor: "C002",
      size: 2,
      total: 3,
    });
    const next = appendPage(first, "region=east", {
      items: [{ id: "C004", name: "월정리" }],
      next_cursor: null,
      size: 2,
      total: null,
    });
    expect(next?.items.map((r) => r.id)).toEqual(["C001", "C002", "C004"]);
    expect(next?.nextCursor).toBeNull();
    expect(next?.total).toBe(3);
  });
});

describe("withError & 단건 갱신 도우미", () => {
  it("더 보기 실패 시 받아 둔 목록은 유지하고 오류만 붙인다", () => {
    const first = firstPage("k", { items: [row(1), row(2)], next_cursor: 2, size: 2, total: 4 });
    const errored = withError(first, "k", "시간 초과");
    expect(ids(errored)).toEqual([1, 2]);
    expect(errored?.nextCursor).toBe(2);
    expect(errored?.error).toBe("시간 초과");
  });

  it("removeItem · replaceItem · prependItem 이 목록과 total 을 정확히 갱신한다", () => {
    const base = firstPage("k", { items: [row(1), row(2)], next_cursor: 2, size: 2, total: 2 });
    const replaced = replaceItem(base, row(2, "바뀐이름"));
    expect(replaced?.items[1].name).toBe("바뀐이름");

    const prepended = prependItem(replaced, row(99));
    expect(ids(prepended)).toEqual([99, 1, 2]);
    expect(prepended?.total).toBe(3);

    const removed = removeItem(prepended, 1);
    expect(ids(removed)).toEqual([99, 2]);
    expect(removed?.total).toBe(2);
    expect(removed?.nextCursor).toBe(2);
  });
});
