import { beforeEach, it, expect } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { nextTick } from 'vue'
import { useTravel } from '../src/stores/travel'

const trip = { title: '新旅行', start: '2027-12-31', dayCount: 2, places: [] }
const card = {
  id: 'test-place',
  name: '測試景點',
  region: '測試區',
  city: '',
  type: '景點',
  recommended: 90,
  price: null,
  note: '',
  query: '測試景點',
}

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})

it('starts empty and allows an empty trip to be created', () => {
  const store = useTravel()
  expect(store.catalog).toEqual([])
  expect(store.currentTrip.days).toEqual([])
  store.createTrip(trip)
  expect(store.currentTrip.days.map((day) => day.date)).toEqual(['2027-12-31', '2028-01-01'])
  expect(store.plans['import-1'].entries).toEqual([])
  expect(store.currentTrip.regions).toEqual(['未分類'])
})

it('adds, reorders and removes cards in the active trip', () => {
  const store = useTravel()
  const second = { ...card, id: 'second' }
  store.createTrip({ ...trip, places: [card, second] })
  const day = 'import-1'
  store.add(day, card.id)
  store.add(day, second.id)
  store.move(day, 1, 0)
  expect(store.plans[day].entries.map((entry) => entry.placeId)).toEqual([second.id, card.id])
  store.remove(day, 0)
  expect(store.plans[day].entries.map((entry) => entry.placeId)).toEqual([card.id])
})

it('restores existing trips even when the old sample trip was active', async () => {
  const store = useTravel()
  store.createTrip({ ...trip, places: [card] })
  const firstId = store.activeId
  store.add('import-1', card.id)
  store.createTrip({ ...trip, title: '另一個旅行' })
  const secondId = store.activeId
  store.activeId = ''
  await nextTick()

  setActivePinia(createPinia())
  const restored = useTravel()
  expect(restored.activeId).toBe(firstId)
  expect(restored.plans['import-1'].entries[0].placeId).toBe(card.id)
  restored.activeId = secondId
  expect(restored.catalog).toEqual([])
  expect(restored.plans['import-1'].entries).toEqual([])
})
