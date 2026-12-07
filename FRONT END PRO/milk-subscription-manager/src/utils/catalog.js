export const PRODUCTS = [
  { name: 'Fresh cow milk', pricePerLitre: 62 },
  { name: 'Buffalo milk', pricePerLitre: 74 },
  { name: 'A2 desi cow milk', pricePerLitre: 95 },
];

export const PLANS = [
  { id: 'daily', label: 'Daily', hint: 'Every morning' },
  { id: 'alternate', label: 'Alternate days', hint: 'Every second day' },
  { id: 'weekly', label: 'Weekly', hint: 'Once a week' },
];

export const planLabel = (id) => PLANS.find((p) => p.id === id)?.label ?? id;
export const priceOf = (productName) =>
  PRODUCTS.find((p) => p.name === productName)?.pricePerLitre ?? 0;
