<script setup lang="ts">
import {ref,watch} from 'vue'
import {useRoute} from 'vue-router'
import {trip} from '../data/trip'
const open=ref(false),route=useRoute();watch(()=>route.fullPath,()=>open.value=false)
</script>
<template><button class="mobile-menu" @click="open=!open" :aria-expanded="open">☰　四國慢旅｜選單</button><nav class="sidebar" :class="{open}"><div class="brand">{{trip.title}}<small>{{trip.dates}}</small></div><details open><summary>行程總覽</summary><RouterLink to="/">五天總覽</RouterLink><RouterLink v-for="(day,i) in trip.days" :key="day.id" :to="'/day/'+day.id">第{{'一二三四五'[i]}}天 · {{day.date}} {{day.title}}</RouterLink><RouterLink to="/tools/cost">交通預算</RouterLink><RouterLink to="/tools/prep">行前準備</RouterLink></details><details v-for="kind in ['spots','food']" :key="kind" open><summary>{{kind==='spots'?'行程景點一覽':'美食購物一覽'}}</summary><RouterLink v-for="region in trip.regions" :key="region" :to="'/catalog/'+kind+'/'+region">{{region}}{{region==='小豆島'?'（香川）':''}}</RouterLink></details></nav></template>
