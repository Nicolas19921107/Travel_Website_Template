import assert from 'node:assert/strict'
import { calculate, effective, reorder } from '../src/utils/planner.ts'
import { places } from '../src/data/places.ts'
const plan = {start:'09:30',end:'21:00',people:3,returnMinutes:null,entries:[{key:'1',kind:'place',placeId:'i02',stay:null,move:null},{key:'2',kind:'meal',stay:null,move:null}]}
const r=calculate(plan,{transport:1500},places)
assert.equal(places.length,60)
assert.equal(places.filter(p=>p.region==='小豆島').length,36)
assert.equal(r.end,930)
assert.equal(r.total,7500)
assert.equal(effective(0,60),0)
assert.deepEqual(reorder([1,2,3],0,2),[2,3,1])
console.log('Independent engine smoke checks passed')
