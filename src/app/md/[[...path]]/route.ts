import { estimateTokens, pageMarkdown } from "@/lib/agent-content";
import { SITE_URL } from "@/lib/site";

/**
 * Markdown versions of the site's pages for AI agents: /md is the home page,
 * /md/products/x/y a product, and so on.
 *
 * next.config.js also rewrites the normal page URLs here when a request sends
 * `Accept: text/markdown`, so agents get Markdown from the URL they already
 * have while browsers keep getting HTML.
 *
 * Rendered per request and never stored by the CDN (`no-store`): the CDN
 * caches the HTML pages by URL, and a cached Markdown copy must never be
 * served to a browser at a page URL.
 */
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path?: string[] }> },
) {
  const { path = [] } = await params;
  const pagePath = path.join("/");
  const markdown = await pageMarkdown(pagePath);

  const headers = {
    "Content-Type": "text/markdown; charset=utf-8",
    "Cache-Control": "private, no-store",
    Vary: "Accept",
    "X-Robots-Tag": "noindex",
  };

  if (markdown === null) {
    return new Response("# Page not found\n\nSee https://fluidteccontrols.com/llms.txt for the list of pages.\n", {
      status: 404,
      headers,
    });
  }

  return new Response(markdown, {
    headers: {
      ...headers,
      "x-markdown-tokens": String(estimateTokens(markdown)),
      Link: `<${SITE_URL}/${pagePath}>; rel="canonical"`,
    },
  });
}
