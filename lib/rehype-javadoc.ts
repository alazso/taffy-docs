import type { Element, ElementContent, Root } from 'hast';
import type {} from 'mdast-util-mdx-jsx';
import type { VFile } from 'vfile';
import { javadocUrl } from './javadoc';

const skipped = new Set(['a', 'pre', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']);
const linkComponents = new Set(['a', 'Card', 'Link']);
// Pages whose inline code names a plugin's own classes, such as `Menu` in a coverage pattern.
const unlinkedPages = ['gradle-plugins.mdx'];

/**
 * Links the first inline code on a page that is exactly the name of a public Taffy type, such as `Scheduler` or
 * `Amounts.Result`, to its Javadoc. Code in a heading, a link or a code block stays as it is. The plugin works on
 * the HTML tree, so the Markdown and search outputs of a page are not changed.
 */
export function rehypeJavadoc() {
  return (tree: Root, file: VFile) => {
    if (unlinkedPages.some((page) => file.path.replaceAll('\\', '/').endsWith(`/${page}`))) return;
    const linked = new Set<string>();

    const walk = (parent: Root | Element) => {
      parent.children.forEach((child, at) => {
        if (child.type === 'mdxJsxFlowElement' || child.type === 'mdxJsxTextElement') {
          // A card renders as a link, and a link cannot hold another.
          if (!linkComponents.has(child.name ?? '')) walk(child as unknown as Element);
          return;
        }
        if (child.type !== 'element') return;
        if (skipped.has(child.tagName)) return;
        if (child.tagName === 'code') {
          const only = child.children.length === 1 ? child.children[0] : undefined;
          const name = only?.type === 'text' ? only.value : undefined;
          const url = name && !linked.has(name) ? javadocUrl(name) : undefined;
          if (name && url) {
            linked.add(name);
            const link: Element = {
              type: 'element',
              tagName: 'a',
              properties: { href: url, title: `Javadoc of ${name}` },
              children: [child],
            };
            (parent.children as ElementContent[])[at] = link;
          }
          return;
        }
        walk(child);
      });
    };
    walk(tree);
  };
}
