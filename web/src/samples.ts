// サンプルの画像（public/samples/）。どれも同じ絵で、埋め込み済みのものは tools/samples/make_library.mjs で作る
export interface Sample {
  file: string;
  /** 埋め込み済みのサンプル（取り出しの画面用）の鍵 */
  key?: string;
}

export const sampleUrl = (file: string) => `${import.meta.env.BASE_URL}samples/${file}`;

/** ステガノ・VPiet の「埋め込む」 */
export const embedSample: Sample = { file: "library.png" };
/** ステガノの「取り出す」（「Hello, World !!」を埋め込んだもの） */
export const extractSample: Sample = { file: "library_hello.png", key: "1234" };
/** VPiet の「取り出す」（実行すると「Piet」と出るもの） */
export const vpietRunSample: Sample = { file: "library_piet.png" };
