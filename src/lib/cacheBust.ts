// EdgeOne holds compressed HTML variants far longer than the origin TTL, and
// 522s on cold asset misses. Internal links carry an explicit build version so
// every page reached from a fresh page also hits a fresh edge object.
export const CACHE_BUST_VERSION = '20261229b';

export function bust(path: string): string {
  const hashAt = path.indexOf('#');
  const hash = hashAt >= 0 ? path.slice(hashAt) : '';
  const base = hashAt >= 0 ? path.slice(0, hashAt) : path;
  return `${base}${base.includes('?') ? '&' : '?'}v=${CACHE_BUST_VERSION}${hash}`;
}