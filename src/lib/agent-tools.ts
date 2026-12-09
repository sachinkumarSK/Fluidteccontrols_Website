/**
 * Read-only tools that AI agents can call to look up the product catalog.
 *
 * The same list is served two ways:
 *  - by the MCP server at /mcp (src/app/mcp/route.ts), for agents that
 *    connect over HTTP, and
 *  - by WebMCP in the browser (src/components/web-mcp.tsx), for agents that
 *    drive a browser tab. Those tools simply call /mcp.
 *
 * This file holds only names, descriptions and input schemas, so it is safe
 * to import from client components. The answers are built on the server in
 * src/lib/agent-content.ts.
 */
export type AgentTool = {
  name: string;
  title: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, { type: string; description: string; minimum?: number; maximum?: number }>;
    required?: string[];
    additionalProperties: false;
  };
};

export const agentTools: AgentTool[] = [
  {
    name: "list_product_categories",
    title: "List product categories",
    description:
      "List Fluidteccontrols' hydraulic product lines (cylinders, power packs, presses, special purpose machines, quick die change systems, manifold blocks) with the products in each. Returns Markdown.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "get_product_category",
    title: "Get a product category",
    description:
      "Get one product line: overview, capabilities, industries served and every product in it with its key specifications. Returns Markdown.",
    inputSchema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          description: "Category slug from list_product_categories, e.g. \"hydraulic-cylinders\".",
        },
      },
      required: ["category"],
      additionalProperties: false,
    },
  },
  {
    name: "get_product",
    title: "Get product details",
    description:
      "Get the full details of one product: description, key features, applications and the complete specification table. Returns Markdown.",
    inputSchema: {
      type: "object",
      properties: {
        category: { type: "string", description: "Category slug, e.g. \"hydraulic-cylinders\"." },
        product: { type: "string", description: "Product slug from the category, e.g. \"tie-rod-cylinders\"." },
      },
      required: ["category", "product"],
      additionalProperties: false,
    },
  },
  {
    name: "search_products",
    title: "Search products",
    description:
      "Search the catalog by keyword (e.g. \"telescopic\", \"250 bar\", \"die clamp\", \"tipper\"). Matches product names, descriptions, features, applications and specifications. Returns Markdown.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Words to search for." },
        limit: { type: "integer", description: "Maximum number of results (1-20, default 8).", minimum: 1, maximum: 20 },
      },
      required: ["query"],
      additionalProperties: false,
    },
  },
  {
    name: "get_company_info",
    title: "Get company and contact details",
    description:
      "Get Fluidteccontrols' address, phone numbers, email, working hours and how to request a quotation. Prices are quoted per enquiry. Returns Markdown.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
];
