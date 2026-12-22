/**
 * 차 사진(public/*.png)에서 차체 윗선(앞 범퍼 → 보닛 → 지붕 → 뒤 끝)을 뽑아
 * data/vehicle-profiles.json에 저장한다. 견적 화면은 이 선을 사진 위에 그려
 * Model 3·Model Y·Model Y L을 모양으로 구분하게 한다.
 * 세 사진은 같은 각도·같은 배율로 찍혀 있어 선을 그대로 겹쳐 비교할 수 있다.
 * 모델을 바꿀 때 선이 한 모양에서 다른 모양으로 변하도록 모든 선을 같은 점 개수로 맞춘다.
 *
 * 사진을 바꾸면 다시 실행한다: node scripts/extract-vehicle-profiles.mjs
 * sharp는 Next.js가 함께 설치하는 이미지 라이브러리를 그대로 쓴다.
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PHOTOS = { model3: "model3.png", modely: "modely.png", modelyl: "modely-l.png" };
/** 배경은 순백(255)이다. 이보다 어두우면 차나 바로 밑 그림자로 본다 */
const WHITE = 245;
const SMOOTH = 4;
const POINTS = 120;

/** 선을 따라 같은 간격으로 n개 점을 다시 찍는다 */
function resample(points, n) {
  const dist = [0];
  for (let i = 1; i < points.length; i++) {
    dist.push(dist[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }
  const out = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const at = (dist.at(-1) * k) / (n - 1);
    while (j < points.length - 2 && dist[j + 1] < at) j++;
    const t = (at - dist[j]) / (dist[j + 1] - dist[j] || 1);
    const [a, b] = [points[j], points[j + 1]];
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t].map((v) => Math.round(v * 10) / 10));
  }
  return out;
}

async function profileOf(file) {
  const { data, info } = await sharp(join(ROOT, "public", file))
    .removeAlpha()
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;

  // 테두리에서 흰 배경을 채워 나가면, 채워지지 않은 곳이 차(창 안쪽 포함)다
  const background = new Uint8Array(W * H);
  const stack = [];
  for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x);
  for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
  while (stack.length) {
    const i = stack.pop();
    if (background[i] || data[i] < WHITE) continue;
    background[i] = 1;
    const x = i % W;
    if (x > 0) stack.push(i - 1);
    if (x < W - 1) stack.push(i + 1);
    if (i >= W) stack.push(i - W);
    if (i < W * (H - 1)) stack.push(i + W);
  }

  // 열마다 가장 위에 있는 차 픽셀
  const top = [];
  for (let x = 0; x < W; x++) {
    for (let y = 0; y < H; y++) {
      if (!background[y * W + x]) {
        top.push([x, y]);
        break;
      }
    }
  }

  // 픽셀 계단을 고르게 편다
  const smooth = top.map(([x], i) => {
    const near = top.slice(Math.max(0, i - SMOOTH), i + SMOOTH + 1);
    return [x, near.reduce((sum, p) => sum + p[1], 0) / near.length];
  });
  return { size: [W, H], points: resample(smooth, POINTS) };
}

const out = {};
for (const [key, file] of Object.entries(PHOTOS)) {
  out[key] = { file: `/${file}`, ...(await profileOf(file)) };
  const xs = out[key].points.map((p) => p[0]);
  const ys = out[key].points.map((p) => p[1]);
  console.log(key, `앞 ${Math.min(...xs)} · 뒤 ${Math.max(...xs)} · 지붕 ${Math.min(...ys)}`);
}
// 사람이 읽기 쉽게 차종마다 한 줄로 쓴다
const lines = Object.entries(out).map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)}`);
writeFileSync(join(ROOT, "data", "vehicle-profiles.json"), `{\n${lines.join(",\n")}\n}\n`);
