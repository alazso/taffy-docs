import { Arrow, Box, Diagram, Muted, Term } from './parts';

const plugins = [
  { name: 'Plugin A', group: 'com.example.shop' },
  { name: 'Plugin B', group: 'com.example.crates' },
];

export function ShadingDiagram() {
  return (
    <Diagram caption="Each plugin jar carries its own relocated copy of Taffy.">
      <ol className="flex flex-col gap-2">
        <li>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-fd-muted-foreground">
            In the build of each plugin
          </p>
          <ol className="flex flex-col gap-2 md:flex-row md:items-stretch">
            <li className="min-w-0 md:flex-1">
              <Box title="The plugin and its Taffy modules" className="h-full">
                <Muted>
                  The plugin declares the modules it needs with <Term>implementation</Term>. Their classes are in the
                  package <Term>so.alaz.taffy</Term>.
                </Muted>
              </Box>
            </li>
            <li aria-hidden="true" className="flex items-center">
              <Arrow className="md:-rotate-90" />
            </li>
            <li className="min-w-0 md:flex-1">
              <Box title="so.alaz.taffy.paper-plugin" tone="accent" className="h-full">
                <p>
                  Builds one shadow jar that carries those modules and relocates <Term>so.alaz.taffy</Term> to{' '}
                  <Term>{'<group>.libs.taffy'}</Term>.
                </p>
              </Box>
            </li>
            <li aria-hidden="true" className="flex items-center">
              <Arrow className="md:-rotate-90" />
            </li>
            <li className="min-w-0 md:flex-1">
              <Box title="One plugin jar" tone="primary" className="h-full">
                <Muted>
                  <Term>{'<group>'}</Term> is the Gradle <Term>group</Term> of the plugin project. The server owner
                  installs this jar and nothing else.
                </Muted>
              </Box>
            </li>
          </ol>
        </li>
        <li aria-hidden="true">
          <Arrow />
        </li>
        <li>
          <Box title="On one server" tone="dashed">
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {plugins.map((plugin) => (
                <li key={plugin.group} className="min-w-0">
                  <Box
                    title={
                      <>
                        {plugin.name}, group <Term>{plugin.group}</Term>
                      </>
                    }
                    tone="primary"
                    className="h-full"
                  >
                    <ul className="mt-2 space-y-2">
                      <li className="rounded-md border border-fd-border p-2">The classes of the plugin</li>
                      <li className="rounded-md border border-fd-border bg-fd-accent p-2 text-fd-accent-foreground">
                        Its own copy of Taffy, under <Term>{`${plugin.group}.libs.taffy`}</Term>
                      </li>
                    </ul>
                  </Box>
                </li>
              ))}
            </ul>
            <Muted>
              The two plugins share no Taffy classes, so plugins built on different Taffy versions run side by side.
              Taffy itself is not a server plugin.
            </Muted>
          </Box>
        </li>
      </ol>
    </Diagram>
  );
}
