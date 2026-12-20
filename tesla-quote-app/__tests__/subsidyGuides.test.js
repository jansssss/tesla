import { describe, expect, it } from "vitest";
import { recoveryRate, subsidyApplySections, taxDeductionSections } from "../lib/subsidyGuides.js";
import { carBasis, man, REGION } from "../lib/calcExamples.js";

describe("보조금 회수 요율(대기환경보전법 시행규칙 별표 21의2, 수출 제외)", () => {
  it("구간 경계는 '이상'부터 다음 요율을 쓴다", () => {
    expect([0, 2.9, 3, 6, 9, 12, 15, 18, 21, 23.9, 24, 60].map(recoveryRate)).toEqual([
      70, 70, 65, 60, 55, 50, 40, 30, 20, 20, 0, 0,
    ]);
  });
});

describe("보조금·세금 가이드 본문", () => {
  const text = JSON.stringify([subsidyApplySections, taxDeductionSections]);

  it("금액은 현재 보조금 자료와 같다", () => {
    const seoul = carBasis("my-rwd", REGION.seoul);
    expect(text).toContain(`Model Y RWD 보조금 ${man(seoul.subsidy.total)}`);
    expect(text).toContain(man(seoul.net + seoul.acqTax));
  });

  it("판매가에 이미 반영된 개별소비세 감면을 혜택 합계에 더하지 않는다", () => {
    expect(text).not.toMatch(/총 혜택|딜러/);
  });
});
