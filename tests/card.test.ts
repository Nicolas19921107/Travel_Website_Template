import {it,expect} from 'vitest'
import {mount} from '@vue/test-utils'
import PlaceCard from '../src/components/PlaceCard.vue'
import {places} from '../src/data/places'
it('emits add and offers maps link',async()=>{const w=mount(PlaceCard,{props:{place:places[0]}});await w.findAll('button')[1].trigger('click');expect(w.emitted('add')?.[0]).toEqual(['rit']);expect(w.get('a').attributes('href')).toContain('google.com/maps');w.unmount()})
