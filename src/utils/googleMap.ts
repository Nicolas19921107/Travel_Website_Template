interface Position {
  lat: number
  lng: number
}
interface Location {
  toJSON(): Position
}
interface Bounds {
  extend(position: Position): void
}
interface MapInstance {
  fitBounds(bounds: Bounds, padding: number): void
  setCenter(position: Position): void
  setZoom(zoom: number): void
}
interface Marker extends HTMLElement {
  map: MapInstance | null
}
interface MapsApi {
  Map: new (
    element: HTMLElement,
    options: {
      center: Position
      zoom: number
      mapId: string
      gestureHandling: string
    },
  ) => MapInstance
  LatLngBounds: new () => Bounds
  marker: {
    AdvancedMarkerElement: new (options: {
      map: MapInstance
      position: Position
      title: string
      gmpClickable: boolean
    }) => Marker
  }
  places: {
    Place: {
      searchByText(options: {
        textQuery: string
        fields: string[]
        maxResultCount: number
      }): Promise<{ places: Array<{ location?: Location }> }>
    }
  }
}

const browser = window as Window & {
  google?: { maps: MapsApi }
  travelMapsReady?: () => void
}
let pending: Promise<MapsApi> | undefined

function loadMaps(key: string) {
  if (pending) return pending
  pending = new Promise<MapsApi>((resolve, reject) => {
    const script = document.createElement('script')
    const timeout = window.setTimeout(fail, 15_000)
    function fail() {
      window.clearTimeout(timeout)
      delete browser.travelMapsReady
      script.remove()
      pending = undefined
      reject(new Error('Google 地圖載入失敗。'))
    }
    browser.travelMapsReady = () => {
      const maps = browser.google?.maps
      if (!maps?.places || !maps?.marker) return fail()
      window.clearTimeout(timeout)
      delete browser.travelMapsReady
      resolve(maps)
    }
    const params = new URLSearchParams({
      key,
      v: 'weekly',
      language: 'zh-TW',
      loading: 'async',
      libraries: 'places,marker',
      callback: 'travelMapsReady',
    })
    script.src = 'https://maps.googleapis.com/maps/api/js?' + params.toString()
    script.async = true
    script.onerror = fail
    document.head.append(script)
  })
  return pending
}

export async function createPlaceMap(element: HTMLElement, key: string, mapId: string) {
  const api = await loadMaps(key)
  const map = new api.Map(element, {
    center: { lat: 0, lng: 0 },
    zoom: 2,
    mapId,
    gestureHandling: 'cooperative',
  })
  const markers: Marker[] = []
  const searches = new Map<string, Promise<Position | undefined>>()
  return {
    clear() {
      markers.splice(0).forEach((marker) => {
        marker.map = null
      })
    },
    locate(query: string) {
      const prior = searches.get(query)
      if (prior) return prior
      const match = api.places.Place.searchByText({
        textQuery: query,
        fields: ['location'],
        maxResultCount: 1,
      })
        .then((result) => result.places[0]?.location?.toJSON())
        .catch(() => {
          searches.delete(query)
          return undefined
        })
      searches.set(query, match)
      return match
    },
    show(points: Array<{ position: Position; name: string; select: () => void }>) {
      const bounds = new api.LatLngBounds()
      for (const point of points) {
        const marker = new api.marker.AdvancedMarkerElement({
          map,
          position: point.position,
          title: point.name,
          gmpClickable: true,
        })
        marker.addEventListener('gmp-click', point.select)
        markers.push(marker)
        bounds.extend(point.position)
      }
      if (points.length > 1) map.fitBounds(bounds, 50)
      else if (points.length === 1) this.focus(points[0].position)
    },
    focus(position: Position) {
      map.setCenter(position)
      map.setZoom(15)
    },
  }
}
