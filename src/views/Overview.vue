<script setup lang="ts">
import { useTravel } from '../stores/travel'
import { calculate, formatTime, yen } from '../utils/planner'
const store = useTravel()
</script>
<template>
  <h2>行程總覽</h2>
  <section v-if="!store.currentTrip.days.length" class="panel">
    <p>目前沒有旅行。</p>
    <RouterLink to="/create">建立旅行</RouterLink>
  </section>
  <div class="overview">
    <RouterLink
      v-for="day in store.currentTrip.days"
      :key="day.id"
      class="panel day-card"
      :to="'/day/' + day.id"
      ><small>{{ day.date }}</small>
      <h2>{{ day.title }}</h2>
      <p>{{ day.description }}</p>
      <small
        >{{ store.plans[day.id].entries.length }} 個活動 ·
        {{ formatTime(calculate(store.plans[day.id], day, store.catalog).end) }} ·
        {{ yen(calculate(store.plans[day.id], day, store.catalog).total) }}</small
      ></RouterLink
    >
  </div>
</template>
