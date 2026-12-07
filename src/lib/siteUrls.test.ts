import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { buildRouteHead } from "./routeHead";
import { canonicalRedirect, canonicalUrl, escapeXml } from "./siteUrls";

describe("foundation canonical addresses", () => {
  test("public pages use the requested apex HTTPS origin without queries or trailing slashes", () => {
    assert.equal(canonicalUrl("/programs/?utm_source=test#top"), "https://manyangdisabilityfoundation.org/programs");
  });
  test("index.html canonicalizes to the homepage", () => {
    assert.equal(canonicalUrl("/index.html"), "https://manyangdisabilityfoundation.org/");
  });
  test("HTTP www variants normalize directly in one hop", () => {
    assert.equal(canonicalRedirect("http://www.manyangdisabilityfoundation.org/about/?ref=test"), "https://manyangdisabilityfoundation.org/about?ref=test");
    assert.equal(canonicalRedirect("https://manyangdisabilityfoundation.org/about"), null);
  });
  test("preview hosts and form submissions are not redirected", () => {
    assert.equal(canonicalRedirect("http://localhost:8080/about"), null);
    assert.equal(canonicalRedirect("http://www.manyangdisabilityfoundation.org/api/public/hook", "POST"), null);
  });
  test("sitemap URLs remain valid XML", () => {
    assert.equal(escapeXml("https://manyangdisabilityfoundation.org/news/a&b"), "https://manyangdisabilityfoundation.org/news/a&amp;b");
  });
});
test("public content remains indexable even with an old saved noindex setting", () => {
  const head = buildRouteHead({ path: "/donate", defaultTitle: "Donate", defaultDescription: "Support the foundation", seo: { noindex: true } });
  assert.equal(head.meta.find(tag => tag.name === "robots")?.content, "index,follow");
});
