import type { Day, Place, Plan, Entry } from '../types/travel'
export const DEFAULTS={stay:90,move:60,meal:90}
export const effective=(n:number|null|undefined,fallback:number)=>n==null||!Number.isFinite(n)?fallback:Math.max(0,Math.round(n))
export const clock=(s:string)=>{const [h,m]=s.split(':').map(Number);return h*60+m}
export const formatTime=(m:number)=>`${String(Math.floor(m/60)%24).padStart(2,'0')}:${String(m%60).padStart(2,'0')}${m>=1440?'（隔日）':''}`
export const estimatedPrice=(p?:Place,e?:Entry)=>e?.kind==='fixed'?0:e?.kind==='meal'||p?.type==='美食'?1500:p?.type==='購物'?1000:p?.price??500
export function calculate(plan:Plan,day:Day,places:Place[]){let time=clock(plan.start),personal=0;const rows=plan.entries.map(e=>{const p=places.find(p=>p.id===e.placeId);const travel=effective(e.move,DEFAULTS.move),duration=effective(e.stay,e.kind==='meal'||p?.type==='美食'?DEFAULTS.meal:DEFAULTS.stay);const departure=time;time+=travel;const late=e.fixedStart?Math.max(0,time-clock(e.fixedStart)):0;if(e.fixedStart)time=Math.max(time,clock(e.fixedStart));const start=time;time+=duration;const cost=estimatedPrice(p,e);personal+=cost;return {key:e.key,departure,start,end:time,travel,duration,cost,late,waiting:start-departure-travel}});if(rows.length)time+=effective(plan.returnMinutes,DEFAULTS.move);const people=Math.max(1,plan.people),transport=rows.length?day.transport*(day.perPersonTransport?people:1):0,total=personal*people+transport;return {rows,end:time,total,perPerson:Math.ceil(total/people),transport,over:plan.end?Math.max(0,time-clock(plan.end)):0}}
export function reorder<T>(list:T[],from:number,to:number):T[]{const result=[...list];if(from<0||from>=result.length)return result;const [item]=result.splice(from,1);result.splice(Math.max(0,Math.min(to,result.length)),0,item);return result}
export const mapsUrl=(p:Place)=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.query+' 日本')
export const yen=(n:number)=>'¥'+n.toLocaleString('ja-JP')
export const parseMinutes=(value:string)=>value.trim()===''?null:Math.max(0,Math.min(1440,Math.round(Number(value)||0)))
