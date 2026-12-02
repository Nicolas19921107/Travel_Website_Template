// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest'
import { importTrip } from '../api/import-trip'

afterEach(() => vi.unstubAllGlobals())

const request = (source: object) =>
  new Request('http://localhost/api/import-trip', {
    method: 'POST',
    body: JSON.stringify(source),
  })

const draft = { title: '四國旅行', places: [{ name: '栗林公園' }] }
function mockGemini(annotations: Array<{ type: string }> = []) {
  return vi.fn(async () =>
    Response.json({
      steps: [{ type: 'model_output', content: [{ type: 'text', text: JSON.stringify(draft), annotations }] }],
    }),
  )
}

it('requires grounding for a URL draft', async () => {
  const upstream = mockGemini()
  vi.stubGlobal('fetch', upstream)
  const source = { url: 'https://example.com/trip' }
  expect((await importTrip(request(source), 'mock')).status).toBe(422)
  vi.stubGlobal('fetch', mockGemini([{ type: 'url_citation' }]))
  expect(await (await importTrip(request(source), 'mock')).json()).toEqual(draft)
})

it('sends screenshots as Gemini image input', async () => {
  let body: unknown
  const upstream = mockGemini()
  vi.stubGlobal('fetch', async (_: string, options: RequestInit) => {
    body = JSON.parse(String(options.body))
    return upstream()
  })
  const result = await importTrip(request({ image: 'data:image/png;base64,AAAA' }), 'mock')
  expect(await result.json()).toEqual(draft)
  expect(body).toMatchObject({
    input: [expect.objectContaining({ type: 'text' }), { type: 'image', mime_type: 'image/png', data: 'AAAA' }],
  })
})
