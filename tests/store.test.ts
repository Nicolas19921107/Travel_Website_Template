import {beforeEach,describe,it,expect} from 'vitest'
import {setActivePinia,createPinia} from 'pinia'
import {nextTick} from 'vue'
import {useTravel} from '../src/stores/travel'
beforeEach(()=>{localStorage.clear();setActivePinia(createPinia())})
describe('travel store',()=>{it('adds, reorders and removes cards',()=>{const s=useTravel();s.add('d12','i02');s.add('d12','i08');s.move('d12',1,0);expect(s.plans.d12.entries[0].placeId).toBe('i08');s.remove('d12',0);expect(s.plans.d12.entries[0].placeId).toBe('i02')});it('persists and restores plans',async()=>{const s=useTravel();s.add('d12','i02');await nextTick();setActivePinia(createPinia());expect(useTravel().plans.d12.entries[0].placeId).toBe('i02')})})
