import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import { CodeBlock, Pre } from 'fumadocs-ui/components/codeblock';
import type { MDXComponents } from 'mdx/types';
import type { ComponentProps, HTMLAttributes } from 'react';
import { Deprecated, Since, ThreadContext } from '@/components/api-notes';
import { CompatibilityMatrix } from '@/components/compatibility-matrix';
import { SchedulerDiagram } from '@/components/diagrams/scheduler';
import { ShadingDiagram } from '@/components/diagrams/shading';
import { TransactionDiagram } from '@/components/diagrams/transaction';
import { ModuleHeader } from '@/components/module-header';
import { UpgradeRange } from '@/components/upgrade-range';

/** A code block whose scroll container, which takes the focus, has a role and a name. */
function NamedCodeBlock(props: HTMLAttributes<HTMLPreElement>) {
  return (
    <CodeBlock
      {...props}
      viewportProps={{ role: 'group', 'aria-label': props.title ? `Code: ${props.title}` : 'Code' }}
    >
      <Pre>{props.children}</Pre>
    </CodeBlock>
  );
}

/** A table in a scroll container, which takes the focus and has a role and a name. */
function NamedTable(props: ComponentProps<'table'>) {
  return (
    <div role="group" aria-label="Table" tabIndex={0} className="relative overflow-auto prose-no-margin my-6">
      <table {...props} />
    </div>
  );
}

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    pre: NamedCodeBlock,
    table: NamedTable,
    Step,
    Steps,
    Tab,
    Tabs,
    CompatibilityMatrix,
    Deprecated,
    ModuleHeader,
    SchedulerDiagram,
    ShadingDiagram,
    Since,
    ThreadContext,
    TransactionDiagram,
    UpgradeRange,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
