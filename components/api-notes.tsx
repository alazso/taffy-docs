import type { ReactNode } from 'react';
import { apiVersion, threadSentences, type ThreadId } from '@/lib/api-notes';

const note =
  'my-4 rounded-lg border border-fd-border bg-fd-card px-3 py-2 text-sm text-fd-card-foreground [overflow-wrap:anywhere]';
const label = 'text-xs font-medium text-fd-muted-foreground';

function withCode(text: string): ReactNode[] {
  return text.split('`').map((part, i) =>
    i % 2 === 1 ? (
      <code
        key={i}
        className="rounded border border-fd-border bg-fd-muted px-1 py-0.5 font-mono text-[0.8125rem] text-fd-foreground"
      >
        {part}
      </code>
    ) : (
      part
    ),
  );
}

/**
 * States the thread `of` is called on (`call`) or runs on (`runs`). `of` is the subject, with backticks around code,
 * and `call` and `runs` are keys of `threads` in `lib/api-notes.ts`.
 */
export function ThreadContext({ of, call, runs }: { of: string; call?: ThreadId; runs?: ThreadId }) {
  return (
    <p className={`not-prose flex flex-col gap-x-3 gap-y-1 sm:flex-row ${note}`}>
      <span className={`shrink-0 sm:w-14 sm:pt-0.5 ${label}`}>Thread</span>
      <span className="min-w-0 flex-1">{withCode(threadSentences({ of, call, runs }).join(' '))}</span>
    </p>
  );
}

/** States the Taffy version that added the API the following text describes. */
export function Since({ version }: { version: string }) {
  return (
    <p className="not-prose my-4">
      <span className="inline-flex rounded-full border border-fd-border bg-fd-secondary px-2.5 py-0.5 text-xs font-medium text-fd-secondary-foreground">
        Added in {apiVersion('Since', version)}
      </span>
    </p>
  );
}

/** States the Taffy version that deprecated an API. The children name its replacement. */
export function Deprecated({ version, children }: { version: string; children: ReactNode }) {
  return (
    <div role="note" className={`border-l-4 border-l-fd-primary ${note}`}>
      <p className="not-prose font-medium">Deprecated since {apiVersion('Deprecated', version)}</p>
      <div className="prose-no-margin mt-1">{children}</div>
    </div>
  );
}
