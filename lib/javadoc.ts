import index from './javadoc-index.json';
import release from './release.json';

const types = index as Record<string, { module: string; package: string }>;
const javadocRoot = 'https://repo.alaz.so/javadoc/releases/so/alaz/taffy';

/** The Javadoc of a module, such as `taffy-platform`, for the release in `lib/release.json`. */
export function javadocModuleUrl(artifact: string): string {
  return `${javadocRoot}/${artifact}/${release.version}`;
}

/** The Javadoc page of a Taffy type for the release in `lib/release.json`, or `undefined` for another name. */
export function javadocUrl(type: string): string | undefined {
  if (!Object.hasOwn(types, type)) return undefined;
  const entry = types[type];
  return `${javadocRoot}/taffy-${entry.module}/${release.version}/raw/${entry.package.replaceAll('.', '/')}/${type}.html`;
}
