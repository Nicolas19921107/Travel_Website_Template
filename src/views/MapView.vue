<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useTravel } from '../stores/travel'
import { createPlaceMap } from '../utils/googleMap'
import { mapsUrl } from '../utils/planner'
import type { Place } from '../types/travel'

const store = useTravel()
const region = ref('')
const day = ref('')
const target = ref<HTMLElement>()
const busy = ref(false)
const message = ref('')
const selected = ref<Place>()
const located = ref<Record<string, { lat: number; lng: number }>>({})
const missing = ref<string[]>([])
const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
let map: Awaited<ReturnType<typeof createPlaceMap>> | undefined
let disposed = false
const places = computed(() => {
  const ids = day.value
    ? new Set(store.plans[day.value]?.entries.map((entry) => entry.placeId))
    : null
  return store.catalog.filter(
    (place) => (!region.value || place.region === region.value) && (!ids || ids.has(place.id)),
  )
})

watch([day, region], () => {
  located.value = {}
  missing.value = []
  message.value = ''
  selected.value = undefined
  map?.clear()
})
onBeforeUnmount(() => {
  disposed = true
  map?.clear()
})

async function show() {
  if (!target.value || !key) return
  const cards = [...places.value]
  busy.value = true
  message.value = '正在查找景點位置…'
  try {
    map ??= await createPlaceMap(
      target.value,
      key,
      import.meta.env.VITE_GOOGLE_MAPS_MAP_ID || 'DEMO_MAP_ID',
    )
    if (disposed) return
    const positions: typeof located.value = {}
    for (let start = 0; start < cards.length && !disposed; start += 5) {
      await Promise.all(
        cards.slice(start, start + 5).map(async (place) => {
          const position = await map!.locate(
            place.query || [place.name, place.city].filter(Boolean).join(' '),
          )
          if (position) positions[place.id] = position
        }),
      )
    }
    if (disposed) return
    located.value = positions
    missing.value = cards.filter((place) => !positions[place.id]).map((place) => place.id)
    map.clear()
    map.show(
      cards
        .filter((place) => positions[place.id])
        .map((place) => ({
          name: place.name,
          position: positions[place.id],
          select: () => {
            selected.value = place
          },
        })),
    )
    message.value = `已定位 ${Object.keys(positions).length} 筆，${missing.value.length} 筆未定位。`
  } catch {
    message.value = '無法載入 Google 地圖，仍可用下方連結逐筆查看。'
  } finally {
    busy.value = false
  }
}

function focus(place: Place) {
  selected.value = place
  map?.focus(located.value[place.id])
}
</script>

<template>
  <h2>景點分布地圖</h2>
  <section class="panel">
    <div class="filters">
      <label
        >日期<select v-model="day" aria-label="日期" :disabled="busy">
          <option value="">全部收藏</option>
          <option v-for="item in store.currentTrip.days" :key="item.id" :value="item.id">
            {{ item.date }} {{ item.title }}
          </option>
        </select></label
      >
      <label
        >區域<select v-model="region" aria-label="區域" :disabled="busy">
          <option value="">全部區域</option>
          <option v-for="item in store.currentTrip.regions" :key="item">{{ item }}</option>
        </select></label
      >
      <button v-if="key" type="button" :disabled="busy || !places.length" @click="show">
        在 Google 地圖定位
      </button>
    </div>
    <p v-if="!key" class="notice">這個環境尚未啟用站內 Google 地圖，可以從清單開啟各景點。</p>
    <p v-if="!places.length">這個篩選條件下沒有景點。</p>
    <p v-if="message" role="status">{{ message }}</p>
    <div v-if="key" ref="target" class="google-map" aria-label="Google 景點分布地圖"></div>
    <p v-if="selected">
      <strong>{{ selected.name }}</strong>
      <a :href="mapsUrl(selected)" target="_blank" rel="noopener">在 Google 地圖查看 ↗</a>
    </p>
    <p v-if="key && places.length" class="muted">圖釘採 Google 地點搜尋結果，同名地點請核對。</p>
    <ul class="map-places">
      <li v-for="place in places" :key="place.id">
        <a :href="mapsUrl(place)" target="_blank" rel="noopener">{{ place.name }} ↗</a>
        <span v-if="missing.includes(place.id)" class="muted"> · 未定位</span>
        <button
          v-if="located[place.id]"
          type="button"
          :aria-label="`查看地圖上的${place.name}`"
          @click="focus(place)"
        >
          查看圖釘
        </button>
      </li>
    </ul>
  </section>
</template>
