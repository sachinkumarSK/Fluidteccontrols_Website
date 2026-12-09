import { runAgentTool, ToolInputError } from "@/lib/agent-content";
import { agentTools } from "@/lib/agent-tools";

/**
 * /mcp: a small, read-only Model Context Protocol server (Streamable HTTP
 * transport, stateless, JSON responses) so AI agents can look up the product
 * catalog. Described by /.well-known/mcp/server-card.json.
 *
 * It only reads the public catalog: no enquiries are sent and nothing is
 * stored. Tools are listed in src/lib/agent-tools.ts.
 */
export const dynamic = "force-dynamic";

const SERVER_INFO = {
  name: "fluidteccontrols-catalog",
  title: "Fluidteccontrols Product Catalog",
  version: "1.0.0",
};

const SUPPORTED_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const MAX_BODY_BYTES = 64 * 1024;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id",
};

type JsonRpcId = string | number | null;
type JsonRpcRequest = { jsonrpc?: unknown; id?: JsonRpcId; method?: unknown; params?: unknown };

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function rpcError(id: JsonRpcId, code: number, message: string) {
  return { jsonrpc: "2.0", id, error: { code, message } };
}

async function handle(message: JsonRpcRequest) {
  const isNotification = !("id" in message);
  const id = message.id ?? null;

  if (message.jsonrpc !== "2.0" || typeof message.method !== "string") {
    return isNotification ? null : rpcError(id, -32600, "Invalid Request");
  }
  // Notifications (e.g. notifications/initialized) need no answer.
  if (isNotification) return null;

  const params = (message.params && typeof message.params === "object" ? message.params : {}) as Record<
    string,
    unknown
  >;

  switch (message.method) {
    case "initialize": {
      const requested = typeof params.protocolVersion === "string" ? params.protocolVersion : "";
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: SUPPORTED_VERSIONS.includes(requested) ? requested : SUPPORTED_VERSIONS[0],
          capabilities: { tools: { listChanged: false } },
          serverInfo: SERVER_INFO,
          instructions:
            "Read-only catalog of Fluidteccontrols, a hydraulic equipment manufacturer in Chennai, India. Use list_product_categories first, then get_product_category or get_product with the slugs it returns. Prices are quoted per enquiry; use get_company_info for contact details.",
        },
      };
    }
    case "ping":
      return { jsonrpc: "2.0", id, result: {} };
    case "tools/list":
      return { jsonrpc: "2.0", id, result: { tools: agentTools } };
    case "tools/call": {
      const name = typeof params.name === "string" ? params.name : "";
      const args = (params.arguments && typeof params.arguments === "object" ? params.arguments : {}) as Record<
        string,
        unknown
      >;
      if (!agentTools.some((tool) => tool.name === name)) {
        return rpcError(id, -32602, `Unknown tool: ${name || "(none)"}`);
      }
      try {
        const text = await runAgentTool(name, args);
        return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text }], isError: false } };
      } catch (error) {
        if (error instanceof ToolInputError) {
          return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: error.message }], isError: true } };
        }
        console.error("MCP tool failed", name, error);
        return rpcError(id, -32603, "Internal error");
      }
    }
    default:
      return rpcError(id, -32601, `Method not found: ${message.method}`);
  }
}

export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) return json(rpcError(null, -32600, "Request too large"), 413);

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return json(rpcError(null, -32600, "Request too large"), 413);
    body = JSON.parse(text);
  } catch {
    return json(rpcError(null, -32700, "Parse error"), 400);
  }

  if (Array.isArray(body)) {
    if (body.length === 0 || body.length > 20) return json(rpcError(null, -32600, "Invalid Request"), 400);
    const answers = (await Promise.all(body.map((m) => handle((m ?? {}) as JsonRpcRequest)))).filter(Boolean);
    return answers.length ? json(answers) : new Response(null, { status: 202, headers: CORS_HEADERS });
  }

  if (!body || typeof body !== "object") return json(rpcError(null, -32600, "Invalid Request"), 400);
  const answer = await handle(body as JsonRpcRequest);
  return answer ? json(answer) : new Response(null, { status: 202, headers: CORS_HEADERS });
}

// This server does not open server-to-client event streams or keep sessions.
export function GET() {
  return new Response("Method Not Allowed. Send MCP JSON-RPC messages with POST.\n", {
    status: 405,
    headers: { ...CORS_HEADERS, Allow: "POST, OPTIONS", "Content-Type": "text/plain; charset=utf-8" },
  });
}

export function DELETE() {
  return new Response(null, { status: 405, headers: { ...CORS_HEADERS, Allow: "POST, OPTIONS" } });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}
