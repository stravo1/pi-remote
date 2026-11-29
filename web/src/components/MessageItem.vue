<script setup lang="ts">
import { computed, ref } from "vue";
import ThinkingBlock from "./ThinkingBlock.vue";
import ToolCard from "./ToolCard.vue";
import UserText from "./UserText.vue";
import type { ToolCall } from "../tools.ts";
import { renderMarkdown } from "../markdown.ts";
import type { TranscriptMessage } from "../transcript.ts";

const props = defineProps<{ message: TranscriptMessage; isGroupStart: boolean; tools: Record<string, ToolCall> }>();

const rawText = computed(() =>
  props.message.content
    .filter((block) => block.text)
    .map((block) => block.text)
    .join("\n\n"),
);
const isCopied = ref(false);

async function copyMessage(): Promise<void> {
  await navigator.clipboard.writeText(rawText.value);
  isCopied.value = true;
  setTimeout(() => (isCopied.value = false), 1500);
}
</script>

<template>
  <article
    v-if="message.role !== 'toolResult' || !message.toolCallId || !tools[message.toolCallId]"
    :class="isGroupStart ? 'mt-8 first:mt-0 sm:mt-5' : 'mt-3 sm:mt-1.5'"
  >
    <div class="min-w-0 space-y-3 sm:space-y-1.5">
      <details
        v-if="message.role === 'toolResult'"
        class="group overflow-hidden rounded-4 border border-outline-gray-1 text-p-sm"
      >
        <summary
          class="flex cursor-pointer select-none list-none items-center gap-2 px-3 py-2 text-ink-gray-5 sm:py-1 hover:text-ink-gray-7"
        >
          <span class="lucide-chevrons-up-down size-4 shrink-0 group-open:hidden" aria-hidden="true" /><span
            class="lucide-chevrons-down-up hidden size-4 shrink-0 group-open:block"
            aria-hidden="true"
          />Output
        </summary>
        <template v-for="(block, index) in message.content" :key="index">
          <img
            v-if="block.type === 'image' && block.image"
            :src="`data:${block.image.mimeType};base64,${block.image.data}`"
            alt="Image from the tool"
            class="max-h-96 border-t border-outline-gray-1 p-3"
          />
          <pre
            v-else
            class="overflow-x-auto whitespace-pre-wrap break-words border-t border-outline-gray-1 bg-surface-gray-1 p-3 font-mono text-ink-gray-7"
            >{{ block.text }}</pre>
        </template>
      </details>
      <div
        v-else-if="message.role === 'notice'"
        class="markdown notice"
        role="note"
        v-html="renderMarkdown(message.content[0]?.text ?? '')"
      />
      <details v-else-if="message.role === 'compactionSummary'" class="group text-p-sm text-ink-gray-5">
        <summary
          class="flex cursor-pointer select-none list-none items-center gap-1.5 py-1 sm:py-0 hover:text-ink-gray-7"
        >
          <span
            class="lucide-chevron-right size-4 shrink-0 transition-transform group-open:rotate-90"
            aria-hidden="true"
          />Context compacted
        </summary>
        <div
          v-for="(block, index) in message.content"
          :key="index"
          class="markdown mt-2 border-l-2 border-outline-gray-2 pl-3"
          v-html="renderMarkdown(block.text)"
        />
      </details>
      <template v-else v-for="(block, index) in message.content" :key="index">
        <ThinkingBlock v-if="block.type === 'thinking'" :text="block.text" />
        <ToolCard v-else-if="block.toolCall && tools[block.toolCall.id]" :tool="tools[block.toolCall.id]" />
        <img
          v-else-if="block.type === 'image' && block.image"
          :src="`data:${block.image.mimeType};base64,${block.image.data}`"
          alt="Image in the conversation"
          class="max-h-96 rounded-4 border border-outline-gray-1"
        />
        <p
          v-else-if="block.type === 'image'"
          class="flex items-center gap-1.5 text-p-sm text-ink-gray-5"
          role="img"
          aria-label="Attached image"
        >
          <span class="lucide-image size-4" aria-hidden="true" />Image
        </p>
        <UserText v-else-if="block.text && message.role === 'user'" :text="block.text" />
        <div v-else-if="block.text" class="markdown" data-md-source v-html="renderMarkdown(block.text)" />
      </template>
    </div>
    <div v-if="message.role === 'assistant' && rawText" class="mt-1 flex justify-end">
      <button
        class="p-1 text-ink-gray-4 hover:text-ink-gray-6"
        :aria-label="isCopied ? 'Copied' : 'Copy reply as Markdown'"
        title="Copy reply as Markdown"
        @click="copyMessage"
      >
        <span :class="isCopied ? 'lucide-check' : 'lucide-copy'" class="size-4" aria-hidden="true" />
      </button>
    </div>
  </article>
</template>
