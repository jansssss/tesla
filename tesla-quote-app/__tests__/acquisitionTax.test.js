import { describe, expect, it } from "vitest";
import { calcAcquisitionTax, EV_ACQ_TAX_CAP_2026 } from "../lib/acquisitionTax.js";
import { TRIM_PRICES } from "../lib/vehicleData.js";

describe("전기차 취득세 공통 함수", () => {
  // 작업 지시서 검산표(옵션 없는 기본 차값, 원 미만 버림)
  const expected2026 = {
    "m3-rwd": 1590272,
    "m3-lr": 2417545,
    "m3-perf": 3053909,
    "my-rwd": 1781181,
    "my-lr": 2863000,
    "my-l-awd": 3244818,
  };

  it.each(Object.entries(expected2026))("%s 2026년 취득세", (trimId, net) => {
    expect(calcAcquisitionTax(TRIM_PRICES[trimId]).net).toBe(net);
  });

  it("부가세를 뺀 차값을 과세표준으로 쓴다", () => {
    const r = calcAcquisitionTax(46990000);
    expect(r.taxBase).toBe(42718181);
    expect(r.gross).toBe(2990272);
    expect(r.reduction).toBe(EV_ACQ_TAX_CAP_2026);
  });

  it("세액이 감면 한도 이하이면 0원", () => {
    expect(calcAcquisitionTax(20000000).net).toBe(0);
    expect(calcAcquisitionTax(22000000).net).toBe(0); // 세액 정확히 140만원
    expect(calcAcquisitionTax(22000000).reduction).toBe(1400000);
    expect(calcAcquisitionTax(0).net).toBe(0);
  });

  it("감면 한도를 인자로 바꿀 수 있다(연도별 비교용)", () => {
    expect(calcAcquisitionTax(49990000, { cap: 700000 }).net).toBe(2481181);
    expect(calcAcquisitionTax(49990000, { cap: 0 }).net).toBe(3181181);
  });
});
