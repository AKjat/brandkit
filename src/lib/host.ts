import { slugProblem } from './slug';

/**
 * Work out which brand a request's Host header points at, if any.
 * `kettle-crumb.localhost:3000` and `kettle-crumb.example.com` (with ROOT_DOMAIN=example.com)
 * both give "kettle-crumb". The bare root, `www.` and unrelated hosts give null.
 */
export function brandSlugFromHost(
  host: string | null | undefined,
  rootDomain?: string,
): string | null {
  if (!host) return null;
  const hostname = host.trim().toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '');
  const roots = ['localhost'];
  const root = rootDomain
    ?.trim()
    .toLowerCase()
    .replace(/^\.+|\.+$/g, '');
  if (root) roots.push(root);

  for (const r of roots) {
    if (!hostname.endsWith(`.${r}`)) continue;
    const sub = hostname.slice(0, -(r.length + 1));
    if (!sub || sub.includes('.') || sub === 'www') return null;
    return slugProblem(sub) === null ? sub : null;
  }
  return null;
}
