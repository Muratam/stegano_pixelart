<script setup lang="ts">
// 画像を選ぶ: ファイル（PNG・BMP）・ドラッグ＆ドロップ・サンプル。読み込みは Web Worker で行う。最初はサンプルを出す。
import { onMounted, ref } from "vue";
import AppIcon from "./AppIcon.vue";
import { loadImage } from "../stegoClient";
import { sampleUrl, type Sample } from "../samples";
import type { PixelImage } from "../core/pixel";
import type { Rgb } from "../core/color";

export interface LoadedImage {
  image: PixelImage;
  palette: Rgb[];
  name: string;
  sample?: Sample;
}

const props = defineProps<{ sample: Sample }>();
const emit = defineEmits<{ loaded: [LoadedImage] }>();

const input = ref<HTMLInputElement | null>(null);
const error = ref("");
const dragging = ref(false);

// 読み込みは最後に始めたものだけを使う（遅れて終わったサンプルで、後から選んだ画像を上書きしない）
let latest = 0;
async function load(name: string, read: () => Promise<ArrayBuffer>, sample?: Sample) {
  const id = ++latest;
  error.value = "";
  try {
    const r = await loadImage(new Uint8Array(await read()));
    if (id === latest) emit("loaded", { ...r, name, sample });
  } catch (e) {
    if (id === latest) error.value = e instanceof Error ? e.message : String(e);
  }
}
/** 読み込み中のものを使わない（親がほかの画像に替えたとき） */
function cancel() {
  latest++;
  error.value = "";
}
defineExpose({ cancel });

function onFile(file: File | undefined) {
  if (file) void load(file.name, () => file.arrayBuffer());
}

function onChange(e: Event) {
  const el = e.target as HTMLInputElement;
  onFile(el.files?.[0]);
  el.value = "";
}

function onDrop(e: DragEvent) {
  dragging.value = false;
  onFile(e.dataTransfer?.files?.[0]);
}

function loadSample() {
  const s = props.sample;
  void load(
    s.file,
    async () => {
      const res = await fetch(sampleUrl(s.file));
      if (!res.ok) throw new Error(`サンプルを読めません（${res.status}）`);
      return res.arrayBuffer();
    },
    s,
  );
}
onMounted(loadSample);
</script>

<template>
  <div
    class="picker"
    :class="{ dragging }"
    @dragover.prevent="dragging = true"
    @dragleave="dragging = false"
    @drop.prevent="onDrop"
  >
    <div class="row">
      <button
        type="button"
        class="btn"
        @click="input?.click()"
      >
        <AppIcon name="upload" />
        画像を選ぶ
      </button>
      <button
        type="button"
        class="btn"
        data-testid="sample"
        @click="loadSample"
      >
        サンプルを使う
      </button>
      <span class="quiet hint">PNG・BMP（ドロップでも可）</span>
      <input
        ref="input"
        type="file"
        accept=".png,.bmp,image/png,image/bmp"
        hidden
        @change="onChange"
      >
    </div>
    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
  </div>
</template>

<style scoped>
.picker {
  display: grid;
  gap: 10px;
  padding: 2px;
  border: 1px dashed transparent;
  border-radius: var(--radius-sm);
}
.picker.dragging {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.hint {
  font-size: 0.8rem;
}
.error {
  padding: 8px 10px;
  background: var(--bad-soft);
  border-radius: var(--radius-sm);
  color: var(--bad);
  font-size: 0.86rem;
}
</style>
