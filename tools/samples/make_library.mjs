// 埋め込み済みのサンプル（web/public/samples/）を、元の絵 library.png から作る。乱数は使わない（同じ画像が毎回できる）。
//
//   cd web && npm ci && cd ..
//   node tools/samples/make_library.mjs [出力先のディレクトリ]
//
// library.png       元の絵（図書館にいる鷺沢文香さん。64×64、12 色）。このスクリプトでは作らない
// library_hello.png ステガノで「Hello, World !!」を埋め込んだもの（鍵 1234・h 10）
// library_piet.png  VPiet で「Piet」を埋め込んだもの（探索の幅 50。数分かかる）
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const web = fileURLToPath(new URL("../../web/", import.meta.url));
const samples = join(web, "public/samples");
const out = resolve(process.argv[2] ?? samples);

function save(name, bytes) {
  writeFileSync(join(out, name), bytes);
  console.log(join(out, name));
}

mkdirSync(out, { recursive: true });

// 埋め込みは画面と同じ web/src/ の処理を使う
const { createServer } = await import(pathToFileURL(createRequire(join(web, "package.json")).resolve("vite")).href);
const vite = await createServer({ root: web, configFile: false, appType: "custom", server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: "error" });
try {
  const { decodeImage, encodeImagePng } = await vite.ssrLoadModule("/src/core/image.ts");
  const { embedText, extractText, capacity } = await vite.ssrLoadModule("/src/core/api.ts");
  const image = decodeImage(new Uint8Array(readFileSync(join(samples, "library.png"))));

  const key = "1234";
  const h = 10;
  const text = "Hello, World !!";
  const { stego } = embedText(image, text, { key, h, wetColors: [] });
  if (extractText(stego, key, h).text !== text) throw new Error("ステガノの例から取り出せません");
  save("library_hello.png", encodeImagePng(stego));
  console.log(`埋め込める量: ${capacity(image, h).bytes} バイト`);

  const { embedVpiet, pietToImage } = await vite.ssrLoadModule("/src/vpiet/api.ts");
  const { DEFAULT_PARAMS } = await vite.ssrLoadModule("/src/vpiet/search.ts");
  const piet = embedVpiet(image, "Piet", { ...DEFAULT_PARAMS, maxFrontierNum: 50 });
  if (!piet.ok) throw new Error("VPiet の例を実行しても「Piet」と出ません");
  save("library_piet.png", encodeImagePng(pietToImage(piet.colors, piet.width, piet.height)));
} finally {
  await vite.close();
}
