import { useMemo, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Modal from '../components/Modal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Field from '../components/Field.jsx';
import { ORDER_STATUSES } from '../components/StatusBadge.jsx';
import { Loading, ErrorState, EmptyState } from '../components/States.jsx';
import useFetch from '../hooks/useFetch.js';
import { loadAll, orderService } from '../services/index.js';
import { rupees } from '../components/format.js';

function NewOrderForm({ products, customers, onSave, onClose }) {
  const [form, setForm] = useState({ customerId: '', productId: '', quantity: '1' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.customerId) found.customerId = 'Choose a customer.';
    if (!form.productId) found.productId = 'Choose a product.';
    const qty = Number(form.quantity);
    if (!Number.isInteger(qty) || qty < 1) found.quantity = 'Enter a whole number, 1 or more.';
    setErrors(found);
    if (Object.keys(found).length) return;

    const customer = customers.find((c) => c.id === Number(form.customerId));
    const product = products.find((p) => p.id === Number(form.productId));
    setSaving(true);
    setApiError('');
    try {
      await onSave({
        customerId: customer.id,
        customerName: customer.name,
        productId: product.id,
        productName: product.name,
        quantity: qty,
        total: product.price * qty,
        status: 'Pending',
        date: new Date().toISOString().slice(0, 10),
      });
      onClose();
    } catch (err) {
      setApiError(err.message);
      setSaving(false);
    }
  };

  const props = (name) => ({
    id: name,
    name,
    value: form[name],
    onChange: change,
    className: 'input',
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  return (
    <form onSubmit={submit} noValidate>
      <Field id="customerId" label="Customer" error={errors.customerId}>
        <select {...props('customerId')}>
          <option value="">Choose a customer</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <Field id="productId" label="Product" error={errors.productId}>
        <select {...props('productId')}>
          <option value="">Choose a product</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.unit}) – {rupees(p.price)}
            </option>
          ))}
        </select>
      </Field>
      <Field id="quantity" label="Quantity" error={errors.quantity}>
        <input type="number" min="1" step="1" {...props('quantity')} />
      </Field>
      {apiError && (
        <p role="alert" className="mb-3 text-sm text-red-700">
          {apiError}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Create order'}
        </button>
      </div>
    </form>
  );
}

export default function OrdersPage() {
  const { data, setData, loading, error, reload } = useFetch(loadAll);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [rowError, setRowError] = useState('');

  const visible = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    return data.orders.filter(
      (o) =>
        (status === 'All' || o.status === status) &&
        (o.customerName.toLowerCase().includes(q) ||
          o.productName.toLowerCase().includes(q) ||
          String(o.id) === q.replace('#', ''))
    );
  }, [data, query, status]);

  const changeStatus = async (order, next) => {
    setUpdatingId(order.id);
    setRowError('');
    try {
      const updated = await orderService.updateStatus(order.id, next);
      setData({ ...data, orders: data.orders.map((o) => (o.id === updated.id ? updated : o)) });
    } catch (err) {
      setRowError(`Could not update order #${order.id}. ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const create = async (order) => {
    const created = await orderService.create(order);
    setData({ ...data, orders: [created, ...data.orders] });
  };

  const remove = async () => {
    await orderService.remove(deleting.id);
    setData({ ...data, orders: data.orders.filter((o) => o.id !== deleting.id) });
  };

  return (
    <>
      <PageHeader
        title="Orders"
        subtitle="Search, filter and update where each order stands."
        action={
          <button type="button" className="btn-primary" onClick={() => setCreating(true)} disabled={!data}>
            New order
          </button>
        }
      />

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {data && (
        <>
          <div className="mb-4 flex flex-wrap gap-3">
            <input
              type="search"
              aria-label="Search orders"
              placeholder="Search customer, product or order number"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input max-w-sm"
            />
            <select
              aria-label="Filter by status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="input max-w-[12rem]"
            >
              <option>All</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>

          {rowError && (
            <p role="alert" className="mb-3 rounded-md bg-red-50 p-3 text-sm text-red-800">
              {rowError}
            </p>
          )}

          {visible.length === 0 ? (
            <EmptyState
              title={data.orders.length === 0 ? 'No orders yet' : 'No orders match your filters'}
              hint={data.orders.length === 0 ? 'Create an order to see it here.' : 'Clear the search or choose All statuses.'}
            />
          ) : (
            <div className="overflow-x-auto rounded-md border border-stone-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 bg-stone-50 text-stone-600">
                  <tr>
                    <th className="p-3 font-medium">Order</th>
                    <th className="p-3 font-medium">Customer</th>
                    <th className="p-3 font-medium">Items</th>
                    <th className="p-3 font-medium">Total</th>
                    <th className="p-3 font-medium">Date</th>
                    <th className="p-3 font-medium">Status</th>
                    <th className="p-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {visible.map((o) => (
                    <tr key={o.id}>
                      <td className="p-3">#{o.id}</td>
                      <td className="p-3 font-medium">{o.customerName}</td>
                      <td className="p-3">
                        {o.quantity} × {o.productName}
                      </td>
                      <td className="p-3">{rupees(o.total)}</td>
                      <td className="p-3">{o.date}</td>
                      <td className="p-3">
                        <select
                          aria-label={`Status for order ${o.id}`}
                          value={o.status}
                          disabled={updatingId === o.id}
                          onChange={(e) => changeStatus(o, e.target.value)}
                          className="input w-auto"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3 text-right">
                        <button type="button" className="btn-secondary" onClick={() => setDeleting(o)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {creating && (
        <Modal title="New order" onClose={() => setCreating(false)}>
          <NewOrderForm
            products={data.products}
            customers={data.customers}
            onSave={create}
            onClose={() => setCreating(false)}
          />
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete order"
          message={`Delete order #${deleting.id} for ${deleting.customerName}? You can't undo this.`}
          confirmLabel="Delete order"
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
