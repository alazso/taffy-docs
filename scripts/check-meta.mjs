// Checks the canonical URL, the Open Graph image and the sitemap of a running site.
// `node scripts/check-meta.mjs [origin]`: the origin to fetch from, such as http://localhost:3000 or
// https://alaz.so. The URLs inside the pages always name the public site, so they are fetched from
// `origin` under the same path.
// Exits 1 and lists each problem when one is found.
const origin = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '');
const site = 'https://alaz.so';
const basePath = '/taffy';

const problems = [];

async function get(url) {
  const response = await fetch(url, { redirect: 'manual' });
  return response;
}

function local(publicUrl) {
  return publicUrl.startsWith(site) ? origin + publicUrl.slice(site.length) : publicUrl;
}

function attribute(html, pattern) {
  const match = pattern.exec(html);
  return match ? match[1].replaceAll('&amp;', '&') : undefined;
}

let sitemap;
try {
  const response = await get(`${origin}${basePath}/sitemap.xml`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  sitemap = await response.text();
} catch (error) {
  console.error(`The sitemap is not reachable at ${origin}${basePath}/sitemap.xml: ${error.message}`);
  process.exit(1);
}

const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (listed.length === 0) problems.push('sitemap.xml lists no page');
if (new Set(listed).size !== listed.length) problems.push('sitemap.xml lists a page twice');

const images = new Map();
for (const url of listed) {
  const path = url.slice(site.length);
  if (!url.startsWith(`${site}${basePath}`) || path.split(basePath).length !== 2) {
    problems.push(`${url}: sitemap URL does not hold ${basePath} exactly once under ${site}`);
    continue;
  }
  const response = await get(local(url));
  if (response.status !== 200) {
    problems.push(`${url}: listed in the sitemap, answers ${response.status}`);
    continue;
  }
  const html = await response.text();
  const canonical = attribute(html, /<link rel="canonical" href="([^"]*)"/);
  // The homepage has no canonical link; every docs page names itself.
  if (path !== basePath && canonical !== url) {
    problems.push(`${url}: canonical is ${canonical ?? 'missing'}`);
  }
  const image = attribute(html, /<meta property="og:image" content="([^"]*)"/);
  if (path !== basePath) {
    if (!image) {
      problems.push(`${url}: no og:image`);
    } else if (!image.startsWith(`${site}${basePath}/`) || image.slice(site.length).split(basePath).length !== 2) {
      problems.push(`${url}: og:image ${image} does not hold ${basePath} exactly once under ${site}`);
    } else {
      images.set(image, url);
    }
  }
}

for (const [image, page] of images) {
  const response = await get(local(image));
  const type = response.headers.get('content-type') ?? '';
  if (response.status !== 200 || !type.startsWith('image/')) {
    problems.push(`${page}: og:image ${image} answers ${response.status} ${type}`);
  }
}

if (problems.length > 0) {
  console.error(`${problems.length} problem${problems.length === 1 ? '' : 's'}:`);
  for (const line of problems) console.error(`  ${line}`);
  process.exit(1);
}
console.log(`${listed.length} sitemap pages checked: each answers 200 with its canonical URL, and ${images.size} Open Graph images answer 200.`);
