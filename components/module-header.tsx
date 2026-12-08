import type { ReactNode } from 'react';
import { CopyButton } from '@/components/copy-button';
import { javadocModuleUrl } from '@/lib/javadoc';
import { findModule, moduleGroup, type ModuleId } from '@/lib/modules';
import release from '@/lib/release.json';

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 px-4 py-2.5 sm:flex-row sm:items-center sm:gap-4">
      <dt className="shrink-0 text-xs font-medium text-fd-muted-foreground sm:w-28">{label}</dt>
      <dd className="min-w-0 flex-1">{children}</dd>
    </div>
  );
}

function Copyable({ text, label }: { text: string; label: string }) {
  return (
    <div className="flex items-center gap-1">
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[13px] text-fd-foreground">
        {text}
      </code>
      <CopyButton text={text} label={label} />
    </div>
  );
}

function withCode(text: string): ReactNode[] {
  return text.split('`').map((part, i) =>
    i % 2 === 1 ? (
      <code key={i} className="font-mono text-[13px] text-fd-foreground">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

/** Renders the Gradle line, coordinates, package and requirements of one module of `lib/modules.ts`. */
export function ModuleHeader({ module }: { module: ModuleId }) {
  const m = findModule(module);
  const gradle = `${m.configuration}(${m.alias})`;
  const coordinates = `${moduleGroup}:${m.artifact}:${release.version}`;

  return (
    <dl
      aria-label={`${m.artifact} at a glance`}
      className="not-prose mb-6 divide-y divide-fd-border overflow-hidden rounded-xl border border-fd-border bg-fd-card text-sm text-fd-card-foreground"
    >
      <Row label="Gradle">
        <Copyable text={gradle} label="Copy the Gradle line" />
      </Row>
      <Row label="Coordinates">
        <Copyable text={coordinates} label="Copy the coordinates" />
      </Row>
      <Row label="Package">
        <code className="block overflow-x-auto whitespace-nowrap font-mono text-[13px] text-fd-foreground">
          {m.javaPackage}
        </code>
      </Row>
      <Row label="Javadoc">
        <a
          href={javadocModuleUrl(m.artifact)}
          target="_blank"
          rel="noreferrer"
          className="text-fd-primary underline underline-offset-4"
        >
          {m.artifact} {release.version}
        </a>
      </Row>
      <Row label="Requires">
        <ul className="flex flex-col gap-1 text-fd-muted-foreground">
          {m.requirements.map((requirement) => (
            <li key={requirement}>{withCode(requirement)}</li>
          ))}
        </ul>
      </Row>
    </dl>
  );
}
