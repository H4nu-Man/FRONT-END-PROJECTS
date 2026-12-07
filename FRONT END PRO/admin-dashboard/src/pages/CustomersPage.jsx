import { useCallback, useMemo, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Modal from '../components/Modal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Field from '../components/Field.jsx';
import { Loading, ErrorState, EmptyState } from '../components/States.jsx';
import useFetch from '../hooks/useFetch.js';
import { customerService } from '../services/index.js';

const EMPTY = { name: '', phone: '', city: '' };

function validate(f) {
  const e = {};
  if (!f.name.trim()) e.name = 'Enter the customer’s name.';
  if (!/^\d{10}$/.test(f.phone.trim())) e.phone = 'Enter a 10-digit phone number.';
  if (!f.city.trim()) e.city = 'Enter a city.';
  return e;
}

function CustomerForm({ initial, onSave, onClose }) {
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
      await onSave({ name: form.name.trim(), phone: form.phone.trim(), city: form.city.trim() });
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
      <Field id="phone" label="Phone" error={errors.phone}>
        <input inputMode="numeric" maxLength={10} {...props('phone')} />
      </Field>
      <Field id="city" label="City" error={errors.city}>
        <input {...props('city')} />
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
          {saving ? 'Saving…' : 'Save customer'}
        </button>
      </div>
    </form>
  );
}

export default function CustomersPage() {
  const fetcher = useCallback(() => customerService.list(), []);
  const { data: customers, setData, loading, error, reload } = useFetch(fetcher);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const visible = useMemo(() => {
    if (!customers) return [];
    const q = query.trim().toLowerCase();
    return customers.filter((c) => c.name.toLowerCase().includes(q) || c.phone.includes(q));
  }, [customers, query]);

  const save = async (values) => {
    if (editing === 'new') {
      const created = await customerService.create(values);
      setData([...customers, created]);
    } else {
      const updated = await customerService.update(editing.id, { ...values, id: editing.id });
      setData(customers.map((c) => (c.id === updated.id ? updated : c)));
    }
  };

  const remove = async () => {
    await customerService.remove(deleting.id);
    setData(customers.filter((c) => c.id !== deleting.id));
  };

  return (
    <>
      <PageHeader
        title="Customers"
        subtitle="People who order from you."
        action={
          <button type="button" className="btn-primary" onClick={() => setEditing('new')}>
            Add customer
          </button>
        }
      />

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {customers && (
        <>
          <input
            type="search"
            aria-label="Search customers"
            placeholder="Search by name or phone"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input mb-4 max-w-xs"
          />
          {visible.length === 0 ? (
            <EmptyState
              title={customers.length === 0 ? 'No customers yet' : 'No customers match your search'}
              hint={customers.length === 0 ? 'Add a customer to record their orders.' : 'Check the spelling or try a phone number.'}
            />
          ) : (
            <div className="overflow-x-auto rounded-md border border-stone-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 bg-stone-50 text-stone-600">
                  <tr>
                    <th className="p-3 font-medium">Name</th>
                    <th className="p-3 font-medium">Phone</th>
                    <th className="p-3 font-medium">City</th>
                    <th className="p-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {visible.map((c) => (
                    <tr key={c.id}>
                      <td className="p-3 font-medium">{c.name}</td>
                      <td className="p-3">{c.phone}</td>
                      <td className="p-3">{c.city}</td>
                      <td className="p-3 text-right">
                        <button type="button" className="btn-secondary mr-2" onClick={() => setEditing(c)}>
                          Edit
                        </button>
                        <button type="button" className="btn-secondary" onClick={() => setDeleting(c)}>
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
        <Modal title={editing === 'new' ? 'Add customer' : 'Edit customer'} onClose={() => setEditing(null)}>
          <CustomerForm initial={editing === 'new' ? EMPTY : editing} onSave={save} onClose={() => setEditing(null)} />
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete customer"
          message={`Delete ${deleting.name}? Their past orders stay in the list, but you can't undo this.`}
          confirmLabel="Delete customer"
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
