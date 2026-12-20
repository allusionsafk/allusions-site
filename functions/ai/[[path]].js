// /ai/* serves the AFK AI site from its existing Worker, so AFK stays one
// deployment (including the pinned /download installer) with one public home.
// The Worker's own headers, including its CSP, pass through unchanged; Pages
// _headers never apply to Function responses.

const UPSTREAM = 'https://localai-windows-starter-site.allusionsafk.workers.dev';
const PREFIX = '/ai';

// The AFK Worker serves static pages and the installer: GET and HEAD only, and
// it reads no request headers. Forward nothing else, so a visitor's cookies,
// credentials and Cloudflare client headers never leave this site.
const ALLOWED_METHODS = new Set(['GET', 'HEAD']);
const FORWARDED_HEADERS = ['accept', 'accept-language', 'if-none-match', 'if-modified-since'];

export function forwardedHeaders(incoming) {
  const headers = new Headers();
  for (const name of FORWARDED_HEADERS) {
    const value = incoming.get(name);
    if (value !== null) headers.set(name, value);
  }
  return headers;
}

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

export async function onRequest({ request }) {
  const url = new URL(request.url);
  if (!ALLOWED_METHODS.has(request.method)) {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: { allow: 'GET, HEAD', 'cache-control': 'no-store' },
    });
  }
  if (url.pathname === PREFIX) return Response.redirect(`${url.origin}${PREFIX}/${url.search}`, 308);

  const upstreamUrl = UPSTREAM + url.pathname.slice(PREFIX.length) + url.search;
  const upstream = await fetch(upstreamUrl, {
    method: request.method,
    headers: forwardedHeaders(request.headers),
    redirect: 'manual',
  });

  const response = new Response(upstream.body, upstream);
  const location = response.headers.get('location');
  if (location) {
    let target;
    try {
      target = new URL(location, upstreamUrl);
    } catch {
      await response.body?.cancel().catch(() => {});
      return new Response(null, { status: 502, headers: { 'cache-control': 'no-store' } });
    }
    if (target.origin === UPSTREAM) response.headers.set('location', PREFIX + target.pathname + target.search + target.hash);
  }

  if (!(response.headers.get('content-type') || '').includes('text/html')) return response;
  return new HTMLRewriter()
    .on('[href]', new PrefixAttribute('href'))
    .on('[src]', new PrefixAttribute('src'))
    .on('[srcset]', new PrefixAttribute('srcset'))
    .transform(response);
}
