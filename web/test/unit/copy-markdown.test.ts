import assert from "node:assert/strict";
import { test } from "node:test";
import { htmlToMarkdown } from "../../src/copy-markdown.ts";

test("turns rendered headings, emphasis, and lists back into markdown", () => {
  assert.equal(htmlToMarkdown("<h2>Plan</h2>"), "## Plan");
  assert.equal(htmlToMarkdown("<p>a <strong>b</strong> and <em>c</em></p>"), "a **b** and _c_");
  assert.equal(htmlToMarkdown("<ul><li>one</li><li>two</li></ul>"), "-   one\n-   two");
  assert.equal(htmlToMarkdown('<p>a <a href="https://example.com">link</a></p>'), "a [link](https://example.com)");
});

test("turns rendered code back into a fenced block", () => {
  const html = '<pre><code class="hljs"><span class="hljs-keyword">const</span> x = 1;</code></pre>';
  assert.equal(htmlToMarkdown(html), "```\nconst x = 1;\n```");
});

test("turns a rendered table back into GFM markdown", () => {
  const html =
    "<table><thead><tr><th>a</th><th>b</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table>";
  assert.equal(htmlToMarkdown(html), "| a | b |\n| --- | --- |\n| 1 | 2 |");
});

test("keeps a partial selection's loose text and inline markup", () => {
  assert.equal(htmlToMarkdown("mid-<strong>sentence</strong> text"), "mid-**sentence** text");
});
