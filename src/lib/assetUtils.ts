export type Bigish = string | number | bigint | { toString(): string };

export const ZEPH_ATOMIC_DECIMALS = 12;

export function atomicToDecimal(
  atomic: Bigish,
  decimals: number = ZEPH_ATOMIC_DECIMALS,
  trimTrailing = true,
): string {
  let s = String((atomic as any)?.toString ? (atomic as any).toString() : atomic);
  if (!s) return '0';
  const neg = s.startsWith('-');
  if (neg) s = s.slice(1);
  if (!/^\d+$/.test(s)) throw new Error('Invalid atomic amount');
  if (s.length <= decimals) s = s.padStart(decimals + 1, '0');
  const intPart = s.slice(0, s.length - decimals);
  const fracPart = s.slice(s.length - decimals);
  let out = intPart + (decimals > 0 ? `.${fracPart}` : '');
  if (trimTrailing && out.includes('.')) {
    out = out.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
    if (out.endsWith('.')) out = out.slice(0, -1);
  }
  if (out === '') out = '0';
  return neg ? `-${out}` : out;
}

export function decimalToAtomic(decimal: Bigish, decimals: number = ZEPH_ATOMIC_DECIMALS): string {
  let s = String((decimal as any)?.toString ? (decimal as any).toString() : decimal).trim();
  if (!s) return '0';
  const neg = s.startsWith('-');
  if (neg) s = s.slice(1);
  if (!/^\d*(?:\.\d*)?$/.test(s)) throw new Error('Invalid decimal amount');
  let [ip, fp = ''] = s.split('.');
  ip = ip || '0';
  fp = (fp + '0'.repeat(decimals)).slice(0, decimals);
  ip = ip.replace(/^0+(?=\d)/, '');
  let out = (ip + fp).replace(/^0+(?=\d)/, '');
  if (out === '') out = '0';
  return neg ? `-${out}` : out;
}

export const ASSET_LABELS: Record<string, string> = {
  ZEPH: 'ZEPH (unaudited)',
  ZEPHRSV: 'ZRS (unaudited)',
  ZEPHUSD: 'ZRS (unaudited)',
  ZPH: 'ZEPH',
  ZRS: 'ZRS',
  ZSD: 'ZSD',
  ZYIELD: 'ZYS (unaudited)',
  ZYS: 'ZYS',
};

export function assetLabel(asset: string): string {
  return ASSET_LABELS[asset] || asset;
}
