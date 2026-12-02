<script setup lang="ts">
import {ref,computed} from 'vue'
import {clock,formatTime} from '../utils/planner'
import {useTravel} from '../stores/travel'
const store=useTravel(),finish=ref('14:30'),rain=ref(false),energy=ref(false)
const options=[{id:'bridge',name:'瀨戶大橋紀念館',move:55,stay:60,end:1020,last:990,rain:false,hard:false},{id:'aqu',name:'四國水族館',move:45,stay:100,end:1080,last:1050,rain:true,hard:false},{id:'mar',name:'丸龜城',move:40,stay:80,end:990,last:960,rain:false,hard:true},{id:'kabu',name:'金丸座',move:10,stay:45,end:1020,last:990,rain:true,hard:false},{id:'zen',name:'善通寺',move:20,stay:50,end:1020,last:990,rain:false,hard:false}]
const valid=computed(()=>options.filter(o=>(!rain.value||o.rain)&&(energy.value||!o.hard)&&clock(finish.value)+o.move<=o.last&&clock(finish.value)+o.move+o.stay<=o.end))
function add(o:typeof options[number]){const entries=store.plans.d11.entries;const dinner=entries.findIndex(e=>e.name==='晚餐');const index=dinner<0?entries.length:dinner;store.add('d11',o.id,index);const added=entries[index];store.update('d11',added.key,{move:o.move,stay:o.stay});if(dinner>=0){entries[index+1].move=60}}
</script>
<template><section class="panel"><h2>金刀比羅宮・提前下山備案</h2><p>上山：表參道 → 365階大門 → 500階神椿 → 628階旭社 → 785階御本宮。勿勉強登頂，雨天注意濕滑。</p><div class="filters"><label>回到車旁時間<input type="time" v-model="finish"></label><label><input type="checkbox" v-model="rain"> 下雨</label><label><input type="checkbox" v-model="energy"> 長輩仍有體力</label></div><p v-if="!valid.length">不追加景點，琴平商店街休息後返高松。</p><div class="entry" v-for="o in valid" :key="o.id"><strong>{{o.name}}</strong><p>{{formatTime(clock(finish)+o.move)}}–{{formatTime(clock(finish)+o.move+o.stay)}} · 移動{{o.move}}分</p><button @click="add(o)">加入晚餐前</button></div><small>以已用完午餐、回到車旁為前提。僅粗估單一追加景點，非即時路況；加入後請依實際行程核對時間。</small></section></template>
