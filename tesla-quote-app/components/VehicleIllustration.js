/**
 * 차종별 옆모습 그림. 이 사이트에서 직접 그린 도형이며 제조사 이미지를 쓰지 않는다.
 * 실제 외관이 아니라 차체 높이와 좌석 줄 수의 차이를 보여 준다.
 */
const INK = "#1f2430";
const BODY = "#dfe5f0";
const BODY_LOW = "#c6cfdf";
const GLASS = "#f7f9fd";
const SEAT = "#3457dc";
const SEAT_BACK = "#9fb1ee";

const WHEEL_Y = 262;
const WHEEL_R = 46;
const ARCH_R = 56;
const SILL_Y = 274;
const ARCH_DX = Math.round(Math.sqrt(ARCH_R ** 2 - (SILL_Y - WHEEL_Y) ** 2) * 10) / 10;

/** 뒤(오른쪽)에서 앞(왼쪽)으로 바퀴집을 따라가는 아래 윤곽 */
const underline = (front, rear) =>
  `L ${rear + ARCH_DX} ${SILL_Y} A ${ARCH_R} ${ARCH_R} 0 1 0 ${rear - ARCH_DX} ${SILL_Y} ` +
  `L ${front + ARCH_DX} ${SILL_Y} A ${ARCH_R} ${ARCH_R} 0 1 0 ${front - ARCH_DX} ${SILL_Y}`;

const SHAPES = {
  sedan: {
    label: "세단, 좌석 2줄 5인승",
    wheels: [178, 604],
    body: "M 66 274 C 52 262 48 240 52 218 C 56 200 74 190 104 184 L 246 162 C 300 128 348 104 420 100 C 506 96 566 118 628 152 L 712 162 C 736 166 746 178 748 198 L 750 244 C 750 262 742 274 726 274",
    glass: "M 272 164 C 318 134 360 118 420 115 C 490 112 540 126 596 156 C 590 163 580 166 568 166 L 284 170 C 272 170 268 167 272 164 Z",
    pillars: [424],
    doors: [[308, 172, 300, 262], [430, 168, 430, 264]],
    handles: [392, 520],
    seats: [[392, 125, 0], [508, 125, 1]],
    lamp: "M 60 206 L 112 193 L 104 206 L 60 214 Z",
    tail: "M 748 190 L 716 178 L 722 192 L 749 202 Z",
  },
  suv: {
    label: "SUV, 좌석 2줄 5인승",
    wheels: [178, 600],
    body: "M 66 274 C 52 260 48 234 52 208 C 56 186 76 174 106 166 L 238 142 C 290 102 338 74 418 70 C 520 66 606 84 676 132 C 712 138 738 150 742 174 L 748 242 C 748 262 740 274 724 274",
    glass: "M 264 144 C 308 108 352 88 418 85 C 508 82 580 96 640 134 C 634 142 624 146 612 146 L 278 152 C 264 152 260 148 264 144 Z",
    pillars: [420, 566],
    doors: [[304, 154, 298, 262], [426, 148, 426, 264]],
    handles: [388, 522],
    seats: [[386, 97, 0], [504, 97, 1]],
    lamp: "M 60 190 L 116 176 L 106 190 L 60 199 Z",
    tail: "M 743 168 L 704 154 L 712 170 L 745 182 Z",
  },
  suvLong: {
    label: "길이를 늘린 SUV, 좌석 3줄 6인승",
    wheels: [164, 632],
    body: "M 48 274 C 34 260 30 234 34 206 C 38 184 58 172 88 164 L 214 140 C 264 98 312 70 392 65 C 520 59 634 72 714 126 C 744 132 766 146 768 172 L 774 242 C 774 262 766 274 750 274",
    glass: "M 240 142 C 284 104 328 84 392 80 C 510 75 612 86 678 128 C 672 137 662 141 650 141 L 254 150 C 240 150 236 146 240 142 Z",
    pillars: [392, 540],
    doors: [[280, 152, 276, 262], [398, 146, 398, 264]],
    handles: [360, 496],
    seats: [[358, 93, 0], [474, 91, 1], [594, 100, 1]],
    lamp: "M 42 188 L 98 174 L 88 188 L 42 197 Z",
    tail: "M 769 166 L 734 150 L 742 168 L 771 180 Z",
  },
};

/** 창 너머로 보이는 좌석: 등받이와 머리받침. 앞줄은 진하게, 뒷줄은 연하게 */
function Seat({ x, top, back }) {
  return (
    <g transform={`translate(${x} ${top}) rotate(10)`} fill={back ? SEAT_BACK : SEAT}>
      <rect x="-11" y="0" width="22" height="13" rx="5" />
      <path d="M -4 12 h 8 v 8 h -8 z" />
      <path d="M -15 90 V 27 Q -15 18 -6 18 H 8 Q 17 18 17 27 L 20 90 Z" />
    </g>
  );
}

export default function VehicleIllustration({ shape, name, className }) {
  const s = SHAPES[shape];
  const clipId = `glass-${shape}`;
  const [front, rear] = s.wheels;

  return (
    <svg viewBox="0 52 800 268" role="img" aria-label={`${name} 옆모습 그림: ${s.label}`} className={className}>
      <defs>
        <clipPath id={clipId}>
          <path d={s.glass} />
        </clipPath>
        <clipPath id={`${clipId}-low`}>
          <rect x="0" y="216" width="800" height="80" />
        </clipPath>
      </defs>

      <line x1="24" y1="309" x2="776" y2="309" stroke={BODY_LOW} strokeWidth="3" strokeLinecap="round" />

      <path d={`${s.body} ${underline(front, rear)} Z`} fill={BODY} />
      <path d={`${s.body} ${underline(front, rear)} Z`} fill={BODY_LOW} clipPath={`url(#${clipId}-low)`} />

      <path d={s.glass} fill={GLASS} />
      <g clipPath={`url(#${clipId})`}>
        {s.seats.map(([x, top, back]) => (
          <Seat key={x} x={x} top={top} back={back === 1} />
        ))}
        {s.pillars.map((x) => (
          <rect key={x} x={x} y="50" width="9" height="130" fill={INK} />
        ))}
      </g>
      <path d={s.glass} fill="none" stroke={INK} strokeWidth="4" strokeLinejoin="round" />

      <g fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" opacity="0.45">
        {s.doors.map(([x1, y1, x2, y2]) => (
          <line key={x1} x1={x1} y1={y1} x2={x2} y2={y2} />
        ))}
        {s.handles.map((x) => (
          <line key={x} x1={x} y1="196" x2={x + 24} y2="195" strokeWidth="4" />
        ))}
      </g>

      <path d={s.lamp} fill="#ffffff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d={s.tail} fill="#f4512c" />
      <path d={`${s.body} ${underline(front, rear)} Z`} fill="none" stroke={INK} strokeWidth="4" strokeLinejoin="round" />

      {s.wheels.map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={WHEEL_Y} r={WHEEL_R} fill={INK} />
          <circle cx={cx} cy={WHEEL_Y} r="28" fill="#eef1f7" />
          <circle cx={cx} cy={WHEEL_Y} r="9" fill={INK} />
        </g>
      ))}
    </svg>
  );
}
