import { NavLink, Outlet } from 'react-router-dom';

const links = [
  { to: '/', label: 'Overview', end: true },
  { to: '/products', label: 'Products' },
  { to: '/orders', label: 'Orders' },
  { to: '/customers', label: 'Customers' },
];

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-brand-600 text-white' : 'text-stone-700 hover:bg-brand-50'
  }`;

export default function Layout() {
  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-stone-200 bg-white md:min-h-screen md:w-56 md:border-b-0 md:border-r">
        <div className="px-4 py-4 text-lg font-bold text-brand-700">K Fresh Admin</div>
        <nav aria-label="Main" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
