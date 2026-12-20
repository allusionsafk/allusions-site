// /ai/* serves the AFK AI site from its existing Worker, so AFK stays one
// deployment (including the pinned /download installer) with one public home.
// The Worker's own headers, including its CSP, pass through unchanged; Pages
// _headers never apply to Function responses.

const UPSTREAM = 'https://localai-windows-starter-site.allusionsafk.workers.dev';
const PREFIX = '/ai';

// AFK pages use root-absolute paths ("/assets/...", "/download"); keep them under /ai.
function prefixPath(value) {
  return value && value.startsWith('/') && !value.startsWith('//') ? PREFIX + value : value;
}

class PrefixAttribute {
  constructor(name) { this.name = name; }
  element(el) {
    const value = el.getAttribute(this.name);
    if (this.name === 'srcset') {
      el.setAttribute('srcset', value.split(',').map(part => {
        const [url, ...rest] = part.trim().split(/\s+/);
        return [prefixPath(url), ...rest].join(' ');
      }).join(', '));
    } else {
      el.setAttribute(this.name, prefixPath(value));
    }
  }
}

function failure(status = 502) {
  const headers = new Headers({
    'cache-control': 'no-store',
    'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
  });
  if (status === 405) headers.set('allow', 'GET, HEAD');
  return new Response(null, { status, headers });
}

export async function onRequest({ request }) {
  if (!['GET', 'HEAD'].includes(request.method)) return failure(405);
  const url = new URL(request.url);
  if (url.pathname === PREFIX) return Response.redirect(`${url.origin}${PREFIX}/${url.search}`, 308);

  const upstreamUrl = UPSTREAM + url.pathname.slice(PREFIX.length);
  const headers = new Headers();
  for (const name of ['accept', 'if-none-match', 'if-modified-since']) {
    if (request.headers.has(name)) headers.set(name, request.headers.get(name));
  }
  let upstream;
  try {
    upstream = await fetch(upstreamUrl, { method: request.method, headers, redirect: 'manual' });
  } catch {
    return failure();
  }
  if (upstream.status >= 400) {
    await upstream.body?.cancel().catch(() => {});
    return failure(upstream.status);
  }
  const response = new Response(upstream.body, upstream);
  response.headers.delete('set-cookie');
  const location = response.headers.get('location');
  if (location) {
    let target;
    try {
      target = new URL(location, upstreamUrl);
      if (target.origin !== UPSTREAM || target.username || target.password) throw new Error();
    } catch {
      await response.body?.cancel().catch(() => {});
      return failure();
    }
    if (target.origin === UPSTREAM) response.headers.set('location', PREFIX + target.pathname + target.search + target.hash);
  }

  if (request.method === 'HEAD' || !(response.headers.get('content-type') || '').includes('text/html')) return response;
  return new HTMLRewriter()
    .on('[href]', new PrefixAttribute('href'))
    .on('[src]', new PrefixAttribute('src'))
    .on('[srcset]', new PrefixAttribute('srcset'))
    .transform(response);
}
