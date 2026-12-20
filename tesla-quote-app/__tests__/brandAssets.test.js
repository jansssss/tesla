import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path.replaceAll("\\", "/")];
  });

describe("브랜드·저작권", () => {
  it("public에는 직접 만든 로고 이미지만 둔다", () => {
    const images = walk("public").filter((p) => /\.(png|jpe?g|webp|avif|gif|svg|ico)$/i.test(p));
    expect(images.sort()).toEqual(["public/brand/logo.png", "public/brand/symbol.png"]);
  });

  it("코드가 가리키는 이미지 파일이 실제로 있다", () => {
    const files = [...walk("app"), ...walk("components")].filter((p) => p.endsWith(".js"));
    const missing = files.flatMap((p) =>
      [...readFileSync(p, "utf8").matchAll(/["'`}](\/[\w./-]+\.(?:png|jpe?g|webp|svg|ico))["'`]/g)]
        .map((m) => m[1])
        .filter((src) => !existsSync(join("public", src)))
        .map((src) => `${p}: ${src}`)
    );
    expect(missing).toEqual([]);
  });

  it("모든 페이지에 들어가는 푸터가 테슬라와 무관함을 알린다", () => {
    expect(readFileSync("components/Footer.js", "utf8")).toContain("Tesla, Inc. 및 테슬라코리아와 무관한 독립 정보 사이트");
    expect(readFileSync("app/layout.js", "utf8")).toContain("<Footer />");
  });
});
