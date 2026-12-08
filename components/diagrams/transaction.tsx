import type { ReactNode } from 'react';
import { Arrow, Box, Diagram, Muted, Term } from './parts';

function Step({ number, title, children }: { number: number; title: ReactNode; children: ReactNode }) {
  return (
    <Box
      title={
        <>
          <span className="mr-2 inline-flex size-5 items-center justify-center rounded-full bg-fd-primary text-xs text-fd-primary-foreground">
            <span className="sr-only">Step </span>
            {number}
            <span className="sr-only">: </span>
          </span>
          {title}
        </>
      }
    >
      {children}
    </Box>
  );
}

function Down() {
  return (
    <li aria-hidden="true">
      <Arrow />
    </li>
  );
}

export function TransactionDiagram() {
  return (
    <Diagram caption="The steps of one piece of work on Storage, from the call to the completed future.">
      <ol className="flex flex-col gap-2">
        <li>
          <Step number={1} title="The plugin submits the work">
            <Muted>
              <Term>async</Term>, <Term>read</Term>, <Term>asyncRetrying</Term> or <Term>readRetrying</Term> takes a{' '}
              <Term>TxWork</Term> from any thread and returns a <Term>CompletableFuture</Term>.
            </Muted>
          </Step>
        </li>
        <Down />
        <li>
          <Step number={2} title="The work runs on a database thread">
            <Muted>
              It runs in one transaction with a connection of its own. The <Term>Tx</Term> is confined to the thread
              that opened it.
            </Muted>
          </Step>
        </li>
        <Down />
        <li>
          <Step number={3} title="The transaction ends in one of three ways">
            <ul className="mt-2 grid gap-2 md:grid-cols-3">
              <li className="min-w-0">
                <Box title="The work returns and the commit succeeds" tone="accent" className="h-full">
                  <p>
                    The <Term>afterCommit</Term> actions run on the database thread, in the order they were added.
                  </p>
                  <p>The future completes with the result.</p>
                </Box>
              </li>
              <li className="min-w-0">
                <Box title="The work throws" className="h-full">
                  <Muted>The transaction rolls back and nothing is written.</Muted>
                  <Muted>
                    When the database rolled the transaction back (an <Term>SQLTransactionRollbackException</Term> or an
                    SQLState that starts with <Term>40</Term>), <Term>asyncRetrying</Term> and <Term>readRetrying</Term>{' '}
                    run the work again, up to 4 attempts in all.
                  </Muted>
                  <Muted>Otherwise the future completes with the exception the work threw.</Muted>
                </Box>
              </li>
              <li className="min-w-0">
                <Box title="The commit fails" className="h-full">
                  <Muted>
                    When the database rolled the transaction back (an SQLState that starts with <Term>40</Term>),
                    nothing is written, and <Term>asyncRetrying</Term> and <Term>readRetrying</Term> run the work
                    again, up to 4 attempts in all.
                  </Muted>
                  <Muted>
                    Any other failed commit, and one with SQLState <Term>40003</Term>, gives a{' '}
                    <Term>CommitUnknownException</Term>: whether the transaction was written is unknown, and it is
                    never retried.
                  </Muted>
                  <Muted>
                    No <Term>afterCommit</Term> action runs.
                  </Muted>
                </Box>
              </li>
            </ul>
          </Step>
        </li>
        <Down />
        <li>
          <Step number={4} title="The future completes on a database thread">
            <Muted>
              The transaction has ended and the connection is back in the pool. A stage that calls the Bukkit or Paper
              API hops to the right thread with the <Term>Scheduler</Term>.
            </Muted>
          </Step>
        </li>
      </ol>
    </Diagram>
  );
}
