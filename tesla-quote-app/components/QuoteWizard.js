"use client";

import { useMemo, useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import QuoteCard from "./QuoteCard";
import VehicleQuoteSummary from "./VehicleQuoteSummary";
import SubsidyStatusNotice from "./SubsidyStatusNotice";
import SubsidyWithWithoutCard from "./SubsidyWithWithoutCard";
import VehicleIllustration from "./VehicleIllustration";
import { APPLICATION_STATUS, resolveGroupStatus } from "@/lib/subsidyStatus";
import ComparisonSummary from "./ComparisonSummary";
import { MobileCompareSelector, MobileCompareResult } from "./mobile/MobileCompare";
import {
  calculateQuote,
  compareQuotes,
  calculateUpgradeSuggestions,
  calcConversionSubsidyWon,
  calcWithWithoutSubsidy,
  DEFAULT_LOAN_RATE,
  formatWon,
  formatNumber,
  monthlyPayment
} from "@/lib/quoteCalculations";
import { TRIM_PRICES, getTrimStats } from "@/lib/vehicleData";

// 가격·스펙은 lib/vehicleData.js 단일 원본에서 파생한다.
// (label·csvModel·그림 모양 등 표시 전용 메타만 여기서 정의)
const MODEL_CATALOG = [
  {
    id: "model3",
    name: "Model 3",
    shape: "sedan",
    trims: [
      {
        id: "m3-rwd",
        label: "RWD(후륜 구동)",
        price: TRIM_PRICES["m3-rwd"],
        csvModel: "Model 3 RWD",
        stats: getTrimStats("m3-rwd")
      },
      {
        id: "m3-lr",
        label: "Premium Long Range RWD(후륜 구동)",
        price: TRIM_PRICES["m3-lr"],
        csvModel: "Model 3 Premium Long Range RWD(5999만원)",
        stats: getTrimStats("m3-lr")
      },
      {
        id: "m3-perf",
        label: "Performance AWD(사륜 구동)",
        price: TRIM_PRICES["m3-perf"],
        csvModel: "Model 3 Performance",
        stats: getTrimStats("m3-perf")
      }
    ]
  },
  {
    id: "modely",
    name: "Model Y",
    shape: "suv",
    trims: [
      {
        id: "my-rwd",
        label: "Premium RWD(후륜 구동)",
        price: TRIM_PRICES["my-rwd"],
        csvModel: "Model Y Premium RWD",
        stats: getTrimStats("my-rwd")
      },
      {
        id: "my-lr",
        label: "Premium Long Range AWD(사륜 구동)",
        price: TRIM_PRICES["my-lr"],
        csvModel: "Model Y Premium Long Range",
        stats: getTrimStats("my-lr")
      },
      {
        id: "my-l-awd",
        label: "L AWD(사륜 구동)",
        price: TRIM_PRICES["my-l-awd"],
        csvModel: "Model Y L AWD",
        displayName: "Model Y L",
        shape: "suvLong",
        stats: getTrimStats("my-l-awd")
      }
    ]
  }
];

const MULTI_CHILD_BENEFIT_MAP = {
  0: 0,
  2: 1000000,
  3: 2000000,
  4: 3000000
};

function formatDataDate(dataDate) {
  if (!dataDate) return null;
  const m = String(dataDate).match(/(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  return `${m[1]}년 ${parseInt(m[2], 10)}월 ${parseInt(m[3], 10)}일`;
}

/** 주소의 region이 없을 때의 첫 지역. 해설의 예시와 같은 서울에서 시작한다 */
const defaultRegion = (regions) => (regions.find((r) => r.code === "1100") ?? regions[0])?.code ?? "";

export default function QuoteWizard({ rows, regions, dataDate }) {
  const searchParams = useSearchParams();
  const dataDateLabel = formatDataDate(dataDate);

  // URL 파라미터에서 초기값 가져오기
  const getInitialState = () => {
    if (typeof window === 'undefined') return null;

    const urlModelId = searchParams.get('model') || "model3";
    const urlTrimId = searchParams.get('trim') || "m3-rwd";
    const urlRegion = searchParams.get('region') || defaultRegion(regions);
    const urlYouth = searchParams.get('youth') === '1';
    const urlLowIncome = searchParams.get('lowIncome') === '1';
    const urlEvConversion = searchParams.get('evConversion') === '1';
    // 숫자 파라미터는 값이 없을 때만 기본값으로 대체한다.
    // (파싱 결과 0·0.0 은 사용자가 공유한 유효값이므로 보존해야 한다.)
    const parseIntParam = (key, fallback) => {
      const raw = searchParams.get(key);
      if (raw === null || raw === '') return fallback;
      const n = parseInt(raw, 10);
      return Number.isFinite(n) ? n : fallback;
    };
    const parseFloatParam = (key, fallback) => {
      const raw = searchParams.get(key);
      if (raw === null || raw === '') return fallback;
      const n = parseFloat(raw);
      return Number.isFinite(n) ? n : fallback;
    };
    const urlMultiChild = parseIntParam('multiChild', 0);
    const urlDownPayment = parseIntParam('downPayment', 10000000);
    const urlRate = parseFloatParam('rate', DEFAULT_LOAN_RATE);
    const urlMonths = parseIntParam('months', 60);

    return {
      modelId: urlModelId,
      selectedTrimId: urlTrimId,
      regionCode: urlRegion,
      isYouthBenefit: urlYouth,
      isLowIncomeBenefit: urlLowIncome,
      isEvConversionBenefit: urlEvConversion,
      multiChildCount: urlMultiChild,
      downPayment: urlDownPayment,
      rate: urlRate,
      months: urlMonths
    };
  };

  const initialState = getInitialState();

  // Mode state
  const [mode, setMode] = useState("single"); // "single" | "comparison"

  // Single mode state
  const [modelId, setModelId] = useState(initialState?.modelId || "model3");
  const [selectedTrimId, setSelectedTrimId] = useState(initialState?.selectedTrimId || "m3-rwd");

  // Comparison mode state
  const [modelIdA, setModelIdA] = useState("model3");
  const [trimIdA, setTrimIdA] = useState("m3-rwd");
  const [modelIdB, setModelIdB] = useState("modely");
  const [trimIdB, setTrimIdB] = useState("my-rwd");

  // Shared state (used in both modes)
  const [regionCode, setRegionCode] = useState(initialState?.regionCode || defaultRegion(regions));
  const [isYouthBenefit, setIsYouthBenefit] = useState(initialState?.isYouthBenefit || false);
  const [isLowIncomeBenefit, setIsLowIncomeBenefit] = useState(initialState?.isLowIncomeBenefit || false);
  const [isEvConversionBenefit, setIsEvConversionBenefit] = useState(initialState?.isEvConversionBenefit || false);
  const [multiChildCount, setMultiChildCount] = useState(initialState?.multiChildCount || 0);
  const [downPayment, setDownPayment] = useState(initialState?.downPayment ?? 10000000);
  const [downPaymentInput, setDownPaymentInput] = useState(formatNumber(initialState?.downPayment ?? 10000000));
  const [rate, setRate] = useState(initialState?.rate ?? DEFAULT_LOAN_RATE);
  const [months, setMonths] = useState(initialState?.months ?? 60);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [activeSection, setActiveSection] = useState("model");
  const [copied, setCopied] = useState(false);

  const model = useMemo(
    () => MODEL_CATALOG.find((item) => item.id === modelId) || MODEL_CATALOG[0],
    [modelId]
  );

  const trim = useMemo(
    () => model.trims.find((item) => item.id === selectedTrimId) || model.trims[0],
    [model, selectedTrimId]
  );

  const subsidy = useMemo(
    () =>
      rows.find((row) => row.local_code === regionCode && row.model === trim.csvModel) || {
        national_subsidy_manwon: 0,
        local_subsidy_manwon: 0,
        total_subsidy_manwon: 0
      },
    [rows, regionCode, trim.csvModel]
  );

  const selectedRegion = regions.find((item) => item.code === regionCode);
  const basePrice = trim.price;
  const nationalSubsidyWon = subsidy.national_subsidy_manwon * 10000;
  const subsidyWon = subsidy.total_subsidy_manwon * 10000;
  const youthBenefitWon = isYouthBenefit ? Math.round(nationalSubsidyWon * 0.2) : 0;
  const lowIncomeBenefitWon = isLowIncomeBenefit ? Math.round(nationalSubsidyWon * 0.2) : 0;
  const evConversionBenefitWon = isEvConversionBenefit
    ? calcConversionSubsidyWon(subsidy.national_subsidy_manwon)
    : 0;
  const multiChildBenefitWon = MULTI_CHILD_BENEFIT_MAP[multiChildCount] || 0;
  const extraBenefitWon = youthBenefitWon + lowIncomeBenefitWon + evConversionBenefitWon + multiChildBenefitWon;
  const estimatedPrice = Math.max(basePrice - subsidyWon - extraBenefitWon, 0);
  const loanPrincipal = Math.max(estimatedPrice - Number(downPayment || 0), 0);
  const monthly = monthlyPayment(loanPrincipal, Number(rate || 0), Number(months || 0));

  // 보조금을 받을 때 / 못 받을 때 비교
  const withWithout = calcWithWithoutSubsidy({
    basePrice,
    subsidyWon,
    extraBenefitWon,
    downPayment,
    rate,
    months,
  });
  // 신청 상태는 브라우저 시각으로 판정(정적 페이지)
  const [statusNow, setStatusNow] = useState(null);
  useEffect(() => setStatusNow(new Date()), []);
  const subsidyClosed = resolveGroupStatus([regionCode], statusNow) === APPLICATION_STATUS.CLOSED;

  // Helper functions for comparison mode (using useCallback to avoid dependency issues)
  const getSubsidyForTrim = useCallback((trimId) => {
    const model = MODEL_CATALOG.find(m => m.trims.some(t => t.id === trimId));
    const trim = model?.trims.find(t => t.id === trimId);
    if (!trim) return { national_subsidy_manwon: 0, local_subsidy_manwon: 0, total_subsidy_manwon: 0 };

    return rows.find(
      row => row.local_code === regionCode && row.model === trim.csvModel
    ) || { national_subsidy_manwon: 0, local_subsidy_manwon: 0, total_subsidy_manwon: 0 };
  }, [rows, regionCode]);

  const getTrimById = useCallback((trimId) => {
    const model = MODEL_CATALOG.find(m => m.trims.some(t => t.id === trimId));
    return model?.trims.find(t => t.id === trimId);
  }, []);

  const getFullName = useCallback((modelId, trimId) => {
    const model = MODEL_CATALOG.find(m => m.id === modelId);
    const trim = model?.trims.find(t => t.id === trimId);
    return `${model?.name} ${trim?.label}`;
  }, []);

  // 모바일 비교표는 열 폭이 좁아 괄호 설명(후륜 구동 등)을 뺀 짧은 이름을 쓴다.
  const getShortName = useCallback((modelId, trimId) => {
    const model = MODEL_CATALOG.find(m => m.id === modelId);
    const trim = model?.trims.find(t => t.id === trimId);
    const base = trim?.displayName ?? model?.name ?? "";
    const shortTrim = (trim?.label ?? "").replace(/\(.*?\)/g, "").trim();
    return shortTrim ? `${base} ${shortTrim}` : base;
  }, []);

  // Comparison mode calculations
  const quoteA = useMemo(() => {
    if (mode !== "comparison") return null;

    const subsidyA = getSubsidyForTrim(trimIdA);
    const trimA = getTrimById(trimIdA);
    if (!trimA) return null;

    return calculateQuote({
      trim: trimA,
      subsidy: subsidyA,
      benefits: { isYouthBenefit, isLowIncomeBenefit, isEvConversionBenefit, multiChildCount },
      financing: { downPayment, rate, months }
    });
  }, [mode, trimIdA, regionCode, isYouthBenefit, isLowIncomeBenefit,
      isEvConversionBenefit, multiChildCount, downPayment, rate, months, getSubsidyForTrim, getTrimById]);

  const quoteB = useMemo(() => {
    if (mode !== "comparison") return null;

    const subsidyB = getSubsidyForTrim(trimIdB);
    const trimB = getTrimById(trimIdB);
    if (!trimB) return null;

    return calculateQuote({
      trim: trimB,
      subsidy: subsidyB,
      benefits: { isYouthBenefit, isLowIncomeBenefit, isEvConversionBenefit, multiChildCount },
      financing: { downPayment, rate, months }
    });
  }, [mode, trimIdB, regionCode, isYouthBenefit, isLowIncomeBenefit,
      isEvConversionBenefit, multiChildCount, downPayment, rate, months, getSubsidyForTrim, getTrimById]);

  const comparison = useMemo(() => {
    if (!quoteA || !quoteB) return null;
    return compareQuotes(quoteA, quoteB);
  }, [quoteA, quoteB]);

  const upgradeSuggestions = useMemo(() => {
    if (!quoteA || !quoteB) return null;
    return calculateUpgradeSuggestions(quoteA, quoteB, { downPayment, rate, months });
  }, [quoteA, quoteB, downPayment, rate, months]);

  const handleDownPaymentChange = (value) => {
    const digits = String(value).replace(/[^\d]/g, "");
    const numeric = digits ? Number(digits) : 0;
    setDownPayment(numeric);
    setDownPaymentInput(digits ? formatNumber(numeric) : "");
  };

  const changeModel = (id) => {
    const nextModel = MODEL_CATALOG.find((item) => item.id === id);
    setModelId(id);
    setSelectedTrimId(nextModel.trims[0].id);
  };

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);

      const sections = ["model", "trim", "region", "benefit"];
      const scrollPosition = window.scrollY + 150;

      // 역순으로 체크하여 가장 가까운 섹션 찾기
      let newActiveSection = "model";
      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        const element = document.getElementById(`section-${section}`);
        if (element) {
          const rect = element.getBoundingClientRect();
          const top = window.scrollY + rect.top;
          if (scrollPosition >= top) {
            newActiveSection = section;
            break;
          }
        }
      }
      setActiveSection(newActiveSection);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // 초기 로드 시에도 실행
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // 견적 URL 생성
  const generateShareUrl = () => {
    const params = new URLSearchParams({
      model: modelId,
      trim: selectedTrimId,
      region: regionCode,
      youth: isYouthBenefit ? '1' : '0',
      lowIncome: isLowIncomeBenefit ? '1' : '0',
      evConversion: isEvConversionBenefit ? '1' : '0',
      multiChild: multiChildCount.toString(),
      downPayment: downPayment.toString(),
      rate: rate.toString(),
      months: months.toString()
    });
    return `${window.location.origin}?${params.toString()}`;
  };

  // URL 복사
  const copyUrlToClipboard = async () => {
    try {
      const url = generateShareUrl();
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      alert('URL 복사에 실패했습니다.');
    }
  };

  // 이미지로 저장
  const downloadAsImage = async () => {
    try {
      const html2canvas = (await import('html2canvas')).default;
      const element = document.getElementById('quote-summary');
      if (!element) return;

      const canvas = await html2canvas(element, {
        backgroundColor: '#000000',
        scale: 2
      });

      const link = document.createElement('a');
      link.download = `테슬라_견적_${model.name}_${new Date().getTime()}.png`;
      link.href = canvas.toDataURL();
      link.click();
    } catch (err) {
      alert('이미지 저장에 실패했습니다.');
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-5 px-4 py-5 md:space-y-6 md:px-8 md:py-10">
      <header className="space-y-3 md:space-y-5">
        {dataDateLabel && (
          <div className="flex justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-600">
              <span className="h-1.5 w-1.5 rounded-full bg-brandRed" />
              보조금 자료 {dataDateLabel} 기준 · 현재 지급액 재확인 필요
            </span>
          </div>
        )}

        {/* Mobile Mode Toggle - sticky tabs
            헤더 높이는 CSS 변수로 관리한다(하드코딩한 49px은 헤더가 바뀌면 어긋난다). */}
        <nav
          className="sticky z-40 -mx-4 flex bg-white shadow-md md:hidden"
          style={{ top: "var(--header-h)" }}
          aria-label="모드 선택"
        >
          <button
            className={`flex-1 py-3.5 text-sm font-bold transition-all ${
              mode === "single"
                ? "border-b-2 border-black bg-gray-50"
                : "text-gray-500"
            }`}
            onClick={() => setMode("single")}
            aria-label="견적 계산 모드"
            aria-pressed={mode === "single"}
          >
            견적 계산
          </button>
          <button
            className={`flex-1 py-3.5 text-sm font-bold transition-all ${
              mode === "comparison"
                ? "border-b-2 border-black bg-gray-50"
                : "text-gray-500"
            }`}
            onClick={() => setMode("comparison")}
            aria-label="차량 비교 모드"
            aria-pressed={mode === "comparison"}
          >
            차량 비교
          </button>
        </nav>

        {/* Desktop Mode Toggle */}
        <div className="hidden md:flex gap-2">
          <button
            className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
              mode === "single"
                ? "bg-black text-white shadow-md"
                : "bg-gray-100 text-gray-800 hover:bg-gray-200"
            }`}
            onClick={() => setMode("single")}
            aria-label="견적 계산 모드"
            aria-pressed={mode === "single"}
          >
            견적 계산
          </button>
          <button
            className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
              mode === "comparison"
                ? "bg-black text-white shadow-md"
                : "bg-gray-100 text-gray-800 hover:bg-gray-200"
            }`}
            onClick={() => setMode("comparison")}
            aria-label="차량 비교 모드"
            aria-pressed={mode === "comparison"}
          >
            차량 비교
          </button>
        </div>

        {/* Desktop Navigation (only show in single mode) */}
        {mode === "single" && (
          <nav className="hidden flex-wrap justify-start gap-2 md:flex" aria-label="견적 단계">
            {[
              { id: "model", label: "1. 모델" },
              { id: "trim", label: "2. 트림" },
              { id: "region", label: "3. 지역" },
              { id: "benefit", label: "4. 혜택·금융" },
            ].map(({ id, label }) => (
              <a
                key={id}
                href={`#section-${id}`}
                className={`rounded-full border px-5 py-2 text-sm font-medium shadow-sm transition-all ${
                  activeSection === id
                    ? "border-black bg-black text-white hover:bg-gray-900"
                    : "border-gray-300 bg-white text-gray-900 hover:border-gray-400 hover:shadow"
                }`}
              >
                {label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <div className={`grid items-start gap-5 md:gap-6 ${mode === 'single' ? 'lg:grid-cols-[1.8fr_1fr]' : ''}`}>
        <div className="space-y-5 md:space-y-6">
          {/* Single Mode: Model showcase + Trim Selection */}
          {mode === "single" && (
            <>
              <section id="section-model" className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                {/* Model tabs */}
                <div className="flex gap-2 border-b border-gray-200 px-4 py-3 md:gap-3 md:px-6 md:py-4">
                  {MODEL_CATALOG.map((item) => (
                    <button
                      key={item.id}
                      className={`rounded-lg px-5 py-2.5 text-sm font-bold transition-all md:px-8 md:py-3 md:text-base ${
                        modelId === item.id
                          ? "bg-black text-white shadow-md"
                          : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                      }`}
                      onClick={() => changeModel(item.id)}
                      aria-label={`${item.name} 모델 선택`}
                      aria-pressed={modelId === item.id}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>

                <figure className="px-4 pt-5 md:px-10 md:pt-8">
                  <VehicleIllustration
                    shape={trim.shape ?? model.shape}
                    name={trim.displayName ?? model.name}
                    className="mx-auto block h-auto w-full max-w-2xl"
                  />
                  <figcaption className="mt-2 text-center text-xs text-slate-600">
                    차체 높이와 좌석 줄 수를 나타낸 자체 그림입니다. 실제 외관과 다릅니다.
                  </figcaption>
                </figure>

                {/* Model name + stats */}
                <div className="px-4 pb-5 pt-3 md:px-8 md:pb-7 md:pt-4">
                  <h2 className="text-center text-2xl font-semibold leading-none tracking-tight md:text-[32px]">
                    {trim.displayName ?? model.name}
                  </h2>
                  {(() => {
                    const trimStats = model.trims.find(t => t.id === selectedTrimId)?.stats
                      ?? model.trims[0].stats;
                    return (
                      <div className="mx-auto mt-4 flex items-stretch justify-center divide-x divide-gray-200 text-center md:mt-5">
                        {trimStats.map((stat) => (
                          <div key={stat.label} className="flex-1 px-3 md:px-6">
                            <strong className="block text-lg font-semibold leading-none tracking-tight md:text-2xl">
                              {stat.value}
                              <span className="ml-0.5 text-xs font-normal md:text-sm">{stat.unit}</span>
                            </strong>
                            <span className="mt-1.5 block text-[10px] font-normal leading-tight text-gray-400 md:mt-2 md:text-xs">{stat.label}</span>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </section>

              <section id="section-trim" className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
              <h3 className="mb-4 text-base font-bold md:mb-5 md:text-lg">2. 트림 선택</h3>
              <div className="grid gap-2.5 md:gap-3">
                {model.trims.map((item) => (
                  <button
                    key={item.id}
                    className={`flex items-center justify-between gap-3 rounded-xl px-4 py-4 text-left transition-all md:rounded-2xl md:px-6 md:py-5 ${
                      selectedTrimId === item.id
                        ? "bg-black text-white shadow-lg"
                        : "bg-gray-50 text-gray-900 hover:bg-gray-100 hover:shadow-md"
                    }`}
                    onClick={() => setSelectedTrimId(item.id)}
                    aria-label={`${item.label} 트림 선택, 가격 ${formatWon(item.price)}`}
                    aria-pressed={selectedTrimId === item.id}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold leading-snug md:text-base">{item.label}</span>
                      {item.stats && (
                        <span className={`mt-0.5 block text-xs leading-tight ${selectedTrimId === item.id ? "text-gray-300" : "text-gray-400"}`}>
                          {item.stats[0].value}{item.stats[0].unit} · {item.stats[2].value}{item.stats[2].unit}
                        </span>
                      )}
                    </div>
                    <strong className="shrink-0 text-base font-extrabold md:text-xl">{formatWon(item.price)}</strong>
                  </button>
                ))}
              </div>
            </section>
          </>
          )}

          {/* Comparison Mode — 모바일 전용 압축 선택기.
              결과 대조표는 지역·혜택 입력 뒤(아래)에 배치한다. 입력보다 위에 두면
              모바일에서 조건을 바꿀 때마다 위로 되돌아가야 한다. */}
          {mode === "comparison" && (
            <MobileCompareSelector
              modelCatalog={MODEL_CATALOG}
              modelIdA={modelIdA}
              trimIdA={trimIdA}
              onModelChangeA={setModelIdA}
              onTrimChangeA={setTrimIdA}
              modelIdB={modelIdB}
              trimIdB={trimIdB}
              onModelChangeB={setModelIdB}
              onTrimChangeB={setTrimIdB}
            />
          )}

          {/* Comparison Mode: Two Vehicle Cards + Quote Summaries (데스크톱) */}
          {mode === "comparison" && (
            <div className="hidden gap-5 md:grid md:gap-6 md:grid-cols-2">
              {/* Vehicle A Column */}
              <div className="space-y-4">
                <QuoteCard
                  label="차량 A"
                  modelCatalog={MODEL_CATALOG}
                  selectedModelId={modelIdA}
                  onModelChange={setModelIdA}
                  selectedTrimId={trimIdA}
                  onTrimChange={setTrimIdA}
                />
                {quoteA && (
                  <VehicleQuoteSummary
                    modelName={getFullName(modelIdA, trimIdA)}
                    quote={quoteA}
                    regionCode={regionCode}
                  />
                )}
              </div>

              {/* Vehicle B Column */}
              <div className="space-y-4">
                <QuoteCard
                  label="차량 B"
                  modelCatalog={MODEL_CATALOG}
                  selectedModelId={modelIdB}
                  onModelChange={setModelIdB}
                  selectedTrimId={trimIdB}
                  onTrimChange={setTrimIdB}
                />
                {quoteB && (
                  <VehicleQuoteSummary
                    modelName={getFullName(modelIdB, trimIdB)}
                    quote={quoteB}
                    regionCode={regionCode}
                  />
                )}
              </div>
            </div>
          )}

          {/* Shared Sections: Region, Benefits, Financing */}
          <section id="section-region" className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
            <h3 className="mb-4 text-lg font-bold md:mb-5 md:text-xl">3. 지역 선택</h3>
            <select
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium shadow-sm transition-all hover:border-gray-400 md:rounded-xl md:px-5 md:py-3 md:text-base"
              value={regionCode}
              onChange={(e) => setRegionCode(e.target.value)}
              aria-label="지역 선택"
            >
              {regions.map((region) => (
                <option key={region.code} value={region.code}>
                  {region.name}
                </option>
              ))}
            </select>
            <SubsidyStatusNotice codes={[regionCode]} className="mt-4 md:mt-6" />
            <div className="mt-3 rounded-lg bg-gray-50 p-4 md:rounded-xl md:p-5">
              <p className="text-sm text-gray-700 md:text-base">
                보조금: <span className="font-semibold">국비 {subsidy.national_subsidy_manwon}만원</span> + <span className="font-semibold">지방비 {subsidy.local_subsidy_manwon}만원</span>
              </p>
              <p className="mt-1.5 text-sm font-black md:mt-2 md:text-lg">
                총 {subsidy.total_subsidy_manwon}만원
              </p>
              {dataDateLabel && (
                <p className="mt-2 text-[11px] text-gray-400 md:text-xs">
                  출처: 무공해차 통합누리집(ev.or.kr) · {dataDateLabel} 기준
                </p>
              )}
            </div>
          </section>

          <section id="section-benefit" className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
            <h3 className="mb-4 text-lg font-bold md:mb-5 md:text-xl">4. 혜택 · 금융</h3>

            <div className="mt-4 grid gap-3 md:mt-6 md:gap-4">
              <label className="flex cursor-pointer items-center gap-2.5 rounded-lg bg-gray-50 px-4 py-3 transition-all hover:bg-gray-100 md:gap-3 md:rounded-xl md:px-5 md:py-4">
                <input
                  type="checkbox"
                  className="h-4 w-4 cursor-pointer rounded border-gray-300 md:h-5 md:w-5"
                  checked={isLowIncomeBenefit}
                  onChange={(e) => setIsLowIncomeBenefit(e.target.checked)}
                  aria-label="차상위 이하 계층 혜택"
                />
                <span className="text-sm font-semibold md:text-base">차상위 이하 계층 (국비 20% 추가)</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-lg bg-gray-50 px-4 py-3 transition-all hover:bg-gray-100 md:gap-3 md:rounded-xl md:px-5 md:py-4">
                <input
                  type="checkbox"
                  className="h-4 w-4 cursor-pointer rounded border-gray-300 md:h-5 md:w-5"
                  checked={isYouthBenefit}
                  onChange={(e) => setIsYouthBenefit(e.target.checked)}
                  aria-label="청년 생애 첫차 혜택"
                />
                <span className="text-sm font-semibold md:text-base">청년 생애 첫차 (국비 20% 추가)</span>
              </label>
              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg bg-gray-50 px-4 py-3 transition-all hover:bg-gray-100 md:gap-3 md:rounded-xl md:px-5 md:py-4">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 cursor-pointer rounded border-gray-300 md:h-5 md:w-5"
                  checked={isEvConversionBenefit}
                  onChange={(e) => setIsEvConversionBenefit(e.target.checked)}
                  aria-label="전기차 전환지원금 혜택"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold md:text-base">
                    전기차 전환지원금 (+{formatWon(calcConversionSubsidyWon(subsidy.national_subsidy_manwon))})
                  </span>
                  <span className="mt-1 block text-[11px] leading-relaxed text-gray-500 md:text-xs">
                    출고 후 3년 이상 경과한 내연기관차를 3년 이상 보유한 개인이 해당 차량을 판매 또는 폐차하고
                    전기차를 구매하는 경우, 차종별 일반 국비보조금에 비례하여 최대 100만원의 전환지원금이 추가됩니다.
                  </span>
                </span>
              </label>
              <label className="grid gap-1.5 text-sm font-medium text-gray-700 md:gap-2">
                <span className="text-sm font-bold md:text-base">다자녀 자녀 수</span>
                <select
                  className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium shadow-sm transition-all hover:border-gray-400 md:rounded-xl md:px-5 md:py-4 md:text-base"
                  value={multiChildCount}
                  onChange={(e) => setMultiChildCount(Number(e.target.value))}
                  aria-label="다자녀 자녀 수 선택"
                >
                  <option value={0}>해당 없음</option>
                  <option value={2}>2자녀 (+100만원)</option>
                  <option value={3}>3자녀 (+200만원)</option>
                  <option value={4}>4자녀 이상 (+300만원)</option>
                </select>
              </label>
            </div>

            <div className="mt-5 grid gap-4 md:mt-8 md:grid-cols-[1.5fr_1fr_1fr] md:gap-6">
              <label className="grid gap-1.5 text-sm font-medium text-gray-700 md:gap-2">
                <span className="text-sm font-bold md:text-base">선수금</span>
                <input
                  className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium shadow-sm transition-all hover:border-gray-400 md:rounded-xl md:px-5 md:py-4 md:text-base"
                  type="text"
                  inputMode="numeric"
                  placeholder="예: 10,000,000"
                  value={downPaymentInput}
                  onChange={(e) => handleDownPaymentChange(e.target.value)}
                  aria-label="선수금 입력"
                />
              </label>
              <label className="grid gap-1.5 text-sm font-medium text-gray-700 md:gap-2">
                <span className="text-sm font-bold md:text-base">할부금리(%)</span>
                <input
                  className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium shadow-sm transition-all hover:border-gray-400 md:rounded-xl md:px-5 md:py-4 md:text-base"
                  type="number"
                  min="0"
                  step="0.1"
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value || 0))}
                  aria-label="할부금리 입력"
                />
              </label>
              <label className="grid gap-1.5 text-sm font-medium text-gray-700 md:gap-2">
                <span className="text-sm font-bold md:text-base">할부개월</span>
                <select
                  className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium shadow-sm transition-all hover:border-gray-400 md:rounded-xl md:px-5 md:py-4 md:text-base"
                  value={months}
                  onChange={(e) => setMonths(Number(e.target.value))}
                  aria-label="할부개월 선택"
                >
                  {[24, 36, 48, 60, 72].map((m) => (
                    <option key={m} value={m}>
                      {m}개월
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          {/* Comparison Mode — 마감·접수 중 지역이면 비교 결과 위에 상태 표시 */}
          {mode === "comparison" && (
            <SubsidyStatusNotice codes={[regionCode]} hideUnknown />
          )}

          {/* Comparison Mode — 모바일 전용 좌우 대조표 (지역·혜택 입력 직후) */}
          {mode === "comparison" && (
            <MobileCompareResult
              nameA={getShortName(modelIdA, trimIdA)}
              nameB={getShortName(modelIdB, trimIdB)}
              quoteA={quoteA}
              quoteB={quoteB}
              comparison={comparison}
            />
          )}

          {/* Comparison Mode: Full-Width Comparison Analysis */}
          {mode === "comparison" && comparison && upgradeSuggestions && (
            <ComparisonSummary
              modelNameA={getFullName(modelIdA, trimIdA)}
              modelNameB={getFullName(modelIdB, trimIdB)}
              quoteA={quoteA}
              quoteB={quoteB}
              comparison={comparison}
              upgradeSuggestions={upgradeSuggestions}
            />
          )}
        </div>

        {/* Single Mode: Quote Summary
            데스크톱에서만 sticky — 헤더 높이만큼 내려서 겹치지 않게 한다.
            모바일에서는 문서 흐름에 그대로 두고 하단 결과 바로 접근한다. */}
        {mode === "single" && (
          <aside
            id="quote-summary"
            className="self-start overflow-hidden rounded-2xl bg-black text-white shadow-xl md:sticky"
            style={{ top: "calc(var(--header-h) + 16px)" }}
          >
          <div className="bg-gradient-to-br from-gray-900 to-black p-5 md:p-6">
            <h3 className="mb-5 text-xl font-black md:mb-6 md:text-2xl">견적 요약</h3>
            <dl className="m-0 space-y-0.5">
              <div className="flex justify-between gap-3 border-b border-white/10 py-3 md:gap-4 md:py-4">
                <dt className="text-sm font-medium text-gray-400 md:text-base">모델</dt>
                <dd className="m-0 text-right text-sm font-bold md:text-base">{model.name}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-white/10 py-3 md:gap-4 md:py-4">
                <dt className="text-sm font-medium text-gray-400 md:text-base">트림</dt>
                <dd className="m-0 text-right text-sm font-bold md:text-base">{trim.label}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-white/10 py-3 md:gap-4 md:py-4">
                <dt className="text-sm font-medium text-gray-400 md:text-base">지역</dt>
                <dd className="m-0 text-right text-sm font-bold md:text-base">{selectedRegion?.name || "-"}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-white/10 py-3 md:gap-4 md:py-4">
                <dt className="text-sm font-medium text-gray-400 md:text-base">차량가</dt>
                <dd className="m-0 text-right text-sm font-bold md:text-base">{formatWon(basePrice)}</dd>
              </div>
              <div className="border-b border-white/10 py-3 md:py-4">
                <SubsidyStatusNotice codes={[regionCode]} variant="dark" />
              </div>
              <div className="flex justify-between gap-3 border-b border-white/10 py-3 md:gap-4 md:py-4">
                <dt className="text-sm font-medium text-gray-400 md:text-base">보조금(국고+지자체)</dt>
                <dd className="m-0 text-right text-base font-bold text-green-400 md:text-lg">- {formatWon(subsidyWon)}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-white/10 py-3 md:gap-4 md:py-4">
                <dt className="text-sm font-medium text-gray-400 md:text-base">추가 혜택</dt>
                <dd className="m-0 text-right text-base font-bold text-green-400 md:text-lg">- {formatWon(extraBenefitWon)}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b-2 border-white/20 py-3.5 md:gap-4 md:py-5">
                <dt className="text-sm font-bold md:text-base">
                  보조금 차감 예상 차량가
                  <span className="mt-0.5 block text-[10px] font-normal text-gray-500">취득세·등록비 등 제외</span>
                </dt>
                <dd className="m-0 text-right text-lg font-black md:text-xl">{formatWon(estimatedPrice)}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-white/10 py-3 pt-4 md:gap-4 md:py-4 md:pt-6">
                <dt className="text-sm font-medium text-gray-400 md:text-base">할부 원금</dt>
                <dd className="m-0 text-right text-sm font-bold md:text-base">{formatWon(loanPrincipal)}</dd>
              </div>
              <div className="flex justify-between gap-3 rounded-xl bg-white/5 px-4 py-4 md:gap-4 md:rounded-2xl md:px-6 md:py-6">
                <dt className="text-sm font-bold md:text-base">예상 월 납입금</dt>
                <dd className="m-0 text-right text-xl font-black text-brandRed md:text-2xl">{formatWon(Math.round(monthly))}</dd>
              </div>
              <SubsidyWithWithoutCard
                result={withWithout}
                closed={subsidyClosed}
                hasExtra={extraBenefitWon > 0}
              />
            </dl>

            {/* 견적 조건·기준일·면책 (공유 이미지에 함께 캡처됨) */}
            <div className="mt-6 space-y-2 border-t border-white/10 pt-5">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-white/5 px-2 py-2">
                  <p className="text-[10px] text-gray-500">선수금</p>
                  <p className="mt-0.5 text-xs font-bold">{formatWon(Number(downPayment || 0))}</p>
                </div>
                <div className="rounded-lg bg-white/5 px-2 py-2">
                  <p className="text-[10px] text-gray-500">할부금리</p>
                  <p className="mt-0.5 text-xs font-bold">{Number(rate || 0)}%</p>
                </div>
                <div className="rounded-lg bg-white/5 px-2 py-2">
                  <p className="text-[10px] text-gray-500">할부기간</p>
                  <p className="mt-0.5 text-xs font-bold">{months}개월</p>
                </div>
              </div>
              <p className="text-[10px] leading-relaxed text-gray-500">
                {dataDateLabel ? `보조금 데이터 ${dataDateLabel} 기준. ` : ""}
                참고용 예상치이며 취득세·등록비·금융조건에 따라 실제 금액과 다를 수 있습니다.
                최종 금액은 무공해차 통합누리집·지자체 공고·판매처에서 확인하세요. (하우머치 테슬라 · 비공식 독립 계산)
              </p>
            </div>

            {/* 공유 버튼 */}
            <div className="mt-6 border-t border-white/10 pt-6 md:mt-8 md:pt-8">
              <p className="mb-3 text-sm font-medium text-gray-400 md:mb-4 md:text-base">
                견적 공유하기
              </p>
              <div className="grid gap-2 md:grid-cols-2 md:gap-3">
                <button
                  onClick={copyUrlToClipboard}
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 py-2.5 text-sm font-semibold transition-all hover:bg-white/20 md:px-4 md:py-3"
                  aria-label="견적 URL 복사하기"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <span className="whitespace-nowrap">{copied ? '복사됨!' : 'URL 복사'}</span>
                </button>

                <button
                  onClick={downloadAsImage}
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 py-2.5 text-sm font-semibold transition-all hover:bg-white/20 md:px-4 md:py-3"
                  aria-label="견적서 이미지로 저장하기"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="whitespace-nowrap">이미지</span>
                </button>
              </div>
            </div>
          </div>
        </aside>
        )}
      </div>

      {/* 모바일 하단 고정 결과 바 — 견적 계산 모드 전용.
          하단 탭바(58px + 홈 인디케이터) 바로 위에 얹는다. */}
      {mode === "single" && (
        <>
          <div
            className="fixed inset-x-0 z-40 border-t border-gray-200 bg-white/95 px-4 py-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur md:hidden"
            style={{ bottom: "var(--bottom-chrome)" }}
          >
            <button
              onClick={() =>
                document
                  .getElementById("quote-summary")
                  ?.scrollIntoView({ behavior: "smooth", block: "center" })
              }
              className="flex w-full items-center justify-between gap-3"
              aria-label="견적 요약 자세히 보기"
            >
              <span className="flex flex-col items-start leading-none">
                <span className="flex items-center gap-1 text-[10px] font-medium text-gray-400">
                  {subsidyClosed ? "보조금 없이 차량가" : "보조금 차감 차량가"}
                  <SubsidyStatusNotice codes={[regionCode]} variant="tag" hideUnknown />
                </span>
                <span className="mt-1 text-sm font-bold text-black">
                  {formatWon(subsidyClosed ? withWithout.without.price : estimatedPrice)}
                </span>
              </span>
              <span className="flex items-center gap-2.5">
                <span className="flex flex-col items-end leading-none">
                  <span className="text-[10px] font-medium text-gray-400">월 납입금</span>
                  <span className="mt-1 text-base font-extrabold text-brandRed">
                    {formatWon(subsidyClosed ? withWithout.without.monthly : Math.round(monthly))}
                  </span>
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-white">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M18 15l-6-6-6 6" />
                  </svg>
                </span>
              </span>
            </button>
          </div>
          {/* 고정 바 높이만큼 여백 확보 (탭바 여백은 body padding에서 이미 확보) */}
          <div className="h-16 md:hidden" />
        </>
      )}

      {/* 맨 위로 — 데스크톱 전용.
          모바일 하단에는 이미 탭바와 결과 바가 있어 세 번째 떠 있는 버튼을 두지 않는다.
          모바일은 결과 바를 눌러 견적 요약으로 이동하는 동선을 쓴다. */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-50 hidden h-14 w-14 items-center justify-center rounded-full bg-black text-white shadow-xl transition-all hover:bg-gray-800 md:flex"
          aria-label="맨 위로 가기"
        >
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 10l7-7m0 0l7 7m-7-7v18"
            />
          </svg>
        </button>
      )}
    </div>
  );
}
