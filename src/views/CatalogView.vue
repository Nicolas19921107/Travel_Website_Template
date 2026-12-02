<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useTravel } from '../stores/travel'
import PlannerBoard from '../components/PlannerBoard.vue'
const route = useRoute(),
  store = useTravel(),
  target = ref(store.currentTrip.days[0]?.id),
  search = ref(''),
  region = computed(() => String(route.params.region)),
  food = computed(() => route.params.kind === 'food'),
  day = computed(() => store.currentTrip.days.find((d) => d.id === target.value)),
  pool = computed(() =>
    store.catalog.filter(
      (p) =>
        p.region === region.value &&
        (food.value ? ['美食', '購物'].includes(p.type) : p.type !== '美食') &&
        p.name.toLowerCase().includes(search.value.toLowerCase()),
    ),
  )
function custom() {
  const name = prompt('名稱')
  if (!name?.trim()) return
  const city = prompt('城市／區域') || region.value
  const type = food.value ? (confirm('是否為購物卡片？') ? '購物' : '美食') : '景點'
  store.custom.push({
    id: crypto.randomUUID(),
    name,
    city,
    region: region.value,
    type,
    recommended: 90,
    price: null,
    note: '自訂收藏；待確認',
    query: name + ' ' + city,
  })
}
</script>
<template>
  <template v-if="day">
    <h2>{{ region }}｜{{ food ? '美食購物' : '景點一覽' }}</h2>
    <div class="filters">
      <label
        >加入日期<select v-model="target">
          <option v-for="d in store.currentTrip.days" :key="d.id" :value="d.id">
            {{ d.date }} {{ d.title }}
          </option>
        </select></label
      ><label>搜尋<input v-model="search" /></label><button @click="custom">＋ 自訂卡片</button>
    </div>
    <p>{{ pool.length }} 張卡片</p>
    <PlannerBoard :key="target" :day="day" :places="pool" />
  </template>
  <RouterLink v-else to="/create">建立旅行</RouterLink>
</template>
