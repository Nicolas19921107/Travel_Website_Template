import { defineStore } from 'pinia'
import { ref, watch, computed } from 'vue'
import type { Place, Plan, Entry, Trip } from '../types/travel'
import { reorder } from '../utils/planner'
import { tripFromImport, type ImportedTrip } from '../data/importedTrip'
const emptyTrip: Trip = {
  title: '旅遊規劃',
  dates: '',
  subtitle: '',
  regions: [],
  days: [],
  defaultPlans: {},
}
const emptyPlans: Record<string, Plan> = {}
const emptyCatalog: Place[] = []
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T
export const useTravel = defineStore('travel', () => {
  const importedKey = 'travel-template-imports-v1'
  const imports = ref<ImportedTrip[]>([])
  const activeId = ref('')
  try {
    const saved = JSON.parse(localStorage.getItem(importedKey) ?? 'null')
    if (Array.isArray(saved?.trips)) {
      imports.value = saved.trips
      activeId.value =
        imports.value.find((item) => item.id === saved.activeId)?.id ?? imports.value[0]?.id ?? ''
    }
  } catch {
    /* corrupt or unavailable storage */
  }
  const activeImport = computed(
    () => imports.value.find((item) => item.id === activeId.value) ?? imports.value[0],
  )
  const currentTrip = computed(() =>
    activeImport.value ? tripFromImport(activeImport.value) : emptyTrip,
  )
  const plans = computed(() => activeImport.value?.plans ?? emptyPlans)
  const custom = computed(() => activeImport.value?.places ?? emptyCatalog)
  const storageError = ref(false)
  watch(
    [imports, activeId],
    () => {
      try {
        localStorage.setItem(
          importedKey,
          JSON.stringify({ trips: imports.value, activeId: activeId.value }),
        )
      } catch {
        storageError.value = true
      }
    },
    { deep: true },
  )
  function createTrip(input: Omit<ImportedTrip, 'id' | 'plans'>) {
    const item = { ...input, id: crypto.randomUUID(), plans: {} }
    item.plans = tripFromImport(item).defaultPlans
    imports.value.push(item)
    activeId.value = item.id
  }
  function add(day: string, id: string, at?: number) {
    const p = custom.value.find((x) => x.id === id)
    if (!p) return
    const entries = plans.value[day].entries
    entries.splice(at ?? entries.length, 0, {
      key: crypto.randomUUID(),
      placeId: id,
      kind: p.type === '美食' ? 'meal' : 'place',
      stay: null,
      move: null,
    })
  }
  function activity(day: string, kind: 'meal' | 'activity', name: string) {
    plans.value[day].entries.push({ key: crypto.randomUUID(), kind, name, stay: null, move: null })
  }
  function move(day: string, from: number, to: number) {
    plans.value[day].entries = reorder(plans.value[day].entries, from, to)
  }
  function remove(day: string, index: number) {
    plans.value[day].entries.splice(index, 1)
  }
  function update(day: string, key: string, patch: Partial<Entry>) {
    const e = plans.value[day].entries.find((x) => x.key === key)
    if (e) Object.assign(e, patch)
  }
  function reset(day: string) {
    plans.value[day] = clone(currentTrip.value.defaultPlans[day])
  }
  return {
    plans,
    custom,
    catalog: custom,
    storageError,
    imports,
    activeId,
    currentTrip,
    createTrip,
    add,
    activity,
    move,
    remove,
    update,
    reset,
  }
})
