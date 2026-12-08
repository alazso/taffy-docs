import { Diagram, Muted, Term } from './parts';

const captionId = 'scheduler-diagram-caption';

const rows: { name: string; methods: string[]; tag?: string; paper: string; folia: string }[] = [
  {
    name: 'Global',
    methods: ['global', 'delayedGlobal', 'repeatingGlobal'],
    tag: 'ThreadTag.GLOBAL',
    paper: 'The main thread, which owns every chunk and entity.',
    folia: 'The global region thread, which owns no chunk and no entity.',
  },
  {
    name: 'Region',
    methods: ['region', 'delayedRegion', 'repeatingRegion'],
    paper: 'The main thread.',
    folia: 'The thread of the region that holds the chunk of the location.',
  },
  {
    name: 'Entity',
    methods: ['entity', 'delayedEntity', 'repeatingEntity'],
    tag: 'ThreadTag.entity(UUID)',
    paper: 'The main thread.',
    folia: 'The region thread that owns the entity.',
  },
  {
    name: 'Async',
    methods: ['async', 'asyncOrRun', 'asyncExecutor', 'delayedAsync', 'repeatingAsync', 'repeatingAsyncTask'],
    tag: 'ThreadTag.ASYNC',
    paper: 'An async thread.',
    folia: 'An async thread.',
  },
];

const cell = 'border border-fd-border p-2 align-top';

export function SchedulerDiagram() {
  return (
    <Diagram captionId={captionId} caption="The thread each Scheduler method runs its task on, on Paper and on Folia.">
      <table aria-labelledby={captionId} className="w-full table-fixed border-collapse text-left text-sm">
        <thead>
          <tr>
            <th scope="col" className={`${cell} w-1/2 bg-fd-muted font-medium`}>
              Paper
            </th>
            <th scope="col" className={`${cell} w-1/2 bg-fd-muted font-medium`}>
              Folia
            </th>
          </tr>
        </thead>
        {rows.map((row) => (
          <tbody key={row.name}>
            <tr>
              <th scope="rowgroup" colSpan={2} className={`${cell} bg-fd-accent font-normal text-fd-accent-foreground`}>
                <span className="mr-2 font-medium">{row.name}:</span>
                <span className="inline-flex flex-wrap gap-1 align-middle">
                  {row.methods.map((method) => (
                    <Term key={method}>{method}</Term>
                  ))}
                </span>
                {row.tag ? (
                  <span className="mt-1 block">
                    and <Term>dispatch</Term> with <Term>{row.tag}</Term>
                  </span>
                ) : null}
              </th>
            </tr>
            <tr>
              <td className={cell}>{row.paper}</td>
              <td className={cell}>{row.folia}</td>
            </tr>
          </tbody>
        ))}
      </table>
      <div className="mt-3">
        <Muted>
          Every method may be called from any thread. While the plugin is disabling, <Term>asyncOrRun</Term> runs the
          task on the calling thread.
        </Muted>
      </div>
    </Diagram>
  );
}
