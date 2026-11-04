const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});
const compact = new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 });

/** 1240000 -> "Rp 1.240.000" */
export const formatIDR = (n) => rupiah.format(Math.round(n || 0));

/** 1240000 -> "1,2 jt" (short labels for charts) */
export const formatCompact = (n) => compact.format(n || 0);

/** 1240000 -> "1.240.000" (no currency symbol, for inputs) */
export const formatDigits = (n) => (n ? Number(n).toLocaleString('id-ID') : '');
