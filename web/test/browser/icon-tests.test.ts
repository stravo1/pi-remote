import assert from "node:assert/strict";
import { test } from "node:test";
import { browserSkipReason, getPreviewServer, launchBrowser } from "../support/browser.ts";

test(
  "icon install pages keep separate metadata and preserve the logo",
  { skip: browserSkipReason },
  async (context) => {
    const server = await getPreviewServer(context);
    const browser = await launchBrowser();
    context.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 375, height: 812 }, hasTouch: true });
    page.setDefaultTimeout(5000);
    const address = server.httpServer.address();
    assert.ok(address && typeof address === "object");
    const origin = `http://127.0.0.1:${address.port}`;
    const variants = [
      { page: "icon-tests", key: "dark", name: "pi dark", icon: "/home-icon-dark-v2-180.png" },
      { page: "icon-transparent", key: "transparent", name: "pi alpha", icon: "/home-icon-transparent-v2-180.png" },
      { page: "icon-original", key: "original", name: "pi original", icon: "/apple-touch-icon.png" },
    ];

    for (const variant of variants) {
      await page.goto(`${origin}/${variant.page}.html`);
      await page.getByRole("heading", { name: "Home Screen icon tests" }).waitFor();
      assert.equal(await page.title(), variant.name);
      assert.equal(await page.locator('link[rel="apple-touch-icon"]').getAttribute("href"), variant.icon);
      const manifestLink = page.locator('link[rel="manifest"]');
      assert.equal(await manifestLink.getAttribute("crossorigin"), "use-credentials");
      assert.equal(await manifestLink.getAttribute("href"), `/manifest-icon-${variant.key}.webmanifest`);
      const manifest = await (await page.request.get(`${origin}/manifest-icon-${variant.key}.webmanifest`)).json();
      assert.equal(manifest.id, `/?icon-test=${variant.key}`);
      assert.equal(manifest.start_url, "/");
      assert.equal(manifest.scope, "/");
      assert.equal(manifest.name, variant.name);
      for (const icon of manifest.icons) {
        assert.equal((await page.request.get(origin + icon.src)).status(), 200);
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    }

    await page.getByRole("link", { name: "Transparent background", exact: true }).click();
    await page.waitForURL("**/icon-transparent.html");
    await page.getByRole("heading", { name: "Transparent background", exact: true }).waitFor();
    await page.getByRole("link", { name: "Dark background", exact: true }).click();
    await page.waitForURL("**/icon-tests.html");

    for (const appearance of ["dark", "transparent"]) {
      for (const size of [180, 192, 512]) {
        const pixels = await page.evaluate(
          async ({ appearance, size }) => {
            const image = new Image();
            image.src = `/home-icon-${appearance}-v2-${size}.png`;
            await image.decode();
            const canvas = document.createElement("canvas");
            canvas.width = canvas.height = size;
            const context = canvas.getContext("2d")!;
            context.drawImage(image, 0, 0);
            const pixel = (x: number, y: number) => Array.from(context.getImageData(x, y, 1, 1).data);
            return {
              size: [image.naturalWidth, image.naturalHeight],
              background: pixel(0, 0),
              mark: pixel(Math.floor(size * 0.3), Math.floor(size * 0.3)),
              hole: pixel(Math.floor(size * 0.4), Math.floor(size * 0.4)),
              edge: pixel(Math.floor(size * 0.8), Math.floor(size * 0.5)),
            };
          },
          { appearance, size },
        );
        const background = appearance === "dark" ? [23, 23, 23, 255] : [0, 0, 0, 0];
        assert.deepEqual(pixels.size, [size, size]);
        assert.deepEqual(pixels.background, background);
        assert.deepEqual(pixels.mark, [246, 246, 246, 255]);
        assert.deepEqual(pixels.hole, background);
        assert.deepEqual(pixels.edge, background);
      }
    }

    await page.routeWebSocket("**/ws", (socket) => {
      socket.onMessage(() => {});
    });
    await page.goto(origin);
    assert.equal(await page.locator('link[rel="apple-touch-icon"]').getAttribute("href"), "/home-icon-dark-v2-180.png");
    assert.equal(await page.locator('link[rel="icon"]').getAttribute("href"), "/favicon-light.svg");
    const manifest = await (await page.request.get(`${origin}/manifest.webmanifest`)).json();
    assert.deepEqual(
      manifest.icons.map((icon: { src: string }) => icon.src),
      ["/home-icon-dark-v2-192.png", "/home-icon-dark-v2-512.png"],
    );
  },
);

test(
  "an installed test shortcut opens the app instead of the install page",
  { skip: browserSkipReason },
  async (context) => {
    const server = await getPreviewServer(context);
    const browser = await launchBrowser();
    context.after(() => browser.close());
    const page = await browser.newPage();
    await page.addInitScript(() => Object.defineProperty(navigator, "standalone", { value: true }));
    await page.routeWebSocket("**/ws", (socket) => {
      socket.onMessage(() => {});
    });
    const address = server.httpServer.address();
    assert.ok(address && typeof address === "object");
    await page.goto(`http://127.0.0.1:${address.port}/icon-transparent.html`);
    await page.waitForURL(`http://127.0.0.1:${address.port}/`);
  },
);
