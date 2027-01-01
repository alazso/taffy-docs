/** A part of Taffy a release can change: a module, the Gradle plugins, the catalog or the server support. */
export type UpgradeModule =
  | 'taffy-platform'
  | 'taffy-config'
  | 'taffy-storage'
  | 'taffy-gui'
  | 'taffy-hooks'
  | 'taffy-metrics'
  | 'taffy-comficonf'
  | 'taffy-expression'
  | 'taffy-test'
  | 'Gradle plugins'
  | 'alaz catalog'
  | 'supported servers';

export interface UpgradeRelease {
  version: string;
  /** The release's section of the upgrade guide, without the base path. */
  href: string;
  modules: UpgradeModule[];
  /** Whether some plugin has to change its source, build or files to move to this release. */
  action: boolean;
  /** The plugins that have to act, as the end of a sentence. Present exactly when `action` is true. */
  who?: string;
}

/** The release line the upgrade guide starts from. */
export const upgradeBaseline = '0.1';

/**
 * Every release after the baseline, oldest first. Each record repeats the line under the heading of its
 * section and its row of the table in content/docs/upgrading-from-0-1/index.mdx.
 */
export const upgrades: UpgradeRelease[] = [
  {
    version: '0.2.0',
    href: '/docs/upgrading-from-0-1/0-2#020',
    modules: ['taffy-platform', 'Gradle plugins', 'alaz catalog', 'supported servers'],
    action: true,
    who: 'every plugin',
  },
  {
    version: '0.2.1',
    href: '/docs/upgrading-from-0-1/0-2#021',
    modules: ['taffy-metrics', 'taffy-platform'],
    action: false,
  },
  {
    version: '0.2.2',
    href: '/docs/upgrading-from-0-1/0-2#022',
    modules: ['taffy-comficonf'],
    action: true,
    who: 'a plugin whose own test expects applied from a live-only apply while a restart-only change waits',
  },
  {
    version: '0.3.0',
    href: '/docs/upgrading-from-0-1/0-3#030',
    modules: ['taffy-gui', 'taffy-hooks'],
    action: true,
    who: 'every plugin that builds a Menus, and the other plugins the table names',
  },
  {
    version: '0.3.1',
    href: '/docs/upgrading-from-0-1/0-3#031',
    modules: ['taffy-hooks', 'taffy-platform'],
    action: true,
    who: 'a plugin that waits for CustomItems.ready()',
  },
  {
    version: '0.3.2',
    href: '/docs/upgrading-from-0-1/0-3#032',
    modules: ['taffy-hooks', 'taffy-storage'],
    action: true,
    who: 'a plugin that calls the Vault economy off the thread thread(player) names, or writes to LuckPerms on a server thread',
  },
  {
    version: '0.4.0',
    href: '/docs/upgrading-from-0-1/0-4-0#040',
    modules: ['taffy-storage', 'taffy-config', 'taffy-hooks', 'taffy-platform'],
    action: true,
    who: 'every plugin that builds a StorageSettings with new, and the other plugins the table names',
  },
  {
    version: '0.4.1',
    href: '/docs/upgrading-from-0-1/0-4-1-to-0-4-10#041',
    modules: ['Gradle plugins', 'taffy-platform', 'taffy-config', 'taffy-test'],
    action: true,
    who: 'a build on a Gradle older than 9.2.0, a plugin that leaves Taffy in so.alaz.taffy, and the other builds and tests the table names',
  },
  {
    version: '0.4.2',
    href: '/docs/upgrading-from-0-1/0-4-1-to-0-4-10#042',
    modules: ['Gradle plugins', 'taffy-gui', 'taffy-metrics'],
    action: true,
    who: 'a build whose group is so.alaz.taffy or a package inside it, and the other plugins the table names',
  },
  {
    version: '0.4.3',
    href: '/docs/upgrading-from-0-1/0-4-1-to-0-4-10#043',
    modules: ['taffy-gui', 'taffy-hooks', 'taffy-metrics', 'Gradle plugins'],
    action: true,
    who: 'a plugin that passes the literal null to Prompts.ask, Prompts.askLater or new Prompts(...), has a switch expression over PromptMode with no default branch, or lists a runtime library beside a loader: key that has no value',
  },
  {
    version: '0.4.4',
    href: '/docs/upgrading-from-0-1/0-4-1-to-0-4-10#044',
    modules: ['taffy-platform'],
    action: false,
  },
  {
    version: '0.4.5',
    href: '/docs/upgrading-from-0-1/0-4-1-to-0-4-10#045',
    modules: ['taffy-platform', 'taffy-test', 'taffy-gui', 'Gradle plugins'],
    action: false,
  },
  {
    version: '0.4.6',
    href: '/docs/upgrading-from-0-1/0-4-1-to-0-4-10#046',
    modules: ['taffy-platform'],
    action: false,
  },
  {
    version: '0.4.7',
    href: '/docs/upgrading-from-0-1/0-4-1-to-0-4-10#047',
    modules: ['taffy-hooks', 'taffy-platform'],
    action: true,
    who: 'a plugin with a method reference to Text.resolve or Text.plain that has no target type',
  },
  {
    version: '0.4.8',
    href: '/docs/upgrading-from-0-1/0-4-1-to-0-4-10#048',
    modules: ['taffy-platform', 'taffy-config', 'Gradle plugins'],
    action: false,
  },
  {
    version: '0.4.9',
    href: '/docs/upgrading-from-0-1/0-4-1-to-0-4-10#049',
    modules: ['taffy-storage', 'taffy-config'],
    action: false,
  },
  {
    version: '0.4.10',
    href: '/docs/upgrading-from-0-1/0-4-1-to-0-4-10#0410',
    modules: ['taffy-metrics', 'taffy-platform', 'taffy-hooks', 'taffy-comficonf', 'taffy-storage', 'taffy-test', 'alaz catalog'],
    action: true,
    who: 'a plugin that uses taffy-metrics and pins its own FastStats version',
  },
  {
    version: '0.4.11',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0411',
    modules: ['taffy-hooks'],
    action: false,
  },
  {
    version: '0.4.12',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0412',
    modules: ['taffy-hooks'],
    action: true,
    who: 'a plugin that uses CustomItems',
  },
  {
    version: '0.4.13',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0413',
    modules: ['taffy-hooks'],
    action: true,
    who: 'a plugin whose own EconomyProvider declares one of the seven new methods with another return type',
  },
  {
    version: '0.4.14',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0414',
    modules: ['taffy-config', 'taffy-hooks', 'taffy-platform'],
    action: false,
  },
  {
    version: '0.4.15',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0415',
    modules: ['taffy-storage', 'taffy-platform', 'taffy-gui'],
    action: false,
  },
  {
    version: '0.4.16',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0416',
    modules: ['taffy-hooks', 'taffy-comficonf'],
    action: false,
  },
  {
    version: '0.4.17',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0417',
    modules: ['taffy-gui', 'taffy-hooks', 'Gradle plugins'],
    action: true,
    who: 'a build that compiles with -Werror and calls Menus.listener(), Prompts.listener() or the EconomyProvider.vault overload that takes a Scheduler.Mode, and the builds the list names',
  },
  {
    version: '0.4.18',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0418',
    modules: ['supported servers', 'Gradle plugins'],
    action: true,
    who: 'a plugin that supports Paper 26.1.2, or runs compileAgainstPaperFloor',
  },
  {
    version: '0.4.19',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0419',
    modules: ['taffy-platform', 'taffy-test', 'taffy-storage', 'alaz catalog'],
    action: false,
  },
  {
    version: '0.4.20',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0420',
    modules: ['taffy-hooks', 'taffy-metrics', 'taffy-platform', 'taffy-storage'],
    action: false,
  },
  {
    version: '0.4.21',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0421',
    modules: ['taffy-platform', 'taffy-hooks', 'taffy-config', 'taffy-gui'],
    action: false,
  },
  {
    version: '0.4.22',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0422',
    modules: ['taffy-platform', 'taffy-hooks'],
    action: false,
  },
  {
    version: '0.4.23',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0423',
    modules: ['taffy-gui', 'taffy-storage', 'Gradle plugins', 'alaz catalog'],
    action: true,
    who: 'a build that takes from Maven Central a dependency of a group the repositories plugin no longer asks Maven Central for',
  },
  {
    version: '0.4.24',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0424',
    modules: ['taffy-hooks', 'taffy-metrics', 'alaz catalog'],
    action: false,
  },
  {
    version: '0.4.25',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0425',
    modules: ['taffy-hooks', 'alaz catalog'],
    action: false,
  },
  {
    version: '0.4.26',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0426',
    modules: ['taffy-platform'],
    action: false,
  },
  {
    version: '0.4.27',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0427',
    modules: ['taffy-hooks'],
    action: false,
  },
  {
    version: '0.4.28',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0428',
    modules: ['taffy-platform'],
    action: false,
  },
  {
    version: '0.4.29',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0429',
    modules: ['taffy-platform'],
    action: false,
  },
  {
    version: '0.4.30',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0430',
    modules: ['taffy-config'],
    action: false,
  },
  {
    version: '0.4.31',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0431',
    modules: ['taffy-platform', 'taffy-test'],
    action: false,
  },
  {
    version: '0.4.32',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0432',
    modules: ['Gradle plugins'],
    action: false,
  },
  {
    version: '0.4.33',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0433',
    modules: ['Gradle plugins'],
    action: false,
  },
  {
    version: '0.4.34',
    href: '/docs/upgrading-from-0-1/0-4-11-and-later#0434',
    modules: ['taffy-expression', 'alaz catalog'],
    action: false,
  },
  {
    version: '0.5.0',
    href: '/docs/upgrading-from-0-1/0-5-0#050',
    modules: ['taffy-gui', 'taffy-hooks', 'Gradle plugins', 'taffy-metrics', 'taffy-storage', 'alaz catalog'],
    action: true,
    who: 'a plugin that calls Menus.listener(), Prompts.listener() or the EconomyProvider.vault overload that takes a Scheduler.Mode, and the other plugins and builds the table names',
  },
  {
    version: '0.5.1',
    href: '/docs/upgrading-from-0-1/0-5-0#051',
    modules: ['taffy-storage'],
    action: false,
  },
  {
    version: '0.5.2',
    href: '/docs/upgrading-from-0-1/0-5-0#052',
    modules: ['taffy-storage'],
    action: false,
  },
  {
    version: '0.5.3',
    href: '/docs/upgrading-from-0-1/0-5-0#053',
    modules: ['taffy-platform', 'taffy-hooks'],
    action: false,
  },
  {
    version: '0.5.4',
    href: '/docs/upgrading-from-0-1/0-5-0#054',
    modules: ['taffy-platform'],
    action: false,
  },
  {
    version: '0.5.5',
    href: '/docs/upgrading-from-0-1/0-5-0#055',
    modules: ['taffy-config'],
    action: false,
  },
  {
    version: '0.5.6',
    href: '/docs/upgrading-from-0-1/0-5-0#056',
    modules: ['taffy-config', 'taffy-comficonf'],
    action: true,
    who: 'a plugin whose own test checks the whole message of YamlFileProvider for a file that is not UTF-8',
  },
  {
    version: '0.5.7',
    href: '/docs/upgrading-from-0-1/0-5-0#057',
    modules: ['taffy-config'],
    action: false,
  },
  {
    version: '0.5.8',
    href: '/docs/upgrading-from-0-1/0-5-0#058',
    modules: ['taffy-config', 'taffy-hooks'],
    action: false,
  },
  {
    version: '0.5.9',
    href: '/docs/upgrading-from-0-1/0-5-0#059',
    modules: ['Gradle plugins'],
    action: false,
  },
  {
    version: '0.6.0',
    href: '/docs/upgrading-from-0-1/0-6-0#060',
    modules: ['taffy-expression', 'taffy-gui'],
    action: true,
    who: 'a plugin that evaluates formulas from its config with evaluate(double...), declares pow, sqrt, lerp, remap, smoothstep or random as a formula variable, or switches over every FormulaProblem.Reason with no default branch, and the other plugins and tests the table names',
  },
  {
    version: '0.6.1',
    href: '/docs/upgrading-from-0-1/0-6-0#061',
    modules: ['taffy-platform', 'taffy-gui'],
    action: true,
    who: 'a plugin test that mocks TextSource, MenuText or Frame with Mockito, or stubs a TextSource, MenuText or Messages method with untyped argument matchers',
  },
  {
    version: '0.6.2',
    href: '/docs/upgrading-from-0-1/0-6-0#062',
    modules: ['taffy-platform', 'alaz catalog'],
    action: false,
  },
  {
    version: '0.6.3',
    href: '/docs/upgrading-from-0-1/0-6-0#063',
    modules: ['taffy-config'],
    action: false,
  },
  {
    version: '0.6.4',
    href: '/docs/upgrading-from-0-1/0-6-0#064',
    modules: ['taffy-config'],
    action: false,
  },
  {
    version: '0.6.5',
    href: '/docs/upgrading-from-0-1/0-6-0#065',
    modules: ['taffy-platform'],
    action: false,
  },
];
