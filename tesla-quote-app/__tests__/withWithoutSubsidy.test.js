import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { calcWithWithoutSubsidy, monthlyPayment } from "../lib/quoteCalculations.js";

const base = { basePrice: 49990000, subsidyWon: 2210000, extraBenefitWon: 0, downPayment: 10000000, rate: 3.6, months: 60 };

describe("보조금 받을 때 / 못 받을 때", () => {
  it("차량 가격·할부 원금·월 납입금·차액", () => {
    const r = calcWithWithoutSubsidy(base);
    expect(r.with.price).toBe(47780000);
    expect(r.without.price).toBe(49990000);
    expect(r.with.principal).toBe(37780000);
    expect(r.without.principal).toBe(39990000);
    expect(r.with.monthly).toBe(Math.round(monthlyPayment(37780000, 3.6, 60)));
    expect(r.without.monthly).toBe(Math.round(monthlyPayment(39990000, 3.6, 60)));
    expect(r.diff.price).toBe(2210000);
    expect(r.diff.monthly).toBe(r.without.monthly - r.with.monthly);
    expect(r.diff.monthly).toBeGreaterThan(0);
  });

  it("추가 혜택도 못 받을 때에서 함께 빠진다", () => {
    const r = calcWithWithoutSubsidy({ ...base, extraBenefitWon: 1340000 });
    expect(r.with.price).toBe(49990000 - 2210000 - 1340000);
    expect(r.diff.price).toBe(3550000);
  });

  it("선수금이 차값보다 커도 할부 원금은 0, 월 납입금 0", () => {
    const r = calcWithWithoutSubsidy({ ...base, downPayment: 60000000 });
    expect(r.with.principal).toBe(0);
    expect(r.without.principal).toBe(0);
    expect(r.with.monthly).toBe(0);
    expect(r.without.monthly).toBe(0);
  });

  it("선수금이 보조금 차감가와 정가 사이면 받을 때만 원금 0", () => {
    const r = calcWithWithoutSubsidy({ ...base, downPayment: 48000000 });
    expect(r.with.principal).toBe(0);
    expect(r.without.principal).toBe(1990000);
  });

  it("보조금이 0원이면 두 결과가 같다", () => {
    const r = calcWithWithoutSubsidy({ ...base, subsidyWon: 0 });
    expect(r.with).toEqual(r.without);
    expect(r.diff).toEqual({ price: 0, principal: 0, monthly: 0 });
  });

  it("보조금이 차값보다 커도 차량 가격은 0 미만이 아니다", () => {
    const r = calcWithWithoutSubsidy({ ...base, subsidyWon: 60000000 });
    expect(r.with.price).toBe(0);
  });
});

describe("화면 연결", () => {
  const card = readFileSync(new URL("../components/SubsidyWithWithoutCard.js", import.meta.url), "utf8");
  const wizard = readFileSync(new URL("../components/QuoteWizard.js", import.meta.url), "utf8");
  it("마감 지역이면 못 받을 때를 먼저 보여준다", () => {
    expect(card).toMatch(/if \(closed\) columns\.reverse\(\)/);
    expect(wizard).toContain("closed={subsidyClosed}");
  });
  it("잔여 물량은 자동 수집하지 않고 공식 현황 링크만 둔다", () => {
    expect(card).toContain("https://ev.or.kr/nportal/buySupprt/initSubsidyPaymentCheckAction.do");
    expect(card).not.toMatch(/fetch\(/);
  });
});
