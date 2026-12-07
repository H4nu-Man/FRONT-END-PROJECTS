import { useState } from 'react';
import { useSubscriptions } from './context/SubscriptionContext.jsx';
import SubscriptionForm from './components/SubscriptionForm.jsx';
import SubscriptionCard from './components/SubscriptionCard.jsx';
import CalendarView from './components/CalendarView.jsx';

export default function App() {
  const { subscriptions } = useSubscriptions();
  const [selectedId, setSelectedId] = useState(null);

  // Fall back to the first subscription if nothing is selected or the selected one was removed.
  const selected = subscriptions.find((s) => s.id === selectedId) ?? subscriptions[0];

  return (
    <div className="app">
      <header className="app-header">
        <h1>Milk Subscription Manager</h1>
        <p className="muted">Choose a plan, then pause, resume or cancel whenever you need.</p>
      </header>

      <main className="layout">
        <div className="column">
          <SubscriptionForm onCreated={setSelectedId} />
        </div>

        <div className="column">
          <section aria-labelledby="subs-heading">
            <h2 id="subs-heading">Your subscriptions</h2>
            {subscriptions.length === 0 ? (
              <div className="panel empty">
                <p className="empty-title">No subscriptions yet</p>
                <p className="muted">Fill in the form to start your first delivery plan.</p>
              </div>
            ) : (
              <div className="stack">
                {subscriptions.map((s) => (
                  <SubscriptionCard
                    key={s.id}
                    subscription={s}
                    selected={selected?.id === s.id}
                    onSelect={() => setSelectedId(s.id)}
                  />
                ))}
              </div>
            )}
          </section>

          {selected && <CalendarView key={selected.id} subscription={selected} />}
        </div>
      </main>
    </div>
  );
}
