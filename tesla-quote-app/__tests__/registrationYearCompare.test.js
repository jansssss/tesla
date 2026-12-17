import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  compareRegistrationYears,
  nationalSubsidyRatio,
  priceThresholdWarning,
} from "../lib/registrationYearCompare.js";
import { COMPARE_YEARS, POLICY_YEARS, sourceLine } from "../lib/policyYears.js";
import { TRIM_PRICES } from "../lib/vehicleData.js";

const { thisYear, nextYear } = COMPARE_YEARS;
const subsidy = { national_subsidy_manwon: 170, local_subsidy_manwon: 51, total_subsidy_manwon: 221 };
const run = (trimId, opts = {}) =>
  compareRegistrationYears({ basePrice: TRIM_PRICES[trimId], subsidy, thisYear, nextYear, ...opts });

describe("올해 vs 내년 취득세 검산표", () => {
  // 작업 지시서 검산표 + 개정안 미통과(감면 없음) 시나리오
  const table = {
    "m3-rwd": [1590272, 2290272, 2990272],
    "m3-lr": [2417545, 3117545, 3817545],
    "m3-perf": [3053909, 3753909, 4453909],
    "my-rwd": [1781181, 2481181, 3181181],
    "my-lr": [2863000, 3563000, 4263000],
    "my-l-awd": [3244818, 3944818, 4644818],
  };
  it.each(Object.entries(table))("%s", (trimId, [y2026, gov, lapse]) => {
    const r = run(trimId);
    expect(r.thisYear.acqTax[0].tax).toBe(y2026);
    expect(r.nextYear.acqTax.find((s) => s.id === "gov").tax).toBe(gov);
    expect(r.nextYear.acqTax.find((s) => s.id === "lapse").tax).toBe(lapse);
    expect(r.scenarios.find((s) => s.id === "gov").acqTaxDiff).toBe(700000);
    expect(r.scenarios.find((s) => s.id === "lapse").acqTaxDiff).toBe(1400000);
  });
});

describe("국비 지급 비율", () => {
  const r2026 = POLICY_YEARS[2026].nationalPriceRule;
  const r2027 = POLICY_YEARS[2027].nationalPriceRule;
  it("경계값", () => {
    expect(nationalSubsidyRatio(49990000, r2027)).toBe(1);
    expect(nationalSubsidyRatio(50000000, r2027)).toBe(0.5);
    expect(nationalSubsidyRatio(79990000, r2027)).toBe(0.5);
    expect(nationalSubsidyRatio(80000000, r2027)).toBe(0);
    expect(nationalSubsidyRatio(52990000, r2026)).toBe(1);
    expect(nationalSubsidyRatio(53000000, r2026)).toBe(0.5);
  });
  it("현재 차값이면 6개 트림 모두 두 해 비율이 같다(RWD 2종 100%, 나머지 50%)", () => {
    const expected = { "m3-rwd": 1, "my-rwd": 1, "m3-lr": 0.5, "m3-perf": 0.5, "my-lr": 0.5, "my-l-awd": 0.5 };
    for (const [id, ratio] of Object.entries(expected)) {
      const r = run(id);
      expect(r.thisYear.nationalRatio).toBe(ratio);
      expect(r.nextYear.nationalRatio).toBe(ratio);
    }
  });
  it("Model Y RWD는 내년 100% 기준선 바로 아래라 경고한다", () => {
    expect(run("my-rwd").priceNearThreshold).toEqual({ limit: 50000000, gap: 10000 });
    expect(run("m3-rwd").priceNearThreshold).toBeNull();
    expect(priceThresholdWarning(79500000, POLICY_YEARS[2027].nationalPriceRule)).toEqual({ limit: 80000000, gap: 500000 });
  });
});

describe("내년 보조금은 기본 미발표", () => {
  it("가정 스위치가 꺼져 있으면 내년 보조금·차감가·합계가 비어 있다", () => {
    const r = run("my-rwd");
    expect(r.nextYear.subsidyWon).toBeNull();
    expect(r.nextYear.subsidyStatus).toBe("unannounced");
    expect(r.nextYear.netPrice).toBeNull();
    expect(r.scenarios.every((s) => s.total === null && s.totalDiff === null)).toBe(true);
    // 올해는 계산된다
    expect(r.thisYear.netPrice).toBe(49990000 - 2210000);
    expect(r.thisYear.total).toBe(49990000 - 2210000 + 1781181);
  });
  it("가정을 켜면 '가정' 상태로 같은 보조금을 쓰고 합계 차이는 취득세 차이와 같다", () => {
    const r = run("my-rwd", { assumeSameSubsidy: true });
    expect(r.nextYear.subsidyStatus).toBe("assumed");
    expect(r.nextYear.subsidyWon).toBe(2210000);
    expect(r.scenarios.find((s) => s.id === "gov").totalDiff).toBe(700000);
  });
  it("내년 비율이 낮아지는 차값이면 가정 보조금도 줄어든다", () => {
    const r = compareRegistrationYears({ basePrice: 51000000, subsidy, thisYear, nextYear, assumeSameSubsidy: true });
    expect(r.thisYear.nationalRatio).toBe(1);
    expect(r.nextYear.nationalRatio).toBe(0.5);
    expect(r.nextYear.subsidyWon).toBe(1105000);
  });
  it("추가 혜택은 올해만 계산하고 내년은 미발표", () => {
    const r = run("my-rwd", { extras: { youth: true, multiChild: 2 } });
    expect(r.thisYear.extraWon).toBe(340000 + 1000000);
    expect(r.nextYear.extraWon).toBeNull();
    expect(r.nextYear.extraStatus).toBe("unannounced");
    expect(run("my-rwd").nextYear.extraStatus).toBeNull();
  });
});

describe("예고·미발표 항목이 확정처럼 보이지 않는다", () => {
  it("2027 항목은 모두 확정이 아니다", () => {
    const p = POLICY_YEARS[2027];
    for (const item of [...p.acqTax, p.nationalPriceRule, p.exciseCap, p.subsidyAmounts, p.extraBenefits]) {
      expect(item.status).not.toBe("confirmed");
    }
  });
  it("출처 줄에 상태 설명과 확인일이 들어간다", () => {
    expect(sourceLine(POLICY_YEARS[2027].acqTax[0])).toBe("정부 예고안 기준 · 국회 심의 중 · 감면 한도 70만원 · 2026.12.17 확인");
  });
  it("화면은 금액 옆에 상태 배지를 그리고 구매 권유 문구를 쓰지 않는다", () => {
    const ui = readFileSync(new URL("../components/calc/RegistrationYearCompare.js", import.meta.url), "utf8");
    expect(ui).toContain("<StatusBadge");
    expect(ui).not.toMatch(/지금 사세요|서두르세요|올해 사야/);
  });
});
