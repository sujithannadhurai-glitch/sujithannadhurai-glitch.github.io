import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseFeed, candidates, validate, render } from "./daily.mjs";

const now = Date.parse("2026-12-23T03:30:00Z");
const evidence = "Developers can now preview changes to flows before deployment.";
const article = {
  title: "Flows & testing", date: now - 1000,
  link: "https://www.salesforce.com/news/stories/test/",
  excerpt: evidence + " The feature is available in the developer preview."
};
const summary = "A developer preview lets teams check flow changes before deploying.";

test("RSS accepts official links only and strips tracking parameters", () => {
  const feed = "https://www.salesforce.com/news/feed/";
  const item = link => `<item><title>Test</title><link>${link}</link>
    <description><![CDATA[<p>${article.excerpt}</p>]]></description>
    <pubDate>${new Date(now).toUTCString()}</pubDate></item>`;
  const xml = `<rss><channel>${item(article.link + "?ref=test")}${item("https://example.org/news/")}</channel></rss>`;
  assert.deepEqual(parseFeed(xml, feed), [{ ...article, date: now, title: "Test" }]);
  assert.throws(() => parseFeed("<html/>", feed));
});

test("filters stale, future and repeated news and enforces Chennai midnight", () => {
  const past = [{ ...article, day: "2026-12-22" }];
  const fresh = { ...article, title: "New release", link: article.link + "new/" };
  assert.deepEqual(candidates([article, fresh, { ...fresh, date: now + 1 },
    { ...fresh, date: now - 7 * 86400000 }], past, now), [fresh]);
  const midnight = Date.parse("2026-12-22T18:30:00Z");
  const early = { ...fresh, date: midnight - 1000 };
  assert.deepEqual(candidates([early], past, midnight - 1), []);
  assert.deepEqual(candidates([early], past, midnight), [early]);
});

test("invalid citations, links and invented article IDs cannot publish", () => {
  assert.equal(validate([article], { index: -1 }), null);
  for (const bad of [{ index: 2 }, { evidence: summary }, { summary: summary + " https://example.org" }]) {
    assert.throws(() => validate([article], { index: 0, summary, evidence, ...bad }));
  }
});

test("render replaces only the update and uses the feed URL, not model metadata", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const post = validate([article], { index: 0, summary, evidence, link: "https://example.org" });
  const output = render(html, post);
  assert.ok(output.includes(`href="${article.link}"`));
  assert.ok(output.includes("Flows &amp; testing") && output.includes(summary));
  const surrounding = text => text.split(/<!-- salesforce-update:start -->[\s\S]*?<!-- salesforce-update:end -->/);
  assert.deepEqual(surrounding(output), surrounding(html));
  assert.equal(render(output, post), output);
});
