<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTravel } from '../stores/travel'
import type { Place } from '../types/travel'

const store = useTravel()
const router = useRouter()
const route = useRoute()
const mcpEndpoint = new URL('/api/mcp', window.location.origin).href
const mode = ref<'link' | 'image'>('link')
const url = ref('')
const image = ref<File>()
const busy = ref(false)
const error = ref('')
const title = ref('')
const start = ref('')
const dayCount = ref<number | undefined>()
const rows = ref<
  Array<Pick<Place, 'id' | 'name' | 'region' | 'city' | 'type'> & { selected: boolean }>
>([])

function choose(file?: File) {
  image.value = undefined
  if (!file) return
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 3_000_000) {
    error.value = '請使用 3 MB 以內的 PNG、JPG 或 WebP 截圖。'
    return
  }
  error.value = ''
  image.value = file
}

function paste(event: ClipboardEvent) {
  const screenshot = Array.from(event.clipboardData?.files ?? []).find((file) =>
    file.type.startsWith('image/'),
  )
  if (screenshot && !busy.value) {
    event.preventDefault()
    mode.value = 'image'
    choose(screenshot)
  }
}

function readImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

const clean = (value: unknown, max = 120) =>
  typeof value === 'string' ? value.trim().slice(0, max) : ''

function loadDraft(result: {
  title?: unknown
  start?: unknown
  dayCount?: unknown
  places?: unknown
}) {
  title.value = clean(result.title)
  start.value =
    typeof result.start === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(result.start) ? result.start : ''
  dayCount.value =
    typeof result.dayCount === 'number' &&
    Number.isInteger(result.dayCount) &&
    result.dayCount > 0 &&
    result.dayCount <= 31
      ? result.dayCount
      : undefined
  const candidates: Array<Partial<Record<'name' | 'region' | 'city' | 'type', string>> | null> =
    Array.isArray(result.places) ? result.places.slice(0, 60) : []
  rows.value = candidates
    .map((place) => ({
      id: crypto.randomUUID(),
      name: clean(place?.name),
      region: clean(place?.region),
      city: clean(place?.city),
      type: place?.type === '美食' || place?.type === '購物' ? place.type : '景點',
      selected: true,
    }))
    .filter((place) => place.name)
}

watch(
  () => route.query.mcpDraft,
  (token) => {
    if (token === undefined) return
    try {
      if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{1,8000}$/.test(token)) throw new Error()
      const bytes = Uint8Array.from(atob(token.replace(/-/g, '+').replace(/_/g, '/')), (char) =>
        char.charCodeAt(0),
      )
      const draft = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
      if (!Array.isArray(draft?.places)) throw new Error()
      error.value = ''
      loadDraft(draft)
      if (!rows.value.length) throw new Error()
    } catch {
      error.value = '無法讀取 MCP 草稿，請回到 Codex、Claude 或 ChatGPT 重新取得連結。'
    }
  },
  { immediate: true },
)

async function analyze() {
  if (mode.value === 'image' && !image.value) {
    error.value = '請選擇或貼上截圖。'
    return
  }
  error.value = ''
  rows.value = []
  busy.value = true
  try {
    const source =
      mode.value === 'link' ? { url: url.value.trim() } : { image: await readImage(image.value!) }
    const response = await fetch('/api/import-trip', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(source),
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error)
    loadDraft(result)
    if (!rows.value.length) error.value = '找不到可辨識的景點。'
  } catch (reason) {
    error.value =
      reason instanceof Error && !(reason instanceof SyntaxError)
        ? reason.message
        : '解析服務無法使用，請稍後重試。'
  } finally {
    busy.value = false
  }
}

