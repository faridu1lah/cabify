/** Domain records contain hostnames only; never URLs, paths or ports. */
export function normalizeHostname(value: string): string | null {
  const hostname = value.trim().toLowerCase().replace(/\.$/, '');
  if (hostname.length > 253 || !hostname.includes('.') || !hostname.split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) return null;
  if (/^[\d.]+$/.test(hostname)) return null;
  return hostname;
}
export function isLocalDomain(hostname: string) { return hostname.endsWith('.localhost'); }
export function platformHosts() {
  return ['localhost', '127.0.0.1', '[::1]', ...(process.env.PLATFORM_HOSTNAMES ?? '').split(',').map(host => host.trim().toLowerCase()).filter(Boolean)];
}
