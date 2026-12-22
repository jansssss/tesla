/**
 * 견적 화면의 차 사진과 모양 설명.
 * 윤곽선 점은 scripts/extract-vehicle-profiles.mjs가 사진에서 뽑아 data/vehicle-profiles.json에 둔다.
 * 세 사진은 같은 각도·같은 배율이라 선을 겹치면 지붕 높이와 차 길이 차이가 그대로 보인다.
 */
import PROFILES from "@/data/vehicle-profiles.json";
import { getTrimById } from "@/lib/vehicleData";

/** 사진(1920×1080)에서 세 차가 모두 들어가는 영역. 화면에는 이 부분만 보여 준다 */
export const PHOTO_CROP = { x: 380, y: 250, width: 1200, height: 540 };

const yLSeats = getTrimById("my-l-awd")?.seats;

/** partner: 점선으로 겹쳐 차이를 보여 줄 차 */
export const VEHICLE_PHOTOS = {
  model3: {
    src: "/model3.png",
    name: "Model 3",
    partner: "modely",
    note: "Model Y보다 지붕이 낮은 세단입니다. 지붕이 뒤로 길게 내려와 짧은 트렁크로 이어지고, 트렁크는 뒷유리 아래 뚜껑만 열립니다.",
  },
  modely: {
    src: "/modely.png",
    name: "Model Y",
    partner: "model3",
    note: "Model 3보다 지붕이 높은 SUV입니다. 지붕이 뒤쪽까지 높게 이어지고, 뒷유리째 열리는 테일게이트로 끝납니다.",
  },
  modelyl: {
    src: "/modely-l.png",
    name: "Model Y L",
    partner: "modely",
    note: `Model Y보다 뒤가 길고 지붕이 조금 높습니다. 늘어난 뒤쪽에 3열 좌석을 넣은 ${yLSeats}인승입니다.`,
  },
};

/** 차종의 윤곽선 점(앞 범퍼 → 지붕 → 뒤 끝). 세 차 모두 점 개수가 같다 */
export const profilePoints = (variant) => PROFILES[variant].points;

const xy = ([x, y]) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`;

/** 점 목록 → SVG 선 */
export const toPath = (points) => `M${points.map(xy).join("L")}`;

/** 두 윤곽선 사이 영역: 한 선은 앞→뒤, 다른 선은 뒤→앞으로 이어 닫는다 */
export const betweenPath = (a, b) => `${toPath(a)}L${[...b].reverse().map(xy).join("L")}Z`;
