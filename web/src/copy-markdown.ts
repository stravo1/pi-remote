import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
  bulletListMarker: "-",
});

turndown.use(gfm);

/** Markdown for rendered HTML, as the reader selected it on screen. */
export function htmlToMarkdown(html: string): string {
  return turndown.turndown(html);
}

const inlineTags = new Set(["A", "STRONG", "EM", "B", "I", "CODE", "DEL", "S", "MARK", "SPAN", "SUB", "SUP"]);

/**
 * The nearest inline element the range covers completely, if any. A selection
 * inside one inline element clones as bare text, so its markup is kept only by
 * cloning that element itself.
 */
function fullyCoveredInlineElement(range: Range, source: HTMLElement): HTMLElement | null {
  let best: HTMLElement | null = null;
  let node = range.startContainer instanceof Element ? range.startContainer : range.startContainer.parentElement;
  while (node && node !== source && source.contains(node)) {
    if (!(node instanceof HTMLElement) || !inlineTags.has(node.tagName)) break;
    const contents = document.createRange();
    contents.selectNodeContents(node);
    if (range.compareBoundaryPoints(Range.START_TO_START, contents) > 0) break;
    if (range.compareBoundaryPoints(Range.END_TO_END, contents) < 0) break;
    best = node;
    node = node.parentElement;
  }
  return best;
}

function closestMarkdownSource(node: Node | null): HTMLElement | null {
  const element = node instanceof Element ? node : (node?.parentElement ?? null);
  return element?.closest<HTMLElement>("[data-md-source]") ?? null;
}

/**
 * Replaces a copy event's clipboard text with the markdown of the selected text,
 * when the selection stays inside one element marked with `data-md-source`.
 * Returns true when the event was handled.
 */
export function copySelectionAsMarkdown(event: ClipboardEvent): boolean {
  const selection = window.getSelection();
  if (!selection?.rangeCount || selection.isCollapsed || !event.clipboardData) return false;
  const source = closestMarkdownSource(selection.anchorNode);
  if (!source) return false;
  const range = selection.getRangeAt(0);
  if (!source.contains(range.startContainer) || !source.contains(range.endContainer)) return false;

  const inline = fullyCoveredInlineElement(range, source);
  const html = inline
    ? inline.outerHTML
    : ((): string => {
        const fragment = document.createElement("div");
        fragment.appendChild(range.cloneContents());
        return fragment.innerHTML;
      })();
  event.clipboardData.setData("text/plain", htmlToMarkdown(html));
  event.preventDefault();
  return true;
}
