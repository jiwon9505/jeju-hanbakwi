import { describe, expect, it } from "vitest";
import { buildQuiz, formatMonthDay, formatPeriod, isClosedOn, wrapsYear, type ClosedSeason } from "./closed-season";

function row(over: Partial<ClosedSeason>): ClosedSeason {
  return {
    id: "x", name: "소라", local_name: null, group: "benthos", start: "06-01", end: "08-31", scope: "all",
    exception_where: null, exception_start: null, exception_end: null, may_change: false, ...over,
  };
}

const items = [
  row({ id: "sora", name: "소라", start: "06-01", end: "08-31" }),
  row({ id: "abalone", name: "전복", start: "10-01", end: "12-31" }),
  row({ id: "sea_cucumber", name: "해삼", start: "07-01", end: "07-31" }),
  row({ id: "obunjagi", name: "오분자기", start: "07-01", end: "08-31" }),
  row({ id: "tilefish", name: "옥돔", group: "fish", start: "07-21", end: "08-20" }),
  row({ id: "agar", name: "우뭇가사리", group: "seaweed", start: "11-01", end: "03-31" }),
];

describe("금어기 날짜", () => {
  it("네 언어로 날짜와 기간을 적어요", () => {
    expect(formatMonthDay("06-01", "ko")).toBe("6월 1일");
    expect(formatMonthDay("06-01", "en")).toBe("Jun 1");
    expect(formatMonthDay("06-01", "ja")).toBe("6月1日");
    expect(formatPeriod("06-01", "08-31", "ko")).toBe("6월 1일 ~ 8월 31일");
    expect(formatPeriod("06-01", "08-31", "en")).toBe("Jun 1 – Aug 31");
  });

  it("해를 넘기는 기간은 '다음 해'를 붙여요", () => {
    expect(wrapsYear("11-01", "03-31")).toBe(true);
    expect(wrapsYear("06-01", "08-31")).toBe(false);
    expect(formatPeriod("11-01", "03-31", "ko")).toBe("11월 1일 ~ 다음 해 3월 31일");
    expect(formatPeriod("11-01", "03-31", "en")).toBe("Nov 1 – Mar 31 (next year)");
    expect(formatPeriod("11-01", "03-31", "zh")).toBe("11月1日～隔年3月31日");
  });

  it("오늘이 금어기 안인지 (해 넘김 포함, 첫날 · 마지막 날도 금어기)", () => {
    expect(isClosedOn({ start: "06-01", end: "08-31" }, 6, 1)).toBe(true);
    expect(isClosedOn({ start: "06-01", end: "08-31" }, 8, 31)).toBe(true);
    expect(isClosedOn({ start: "06-01", end: "08-31" }, 9, 1)).toBe(false);
    expect(isClosedOn({ start: "11-01", end: "03-31" }, 12, 1)).toBe(true);
    expect(isClosedOn({ start: "11-01", end: "03-31" }, 2, 15)).toBe(true);
    expect(isClosedOn({ start: "11-01", end: "03-31" }, 4, 1)).toBe(false);
  });
});

describe("금어기 퀴즈", () => {
  it("같은 무리에서 차례로 묻고, 보기는 서로 다른 기간 세 개", () => {
    const q0 = buildQuiz(items, "benthos", 0)!;
    expect(q0.item.name).toBe("소라");
    expect(q0.choices).toHaveLength(3);
    expect(q0.choices[q0.answer]).toEqual({ start: "06-01", end: "08-31" });
    const keys = q0.choices.map((c) => `${c.start}~${c.end}`);
    expect(new Set(keys).size).toBe(3);
    expect(buildQuiz(items, "benthos", 1)!.item.name).toBe("전복");
    expect(buildQuiz(items, "benthos", 4)!.item.name).toBe("소라"); // 한 바퀴 돌면 처음으로
  });

  it("정답 자리는 문제마다 돌아가고, 같은 번호면 늘 같은 문제", () => {
    expect(buildQuiz(items, "benthos", 0)!.answer).toBe(0);
    expect(buildQuiz(items, "benthos", 1)!.answer).toBe(1);
    expect(buildQuiz(items, "benthos", 2)!.answer).toBe(2);
    expect(buildQuiz(items, "benthos", 2)).toEqual(buildQuiz(items, "benthos", 2));
  });

  it("예외 지역 기간(추자도)은 틀린 보기로 쓰지 않아요", () => {
    const withException = [
      row({ id: "sora", name: "소라", start: "06-01", end: "08-31", exception_where: "추자도", exception_start: "07-01", exception_end: "08-31" }),
      row({ id: "obunjagi", name: "오분자기", start: "07-01", end: "08-31" }),
      row({ id: "abalone", name: "전복", start: "10-01", end: "12-31" }),
      row({ id: "sea_cucumber", name: "해삼", start: "07-01", end: "07-31" }),
    ];
    const q = buildQuiz(withException, "benthos", 0)!;
    expect(q.choices.map((c) => `${c.start}~${c.end}`)).not.toContain("07-01~08-31");
    expect(q.choices).toHaveLength(3);
  });

  it("무리에 친구가 적으면 다른 무리 기간으로 오답을 채우고, 없으면 null", () => {
    const fish = buildQuiz(items, "fish", 0)!;
    expect(fish.item.name).toBe("옥돔");
    expect(fish.choices).toHaveLength(3);
    expect(buildQuiz(items.filter((c) => c.group !== "seaweed"), "seaweed", 0)).toBeNull();
  });
});
