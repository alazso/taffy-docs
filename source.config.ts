import { defineConfig } from 'fumadocs-mdx/config';
import { rehypeJavadoc } from './lib/rehype-javadoc';
import { remarkRelease } from './lib/remark-release';

export default defineConfig({
  mdxOptions: {
    // First, so the plugins that build the table of contents and the search records see the values.
    remarkPlugins: (plugins) => [remarkRelease, ...plugins],
    rehypePlugins: (plugins) => [...plugins, rehypeJavadoc],
  },
});
