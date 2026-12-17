import { createSatteriMarkdownProcessor } from '@astrojs/markdown-satteri';

const processor = createSatteriMarkdownProcessor({
  shikiConfig: { theme: 'css-variables' },
});

/** Renders the Markdown text used inside exercise files. */
export async function renderMarkdown(text: string): Promise<string> {
  return (await (await processor).render(text)).code;
}

export const renderPython = (code: string) =>
  renderMarkdown(`\`\`\`python\n${code.trimEnd()}\n\`\`\``);
