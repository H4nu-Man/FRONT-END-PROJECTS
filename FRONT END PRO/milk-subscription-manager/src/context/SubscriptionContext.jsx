import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { todayISO } from '../utils/schedule.js';

const STORAGE_KEY = 'milk-subscriptions-v1';

function reducer(state, action) {
  switch (action.type) {
    case 'ADD':
      return [...state, action.subscription];

    case 'PAUSE':
      return state.map((s) =>
        s.id === action.id && s.status === 'active'
          ? { ...s, status: 'paused', pauses: [...s.pauses, { from: action.date, to: null }] }
          : s
      );

    case 'RESUME':
      return state.map((s) =>
        s.id === action.id && s.status === 'paused'
          ? {
              ...s,
              status: 'active',
              pauses: s.pauses.map((p) => (p.to === null ? { ...p, to: action.date } : p)),
            }
          : s
      );

    case 'CANCEL':
      return state.map((s) =>
        s.id === action.id && s.status !== 'cancelled'
          ? {
              ...s,
              status: 'cancelled',
              cancelledOn: action.date,
              pauses: s.pauses.map((p) => (p.to === null ? { ...p, to: action.date } : p)),
            }
          : s
      );

    case 'REMOVE':
      return state.filter((s) => s.id !== action.id);

    default:
      return state;
  }
}

// Read saved subscriptions; fall back to an empty list if storage is blocked or corrupted.
function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const SubscriptionContext = createContext(null);

export function SubscriptionProvider({ children }) {
  const [subscriptions, dispatch] = useReducer(reducer, [], loadInitialState);

  // Persist every change so subscriptions survive page reloads.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(subscriptions));
    } catch {
      // Storage full or unavailable: the app keeps working for this session.
    }
  }, [subscriptions]);

  const value = useMemo(
    () => ({
      subscriptions,
      addSubscription: (data) => {
        const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
        dispatch({
          type: 'ADD',
          subscription: { ...data, id, status: 'active', pauses: [], cancelledOn: null },
        });
        return id;
      },
      pauseSubscription: (id) => dispatch({ type: 'PAUSE', id, date: todayISO() }),
      resumeSubscription: (id) => dispatch({ type: 'RESUME', id, date: todayISO() }),
      cancelSubscription: (id) => dispatch({ type: 'CANCEL', id, date: todayISO() }),
      removeSubscription: (id) => dispatch({ type: 'REMOVE', id }),
    }),
    [subscriptions]
  );

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
}

export function useSubscriptions() {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) throw new Error('useSubscriptions must be used inside <SubscriptionProvider>');
  return ctx;
}
