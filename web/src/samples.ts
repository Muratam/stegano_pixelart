// サンプルの画像（public/samples/）。どれも同じ絵で、tools/samples/make_fumika.mjs で作る
export interface Sample {
  file: string;
  /** 変えない色（元のプログラムと同じく輪郭の色） */
  wetColors?: number[];
  /** 埋め込み済みのサンプル（取り出しの画面用）の鍵 */
  key?: string;
}

export const sampleUrl = (file: string) => `${import.meta.env.BASE_URL}samples/${file}`;

/** ステガノ・VPiet の「埋め込む」 */
export const embedSample: Sample = { file: "fumika.png", wetColors: [0x181414] };
/** ステガノの「取り出す」（「Hey」を埋め込んだもの） */
export const extractSample: Sample = { file: "fumika_hey.png", key: "1234" };
/** VPiet の「取り出す」（実行すると「Piet」と出るもの） */
export const vpietRunSample: Sample = { file: "fumika_piet.png" };
