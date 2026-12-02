import { defineStore } from 'pinia'
import { ref,watch,computed } from 'vue'
import { trip } from '../data/trip'
import { places } from '../data/places'
import type { Place,Plan,Entry } from '../types/travel'
import { reorder } from '../utils/planner'
const storageKey='travel-template-shikoku-v3'
const clone=<T>(v:T):T=>JSON.parse(JSON.stringify(v)) as T
export const useTravel=defineStore('travel',()=>{
 const plans=ref<Record<string,Plan>>(clone(trip.defaultPlans)), custom=ref<Place[]>([]), checked=ref<number[]>([])
 try{const saved=JSON.parse(localStorage.getItem(storageKey)??'null');if(saved?.version===1){for(const day of trip.days){const p=saved.plans?.[day.id];if(p&&Array.isArray(p.entries)&&typeof p.start==='string')plans.value[day.id]=p}if(Array.isArray(saved.custom))custom.value=saved.custom;if(Array.isArray(saved.checked))checked.value=saved.checked}}catch{/* corrupt or unavailable storage */}
 const catalog=computed(()=>[...places,...custom.value]);const storageError=ref(false)
 watch([plans,custom,checked],()=>{try{localStorage.setItem(storageKey,JSON.stringify({version:1,plans:plans.value,custom:custom.value,checked:checked.value}))}catch{storageError.value=true}},{deep:true})
 function add(day:string,id:string,at?:number){const p=catalog.value.find(x=>x.id===id);if(!p)return;const entries=plans.value[day].entries;entries.splice(at??entries.length,0,{key:crypto.randomUUID(),placeId:id,kind:p.type==='美食'?'meal':'place',stay:null,move:null})}
 function activity(day:string,kind:'meal'|'activity',name:string){plans.value[day].entries.push({key:crypto.randomUUID(),kind,name,stay:null,move:null})}
 function move(day:string,from:number,to:number){plans.value[day].entries=reorder(plans.value[day].entries,from,to)}
 function remove(day:string,index:number){plans.value[day].entries.splice(index,1)}
 function update(day:string,key:string,patch:Partial<Entry>){const e=plans.value[day].entries.find(x=>x.key===key);if(e)Object.assign(e,patch)}
 function reset(day:string){plans.value[day]=clone(trip.defaultPlans[day])}
 return {plans,custom,checked,catalog,storageError,add,activity,move,remove,update,reset}
})
