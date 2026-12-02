<script setup lang="ts">
import type {Place} from '../types/travel'
import {mapsUrl,estimatedPrice,yen} from '../utils/planner'
defineProps<{place:Place}>();defineEmits<{add:[id:string]}>()
</script>
<template><article class="spot" :data-place="place.id"><small>{{place.region}} / {{place.city}} · {{place.type}}</small><h3>{{place.name}}</h3><p>預設90分 · 約 {{yen(estimatedPrice(place))}}／人</p><p>{{place.note}}</p><div class="buttons"><button class="drag-handle" aria-label="拖曳景點" title="拖曳景點">⠿</button><button @click="$emit('add',place.id)">＋ 加入</button><a :href="mapsUrl(place)" target="_blank" rel="noopener">地圖 ↗</a></div></article></template>
