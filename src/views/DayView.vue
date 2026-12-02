<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useTravel } from '../stores/travel'
import PlannerBoard from '../components/PlannerBoard.vue'
const route = useRoute(),
  store = useTravel(),
  day = computed(() => store.currentTrip.days.find((d) => d.id === route.params.id))
const region = ref(''),
  filter = ref('全部'),
  search = ref('')
watch(
  day,
  () => {
    region.value = ''
  },
  { immediate: true },
)
const pool = computed(() =>
  store.catalog.filter(
    (p) =>
      (!region.value || p.region === region.value) &&
      (filter.value === '全部' ||
        (filter.value === '景點' ? !['美食', '購物'].includes(p.type) : p.type === filter.value)) &&
      p.name.toLowerCase().includes(search.value.toLowerCase()),
  ),
)
</script>
<template>
  <template v-if="day"
    ><small>{{ day.date }}</small>
    <h2>{{ day.title }}</h2>
    <p>{{ day.description }}</p>
    <div v-if="day.notes.length" class="notice">
      <p v-for="note in day.notes" :key="note">{{ note }}</p>
    </div>
    <div class="filters">
      <label
        >區域<select v-model="region">
          <option value="">全部區域</option>
          <option v-for="r in store.currentTrip.regions" :key="r">{{ r }}</option>
        </select></label
      ><label
        >種類<select v-model="filter">
          <option>全部</option>
          <option>景點</option>
          <option>美食</option>
          <option>購物</option>
        </select></label
      ><label>搜尋<input v-model="search" placeholder="景點名稱" /></label>
    </div>
    <PlannerBoard :key="day.id" :day="day" :places="pool" /><BackupPlanner
      v-if="!store.activeId && day.id === 'd11'"
  /></template>
  <p v-else>找不到日期。</p>
</template>
