import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { z } from 'zod'

const inputSchema = z.object({
  title: z.string().trim().max(120).optional(),
  start: z.iso.date().optional(),
  dayCount: z.number().int().min(1).max(31).optional(),
  places: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(120),
        region: z.string().trim().max(120).optional(),
        city: z.string().trim().max(120).optional(),
        type: z.enum(['景點', '美食', '購物']).optional(),
      }),
    )
    .min(1)
    .max(30),
})

export async function handleMcp(request: Request): Promise<Response> {
  const origin = new URL(request.url).origin
  const callerOrigin = request.headers.get('origin')
  if (callerOrigin && callerOrigin !== origin) {
    return new Response('Invalid origin', { status: 403 })
  }
  if (request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { Allow: 'POST' } })
  }

  const server = new McpServer({ name: 'travel-planner', version: '1.0.0' })
  server.registerTool(
    'prepare_trip_draft',
    {
      title: '產生旅行草稿連結',
      description:
        'Turn places already identified in the conversation, link or screenshot into a trip draft link. Include only identifiable places; omit unknown dates and regions. Return the link to the user so they can review and save the trip in the travel website. This tool does not fetch sources or store data.',
      inputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
      _meta: { securitySchemes: [{ type: 'noauth' }] },
    },
    (draft) => {
      const token = Buffer.from(JSON.stringify(draft), 'utf8').toString('base64url')
      if (token.length > 8_000) {
        return {
          isError: true,
          content: [{ type: 'text', text: '草稿連結過長，請減少景點或縮短名稱後重試。' }],
        }
      }
      const url = `${origin}/#/create?mcpDraft=${token}`
      return {
        content: [
          {
            type: 'text',
            text: `[在旅遊網站確認草稿](${url})。請由使用者開啟連結並儲存。連結含景點資料，請僅分享給需要的人。`,
          },
        ],
        structuredContent: { url, placeCount: draft.places.length },
      }
    },
  )

  const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true })
  await server.connect(transport)
  try {
    return await transport.handleRequest(request)
  } finally {
    await server.close()
  }
}

export default { fetch: handleMcp }
