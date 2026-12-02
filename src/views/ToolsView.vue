<script setup lang="ts">
import {ref,computed} from 'vue'
import {useRoute} from 'vue-router'
import {useTravel} from '../stores/travel'
import {tasks,links} from '../data/trip'
import {yen} from '../utils/planner'
const route=useRoute(),store=useTravel(),ic=ref('central'),routeType=ref('main'),highway=ref('both');const toll=computed(()=>{const z=ic.value==='central'?1000:750,s=ic.value==='central'?840:600;return highway.value==='none'?0:highway.value==='return'?z:z+(routeType.value==='main'?z:s)})
</script>
<template><section class="panel" v-if="route.params.section==='cost'"><h2>高速通行費試算</h2><div class="filters"><label>高松交流道<select v-model="ic"><option value="central">高松中央</option><option value="west">高松西</option></select></label><label>路線<select v-model="routeType"><option value="main">琴平／丸龜</option><option value="bridge">瀨戶大橋／水族館</option></select></label><label>高速公路<select v-model="highway"><option value="both">去回皆使用</option><option value="return">僅回程</option><option value="none">全程一般道路</option></select></label></div><div class="metrics"><div><small>每車</small><strong>{{yen(toll)}}</strong></div><div><small>三人分攤</small><strong>{{yen(Math.ceil(toll/3))}}</strong></div></div><p>沿用先前估算，一般費率；實際請查 NEXCO。不含停車、油費或跨海大橋。不自動寫入每日交通預算。</p><a href="https://www.driveplaza.com/" target="_blank" rel="noopener">官方查詢</a></section><section v-else class="panel"><h2>行前準備</h2><p>{{store.checked.length}} / {{tasks.length}} 已完成</p><label class="check" v-for="(task,i) in tasks" :key="task"><input type="checkbox" :value="i" v-model="store.checked">{{task}}</label><div class="buttons"><a v-for="[name,url] in links" :key="url" :href="url" target="_blank" rel="noopener">{{name}}</a></div></section></template>
