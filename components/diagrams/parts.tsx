import type { ReactNode } from 'react';

/**
 * A figure with its caption first, so the caption is read before the content.
 * `not-prose` keeps the typography styles of the page body off the content.
 */
export function Diagram({
  caption,
  captionId,
  children,
}: {
  caption: ReactNode;
  captionId?: string;
  children: ReactNode;
}) {
  return (
    <figure className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-3 text-sm text-fd-card-foreground sm:p-4">
      <figcaption id={captionId} className="mb-3 text-sm font-medium text-fd-foreground">
        {caption}
      </figcaption>
      {children}
    </figure>
  );
}

const tones = {
  plain: 'border-fd-border bg-fd-background',
  accent: 'border-fd-border bg-fd-accent text-fd-accent-foreground',
  primary: 'border-fd-primary bg-fd-background',
  dashed: 'border-dashed border-fd-border bg-fd-background',
} as const;

export function Box({
  title,
  tone = 'plain',
  className = '',
  children,
}: {
  title?: ReactNode;
  tone?: keyof typeof tones;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`min-w-0 rounded-lg border p-3 ${tones[tone]} ${className}`}>
      {title ? <p className="font-medium">{title}</p> : null}
      {children ? <div className={title ? 'mt-1 space-y-1' : 'space-y-1'}>{children}</div> : null}
    </div>
  );
}

export function Muted({ children }: { children: ReactNode }) {
  return <p className="text-fd-muted-foreground">{children}</p>;
}

export function Term({ children }: { children: ReactNode }) {
  return (
    <code className="rounded border border-fd-border bg-fd-muted px-1 py-0.5 font-mono text-[0.8125rem] text-fd-foreground [overflow-wrap:anywhere]">
      {children}
    </code>
  );
}

/**
 * A decorative arrow that points down, hidden from assistive technology.
 * The order of the surrounding elements carries the sequence.
 */
export function Arrow({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`mx-auto size-5 shrink-0 text-fd-muted-foreground ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 4v16" />
      <path d="m6 14 6 6 6-6" />
    </svg>
  );
}
