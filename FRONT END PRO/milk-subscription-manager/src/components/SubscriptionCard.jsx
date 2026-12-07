import { useState } from 'react';
import { useSubscriptions } from '../context/SubscriptionContext.jsx';
import { planLabel, priceOf } from '../utils/catalog.js';
import { formatDate, nextDelivery } from '../utils/schedule.js';
import ConfirmModal from './ConfirmModal.jsx';

const STATUS_TEXT = { active: 'Active', paused: 'Paused', cancelled: 'Cancelled' };

export default function SubscriptionCard({ subscription: s, selected, onSelect }) {
  const { pauseSubscription, resumeSubscription, cancelSubscription, removeSubscription } = useSubscriptions();
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const next = nextDelivery(s);
  const perDelivery = priceOf(s.product) * s.quantity;

  let nextText = '—';
  if (s.status === 'cancelled') nextText = 'No more deliveries';
  else if (s.status === 'paused') nextText = 'Paused until you resume';
  else if (next) nextText = formatDate(next);

  return (
    <article className={`panel card ${selected ? 'card-selected' : ''}`} aria-label={`${s.product} subscription`}>
      <header className="card-head">
        <div>
          <h3>{s.product}</h3>
          <p className="muted">
            {s.quantity} L · {planLabel(s.plan)}
          </p>
        </div>
        <span className={`badge badge-${s.status}`}>{STATUS_TEXT[s.status]}</span>
      </header>

      <dl className="details">
        <div>
          <dt>Next delivery</dt>
          <dd>{nextText}</dd>
        </div>
        <div>
          <dt>Per delivery</dt>
          <dd>₹{perDelivery}</dd>
        </div>
        <div className="wide">
          <dt>Address</dt>
          <dd>{s.address}</dd>
        </div>
      </dl>

      <div className="card-actions">
        <button type="button" className="btn" onClick={onSelect} aria-pressed={selected}>
          {selected ? 'Showing calendar' : 'Show calendar'}
        </button>
        {s.status === 'active' && (
          <button type="button" className="btn" onClick={() => pauseSubscription(s.id)}>
            Pause
          </button>
        )}
        {s.status === 'paused' && (
          <button type="button" className="btn btn-primary" onClick={() => resumeSubscription(s.id)}>
            Resume
          </button>
        )}
        {s.status !== 'cancelled' && (
          <button type="button" className="btn btn-quiet" onClick={() => setConfirmingCancel(true)}>
            Cancel subscription
          </button>
        )}
        {s.status === 'cancelled' && (
          <button type="button" className="btn btn-quiet" onClick={() => removeSubscription(s.id)}>
            Remove from list
          </button>
        )}
      </div>

      {confirmingCancel && (
        <ConfirmModal
          title="Cancel this subscription?"
          message={`Deliveries of ${s.product} stop from today. Past deliveries stay in the calendar.`}
          confirmLabel="Cancel subscription"
          cancelLabel="Keep subscription"
          onConfirm={() => cancelSubscription(s.id)}
          onClose={() => setConfirmingCancel(false)}
        />
      )}
    </article>
  );
}
