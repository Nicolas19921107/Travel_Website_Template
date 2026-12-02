<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useTravel } from '../stores/travel'
import { useRouter } from 'vue-router'
const store = useTravel(),
  router = useRouter()
function switchTrip(event: Event) {
  store.activeId = (event.target as HTMLSelectElement).value
  void router.push('/')
}
const open = ref(false),
  route = useRoute()
watch(
  () => route.fullPath,
  () => (open.value = false),
)
</script>
<template>
  <button class="mobile-menu" @click="open = !open" :aria-expanded="open">
    ☰ {{ store.currentTrip.title }}｜選單
  </button>
  <nav class="sidebar" :class="{ open }">
    <div class="brand">
      {{ store.currentTrip.title }}<small>{{ store.currentTrip.dates }}</small>
    </div>
    <label v-if="store.imports.length"
      >旅行<select aria-label="旅行" :value="store.activeId" @change="switchTrip">
        <option v-for="item in store.imports" :key="item.id" :value="item.id">
          {{ item.title }}
        </option>
      </select></label
    >
    <details open>
      <summary>行程總覽</summary>
      <RouterLink to="/">旅行總覽</RouterLink
      ><RouterLink v-for="(day, i) in store.currentTrip.days" :key="day.id" :to="'/day/' + day.id"
        >第{{ i + 1 }}天 · {{ day.date }} {{ day.title }}</RouterLink
      ><RouterLink to="/create">建立旅行</RouterLink><RouterLink to="/map">景點分布地圖</RouterLink>
    </details>
    <details v-for="kind in ['spots', 'food']" :key="kind" open>
      <summary>{{ kind === 'spots' ? '行程景點一覽' : '美食購物一覽' }}</summary>
      <RouterLink
        v-for="region in store.currentTrip.regions"
        :key="region"
        :to="'/catalog/' + kind + '/' + region"
        >{{ region }}</RouterLink
      >
    </details>
  </nav>
</template>
