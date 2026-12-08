import { source } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { MobileMenuFocus } from '@/components/mobile-menu-focus';
import { actionLinks, baseOptions } from '@/lib/layout.shared';
import release from '@/lib/release.json';
import { appName, libraryRepo } from '@/lib/shared';

export default function Layout({ children }: LayoutProps<'/docs'>) {
  return (
    <DocsLayout
      tree={source.getPageTree()}
      {...baseOptions()}
      // The sidebar lists every text link above the page tree, so it takes the icon actions only.
      links={actionLinks}
      sidebar={{
        banner: (
          <a
            href={`${libraryRepo}/releases/tag/v${release.version}`}
            target="_blank"
            rel="noreferrer noopener"
            className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 rounded-lg border border-fd-border bg-gradient-to-br from-fd-primary/10 to-transparent px-3 py-2 transition-colors hover:border-fd-primary/40"
          >
            <span className="font-semibold text-fd-foreground">
              {appName} {release.version}
            </span>
            <span className="text-xs text-fd-muted-foreground">Release notes</span>
          </a>
        ),
      }}
    >
      <MobileMenuFocus />
      {children}
    </DocsLayout>
  );
}
