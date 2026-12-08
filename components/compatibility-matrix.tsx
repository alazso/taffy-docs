import { requirements, requirementsCaption } from '@/lib/api-notes';

const cell = 'px-4 py-2.5 text-left align-top [overflow-wrap:anywhere]';

/** Renders the Java version and the oldest supported Paper and Folia servers of `lib/release.json` as a table. */
export function CompatibilityMatrix() {
  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-fd-border bg-fd-card text-sm text-fd-card-foreground">
      <table className="w-full border-collapse">
        <caption className="border-b border-fd-border bg-fd-muted px-4 py-2.5 text-left font-medium">
          {requirementsCaption}
        </caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Requirement</th>
            <th scope="col">Version</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-fd-border">
          {requirements.map((row) => (
            <tr key={row.requirement}>
              <th scope="row" className={`${cell} w-2/5 text-xs font-medium text-fd-muted-foreground sm:w-40`}>
                {row.requirement}
              </th>
              <td className={cell}>{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
