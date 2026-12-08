import { replaceSource } from 'fumadocs-core/mdx-plugins/stringifier';
import type { Nodes, Root } from 'mdast';
import type { VFile } from 'vfile';
import release from './release.json';

const marker = '%release.';
const token = /%release\.([a-z]+(?:\.[a-z]+)*)%/g;

function valueOf(path: string, file: VFile): string {
  let value: unknown = release;
  for (const key of path.split('.')) {
    value = typeof value === 'object' && value !== null ? (value as Record<string, unknown>)[key] : undefined;
  }
  if (typeof value !== 'string') {
    throw new Error(`${file.path}: %release.${path}% names no value of lib/release.json`);
  }
  return value;
}

/**
 * Replaces each `%release.<key>%` in prose, inline code and code blocks with the value of that key in
 * `lib/release.json`, such as `%release.version%` or `%release.paper.build%`. The build fails on a key the file does
 * not hold and on a placeholder anywhere else, such as a link URL, a code block title or the frontmatter. The
 * replacement is also recorded for the Markdown and search outputs, which are cut from the authored source.
 *
 * `lib/release.json` is read when the MDX configuration loads, so a dev server shows a change after a restart.
 */
export function remarkRelease() {
  return (tree: Root, file: VFile) => {
    const source = String(file.value);
    const fill = (text: string) => text.replace(token, (_, path: string) => valueOf(path, file));

    const walk = (node: Nodes) => {
      if (node.type === 'text' || node.type === 'inlineCode' || node.type === 'code') {
        if (node.value.includes(marker)) {
          node.value = fill(node.value);
          const start = node.position?.start;
          const end = node.position?.end.offset;
          if (start?.offset !== undefined && end !== undefined) {
            // The stringifier adds the prefix of a list item or block quote to each later line itself.
            const prefix = node.type === 'code' ? start.column - 1 : 0;
            const lines = source.slice(start.offset, end).split('\n');
            const authored = [lines[0], ...lines.slice(1).map((line) => line.slice(prefix))].join('\n');
            replaceSource(file, node, fill(authored));
          }
        }
        return;
      }
      if ('children' in node) {
        for (const child of node.children) walk(child as Nodes);
      }
    };
    walk(tree);

    const rest = JSON.stringify([tree, file.data.frontmatter ?? null]);
    const at = rest.indexOf(marker);
    if (at !== -1) {
      throw new Error(
        `${file.path}: a %release.<key>% placeholder is not filled in: ${/^%release\.[\w.]*%?/.exec(rest.slice(at))?.[0]}. ` +
          'Placeholders work in prose, inline code and code blocks only.',
      );
    }
  };
}
