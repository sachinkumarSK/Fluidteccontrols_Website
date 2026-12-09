import { llmsTxt } from "@/lib/agent-content";

/**
 * /llms.txt: a plain-text map of the site for language models
 * (https://llmstxt.org). Built from the product catalog at build time, so new
 * products appear after the next deploy.
 */
export const dynamic = "force-static";

export function GET() {
  return new Response(llmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
