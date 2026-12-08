// Checks that the docs search returns the right page for the terms a plugin developer types.
// Needs a running site: `npm run start`, then `node scripts/check-search.mjs [origin]`.
// Exits 1 and lists each query whose expected page is not among the first results, and each returned record
// whose content holds a component tag.
const origin = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '');
const basePath = '/taffy';
// A page counts as found when one of the first `depth` distinct pages of the result is the expected one.
const depth = 5;

/** Each query with the page, or the pages, a developer who types it is looking for. */
const cases = [
  ['Scheduler', ['/docs/modules/platform/scheduler']],
  ['Folia async task', ['/docs/modules/platform/scheduler']],
  ['HikariCP', ['/docs/modules/storage/settings', '/docs/modules/storage']],
  ['rollback', ['/docs/modules/storage/running-work', '/docs/modules/storage/migrations', '/docs/money-safe-transactions']],
  ['reload config', ['/docs/modules/config/loading']],
  ['Vault', ['/docs/modules/hooks/economy']],
  ['prevent item duplication', ['/docs/modules/gui/click-safety']],
  ['FastStats token', ['/docs/modules/metrics']],
  ['coverage failed', ['/docs/gradle-plugins']],
  // Text that only a component of components/mdx.tsx states.
  ['Added in 0.4.9', ['/docs/modules/storage/running-work']],
  ['called from any thread', ['/docs/modules/platform/scheduler']],
  ['Paper server build', ['/docs/quickstart', '/docs']],
  ['Coordinates taffy-storage', ['/docs/modules/storage']],
];

const components = [
  'ModuleHeader', 'UpgradeRange', 'ShadingDiagram', 'TransactionDiagram', 'SchedulerDiagram',
  'CompatibilityMatrix', 'ThreadContext', 'Since', 'Deprecated',
  'Card', 'Cards', 'Step', 'Steps', 'Tab', 'Tabs', 'Callout',
];
// A tag of one of the components, such as <Since version="0.4.9" />, <Callout type="warn"> or </Deprecated>.
const componentTag = new RegExp(`</?(?:${components.join('|')})(?:\\s[^<>]*)?/?>`);

const failures = [];
const rawTags = new Set();
// A record that holds a tag matches the name of its component, so each name is a query of the tag scan.
for (const [query, expected] of [...cases, ...components.map((name) => [name, undefined])]) {
  const url = `${origin}${basePath}/api/search?query=${encodeURIComponent(query)}`;
  let results;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    results = await response.json();
  } catch (error) {
    console.error(`Search is not reachable at ${url}: ${error.message}`);
    process.exit(1);
  }
  const pages = [];
  for (const result of results) {
    if (componentTag.test(result.content)) rawTags.add(`${result.url}: ${result.content}`);
    const page = result.url.split('#')[0];
    if (!pages.includes(page)) pages.push(page);
  }
  const top = pages.slice(0, depth);
  if (expected && !expected.some((page) => top.includes(page))) {
    failures.push(`"${query}": expected ${expected.join(' or ')}, got ${top.join(', ') || 'no result'}`);
  }
}

if (failures.length > 0) {
  console.error(`${failures.length} of ${cases.length} search queries miss their page:`);
  for (const line of failures) console.error(`  ${line}`);
  process.exit(1);
}
if (rawTags.size > 0) {
  console.error(`${rawTags.size} search records hold a component tag in place of its text:`);
  for (const line of rawTags) console.error(`  ${line}`);
  process.exit(1);
}
console.log(
  `${cases.length} search queries checked, each returns its page in the first ${depth}, and no record holds a component tag.`,
);
