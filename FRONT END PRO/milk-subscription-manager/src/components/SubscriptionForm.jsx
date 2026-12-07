import { useState } from 'react';
import { useSubscriptions } from '../context/SubscriptionContext.jsx';
import { PLANS, PRODUCTS } from '../utils/catalog.js';
import { addDays, todayISO } from '../utils/schedule.js';

const initialForm = () => ({
  product: PRODUCTS[0].name,
  plan: 'daily',
  quantity: '1',
  address: '',
  startDate: addDays(todayISO(), 1),
});

function validate(f) {
  const errors = {};
  const qty = Number(f.quantity);
  if (!Number.isInteger(qty) || qty < 1 || qty > 10) errors.quantity = 'Enter a whole number from 1 to 10 litres.';
  if (f.address.trim().length < 10) errors.address = 'Enter the full delivery address (at least 10 characters).';
  if (!f.startDate) errors.startDate = 'Choose a start date.';
  else if (f.startDate < todayISO()) errors.startDate = 'Start date can’t be in the past.';
  return errors;
}

export default function SubscriptionForm({ onCreated }) {
  const { addSubscription } = useSubscriptions();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const id = addSubscription({
      product: form.product,
      plan: form.plan,
      quantity: Number(form.quantity),
      address: form.address.trim(),
      startDate: form.startDate,
    });
    onCreated?.(id);
    setForm(initialForm());
  };

  const describe = (name) => (errors[name] ? `${name}-error` : undefined);

  return (
    <form className="panel" onSubmit={submit} noValidate aria-labelledby="form-heading">
      <h2 id="form-heading">Start a subscription</h2>

      <div className="field">
        <label htmlFor="product">Milk</label>
        <select id="product" name="product" value={form.product} onChange={change}>
          {PRODUCTS.map((p) => (
            <option key={p.name} value={p.name}>
              {p.name} – ₹{p.pricePerLitre}/L
            </option>
          ))}
        </select>
      </div>

      <fieldset className="field">
        <legend>How often</legend>
        <div className="plan-options">
          {PLANS.map((p) => (
            <label key={p.id} className={`plan ${form.plan === p.id ? 'plan-selected' : ''}`}>
              <input type="radio" name="plan" value={p.id} checked={form.plan === p.id} onChange={change} />
              <span className="plan-label">{p.label}</span>
              <span className="plan-hint">{p.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="row">
        <div className="field">
          <label htmlFor="quantity">Litres per delivery</label>
          <input
            id="quantity"
            name="quantity"
            type="number"
            min="1"
            max="10"
            step="1"
            value={form.quantity}
            onChange={change}
            aria-invalid={Boolean(errors.quantity)}
            aria-describedby={describe('quantity')}
          />
          {errors.quantity && (
            <p id="quantity-error" className="error">
              {errors.quantity}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="startDate">First delivery</label>
          <input
            id="startDate"
            name="startDate"
            type="date"
            min={todayISO()}
            value={form.startDate}
            onChange={change}
            aria-invalid={Boolean(errors.startDate)}
            aria-describedby={describe('startDate')}
          />
          {errors.startDate && (
            <p id="startDate-error" className="error">
              {errors.startDate}
            </p>
          )}
        </div>
      </div>

      <div className="field">
        <label htmlFor="address">Delivery address</label>
        <textarea
          id="address"
          name="address"
          rows="3"
          value={form.address}
          onChange={change}
          aria-invalid={Boolean(errors.address)}
          aria-describedby={describe('address')}
        />
        {errors.address && (
          <p id="address-error" className="error">
            {errors.address}
          </p>
        )}
      </div>

      <button type="submit" className="btn btn-primary btn-block">
        Start subscription
      </button>
    </form>
  );
}
