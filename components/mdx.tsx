import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import type { MDXComponents } from 'mdx/types';
import { SchedulerDiagram } from '@/components/diagrams/scheduler';
import { ShadingDiagram } from '@/components/diagrams/shading';
import { TransactionDiagram } from '@/components/diagrams/transaction';
import { ModuleHeader } from '@/components/module-header';
import { UpgradeRange } from '@/components/upgrade-range';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Step,
    Steps,
    Tab,
    Tabs,
    ModuleHeader,
    SchedulerDiagram,
    ShadingDiagram,
    TransactionDiagram,
    UpgradeRange,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
