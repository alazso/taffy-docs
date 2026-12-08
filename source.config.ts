import { defineConfig } from 'fumadocs-mdx/config';
import { rehypeJavadoc } from './lib/rehype-javadoc';
import { remarkRelease } from './lib/remark-release';

export default defineConfig({
  mdxOptions: {
    // First, so the plugins that build the table of contents and the search records see the values.
    remarkPlugins: (plugins) => [remarkRelease, ...plugins],
    rehypePlugins: (plugins) => [...plugins, rehypeJavadoc],
    rehypeCodeOptions: {
      // Each replaced token color has a contrast below 4.5:1 on the code block background of its theme.
      colorReplacements: {
        'github-light': {
          '#d73a49': '#b31d28',
          '#22863a': '#116329',
          '#6a737d': '#57606a',
          '#e36209': '#953800',
        },
        'github-dark': {
          '#6a737d': '#8b949e',
        },
      },
    },
  },
});
