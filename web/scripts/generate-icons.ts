import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const publicDirectory = new URL("../public/", import.meta.url);
const mark = await readFile(new URL("favicon-dark.svg", publicDirectory), "utf8");
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
});

try {
  const page = await browser.newPage();
  for (const appearance of ["dark", "transparent"]) {
    for (const size of [180, 192, 512]) {
      const data = await page.evaluate(
        async ({ mark, appearance, size }) => {
          const image = new Image();
          image.src = `data:image/svg+xml,${encodeURIComponent(mark)}`;
          await image.decode();
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = size;
          const context = canvas.getContext("2d")!;
          if (appearance === "dark") {
            context.fillStyle = "#171717";
            context.fillRect(0, 0, size, size);
          }
          context.drawImage(image, size / 4, size / 4, size / 2, size / 2);
          return canvas.toDataURL("image/png").split(",")[1];
        },
        { mark, appearance, size },
      );
      await writeFile(new URL(`home-icon-${appearance}-v2-${size}.png`, publicDirectory), Buffer.from(data, "base64"));
    }
  }
} finally {
  await browser.close();
}
