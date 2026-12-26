export type ModuleId =
  | 'platform'
  | 'config'
  | 'storage'
  | 'hooks'
  | 'gui'
  | 'metrics'
  | 'comficonf'
  | 'expression'
  | 'test';

export interface TaffyModule {
  id: ModuleId;
  title: string;
  /** The artifact id, published in the group {@link moduleGroup}. */
  artifact: string;
  /** The accessor of the module in the `alaz` version catalog. */
  alias: string;
  /** The Java package that holds every class of the module. */
  javaPackage: string;
  /** The Gradle configuration a plugin declares the module on. */
  configuration: 'implementation' | 'testImplementation';
  summary: string;
  /** The docs page of the module, without the base path. */
  href: string;
  /** One sentence per entry. Text between backticks is rendered as code. */
  requirements: string[];
}

export const moduleGroup = 'so.alaz.taffy';

const bringsPlatform = '`taffy-platform`, which comes with it as an `api` dependency.';

export const modules: TaffyModule[] = [
  {
    id: 'platform',
    title: 'Platform',
    artifact: 'taffy-platform',
    alias: 'alaz.taffy.platform',
    javaPackage: 'so.alaz.taffy.platform',
    configuration: 'implementation',
    summary:
      'The Folia-safe Scheduler, shutdown helpers, Text and Messages, item and skull builders, durations, cooldowns and a Discord webhook.',
    href: '/docs/modules/platform',
    requirements: [
      'No other Taffy module.',
      'PlaceholderAPI and MiniPlaceholders are optional: `Text` uses them when they are installed.',
    ],
  },
  {
    id: 'config',
    title: 'Config',
    artifact: 'taffy-config',
    alias: 'alaz.taffy.config',
    javaPackage: 'so.alaz.taffy.config',
    configuration: 'implementation',
    summary:
      'Strict YAML loading that writes and upgrades config.yml, reports every problem at once and keeps the last good settings on a failed reload.',
    href: '/docs/modules/config',
    requirements: [bringsPlatform],
  },
  {
    id: 'storage',
    title: 'Storage',
    artifact: 'taffy-storage',
    alias: 'alaz.taffy.storage',
    javaPackage: 'so.alaz.taffy.storage',
    configuration: 'implementation',
    summary:
      'SQLite, MySQL, MariaDB and PostgreSQL over HikariCP, with transactions on their own threads and schema migrations from the plugin’s scripts.',
    href: '/docs/modules/storage',
    requirements: [
      '`taffy-platform`, which comes with it.',
      'HikariCP and the JDBC driver of every dialect the plugin offers, listed in `paperPlugin.runtimeLibraries`. Neither is bundled.',
    ],
  },
  {
    id: 'hooks',
    title: 'Hooks',
    artifact: 'taffy-hooks',
    alias: 'alaz.taffy.hooks',
    javaPackage: 'so.alaz.taffy.hooks',
    configuration: 'implementation',
    summary:
      'Custom items, Vault, LuckPerms, WorldGuard, PlaceholderAPI and MiniPlaceholders behind Taffy interfaces, each one optional.',
    href: '/docs/modules/hooks',
    requirements: [
      bringsPlatform,
      'Every integration is optional: a server without one never loads a class that names it.',
    ],
  },
  {
    id: 'gui',
    title: 'GUI',
    artifact: 'taffy-gui',
    alias: 'alaz.taffy.gui',
    javaPackage: 'so.alaz.taffy.gui',
    configuration: 'implementation',
    summary:
      'Chest menus from code or the plugin’s own files, with pagination, click safety and text prompts in chat or an anvil.',
    href: '/docs/modules/gui',
    requirements: [bringsPlatform],
  },
  {
    id: 'metrics',
    title: 'Metrics',
    artifact: 'taffy-metrics',
    alias: 'alaz.taffy.metrics',
    javaPackage: 'so.alaz.taffy.metrics',
    configuration: 'implementation',
    summary:
      'bStats and FastStats from one set of charts, with handled errors sent to FastStats error tracking.',
    href: '/docs/modules/metrics',
    requirements: [
      bringsPlatform,
      'The bStats and FastStats SDKs come with it as runtime dependencies, and the shadow jar carries them.',
    ],
  },
  {
    id: 'comficonf',
    title: 'ComfiConf',
    artifact: 'taffy-comficonf',
    alias: 'alaz.taffy.comficonf',
    javaPackage: 'so.alaz.taffy.comficonf',
    configuration: 'implementation',
    summary:
      'Registers a settings file with the ComfiConf bridge, so the server owner edits it in the web config editor.',
    href: '/docs/modules/comficonf',
    requirements: [
      '`taffy-config` and `taffy-platform`, which come with it.',
      'The ComfiConf API, declared by the plugin as `compileOnly(alaz.comficonf.api)`.',
      'The ComfiConf bridge plugin, listed as an optional server dependency.',
    ],
  },
  {
    id: 'expression',
    title: 'Expression',
    artifact: 'taffy-expression',
    alias: 'alaz.taffy.expression',
    javaPackage: 'so.alaz.taffy.expression',
    configuration: 'implementation',
    summary:
      'Number formulas from config, compiled once and evaluated with the plugin\'s inputs from any thread.',
    href: '/docs/modules/expression',
    requirements: ['No other Taffy module and no other library: it is plain Java.'],
  },
  {
    id: 'test',
    title: 'Test',
    artifact: 'taffy-test',
    alias: 'alaz.taffy.test',
    javaPackage: 'so.alaz.taffy.test',
    configuration: 'testImplementation',
    summary:
      'Stand-ins for testing plugin code without a server: fake items and folders, fault-injecting JDBC connections and thread races.',
    href: '/docs/modules/test',
    requirements: ['No other Taffy module.', 'Test classpath only: the shadow jar does not contain it.'],
  },
];

export function findModule(id: ModuleId): TaffyModule {
  const found = modules.find((m) => m.id === id);
  if (!found) throw new Error(`Unknown Taffy module "${id}"`);
  return found;
}
