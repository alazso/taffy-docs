import release from './release.json';

/** The caption of the requirements table of the documented release. */
export const requirementsCaption = `Requirements of Taffy ${release.version}`;

/** The rows of the requirements table, read from `lib/release.json`. */
export const requirements: { requirement: string; value: string }[] = [
  { requirement: 'Java', value: `${release.java}, for the plugin and for the JVM Gradle runs on` },
  { requirement: 'Paper server', value: `${release.paper.minecraft}, build ${release.paper.build} or newer` },
  { requirement: 'Folia server', value: `${release.folia.minecraft}, build ${release.folia.build} or newer` },
];

/** The threads a page names, in the words the module pages use for them. */
const threads = {
  any: 'any thread',
  server: 'the server thread',
  global: "the server's global thread: the main thread on Paper, the global region thread on Folia",
  region: 'the region thread that owns the block of the location',
  entity: 'the region thread that owns the entity',
  player: "the thread that owns the player: the main thread on Paper, the player's region thread on Folia",
  item: 'the thread that owns the item',
  async: 'an async thread',
  database: 'a database thread',
  calling: 'the calling thread',
} as const;

export type ThreadId = keyof typeof threads;

function thread(id: string): string {
  if (!Object.hasOwn(threads, id)) {
    throw new Error(`"${id}" names no thread of lib/api-notes.ts: ${Object.keys(threads).join(', ')}`);
  }
  return threads[id as ThreadId];
}

/**
 * The sentences that state where `of` is called and where it runs. `of` is the subject as Markdown, such as
 * "Every method" or "`open` and `ask`". At least one of `call` and `runs` is required, each a key of `threads`.
 */
export function threadSentences({ of, call, runs }: { of?: string; call?: string; runs?: string }): string[] {
  if (!of) throw new Error('<ThreadContext /> needs the attribute "of"');
  if (!call && !runs) throw new Error('<ThreadContext /> needs the attribute "call" or "runs"');
  const sentences: string[] = [];
  if (call) {
    sentences.push(
      call === 'any' ? `${of} may be called from ${thread(call)}.` : `${of} must be called on ${thread(call)}.`,
    );
  }
  if (runs) sentences.push(`Thread that runs ${of}: ${thread(runs)}.`);
  return sentences;
}

/** Returns `version` when it is a Taffy version such as `0.4.4`, and throws otherwise. */
export function apiVersion(component: string, version: string | undefined): string {
  if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
    throw new Error(`<${component}> needs the attribute "version" as a version such as 0.4.4`);
  }
  return version;
}
