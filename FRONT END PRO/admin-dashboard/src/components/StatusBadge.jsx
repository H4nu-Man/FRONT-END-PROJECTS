const styles = {
  Pending: 'bg-amber-100 text-amber-900',
  Packed: 'bg-sky-100 text-sky-900',
  'Out for delivery': 'bg-indigo-100 text-indigo-900',
  Delivered: 'bg-brand-100 text-brand-700',
  Cancelled: 'bg-stone-200 text-stone-700',
};

export const ORDER_STATUSES = Object.keys(styles);

export default function StatusBadge({ status }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status] || ''}`}>
      {status}
    </span>
  );
}
