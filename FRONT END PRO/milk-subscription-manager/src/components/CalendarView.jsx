import { useState } from 'react';
import { fromISO, isScheduled, isSkipped, toISO, todayISO } from '../utils/schedule.js';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarView({ subscription }) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leading = new Date(year, month, 1).getDay();
  const today = todayISO();

  const shift = (delta) => setCursor(new Date(year, month + delta, 1));
  const monthName = cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  const cells = [];
  for (let i = 0; i < leading; i += 1) cells.push(<li key={`pad-${i}`} className="day day-pad" aria-hidden="true" />);

  for (let day = 1; day <= daysInMonth; day += 1) {
    const iso = toISO(new Date(year, month, day));
    const scheduled = isScheduled(subscription, iso);
    const skipped = scheduled && isSkipped(subscription, iso);
    const state = skipped ? 'skipped' : scheduled ? 'delivery' : 'none';
    const readable = fromISO(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' });
    const label = { skipped: 'delivery skipped', delivery: 'delivery scheduled', none: 'no delivery' }[state];

    cells.push(
      <li
        key={iso}
        className={`day day-${state} ${iso === today ? 'day-today' : ''}`}
        aria-label={`${readable}, ${label}${iso === today ? ', today' : ''}`}
      >
        <span aria-hidden="true">{day}</span>
      </li>
    );
  }

  return (
    <section className="panel" aria-labelledby="calendar-heading">
      <div className="calendar-head">
        <div>
          <h2 id="calendar-heading">Delivery calendar</h2>
          <p className="muted">
            {subscription.product} · {subscription.quantity} L
          </p>
        </div>
        <div className="calendar-nav">
          <button type="button" className="btn" onClick={() => shift(-1)} aria-label="Previous month">
            ‹
          </button>
          <span className="calendar-month" aria-live="polite">
            {monthName}
          </span>
          <button type="button" className="btn" onClick={() => shift(1)} aria-label="Next month">
            ›
          </button>
        </div>
      </div>

      <ul className="weekdays" aria-hidden="true">
        {WEEKDAYS.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      <ul className="days">{cells}</ul>

      <ul className="legend">
        <li>
          <span className="swatch swatch-delivery" /> Scheduled
        </li>
        <li>
          <span className="swatch swatch-skipped" /> Skipped (paused)
        </li>
      </ul>
    </section>
  );
}
