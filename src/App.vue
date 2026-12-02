<script setup lang="ts">
import Sidebar from './layouts/Sidebar.vue'
import { useTravel } from './stores/travel'
const store = useTravel()
</script>
<template>
  <Sidebar />
  <div class="shell">
    <header class="hero">
      <small>旅行規劃</small>
      <h1>{{ store.currentTrip.title }}</h1>
      <p>{{ store.currentTrip.dates }} {{ store.currentTrip.subtitle }}</p>
    </header>
    <main>
      <p v-if="store.storageError" class="notice">無法儲存至本機，請勿關閉頁面。</p>
      <RouterView :key="store.activeId" />
    </main>
    <footer>旅行規劃 · 日本當地時間</footer>
  </div>
</template>
