import { it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import PlaceCard from '../src/components/PlaceCard.vue'
const place = {
  id: 'sample',
  name: '測試景點',
  region: '',
  city: '',
  type: '景點',
  recommended: 90,
  price: null,
  note: '',
  query: '測試景點',
}
it('emits add and offers maps link', async () => {
  const w = mount(PlaceCard, { props: { place } })
  await w.findAll('button')[1].trigger('click')
  expect(w.emitted('add')?.[0]).toEqual(['sample'])
  expect(w.get('a').attributes('href')).toContain('google.com/maps')
  w.unmount()
})
