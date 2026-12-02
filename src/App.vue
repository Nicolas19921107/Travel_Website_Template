<script setup lang="ts">
import Sidebar from './layouts/Sidebar.vue'
import { trip } from './data/trip'
import { useTravel } from './stores/travel'
const store=useTravel()
</script>
<template><Sidebar/><div class="shell"><header class="hero"><small>SETOUCHI · KAGAWA · SHODOSHIMA</small><h1>{{trip.title}}</h1><p>{{trip.dates}}　{{trip.subtitle}}</p></header><main><p v-if="store.storageError" class="notice">無法儲存至本機，請勿關閉頁面。</p><RouterView/></main><footer>Travel Website Template · V3.0 Vue migration · 日本當地時間</footer></div></template>