async function save() {
  const places = rows.value
    .filter((row) => row.selected && row.name.trim())
    .map((row) => ({
      id: row.id,
      name: row.name.trim(),
      region: row.region.trim() || '未分類',
      city: row.city.trim(),
      type: row.type,
      note: 'AI 匯入，地點與費用待確認',
      query: [row.name.trim(), row.city.trim() || row.region.trim()].filter(Boolean).join(' '),
      recommended: 90,
      price: null,
    }))
  const date = new Date(start.value + 'T00:00:00Z')
  const count = Number(dayCount.value)
  if (
    !title.value.trim() ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 31 ||
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== start.value
  ) {
    error.value = '請確認旅行名稱、開始日期、天數。'
    return
  }
  store.createTrip({ title: title.value.trim(), start: start.value, dayCount: count, places })
  await router.push('/')
}
</script>

<template>
  <h2>建立旅行</h2>
  <section v-if="!route.query.mcpDraft || !rows.length" class="panel">
    <h3>從 Codex、Claude 或 ChatGPT 匯入</h3>
    <ol>
      <li>在已連接旅遊網站 MCP 的對話裡貼上連結或截圖。</li>
      <li>輸入「請用 prepare_trip_draft 整理這些景點，給我旅行草稿連結。」</li>
      <li>點開 AI 回傳的連結，在網站確認景點並建立旅行。</li>
    </ol>
    <details>
      <summary>查看 MCP 端點</summary>
      <label
        >MCP 端點<input
          :value="mcpEndpoint"
          readonly
          @focus="($event.target as HTMLInputElement).select()"
      /></label>
      <p class="muted">本機 Codex 可使用本機網址。雲端連接器需要可連線的 HTTPS 網址。</p>
    </details>
  </section>
  <details class="panel">
    <summary>在網站直接用 Gemini API 解析</summary>
    <form class="panel" @submit.prevent="analyze" @paste="paste">
      <fieldset :disabled="busy">
        <legend>旅行來源</legend>
        <div class="buttons">
          <button type="button" :aria-pressed="mode === 'link'" @click="mode = 'link'">
            貼上連結
          </button>
          <button type="button" :aria-pressed="mode === 'image'" @click="mode = 'image'">
            貼上截圖
          </button>
        </div>
        <label v-if="mode === 'link'"
          >公開網址<input v-model="url" type="url" required maxlength="2048"
        /></label>
        <label v-else tabindex="0">
          在此貼上截圖或選擇檔案（3 MB 以內）
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            @change="choose(($event.target as HTMLInputElement).files?.[0])"
          />
          <span v-if="image">已選擇 {{ image.name }}</span>
        </label>
        <p class="muted">來源會送交 Gemini 解析。若分享清單讀取失敗，可改用有景點名稱的截圖。</p>
        <button type="submit">{{ busy ? '正在解析…' : '用 Gemini 解析' }}</button>
      </fieldset>
    </form>
  </details>
  <p v-if="error" role="alert" class="notice">{{ error }}</p>
  <form class="panel" @submit.prevent="save">
    <h3>{{ rows.length ? '確認旅行與景點' : '旅行基本資料' }}</h3>
    <div class="fields">
      <label>旅行名稱<input v-model.trim="title" required maxlength="120" /></label>
      <label>開始日期<input v-model="start" required type="date" /></label>
      <label>天數<input v-model.number="dayCount" required type="number" min="1" max="31" /></label>
    </div>
    <div v-for="(row, index) in rows" :key="row.id" class="fields import-row">
      <label>匯入第 {{ index + 1 }} 筆<input v-model="row.selected" type="checkbox" /></label>
      <label>名稱<input v-model.trim="row.name" maxlength="120" :required="row.selected" /></label>
      <label>區域<input v-model.trim="row.region" maxlength="120" /></label>
      <label>城市<input v-model.trim="row.city" maxlength="120" /></label>
      <label
        >類型<select v-model="row.type">
          <option>景點</option>
          <option>美食</option>
          <option>購物</option>
        </select></label
      >
    </div>
    <button type="submit" :disabled="busy">建立旅行</button>
  </form>
</template>
