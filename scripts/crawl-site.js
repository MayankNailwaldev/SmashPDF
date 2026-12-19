// Simple site crawler for localhost:3000
// Visits internal links and reports non-2xx responses and 404s.

const { URL } = require('url');
const fs = require('fs');

const root = process.env.SITE_ROOT || 'http://localhost:3000';
const maxPages = 500;

const visited = new Set();
const queue = [root];
const errors = [];

function isInternal(link) {
  try {
    const u = new URL(link, root);
    const r = new URL(root);
    return u.origin === r.origin;
  } catch (e) {
    return false;
  }
}

async function fetchPage(url) {
  try {
    const res = await fetch(url, { redirect: 'follow' });
    const status = res.status;
    if (status >= 400) {
      errors.push({ url, status });
      return '';
    }
    const text = await res.text();
    return text;
  } catch (e) {
    errors.push({ url, error: String(e) });
    return '';
  }
}

function extractLinks(html, base) {
  const re = /href\s*=\s*"([^"]+)"|'([^']+)'/gi;
  const links = new Set();
  let m;
  while ((m = re.exec(html))) {
    const href = m[1] || m[2];
    if (!href) continue;
    // ignore anchors, mailto, tel, javascript
    if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) continue;
    try {
      const resolved = new URL(href, base).toString();
      links.add(resolved);
    } catch (e) {
      // skip
    }
  }
  return Array.from(links);
}

(async () => {
  while (queue.length && visited.size < maxPages) {
    const url = queue.shift();
    if (visited.has(url)) continue;
    console.log('Crawling', url);
    visited.add(url);
    const html = await fetchPage(url);
    if (!html) continue;
    const links = extractLinks(html, url);
    for (const l of links) {
      if (!isInternal(l)) continue;
      if (!visited.has(l) && !queue.includes(l)) queue.push(l);
    }
  }

  console.log('\nCrawl finished. Visited:', visited.size);
  if (errors.length === 0) {
    console.log('No broken pages found');
    process.exit(0);
  }
  console.log('Found errors:');
  for (const e of errors) {
    console.log(e);
  }
  process.exit(2);
})();
