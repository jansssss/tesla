import { describe, expect, it } from "vitest";
import { getAllStaticGuides, getGuideBySlug } from "../lib/guides.js";
import { LOAN, monthlyCost, seoulTrimPrice } from "../lib/priceGuides.js";
import { loadSubsidySnapshot } from "../lib/subsidy.js";
import { getTrimById } from "../lib/vehicleData.js";

const bodyText = (guide) => JSON.stringify(guide.sections);

describe("가이드 본문의 차값", () => {
  it("출고가는 차량 데이터, 보조금은 최신 CSV의 서울 금액과 같다", () => {
    const { rows } = loadSubsidySnapshot();
    for (const id of ["m3-rwd", "m3-lr", "my-rwd", "my-lr", "my-l-awd"]) {
      const trim = getTrimById(id);
      const row = rows.find((r) => r.local_code === "1100" && r.model === trim.csvModel);
      const p = seoulTrimPrice(id);
      expect(p.price * 10000, id).toBe(trim.priceKrw);
      expect(p.subsidy, id).toBe(row.total_subsidy_manwon);
      expect(p.national + p.local, id).toBe(p.subsidy);
      expect(p.net, id).toBe(p.price - p.subsidy);
    }
  });

  it("차값을 다루는 글에 계산한 금액이 들어 있다", () => {
    const won = (n) => `${n.toLocaleString("ko-KR")}만원`;
    const my = seoulTrimPrice("my-rwd");
    for (const slug of ["tesla-affordability-salary-guide", "new-vs-used-tesla-2026", "model-y-trim-2026", "tesla-vs-ioniq5-ev6-2026"]) {
      const text = bodyText(getGuideBySlug(slug));
      expect(text, slug).toContain(won(my.price));
      expect(text, slug).toContain(won(my.net));
    }
  });

  it("예전에 잘못 적혀 있던 차값이 남아 있지 않다", () => {
    // 5,999만원은 Model 3 Long Range의 실제 출고가라 Model Y RWD와 함께 쓰인 경우만 막는다
    const stale = /(5,699|5,499|7,199|6,399|5,278|5,299|6,126)만\s?원|Model Y RWD[^"]{0,20}5,999만\s?원/;
    for (const guide of getAllStaticGuides()) expect(bodyText(guide), guide.slug).not.toMatch(stale);
  });

  it("월 비용은 할부 원리금 공식과 같다", () => {
    const { net } = seoulTrimPrice("m3-rwd");
    const r = LOAN.rate / 1200;
    const expected = ((net - LOAN.down) * r) / (1 - (1 + r) ** -LOAN.months);
    expect(monthlyCost(net).loan).toBeCloseTo(expected, 6);
    expect(monthlyCost(net).total).toBeGreaterThan(expected);
  });
});
