import Link from 'next/link';
import { TaffyMark } from '@/components/brand';
import release from '@/lib/release.json';
import { appName, discordUrl, libraryRepo } from '@/lib/shared';

const version = release.version;

const modules: { title: string; name: string; body: string; href: string }[] = [
  {
    title: 'Platform',
    name: 'taffy-platform',
    body: 'The Folia-safe Scheduler, shutdown helpers, Text and Messages, item and skull builders, durations, cooldowns and a Discord webhook.',
    href: '/docs/modules/platform',
  },
  {
    title: 'Config',
    name: 'taffy-config',
    body: 'Strict YAML loading that writes and upgrades config.yml, reports every problem at once and keeps the last good settings on a failed reload.',
    href: '/docs/modules/config',
  },
  {
    title: 'Storage',
    name: 'taffy-storage',
    body: 'SQLite, MySQL, MariaDB and PostgreSQL over HikariCP, with transactions on their own threads and schema migrations from the plugin’s scripts.',
    href: '/docs/modules/storage',
  },
  {
    title: 'Hooks',
    name: 'taffy-hooks',
    body: 'Custom items, Vault, LuckPerms, WorldGuard, PlaceholderAPI and MiniPlaceholders behind Taffy interfaces, each one optional.',
    href: '/docs/modules/hooks',
  },
  {
    title: 'GUI',
    name: 'taffy-gui',
    body: 'Chest menus from code or the plugin’s own files, with pagination, click safety and text prompts in chat or an anvil.',
    href: '/docs/modules/gui',
  },
  {
    title: 'Metrics',
    name: 'taffy-metrics',
    body: 'bStats and FastStats from one set of charts, with handled errors sent to FastStats error tracking.',
    href: '/docs/modules/metrics',
  },
  {
    title: 'ComfiConf',
    name: 'taffy-comficonf',
    body: 'Registers a settings file with the ComfiConf bridge, so the server owner edits it in the web config editor.',
    href: '/docs/modules/comficonf',
  },
  {
    title: 'Test',
    name: 'taffy-test',
    body: 'Stand-ins for testing plugin code without a server: fake items and folders, fault-injecting JDBC connections and thread races.',
    href: '/docs/modules/test',
  },
];

const footerLinks: { label: string; href: string }[] = [
  { label: 'GitHub', href: libraryRepo },
  { label: 'Releases', href: `${libraryRepo}/releases` },
  { label: 'Discord', href: discordUrl },
  { label: 'alaz.so', href: 'https://alaz.so' },
];

const snippet = `pluginManagement {
    repositories {
        exclusiveContent {
            forRepositories(maven("https://repo.alaz.so/releases"))
            filter { includeGroupAndSubgroups("so.alaz.taffy") }
        }
        gradlePluginPortal()
    }
}

plugins {
    id("so.alaz.taffy.settings") version "${version}"
}`;

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto flex max-w-4xl flex-col items-center px-4 py-20 text-center">
        <TaffyMark size={64} />
        <div className="mt-6 mb-5 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-fd-muted-foreground">
          <span className="rounded-full border border-fd-border px-3 py-1">Paper / Folia</span>
          <span className="rounded-full border border-fd-border px-3 py-1">Java {release.java}</span>
          <span className="rounded-full border border-fd-border px-3 py-1">Gradle plugins</span>
          <a
            href={`${libraryRepo}/releases/tag/v${version}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-fd-primary/40 px-3 py-1 text-fd-primary transition-colors hover:bg-fd-primary/10"
          >
            v{version} release notes
          </a>
        </div>

        <h1 className="text-gradient text-5xl font-bold tracking-tight sm:text-6xl">{appName}</h1>
        <p className="mt-4 text-lg font-medium text-fd-foreground sm:text-xl">
          The groundwork of a Paper or Folia plugin, in modules you shade into your own jar.
        </p>
        <p className="mt-3 max-w-2xl text-fd-muted-foreground">
          Scheduling that is safe on Folia, strict config files, SQL storage with migrations,
          integrations, menus, metrics and a test kit. Each plugin shades and relocates the modules
          it uses, so a server owner installs one jar per plugin and nothing else. Gradle plugins
          set up the toolchain, tests, coverage, the shaded jar and publishing in a few lines.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/docs/quickstart"
            className="rounded-lg bg-fd-primary px-5 py-2.5 text-sm font-semibold text-fd-primary-foreground transition-opacity hover:opacity-90"
          >
            Get Started
          </Link>
          <Link
            href="/docs"
            className="rounded-lg border border-fd-border px-5 py-2.5 text-sm font-semibold text-fd-foreground transition-colors hover:bg-fd-accent"
          >
            Documentation
          </Link>
        </div>
      </section>

      <section className="mx-auto w-full max-w-3xl px-4">
        <div className="overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-sm">
          <div className="flex items-center gap-1.5 border-b border-fd-border px-4 py-2.5">
            <span className="size-3 rounded-full bg-[#ff5fa2]/80" />
            <span className="size-3 rounded-full bg-[#ff9ecb]/80" />
            <span className="size-3 rounded-full bg-[#2ec4b6]/80" />
            <span className="ml-2 text-xs text-fd-muted-foreground">settings.gradle.kts</span>
          </div>
          <pre className="overflow-x-auto p-4 text-sm leading-relaxed">
            <code className="text-fd-foreground">{snippet}</code>
          </pre>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-4 py-20">
        <h2 className="text-center text-2xl font-bold tracking-tight text-fd-foreground">
          Eight modules, used one at a time
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-fd-muted-foreground">
          A plugin depends on the modules it needs and ships only those. Taffy is the library the
          so.alaz plugins are built on.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {modules.map((m) => (
            <Link
              key={m.name}
              href={m.href}
              className="rounded-xl border border-fd-border bg-fd-card p-5 transition-colors hover:border-fd-primary/40"
            >
              <h3 className="text-base font-semibold text-fd-foreground">{m.title}</h3>
              <p className="mt-0.5 font-mono text-xs text-fd-muted-foreground">{m.name}</p>
              <p className="mt-2 text-sm text-fd-muted-foreground">{m.body}</p>
            </Link>
          ))}
        </div>
      </section>

      <footer className="mt-auto border-t border-fd-border">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-fd-muted-foreground sm:flex-row">
          <p>
            {appName} {version}, MIT licensed.
          </p>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-fd-foreground"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </footer>
    </main>
  );
}
