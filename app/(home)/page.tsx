import Link from 'next/link';
import { TaffyMark } from '@/components/brand';
import release from '@/lib/release.json';
import { modules } from '@/lib/modules';
import { appName, discordUrl, libraryRepo } from '@/lib/shared';

const version = release.version;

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
        <p className="mt-4 text-sm text-fd-muted-foreground">
          Already have a plugin?{' '}
          <Link
            href="/docs/consuming-by-coordinates"
            className="font-medium text-fd-primary underline-offset-4 hover:underline"
          >
            Add Taffy to its existing build
          </Link>
        </p>
      </section>

      <section className="mx-auto w-full max-w-3xl px-4">
        <div className="overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-sm">
          <div className="flex items-center gap-1.5 border-b border-fd-border px-4 py-2.5">
            <span className="size-3 rounded-full bg-[#ff5fa2]/80" />
            <span className="size-3 rounded-full bg-[#ff9ecb]/80" />
            <span className="size-3 rounded-full bg-[#2ec4b6]/80" />
            <span className="ml-2 text-xs text-fd-muted-foreground">settings.gradle.kts</span>
          </div>
          <pre
            // A scroll container takes the focus so that the keyboard can scroll it.
            tabIndex={0}
            role="group"
            aria-label="Code: settings.gradle.kts"
            className="overflow-x-auto p-4 text-sm leading-relaxed focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-fd-ring"
          >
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
              key={m.id}
              href={m.href}
              className="rounded-xl border border-fd-border bg-fd-card p-5 transition-colors hover:border-fd-primary/40"
            >
              <h3 className="text-base font-semibold text-fd-foreground">{m.title}</h3>
              <p className="mt-0.5 font-mono text-xs text-fd-muted-foreground">{m.artifact}</p>
              <p className="mt-2 text-sm text-fd-muted-foreground">{m.summary}</p>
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
