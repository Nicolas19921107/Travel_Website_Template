<script setup lang="ts">
import {trip,links} from '../data/trip'
import {useTravel} from '../stores/travel'
import {calculate,formatTime,yen} from '../utils/planner'
const store=useTravel()
</script>
<template><h2>五天行程總覽</h2><p class="notice">1/9–1/11 日本三連休；1/11 成人之日。航班、祭典、營業與交通待確認。</p><div class="overview"><RouterLink v-for="day in trip.days" :key="day.id" class="panel day-card" :to="'/day/'+day.id"><small>{{day.date}}</small><h2>{{day.title}}</h2><p>{{day.description}}</p><small>{{store.plans[day.id].entries.length}} 個活動 · {{formatTime(calculate(store.plans[day.id],day,store.catalog).end)}} · {{yen(calculate(store.plans[day.id],day,store.catalog).total)}}</small></RouterLink></div><section class="panel"><h2>住宿與租車</h2><p>住宿：2-chome-4-20 Shiogamicho, Takamatsu, Kagawa 760-0062, Japan</p><p>1/10 20:00 取車：10-21 Nishinomarucho, Takamatsu, Kagawa 760-0021, Japan</p><p>CI178／CI179，時間以機票為準。</p><div class="buttons"><a v-for="[label,url] in links" :key="url" :href="url" target="_blank" rel="noopener">{{label}} ↗</a></div></section></template>
