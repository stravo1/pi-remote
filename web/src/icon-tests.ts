import { createApp } from "vue";
import IconTests from "./components/IconTests.vue";
import "@fontsource-variable/jetbrains-mono";
import "./style.css";

const isStandalone =
  matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone;

if (isStandalone) location.replace("/");
else createApp(IconTests).mount("#app");
