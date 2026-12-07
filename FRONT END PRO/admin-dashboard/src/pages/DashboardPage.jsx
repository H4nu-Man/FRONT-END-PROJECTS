import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { Loading, ErrorState } from '../components/States.jsx';
import useFetch from '../hooks/useFetch.js';
import { loadAll } from '../services/index.js';
import { rupees } from '../components/format.js';

const LOW_STOCK_LIMIT = 15;

export default function DashboardPage() {
  const { data, loading, error, reload } = useFetch(loadAll);

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const { products, orders, customers } = data;
  const pending = orders.filter((o) => o.status === 'Pending').length;
  const revenue = orders
    .filter((o) => o.status === 'Delivered')
    .reduce((sum, o) => sum + o.total, 0);
  const lowStock = products.filter((p) => p.stock <= LOW_STOCK_LIMIT);
  const recent = orders.slice(0, 5);

  const stats = [
    { label: 'Pending orders', value: pending, to: '/orders' },
    { label: 'Delivered revenue', value: rupees(revenue), to: '/orders' },
    { label: 'Products', value: products.length, to: '/products' },
    { label: 'Customers', value: customers.length, to: '/customers' },
  ];

  return (
    <>
      <PageHeader title="Overview" subtitle="What needs attention today." />

      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-stone-200 py-5 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label}>
            <dt className="text-sm text-stone-600">{s.label}</dt>
            <dd className="mt-1 text-2xl font-bold">
              <Link to={s.to} className="hover:underline">
                {s.value}
              </Link>
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="recent-heading">
          <h2 id="recent-heading" className="mb-3 text-lg font-semibold">
            Latest orders
          </h2>
          <ul className="divide-y divide-stone-200 rounded-md border border-stone-200 bg-white">
            {recent.map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-3 p-3 text-sm">
                <span>
                  <span className="font-medium">{o.customerName}</span>
                  <span className="block text-stone-600">
                    {o.quantity} × {o.productName}
                  </span>
                </span>
                <StatusBadge status={o.status} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="stock-heading">
          <h2 id="stock-heading" className="mb-3 text-lg font-semibold">
            Running low
          </h2>
          {lowStock.length === 0 ? (
            <p className="text-sm text-stone-600">Every product has more than {LOW_STOCK_LIMIT} in stock.</p>
          ) : (
            <ul className="divide-y divide-stone-200 rounded-md border border-stone-200 bg-white">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between p-3 text-sm">
                  <span className="font-medium">{p.name}</span>
                  <span className="text-red-700">{p.stock} left</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
