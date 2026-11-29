import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { browserSkipReason, getPreviewServer, launchBrowser } from "../support/browser.ts";

const settings = {
  model: { provider: "faux", id: "first", name: "First" },
  models: [{ provider: "faux", id: "first", name: "First" }],
  thinkingLevel: "off",
  thinkingLevels: ["off"],
  commands: [],
};

const reply = "## Plan\n\nOne **bold** sentence.\n\n```js\nconst x = 1;\n```";

async function open(context: TestContext) {
  const server = await getPreviewServer(context);
  const browser = await launchBrowser();
  context.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 375, height: 812 }, hasTouch: true });
  page.setDefaultTimeout(5000);
  await page.routeWebSocket("**/ws", (route) => {
    route.onMessage((raw) => {
      const command = JSON.parse(String(raw));
      if (command.type === "list_sessions")
        route.send(
          JSON.stringify({
            type: "sessions",
            projects: [{ path: "/p", sessions: [{ id: "one", firstMessage: "Hi", modified: 1, isRunning: false }] }],
          }),
        );
      if (command.type !== "subscribe") return;
      route.send(
        JSON.stringify({
          type: "snapshot",
          sessionId: "one",
          seq: 0,
          messages: [{ role: "assistant", timestamp: 1, content: [{ type: "text", text: reply }] }],
          runEvents: [],
          isStreaming: false,
          isCompacting: false,
          queue: { steering: [], followUp: [] },
          settings,
        }),
      );
    });
  });
  const address = server.httpServer.address();
  assert.ok(address && typeof address === "object");
  await page.goto(`http://127.0.0.1:${address.port}/#one`);
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("heading", { name: "Plan" }).waitFor();
  return page;
}

test(
  "the copy button lands the markdown the reply was rendered from",
  { skip: browserSkipReason, timeout: 30_000 },
  async (context) => {
    const page = await open(context);
    await page.getByRole("button", { name: "Copy reply as Markdown" }).click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), reply);
  },
);

test(
  "copying selected reply text lands the markdown of the selection",
  { skip: browserSkipReason, timeout: 30_000 },
  async (context) => {
    const page = await open(context);
    await page.locator("[data-md-source]").selectText();
    await page.keyboard.press("ControlOrMeta+c");
    await page.waitForTimeout(250);
    const markdown = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(markdown, reply);

    await page.evaluate(() => navigator.clipboard.writeText(""));
    await page.locator("[data-md-source] strong").selectText();
    await page.waitForTimeout(250);
    await page.keyboard.press("ControlOrMeta+c");
    await page.waitForTimeout(250);
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "**bold**");
  },
);
