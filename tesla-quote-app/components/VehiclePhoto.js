"use client";

import { useEffect, useRef, useState } from "react";
import { PHOTO_CROP, VEHICLE_PHOTOS, betweenPath, profilePoints, toPath } from "@/lib/vehiclePhotos";

const MORPH_MS = 800;
const SIZE = { width: 1920, height: 1080 };
const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * 차 사진 위에 사진에서 뽑은 윤곽선을 그린다.
 * - 처음 보일 때: 윤곽선이 앞 범퍼에서 뒤 끝까지 그려진다.
 * - 차종을 바꿀 때: 새 사진이 앞으로 들어오고, 윤곽선이 이전 차 모양에서 새 차 모양으로 변한다.
 * - 비교할 차의 윤곽을 점선으로 겹치고 두 선 사이를 칠해 지붕 높이·차 길이 차이를 보여 준다.
 */
export default function VehiclePhoto({ variant, className = "" }) {
  const key = VEHICLE_PHOTOS[variant] ? variant : "model3";
  const photo = VEHICLE_PHOTOS[key];
  const partner = VEHICLE_PHOTOS[photo.partner];
  const target = profilePoints(key);
  const partnerPoints = profilePoints(photo.partner);

  // 방금 떠난 사진은 앞으로 빠져나가며 사라진다
  const [shown, setShown] = useState({ current: key, leaving: null });
  if (shown.current !== key) setShown({ current: key, leaving: shown.current });

  // 윤곽선 d는 처음 한 번만 React가 넣고, 바뀔 때는 아래 효과가 매 프레임 직접 고친다
  const lineRef = useRef(null);
  const drawnRef = useRef(target);
  const [initialPath] = useState(() => toPath(target));

  useEffect(() => {
    const from = drawnRef.current;
    if (from === target) return;
    const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let start;
    let frame;
    const step = (now) => {
      start ??= now;
      const t = instant ? 1 : Math.min(1, (now - start) / MORPH_MS);
      const e = easeInOut(t);
      const points = t === 1 ? target : from.map(([x, y], i) => [x + (target[i][0] - x) * e, y + (target[i][1] - y) * e]);
      drawnRef.current = points;
      lineRef.current?.setAttribute("d", toPath(points));
      if (t < 1) frame = window.requestAnimationFrame(step);
    };
    frame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frame);
  }, [target]);

  const { x, y, width, height } = PHOTO_CROP;

  return (
    <figure className={className}>
      <div className="relative overflow-hidden" style={{ aspectRatio: `${width} / ${height}` }}>
        <div
          className="absolute"
          style={{
            width: `${(SIZE.width / width) * 100}%`,
            left: `${(-x / width) * 100}%`,
            top: `${(-y / height) * 100}%`,
            aspectRatio: `${SIZE.width} / ${SIZE.height}`,
          }}
        >
          {Object.entries(VEHICLE_PHOTOS).map(([id, item]) => {
            const active = id === key;
            return (
              <img
                key={id}
                src={item.src}
                alt={active ? `${item.name} 외관 사진` : ""}
                aria-hidden={active ? undefined : true}
                width={SIZE.width}
                height={SIZE.height}
                decoding="async"
                loading={active ? "eager" : "lazy"}
                className={`vehicle-photo${active ? " is-active" : id === shown.leaving ? " is-leaving" : ""}`}
              />
            );
          })}
        </div>

        <svg viewBox={`${x} ${y} ${width} ${height}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
          <g key={key} className="vehicle-compare">
            <path d={betweenPath(target, partnerPoints)} className="vehicle-gap" />
            <path d={toPath(partnerPoints)} className="vehicle-ghost-halo" />
            <path d={toPath(partnerPoints)} className="vehicle-ghost" />
          </g>
          <path ref={lineRef} d={initialPath} pathLength="100" className="vehicle-line" />
        </svg>
      </div>

      <figcaption className="mt-3 text-center">
        <span className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <svg width="22" height="6" aria-hidden="true">
              <line x1="2" y1="3" x2="20" y2="3" stroke="#3457dc" strokeWidth="3" strokeLinecap="round" />
            </svg>
            {photo.name} 윤곽
          </span>
          <span className="inline-flex items-center gap-1.5">
            <svg width="22" height="6" aria-hidden="true">
              <line x1="2" y1="3" x2="20" y2="3" stroke="#5b687c" strokeWidth="2" strokeDasharray="4 3" strokeLinecap="round" />
            </svg>
            {partner.name} 윤곽
          </span>
          <span>사진: Tesla</span>
        </span>
        <span key={key} className="vehicle-note mx-auto mt-1.5 block max-w-xl text-sm leading-relaxed text-gray-800">
          {photo.note}
        </span>
      </figcaption>
    </figure>
  );
}
