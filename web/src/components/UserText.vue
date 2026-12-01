<script setup lang="ts">
import { computed } from "vue";
import { parsePrompt } from "../../../server/src/skill-blocks.ts";

const props = defineProps<{ text: string }>();
const segments = computed(() => parsePrompt(props.text));
</script>

<template>
  <div
    class="space-y-3 rounded-4 bg-surface-gray-2 px-4 py-3 text-p-base leading-relaxed text-ink-gray-8 sm:space-y-2 sm:px-3 sm:py-2"
  >
    <template v-for="(segment, index) in segments" :key="index">
      <div
        v-if="segment.skill"
        class="flex items-center gap-1.5 rounded-3 bg-surface-gray-1 px-2 py-1 text-p-sm text-ink-gray-5"
      >
        <span class="lucide-book-open size-4 shrink-0" aria-hidden="true" />
        <span>Skill</span>
        <span class="font-medium text-ink-gray-7">{{ segment.skill.name }}</span>
      </div>
      <p v-else-if="segment.text?.trim()" class="whitespace-pre-wrap break-words">{{ segment.text.trim() }}</p>
    </template>
  </div>
</template>
