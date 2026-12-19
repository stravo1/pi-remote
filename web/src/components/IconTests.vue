<script setup lang="ts">
import { watch } from "vue";
import { Button, useColorScheme } from "frappe-ui";
import { applyBrowserTheme } from "../browser-theme.ts";

const { resolvedColorScheme } = useColorScheme();
watch(resolvedColorScheme, applyBrowserTheme, { immediate: true });

const variants = [
  { label: "Dark background", path: "/icon-tests.html", icon: "/home-icon-dark-v2-180.png", name: "pi dark" },
  {
    label: "Transparent background",
    path: "/icon-transparent.html",
    icon: "/home-icon-transparent-v2-180.png",
    name: "pi alpha",
  },
  { label: "Original", path: "/icon-original.html", icon: "/apple-touch-icon.png", name: "pi original" },
];
const selected = variants.find((variant) => variant.path === location.pathname)!;
</script>

<template>
  <main class="mx-auto max-w-xl space-y-6 px-5 pb-8 pt-[max(2rem,env(safe-area-inset-top))] text-ink-gray-8">
    <header class="space-y-2">
      <h1 class="text-xl font-semibold">Home Screen icon tests</h1>
      <p class="text-p-base">Install each version from Safari to compare clear and tinted icons on your iPhone.</p>
    </header>
    <nav aria-label="Icon versions" class="flex flex-wrap gap-2">
      <Button v-for="variant in variants" :key="variant.path" :href="variant.path" target="_self">
        {{ variant.label }}
      </Button>
    </nav>
    <section class="space-y-4 rounded-4 border border-outline-gray-2 p-4" aria-labelledby="selected-icon">
      <h2 id="selected-icon" class="text-lg font-medium">{{ selected.label }}</h2>
      <img :src="selected.icon" :alt="selected.name + ' icon preview'" width="96" height="96" />
      <ol class="list-decimal space-y-2 pl-5 text-p-base">
        <li>Open Safari's Share menu.</li>
        <li>Select Add to Home Screen.</li>
        <li>Keep the name "{{ selected.name }}" to identify this version.</li>
        <li>If Safari offers Open as Web App, leave it enabled.</li>
        <li>Add the other versions from their pages.</li>
        <li>Compare all three in default, dark, clear, and tinted appearances.</li>
      </ol>
    </section>
    <p class="text-p-sm text-ink-gray-6">
      These previews show the source images. Only the iPhone can show Apple's clear and tinted effects. Safari may reuse
      an installed icon despite separate manifest IDs. Keep your existing shortcut until testing is complete.
    </p>
    <Button href="/" target="_self">Open pi</Button>
  </main>
</template>
