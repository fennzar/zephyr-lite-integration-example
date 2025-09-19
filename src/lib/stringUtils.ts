export function shortHash(hash: string, n = 8) {
  if (!hash) return '';
  return hash.length <= n * 2 ? hash : `${hash.slice(0, n)}…${hash.slice(-n)}`;
}
