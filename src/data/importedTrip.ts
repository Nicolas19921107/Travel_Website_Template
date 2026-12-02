import type { Place, Plan, Trip } from '../types/travel'

export interface ImportedTrip {
  id: string
  title: string
  start: string
  dayCount: number
  places: Place[]
  plans: Record<string, Plan>
}

export function tripFromImport(saved: ImportedTrip): Trip {
  const regions = [...new Set(saved.places.map((place) => place.region))]
  const start = new Date(saved.start + 'T00:00:00Z')
  const days = Array.from({ length: saved.dayCount }, (_, index) => ({
    id: `import-${index + 1}`,
    date: new Date(start.getTime() + index * 86_400_000).toISOString().slice(0, 10),
    title: `第 ${index + 1} 天`,
    region: regions[0] ?? '未分類',
    description: '從卡片庫挑選景點，安排當日行程。',
    transport: 0,
    deadline: null,
    notes: [],
  }))
  return {
    title: saved.title,
    dates: days.length === 1 ? days[0].date : `${days[0].date} – ${days.at(-1)?.date}`,
    subtitle: '',
    regions: regions.length ? regions : ['未分類'],
    days,
    defaultPlans: Object.fromEntries(
      days.map((day) => [
        day.id,
        { start: '09:30', end: null, people: 1, returnMinutes: null, entries: [] },
      ]),
    ),
  }
}
