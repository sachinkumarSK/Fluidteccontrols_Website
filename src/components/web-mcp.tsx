"use client";

import { useEffect } from "react";

import { agentTools } from "@/lib/agent-tools";

/**
 * WebMCP (https://webmachinelearning.github.io/webmcp/): lets an AI agent
 * that is driving this browser tab call the catalog tools directly instead of
 * reading the page. Each tool asks the site's MCP server (/mcp) for the
 * answer, so browser agents and HTTP agents get the same data.
 *
 * Does nothing in browsers without WebMCP (all of them today, unless a flag
 * or extension turns it on), and never shows anything on the page.
 */

type ToolResult = { content: { type: "text"; text: string }[]; isError?: boolean };

type ModelContext = {
  registerTool: (
    tool: {
      name: string;
      title?: string;
      description: string;
      inputSchema: object;
      annotations?: { readOnlyHint?: boolean };
      execute: (input: Record<string, unknown>) => Promise<ToolResult>;
    },
    options?: { signal?: AbortSignal },
  ) => unknown;
};

async function callTool(name: string, input: Record<string, unknown>): Promise<ToolResult> {
  try {
    const response = await fetch("/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: { name, arguments: input ?? {} },
      }),
    });
    const body = await response.json();
    if (body?.result?.content) return body.result as ToolResult;
    return {
      content: [{ type: "text", text: body?.error?.message ?? "The tool failed." }],
      isError: true,
    };
  } catch {
    return { content: [{ type: "text", text: "Could not reach the server." }], isError: true };
  }
}

export function WebMcp() {
  useEffect(() => {
    const modelContext = ((document as unknown as { modelContext?: ModelContext }).modelContext ??
      (navigator as unknown as { modelContext?: ModelContext }).modelContext) as ModelContext | undefined;
    if (typeof modelContext?.registerTool !== "function") return;

    const controller = new AbortController();
    const registrations: unknown[] = [];

    for (const tool of agentTools) {
      try {
        const registration = modelContext.registerTool(
          {
            name: tool.name,
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            annotations: { readOnlyHint: true },
            execute: (input) => callTool(tool.name, input),
          },
          { signal: controller.signal },
        );
        // Newer versions return a promise; older ones an object with unregister().
        if (registration instanceof Promise) registration.catch(() => {});
        registrations.push(registration);
      } catch {
        // A tool that is already registered (or an API change) must not
        // break the page.
      }
    }

    return () => {
      controller.abort();
      for (const registration of registrations) {
        const unregister = (registration as { unregister?: () => void } | null)?.unregister;
        if (typeof unregister === "function") {
          try {
            unregister.call(registration);
          } catch {
            // Already gone.
          }
        }
      }
    };
  }, []);

  return null;
}
