// @vitest-environment node
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { expect, it } from 'vitest'
import { handleMcp } from '../api/mcp'

const endpoint = new URL('https://travel.example/api/mcp')

it('serves an unauthenticated draft tool over Streamable HTTP', async () => {
  const client = new Client({ name: 'travel-test', version: '1.0.0' })
  const transport = new StreamableHTTPClientTransport(endpoint, {
    fetch: async (input, init) => handleMcp(new Request(input, init)),
  })
  await client.connect(transport)
  try {
    const { tools } = await client.listTools()
    expect(tools[0]).toMatchObject({ name: 'prepare_trip_draft', annotations: { readOnlyHint: true } })
    const draft = { title: '台灣旅行', places: [{ name: '清水地熱', type: '景點' }] }
    const result = await client.callTool({ name: tools[0].name, arguments: draft })
    expect(result.isError).not.toBe(true)
    const link = new URL(String((result.structuredContent as { url: string }).url))
    expect(link.origin).toBe(endpoint.origin)
    expect(link.search).toBe('')
    expect(link.hash).toMatch(/^#\/create\?mcpDraft=/)
    const token = link.hash.split('=')[1]
    expect(JSON.parse(Buffer.from(token, 'base64url').toString('utf8'))).toEqual(draft)

    const invalid = await client.callTool({ name: tools[0].name, arguments: { places: [] } })
    expect(invalid.isError).toBe(true)
  } finally {
    await client.close()
  }
})

it('rejects cross-origin browser requests', async () => {
  const result = await handleMcp(new Request(endpoint, {
    method: 'POST', headers: { Origin: 'https://other.example' },
  }))
  expect(result.status).toBe(403)
})
