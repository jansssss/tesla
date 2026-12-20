import { describe, expect, it } from "vitest";
import { REGION, carBasis, charging, gasoline, impliedDepreciation, loan, man, man1, subsidyFor, tcoFor } from "../lib/calcExamples.js";
import { CALC_DEFAULTS, FUEL_PRICE, PUBLIC_CHARGE_RATES } from "../lib/calcExtra.js";
import { nationalSubsidyRatio } from "../lib/registrationYearCompare.js";

describe("계산기 해설용 예시 계산", () => {
  it("기본 단가는 출처가 있는 요금표와 유가에서 온다", () => {
    const prices = PUBLIC_CHARGE_RATES.tiers.map((t) => Math.round(t.price));
    expect(prices).toContain(CALC_DEFAULTS.slowPrice);
    expect(prices).toContain(CALC_DEFAULTS.fastPrice);
    expect(Math.floor(FUEL_PRICE.gasoline)).toBe(CALC_DEFAULTS.ice.fuelPrice);
  });

  it("보조금은 CSV에서 읽고, 국비 + 지방비 = 합계다", () => {
    for (const code of Object.values(REGION)) {
      const s = subsidyFor("my-rwd", code);
      expect(s.national + s.local).toBe(s.total);
      expect(s.nationalManwon * 10000).toBe(s.national);
    }
    expect(() => subsidyFor("my-rwd", "9999")).toThrow();
  });

  it("실구매가는 출고가에서 보조금을 뺀 값이다", () => {
    const c = carBasis("m3-rwd");
    expect(c.net).toBe(c.price - c.subsidy.total);
  });

  it("할부 총이자 = 월납입금 × 개월 − 원금", () => {
    const l = loan(40000000, 5, 60);
    expect(Math.round(l.monthly)).toBe(754849);
    expect(Math.round(l.interest)).toBe(Math.round(l.monthly * 60 - 40000000));
  });

  it("매각가로 구한 감가율을 다시 넣으면 그 매각가가 나온다", () => {
    const rate = impliedDepreciation(49990000, 30000000, 3);
    const t = tcoFor({ price: 49990000, subsidy: 0, annualKm: 15000, years: 3, rate });
    expect(Math.abs(t.residual - 30000000)).toBeLessThanOrEqual(1);
  });

  it("거리가 같으면 급속 비율이 높을수록 충전비가 비싸고, 가솔린보다는 싸다", () => {
    const slow = charging({ monthlyKm: 1000, fastRatio: 0, slowRatio: 100 });
    const fast = charging({ monthlyKm: 1000, fastRatio: 100, slowRatio: 0 });
    expect(fast.monthly).toBeGreaterThan(slow.monthly);
    expect(gasoline(1000)).toBeGreaterThan(fast.monthly);
  });

  it("금액 표기", () => {
    expect(man(47780000)).toBe("4,778만원");
    expect(man1(711000)).toBe("71.1만원");
  });

  it("2026년 국비 비율은 5,300만원·8,500만원에서 갈린다", () => {
    const rule = { fullBelow: 53000000, halfBelow: 85000000 };
    expect([49990000, 53000000, 85000000].map((p) => nationalSubsidyRatio(p, rule))).toEqual([1, 0.5, 0]);
  });
});
