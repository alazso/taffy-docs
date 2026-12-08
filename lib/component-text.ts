import { apiVersion, requirements, requirementsCaption, threadSentences } from './api-notes';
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

function compatibilityMatrix(): string {
  return [
    `${requirementsCaption}:`,
    '',
    '| Requirement | Version |',
    '|---|---|',
    ...requirements.map((row) => `| ${row.requirement} | ${row.value} |`),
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
  CompatibilityMatrix: compatibilityMatrix,
  ThreadContext: (attributes) => threadSentences(attributes).join(' '),
  Since: ({ version }) => `Added in \`${apiVersion('Since', version)}\`.`,
};

// Fumadocs components, whose attributes hold their text.
const builtIn = new Set(['Card']);

// The components whose tags never reach the output. A tag still present after the replacements stands where no
// replacement applies, such as the middle of a sentence.
const converted = /<\/?(?:CompatibilityMatrix|ThreadContext|Since|Deprecated)\b/;

const attributes = '((?:\\s+[a-zA-Z]+="[^"]*")*)';
const block = new RegExp(`^([ \\t]*)<([A-Z][A-Za-z]*)${attributes}\\s*/>[ \\t]*$`, 'gm');
const deprecatedOpen = new RegExp(`^([ \\t]*)<Deprecated${attributes}\\s*>[ \\t]*`, 'gm');
const deprecatedClose = /[ \t]*<\/Deprecated>[ \t]*$/gm;
const attribute = /([a-zA-Z]+)="([^"]*)"/g;
const fence = /^[ \t]*(`{3,}|~{3,})/;

function parse(raw: string): Attributes {
  const parsed: Attributes = {};
  for (const [, key, value] of raw.matchAll(attribute)) parsed[key] = value;
  return parsed;
}

/** Converts the tags of one stretch of Markdown that holds no fenced code block. */
function prose(markdown: string, page: string): string {
  const text = markdown
    .replace(block, (tag, indent: string, name: string, raw: string) => {
      if (builtIn.has(name)) return tag;
      if (!Object.hasOwn(blocks, name)) {
        throw new Error(`${page}: <${name} /> has no text form in lib/component-text.ts`);
      }
      return blocks[name](parse(raw))
        .split('\n')
        .map((line) => (line ? indent + line : line))
        .join('\n');
    })
    .replace(deprecatedOpen, (tag, indent: string, raw: string, at: number, whole: string) => {
      const lead = `${indent}**Deprecated since \`${apiVersion('Deprecated', parse(raw).version)}\`.**`;
      const next = whole[at + tag.length];
      return next === undefined || next === '\n' ? lead : `${lead} `;
    })
    .replace(deprecatedClose, '')
    .replace(/\n{3,}/g, '\n\n');
  if (converted.test(text.replace(/`[^`\n]*`/g, ''))) {
    throw new Error(
      `${page}: a <CompatibilityMatrix />, <ThreadContext />, <Since /> or <Deprecated> tag has no text form where ` +
        'it stands. Write the tag at the start of a line, and a self-closing one on a line of its own.',
    );
  }
  return text;
}

/**
 * Replaces the component tags in the processed Markdown of a page with their text form. The processed Markdown is
 * cut from the authored source, so it holds each tag as written. A fenced code block is left as it is. A tag of an
 * unknown component fails the build.
 */
export function componentText(markdown: string, page: string): string {
  const out: string[] = [];
  let lines: string[] = [];
  let open: string | undefined;
  const flush = (beforeFence = false) => {
    if (lines.length > 0) {
      let text = lines.join('\n');
      if (open === undefined) {
        text = prose(text, page);
        // A removed tag next to a code block leaves its blank line beside the one of the block.
        if (out.length > 0) text = text.replace(/^\n{2,}/, '\n');
        if (beforeFence) text = text.replace(/\n{2,}$/, '\n');
      }
      out.push(text);
    }
    lines = [];
  };
  for (const line of markdown.split('\n')) {
    const marker = fence.exec(line)?.[1];
    if (open === undefined && marker) {
      flush(true);
      open = marker;
      lines.push(line);
    } else if (open !== undefined && marker?.[0] === open[0] && marker.length >= open.length && line.trim() === marker) {
      lines.push(line);
      flush();
      open = undefined;
    } else {
      lines.push(line);
    }
  }
  flush();
  return out.join('\n');
}
