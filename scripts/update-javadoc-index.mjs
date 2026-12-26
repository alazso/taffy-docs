// Writes lib/javadoc-index.json: each public Taffy type with its module and package, read from the
// Javadoc that repo.alaz.so serves for the version in lib/release.json. Run it after a release is
// published: `npm run javadoc:index`. A type name that two modules share is left out.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const { version } = JSON.parse(readFileSync(`${root}lib/release.json`, 'utf8'));
const modules = ['platform', 'config', 'storage', 'hooks', 'gui', 'metrics', 'comficonf', 'expression', 'test'];

const types = new Map();
const shared = new Set();
for (const module of modules) {
  const url = `https://repo.alaz.so/javadoc/releases/so/alaz/taffy/taffy-${module}/${version}/raw/allclasses-index.html`;
  const response = await fetch(url);
  if (!response.ok) {
    console.error(`${url} answers ${response.status}. Is ${version} published?`);
    process.exit(1);
  }
  const html = await response.text();
  let count = 0;
  for (const [, path, name] of html.matchAll(/href="(so\/alaz\/taffy\/[a-z0-9_/]+)\/([A-Z][A-Za-z0-9_.]*)\.html"/g)) {
    const record = { module, package: path.replaceAll('/', '.') };
    const known = types.get(name);
    if (known && (known.module !== record.module || known.package !== record.package)) shared.add(name);
    else if (!known) count++;
    types.set(name, known ?? record);
  }
  if (count === 0) {
    console.error(`${url} lists no type.`);
    process.exit(1);
  }
  console.log(`taffy-${module}: ${count} types`);
}
for (const name of shared) types.delete(name);

const sorted = Object.fromEntries([...types].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
writeFileSync(`${root}lib/javadoc-index.json`, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`${types.size} types of Taffy ${version} written to lib/javadoc-index.json.`);
