import "./globals.css";
import { Noto_Sans_KR } from "next/font/google";
import Footer from "@/components/Footer";
import SiteHeader from "@/components/SiteHeader";
import SiteNav from "@/components/SiteNav";
import Breadcrumb from "@/components/Breadcrumb";
import FloatingCalcButton from "@/components/FloatingCalcButton";
import MobileTabBar from "@/components/mobile/MobileTabBar";
// Vercel Web Analytics — 페이지뷰만 수집(Hobby). '많이 찾는 메뉴' 인기 순위의 실제 방문 데이터 출처.
import { Analytics } from "@vercel/analytics/next";

const SITE_URL = "https://www.paytesla.kr";

// 굵기 400~900이 한 파일에 든 가변 글꼴을 빌드할 때 받아 우리 도메인에서 제공한다.
// 굵기별 @font-face를 구글 서버에서 @import하면 첫 화면이 그만큼 늦게 뜬다.
const notoSansKr = Noto_Sans_KR({ variable: "--font-noto-kr", display: "swap", preload: false });

const ADSENSE_ACCOUNT = "ca-pub-6676446565175753";

const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "하우머치 테슬라",
      inLanguage: "ko-KR",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "하우머치 테슬라",
      url: SITE_URL,
      logo: `${SITE_URL}/brand/logo.png`,
      founder: {
        "@type": "Person",
        name: "jans",
        url: `${SITE_URL}/about`,
      },
    },
  ],
};

// viewportFit: "cover" 를 켜야 env(safe-area-inset-*) 값이 실제로 들어온다.
// 노치·홈 인디케이터가 있는 기기에서 하단 고정 요소가 가려지지 않게 하는 전제 조건.
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export const metadata = {
  title: {
    default: "하우머치 테슬라 — 실구매가·월납입금 계산기",
    template: "%s | 하우머치 테슬라",
  },
  description: "테슬라 Model 3·Model Y 지역별 보조금 자동 적용 실구매가·월납입금 계산기. 전국 17개 시·도 보조금 최신 반영.",
  metadataBase: new URL(SITE_URL),
  other: {
    "google-adsense-account": ADSENSE_ACCOUNT,
  },
  icons: {
    icon: [
      { url: "/brand/symbol.png", type: "image/png", sizes: "192x192" },
      { url: "/brand/symbol.png", type: "image/png", sizes: "32x32" },
    ],
    shortcut: [{ url: "/brand/symbol.png", type: "image/png" }],
    apple: [{ url: "/brand/symbol.png", type: "image/png", sizes: "180x180" }],
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko" className={notoSansKr.variable}>
      <body className="flex flex-col min-h-screen">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
        {/* 고지 배너 — 모바일은 세로 공간이 귀해 한 줄로 축약한다 */}
        <aside aria-label="사이트 안내" className="bg-slate-900 px-4 py-1.5 text-center text-[11px] font-medium text-slate-300 md:text-xs">
          <span className="md:hidden">Tesla 비공식 독립 계산 플랫폼</span>
          <span className="hidden md:inline">
            Tesla 비공식 독립 구매비용 계산 플랫폼 · 테슬라(Tesla, Inc.)와 공식 관계 없음
          </span>
        </aside>
        <SiteHeader />
        <SiteNav />
        <Breadcrumb />
        {children}
        <FloatingCalcButton />
        <Footer />
        <MobileTabBar />
        <Analytics />
      </body>
    </html>
  );
}
