export type DisplayScale = number | 'fit';

export function parseDisplayScale(value: string): DisplayScale {
  if (value === 'fit') return 'fit';
  const n = Number(value);
  if (Number.isFinite(n) && n > 0) return n;
  return 'fit';
}

export function resolveDisplayScale(
  scale: DisplayScale,
  viewportW: number,
  viewportH: number,
  artboardW: number,
  artboardH: number,
  padding = 16,
): number {
  if (scale !== 'fit') {
    return typeof scale === 'number' ? scale : Number(scale) || 1;
  }
  const maxW = Math.max(64, viewportW - padding);
  const maxH = Math.max(64, viewportH - padding);
  if (artboardW < 1 || artboardH < 1) return 1;
  return Math.min(maxW / artboardW, maxH / artboardH);
}

export function formatScaleHint(scale: DisplayScale, effective: number): string {
  if (scale === 'fit') {
    return `Fit (${Math.round(effective * 100)}%)`;
  }
  return `${Math.round(effective * 100)}%`;
}
