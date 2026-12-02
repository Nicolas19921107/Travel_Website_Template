import { describe, it, expect } from 'vitest'
import { calculate, effective, reorder, parseMinutes, estimatedPrice } from '../src/utils/planner'
import type { Day, Place, Plan } from '../src/types/travel'
const day: Day = {
  id: 'day',
  date: '2027-01-01',
  title: '測試日',
  region: '',
  description: '',
  transport: 1500,
  deadline: null,
  notes: [],
}
const places: Place[] = [
  {
    id: 'paid',
    name: '景點',
    region: '',
    city: '',
    type: '景點',
    recommended: 90,
    price: null,
    note: '',
    query: '景點',
  },
]
const base: Plan = {
  start: '09:30',
  end: '21:00',
  people: 3,
  returnMinutes: null,
  entries: [
    { key: '1', kind: 'place', placeId: 'paid', stay: null, move: null },
    { key: '2', kind: 'meal', stay: null, move: null },
  ],
}
describe('planner', () => {
  it('uses 90/60/90 defaults and return leg', () => {
    const r = calculate(base, day, places)
    expect(r.rows[0].start).toBe(630)
    expect(r.rows[0].duration).toBe(90)
    expect(r.rows[1].duration).toBe(90)
    expect(r.end).toBe(930)
    expect(r.total).toBe(7500)
  })
  it('preserves zero and parses empty', () => {
    expect(effective(0, 60)).toBe(0)
    expect(parseMinutes('')).toBeNull()
    expect(parseMinutes('0')).toBe(0)
  })
  it('reorders without mutating source', () => {
    expect(reorder(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a'])
  })
  it('does not charge empty plans', () => {
    expect(calculate({ ...base, entries: [] }, day, places).total).toBe(0)
  })
  it('flags deadline violations', () => {
    expect(calculate({ ...base, end: '10:00' }, day, places).over).toBe(330)
  })
  it('honors fixed pickup time', () => {
    const r = calculate(
      {
        ...base,
        entries: [
          { key: 'x', kind: 'fixed', name: '取車', stay: 30, move: 0, fixedStart: '20:00' },
        ],
      },
      day,
      places,
    )
    expect(r.rows[0].start).toBe(1200)
    expect(r.rows[0].waiting).toBe(630)
  })
  it('free tickets remain zero', () => {
    expect(estimatedPrice({ ...places[0], price: 0 })).toBe(0)
  })
})
