'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import { upgradeBaseline, upgrades } from '@/lib/upgrades';

const select =
  'w-full rounded-md border border-fd-border bg-fd-card px-2.5 py-1.5 text-sm text-fd-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring';
const badge = 'inline-flex rounded-full border px-2 py-0.5 text-xs font-medium';

/**
 * Lists the releases of the upgrade guide after the version chosen under "From", up to and including
 * the one chosen under "To". The first render lists every release, and no choice is stored.
 */
export function UpgradeRange() {
  const id = useId();
  const last = upgrades.length - 1;
  // Indexes into `upgrades`. -1 is the baseline, which comes before the first release.
  const [from, setFrom] = useState(-1);
  const [to, setTo] = useState(last);

  const shown = upgrades.slice(from + 1, to + 1);
  const acting = shown.filter((release) => release.action).length;
  const fromVersion = from < 0 ? upgradeBaseline : upgrades[from].version;

  return (
    <div className="not-prose my-6 flex flex-col gap-4">
      <div role="group" aria-label="Range of releases" className="flex flex-wrap gap-3">
        <div className="flex min-w-32 flex-1 flex-col gap-1">
          <label htmlFor={`${id}-from`} className="text-sm font-medium">
            From
          </label>
          <select
            id={`${id}-from`}
            className={select}
            // Keeps a browser from restoring an earlier choice that the state does not hold.
            autoComplete="off"
            value={from}
            onChange={(event) => {
              const next = Number(event.target.value);
              setFrom(next);
              if (to <= next) setTo(last);
            }}
          >
            <option value={-1}>{upgradeBaseline}</option>
            {upgrades.slice(0, last).map((release, index) => (
              <option key={release.version} value={index}>
                {release.version}
              </option>
            ))}
          </select>
        </div>
        <div className="flex min-w-32 flex-1 flex-col gap-1">
          <label htmlFor={`${id}-to`} className="text-sm font-medium">
            To
          </label>
          <select
            id={`${id}-to`}
            className={select}
            autoComplete="off"
            value={to}
            onChange={(event) => setTo(Number(event.target.value))}
          >
            {upgrades.map((release, index) => (
              <option key={release.version} value={index} disabled={index <= from}>
                {release.version}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p aria-live="polite" className="text-sm text-fd-muted-foreground">
        {shown.length === 1 ? '1 release' : `${shown.length} releases`} from {fromVersion} to{' '}
        {upgrades[to].version}, {acting} with an action needed.
      </p>

      <ul className="divide-y divide-fd-border rounded-lg border border-fd-border bg-fd-card text-fd-card-foreground">
        {shown.map((release) => (
          <li key={release.version} className="flex flex-col gap-1 p-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Link
                href={release.href}
                className="font-medium underline decoration-fd-primary underline-offset-4 hover:text-fd-primary"
              >
                {release.version}
              </Link>
              <span
                className={
                  release.action
                    ? `${badge} border-fd-primary/40 bg-fd-primary/15 text-fd-primary`
                    : `${badge} border-fd-border bg-fd-secondary text-fd-secondary-foreground`
                }
              >
                {release.action ? 'Action needed' : 'No action'}
              </span>
            </div>
            <p className="text-sm break-words text-fd-muted-foreground">{release.modules.join(', ')}</p>
            {release.who && <p className="text-sm break-words">For {release.who}.</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
