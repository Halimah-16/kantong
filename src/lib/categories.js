export const CATEGORIES = [
  { id: 'Food', color: '#F29F05' },
  { id: 'Transport', color: '#2F80ED' },
  { id: 'Education', color: '#7B5CD6' },
  { id: 'Housing', color: '#0F9D8A' },
  { id: 'Entertainment', color: '#E4569B' },
  { id: 'Health', color: '#3FB950' },
  { id: 'Shopping', color: '#A0522D' },
  { id: 'Other', color: '#6C7A89' },
];

export const categoryColor = (id) => CATEGORIES.find((c) => c.id === id)?.color ?? '#6C7A89';
