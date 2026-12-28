import { componentText } from '@/lib/component-text';
import { source } from '@/lib/source';
import type { StructuredData } from 'fumadocs-core/mdx-plugins';
import { createFromSource } from 'fumadocs-core/search/server';

type Content = StructuredData['contents'][number];

const tableRow = /^\s*\|(.*)\|\s*$/;
const tableDivider = /^\s*\|[\s:|-]+\|\s*$/;
const listItem = /^\s*[-*]\s+/;

/**
 * The lines of the text form of a component as search text: a list item without its marker, a table row as its
 * cells joined by ": ", and no header row or divider row of a table.
 */
function lines(text: string): string[] {
  const out: string[] = [];
  const all = text.split('\n');
  all.forEach((line, i) => {
    if (tableDivider.test(line)) return;
    const row = tableRow.exec(line);
    if (row) {
      if (tableDivider.test(all[i + 1] ?? '')) return;
      const cells = row[1].split('|').map((cell) => cell.trim());
      out.push(cells.filter(Boolean).join(': '));
      return;
    }
    out.push(line.replace(listItem, '').trim());
  });
  return out.filter(Boolean);
}

// Inline code may run over a line break. A type argument such as <String> in prose is not a tag of these components.
const inlineCode = /(`[^`]*`)/;
const fumadocs = '(?:Card|Cards|Step|Steps|Tab|Tabs|Callout)';
const titled = new RegExp(`<${fumadocs}\\s[^<>]*?\\btitle="([^"]*)"[^<>]*>`, 'g');
const tag = new RegExp(`</?${fumadocs}(?:\\s[^<>]*)?>`, 'g');

/**
 * The text of a Fumadocs component that `componentText` keeps: its `title` attribute in place of a tag that has
 * one, and the text between its tags. Inline code is left as it is.
 */
function withoutTags(text: string): string {
  return text
    .split(inlineCode)
    .map((part, i) => (i % 2 === 1 ? part : part.replace(titled, '$1').replace(tag, '')))
    .join('')
    .trim();
}

/**
 * The records of one entry of the structured data of a page. An entry that holds a component tag becomes one record
 * for each line of the text form of the component, and none when the text form is empty. An entry that holds the
 * tag of a Fumadocs component keeps its text without the tag. Any other entry is kept.
 */
function records(entry: Content, page: string): Content[] {
  const text = componentText(entry.content, page);
  if (text !== entry.content) return lines(text).map((content) => ({ heading: entry.heading, content }));
  const content = withoutTags(text);
  if (content === text) return [entry];
  return content ? [{ ...entry, content }] : [];
}

/** The record of a page holds its title, so a match there counts this many times the score of a match in text. */
const titleWeight = 2;

export const { GET } = createFromSource(source, {
  search: {
    sortBy: ([, a, first], [, b, second]) =>
      b * (second.type === 'page' ? titleWeight : 1) - a * (first.type === 'page' ? titleWeight : 1),
  },
  buildIndex(page) {
    const { headings, contents } = page.data.structuredData;
    return {
      title: page.data.title,
      description: page.data.description,
      url: page.url,
      id: page.url,
      structuredData: { headings, contents: contents.flatMap((entry) => records(entry, page.path)) },
    };
  },
});
