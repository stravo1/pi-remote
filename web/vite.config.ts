import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import frappeui from "frappe-ui/vite";

export default defineConfig({
  build: {
    rollupOptions: {
      input: Object.fromEntries(
        ["index", "icon-tests", "icon-transparent", "icon-original"].map((name) => [
          name,
          fileURLToPath(new URL(`./${name}.html`, import.meta.url)),
        ]),
      ),
    },
  },
  plugins: [frappeui({ frappeProxy: false, jinjaBootData: false, buildConfig: false }), vue()],
});
