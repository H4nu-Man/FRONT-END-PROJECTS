import { useCallback, useMemo, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Modal from '../components/Modal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Field from '../components/Field.jsx';
import { Loading, ErrorState, EmptyState } from '../components/States.jsx';
import useFetch from '../hooks/useFetch.js';
import { productService } from '../services/index.js';
import { rupees } from '../components/format.js';

const CATEGORIES = ['Dairy', 'Cold-pressed oil'];
const EMPTY = { name: '', category: CATEGORIES[0], price: '', unit: '', stock: '' };

function validate(f) {
  const e = {};
  if (!f.name.trim()) e.name = 'Enter a product name.';
  if (f.price === '' || Number(f.price) <= 0) e.price = 'Enter a price above 0.';
  if (!f.unit.trim()) e.unit = 'Enter a unit, like 1 L or 500 g.';
  if (f.stock === '' || !Number.isInteger(Number(f.stock)) || Number(f.stock) < 0)
    e.stock = 'Enter stock as a whole number, 0 or more.';
  return e;
}

function ProductForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    setApiError('');
    try {
      await onSave({
        ...form,
        name: form.name.trim(),
        unit: form.unit.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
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
      <Field id="name" label="Name" error={errors.name}>
        <input {...props('name')} />
      </Field>
      <Field id="category" label="Category">
        <select {...props('category')}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field id="price" label="Price (₹)" error={errors.price}>
          <input type="number" min="0" step="0.01" {...props('price')} />
        </Field>
        <Field id="unit" label="Unit" error={errors.unit}>
          <input {...props('unit')} />
        </Field>
      </div>
      <Field id="stock" label="Stock" error={errors.stock}>
        <input type="number" min="0" step="1" {...props('stock')} />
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
          {saving ? 'Saving…' : 'Save product'}
        </button>
      </div>
    </form>
  );
}

export default function ProductsPage() {
  const fetcher = useCallback(() => productService.list(), []);
  const { data: products, setData, loading, error, reload } = useFetch(fetcher);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [editing, setEditing] = useState(null); // null | 'new' | product
  const [deleting, setDeleting] = useState(null);

  const visible = useMemo(() => {
    if (!products) return [];
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(query.trim().toLowerCase()) &&
        (category === 'All' || p.category === category)
    );
  }, [products, query, category]);

  const save = async (values) => {
    if (editing === 'new') {
      const created = await productService.create(values);
      setData([...products, created]);
    } else {
      const updated = await productService.update(editing.id, { ...values, id: editing.id });
      setData(products.map((p) => (p.id === updated.id ? updated : p)));
    }
  };

  const remove = async () => {
    await productService.remove(deleting.id);
    setData(products.filter((p) => p.id !== deleting.id));
  };

  return (
    <>
      <PageHeader
        title="Products"
        subtitle="Dairy and cold-pressed oils you sell."
        action={
          <button type="button" className="btn-primary" onClick={() => setEditing('new')}>
            Add product
          </button>
        }
      />

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {products && (
        <>
          <div className="mb-4 flex flex-wrap gap-3">
            <input
              type="search"
              aria-label="Search products"
              placeholder="Search by name"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input max-w-xs"
            />
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input max-w-[11rem]"
            >
              <option>All</option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          {visible.length === 0 ? (
            <EmptyState
              title={products.length === 0 ? 'No products yet' : 'No products match your filters'}
              hint={products.length === 0 ? 'Add your first product to start taking orders.' : 'Try a different name or category.'}
            />
          ) : (
            <div className="overflow-x-auto rounded-md border border-stone-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 bg-stone-50 text-stone-600">
                  <tr>
                    <th className="p-3 font-medium">Product</th>
                    <th className="p-3 font-medium">Category</th>
                    <th className="p-3 font-medium">Price</th>
                    <th className="p-3 font-medium">Stock</th>
                    <th className="p-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {visible.map((p) => (
                    <tr key={p.id}>
                      <td className="p-3 font-medium">
                        {p.name} <span className="font-normal text-stone-500">({p.unit})</span>
                      </td>
                      <td className="p-3">{p.category}</td>
                      <td className="p-3">{rupees(p.price)}</td>
                      <td className={`p-3 ${p.stock <= 15 ? 'font-semibold text-red-700' : ''}`}>{p.stock}</td>
                      <td className="p-3 text-right">
                        <button type="button" className="btn-secondary mr-2" onClick={() => setEditing(p)}>
                          Edit
                        </button>
                        <button type="button" className="btn-secondary" onClick={() => setDeleting(p)}>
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

      {editing && (
        <Modal title={editing === 'new' ? 'Add product' : 'Edit product'} onClose={() => setEditing(null)}>
          <ProductForm
            initial={editing === 'new' ? EMPTY : { ...editing, price: String(editing.price), stock: String(editing.stock) }}
            onSave={save}
            onClose={() => setEditing(null)}
          />
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete product"
          message={`Delete ${deleting.name}? Existing orders keep its name, but you can't undo this.`}
          confirmLabel="Delete product"
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
