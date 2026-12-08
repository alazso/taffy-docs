import { javadocModuleUrl } from './javadoc';
import { findModule, moduleGroup, type ModuleId } from './modules';
import release from './release.json';

type Attributes = Record<string, string>;

function moduleHeader({ module: id }: Attributes): string {
  const module = findModule(id as ModuleId);
  return [
    `- Gradle: \`${module.configuration}(${module.alias})\``,
    `- Coordinates: \`${moduleGroup}:${module.artifact}:${release.version}\``,
    `- Package: \`${module.javaPackage}\``,
    `- Javadoc: ${javadocModuleUrl(module.artifact)}`,
    ...module.requirements.map((requirement) => `- Requires: ${requirement}`),
  ].join('\n');
}

/**
 * The Markdown that stands for each self-closing component of `components/mdx.tsx` that a page writes on a line of
 * its own, by component name. A component that only draws what the text of its page states has an empty form.
 */
const blocks: Record<string, (attributes: Attributes) => string> = {
  ModuleHeader: moduleHeader,
  UpgradeRange: () => 'The Releases table below lists every release.',
  ShadingDiagram: () => '',
  TransactionDiagram: () => '',
  SchedulerDiagram: () => '',
};

// Fumadocs components, whose attributes hold their text.
const builtIn = new Set(['Card']);

const block =/^<([A-Z][A-Za-z]*)((?:\s+[a-zA-Z]+="[^"]*")*)\s*\/>[ \t]*$/gm;
const attribute = /([a-zA-Z]+)="([^"]*)"/g;

/**
 * Replaces the component tags in the processed Markdown of a page with their text form. The processed Markdown is
 * cut from the authored source, so it holds each tag as written. A tag of an unknown component fails the build.
 */
export function componentText(markdown: string, page: string): string {
  const text = markdown.replace(block, (tag, name: string, raw: string) => {
    if (builtIn.has(name)) return tag;
    if (!Object.hasOwn(blocks, name)) {
      throw new Error(`${page}: <${name} /> has no text form in lib/component-text.ts`);
    }
    const attributes: Attributes = {};
    for (const [, key, value] of raw.matchAll(attribute)) attributes[key] = value;
    return blocks[name](attributes);
  });
  return text.replace(/\n{3,}/g, '\n\n');
}
