/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        brandRed: "#e31937",
        // 기본값(#64748b)은 slate-100 같은 옅은 회색 배경에서 본문 대비 4.5:1에 못 미친다
        slate: { 500: "#5b687c" },
        // 테슬라 공식 사이트 톤 — 화이트 배경 + 잉크 블랙 + 블루 액센트
        tesla: {
          ink: "#171a20",
          ink70: "#3c414a",
          blue: "#3457dc",
          blueDark: "#2a46b3",
          blueSoft: "#eef2ff",
          mist: "#f4f4f4",
          line: "#e3e5e8"
        }
      },
      fontFamily: {
        sans: ["var(--font-body)"]
      },
      boxShadow: {
        'lg': '0 10px 25px -5px rgba(0, 0, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.04)',
        '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.15)'
      }
    }
  },
  plugins: []
};
