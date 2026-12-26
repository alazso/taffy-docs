import type { Node, Root } from 'fumadocs-core/page-tree';
import { docsLlms, source } from './source';
import { docsRoute, siteUrl } from './shared';

type DocsPage = ReturnType<typeof source.getPages>[number];

export interface LlmsBundle {
  /** The file name without `.txt`, unique among the bundles. */
  name: string;
  title: string;
  description: string;
  /** The pages of the bundle, in reading order. */
  pages: () => DocsPage[];
}

const modules = [
  ['platform', 'taffy-platform'],
  ['config', 'taffy-config'],
  ['storage', 'taffy-storage'],
  ['hooks', 'taffy-hooks'],
  ['gui', 'taffy-gui'],
  ['metrics', 'taffy-metrics'],
  ['comficonf', 'taffy-comficonf'],
  ['expression', 'taffy-expression'],
  ['test', 'taffy-test'],
] as const;

const quickstartSlugs = ['quickstart', 'getting-started', 'consuming-by-coordinates', 'gradle-plugins'];

/** Every page in sidebar order, followed by the pages the sidebar leaves out, by URL. */
function orderedPages(): DocsPage[] {
  const out: DocsPage[] = [];
  const seen = new Set<string>();
  const add = (page: DocsPage | undefined) => {
    if (page && !seen.has(page.url)) {
      seen.add(page.url);
      out.push(page);
    }
  };
  const visit = (node: Node | Root) => {
    if (node.type === 'page') {
      add(source.getNodePage(node));
    } else if (node.type === 'folder' || node.type === 'root') {
      if (node.type === 'folder' && node.index) visit(node.index);
      for (const child of node.children) visit(child);
    }
  };
  visit(source.getPageTree());
  for (const page of [...source.getPages()].sort((a, b) => a.url.localeCompare(b.url))) add(page);
  return out;
}

function under(url: string): DocsPage[] {
  return orderedPages().filter((page) => page.url === url || page.url.startsWith(`${url}/`));
}

export const llmsBundles: LlmsBundle[] = [
  ...modules.map(
    ([slug, artifact]): LlmsBundle => ({
      name: slug,
      title: artifact,
      description: `Every page of the ${artifact} module.`,
      pages: () => under(`${docsRoute}/modules/${slug}`),
    }),
  ),
  {
    name: 'quickstart',
    title: 'Quickstart',
    description: 'The quickstart, the full tutorial, adding Taffy to an existing plugin and the Gradle plugins.',
    pages: () =>
      quickstartSlugs.flatMap((slug) => {
        const page = source.getPage([slug]);
        return page ? [page] : [];
      }),
  },
  {
    name: 'migration',
    title: 'Migration',
    description: 'Versions and compatibility, and the guides for upgrading from 0.1.',
    pages: () => {
      const pages = orderedPages();
      return [
        ...pages.filter((page) => page.slugs.join('/') === 'versioning'),
        ...pages.filter((page) => page.slugs.join('/').startsWith('upgrading-from-0-1')),
      ];
    },
  },
];

/** The path of a bundle under the site, without the base path. */
export function bundlePath(bundle: LlmsBundle): string {
  return `/llms/${bundle.name}.txt`;
}

export function getBundle(name: string): LlmsBundle | undefined {
  return llmsBundles.find((bundle) => bundle.name === name);
}

/** The text of a bundle: a heading, then each page as `docsLlms` renders it. */
export async function renderBundle(bundle: LlmsBundle): Promise<string> {
  const pages = await Promise.all(bundle.pages().map((page) => docsLlms.page(page)));
  return [`# Taffy: ${bundle.title}`, `> ${bundle.description}`, ...pages].join('\n\n');
}

/** The section of `llms.txt` that lists the bundles, with absolute URLs. */
export function bundleIndex(): string {
  const lines = llmsBundles.map(
    (bundle) => `- [${bundle.title}](${siteUrl}${bundlePath(bundle)}): ${bundle.description}`,
  );
  return ['## Bundles', '', 'Each bundle is one text file with the full Markdown of a group of pages.', '', ...lines].join(
    '\n',
  );
}
