import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

// One navigation bar for the whole portal. App renders it above the routed page,
// so it stays mounted while the user clicks around. Each page used to wrap itself
// in <Layout> to get this bar, which meant it vanished on pages that did not wrap
// and re-mounted (with an empty role) on every navigation to the ones that did.
// Tailwind only generates class names it can see as full strings, so every colour
// below is spelled out instead of being built with a template literal.
const ITEMS = {
  clients: { to: '/monitor-clients', label: 'Clients', tone: 'bg-blue-600 hover:bg-blue-700', dot: 'border-blue-600' },
  plan: { to: '/client-dashboard', label: 'Plan', tone: 'bg-purple-600 hover:bg-purple-700', dot: 'border-purple-600' },
  register: { to: '/clients/new', label: 'Register Client', tone: 'bg-orange-600 hover:bg-orange-700', dot: 'border-orange-600' },
  managers: { to: '/manager-dashboard', label: 'Manager Dashboard', tone: 'bg-purple-600 hover:bg-purple-700', dot: 'border-purple-600' },
  analysis: { to: '/client-job-analysis', label: 'Client Job Analysis', tone: 'bg-teal-600 hover:bg-teal-700', dot: 'border-teal-600' },
  scheduler: { to: '/call-scheduler', label: 'Call Scheduler', tone: 'bg-emerald-600 hover:bg-emerald-700', dot: 'border-emerald-600' },
  extension: { to: '/extension-jobs-report', label: 'Extension Report', tone: 'bg-orange-600 hover:bg-orange-700', dot: 'border-orange-600' },
  performance: { to: '/operators-performance-report', label: 'Operators Performance', tone: 'bg-indigo-600 hover:bg-indigo-700', dot: 'border-indigo-600' },
  performanceReport: { to: '/operators-performance-report', label: 'Operators Performance Report', tone: 'bg-indigo-600 hover:bg-indigo-700', dot: 'border-indigo-600' },
  jobsAdded: { to: '/jobs-added', label: 'Jobs Added', tone: 'bg-rose-600 hover:bg-rose-700', dot: 'border-rose-600' },
  notifications: { to: '/notifications', label: 'Notifications', tone: 'bg-fuchsia-600 hover:bg-fuchsia-700', dot: 'border-fuchsia-600' },
  clientMails: { to: '/client-mails', label: 'Client Mails', tone: 'bg-cyan-600 hover:bg-cyan-700', dot: 'border-cyan-600' },
  onboarding: { to: '/client-onboarding', label: 'Client Onboarding', tone: 'bg-sky-600 hover:bg-sky-700', dot: 'border-sky-600' },
};

/** Which items a user sees. Same rules the old Layout used, keyed off the logged-in user. */
function navItemsFor(user) {
  const role = user?.role;
  const isCsm = role === 'csm' || (Array.isArray(user?.roles) && user.roles.includes('csm'));
  const isTeamLead = role === 'team_lead';
  const isOpsIntern = role === 'operations_intern';

  if (role === 'bda_manager') {
    return ['analysis', 'jobsAdded', 'managers', 'performance', 'register'].map((key) => ITEMS[key]);
  }

  if (isOpsIntern || isTeamLead || isCsm) {
    const keys = [];
    if (isOpsIntern) keys.push('performanceReport');
    if (isTeamLead || isCsm) keys.push('analysis', 'extension', 'jobsAdded', 'performanceReport');
    if (isCsm) keys.push('onboarding');
    return [...new Set(keys)].map((key) => ITEMS[key]);
  }
  const keys = ['clients', 'plan', 'register', 'managers', 'analysis', 'jobsAdded', 'scheduler', 'performance'];
  // Delivery log and inbox mail for every client, so the APIs are admin only; hide the tabs from everyone else.
  if (role === 'admin') keys.push('notifications', 'clientMails');
  return keys.map((key) => ITEMS[key]);
}

export default function PortalNav({ user }) {
  const { pathname } = useLocation();
  const items = navItemsFor(user);
  const [adminOnlyOpen, setAdminOnlyOpen] = useState(false);
  if (items.length === 0) return null;
  // The "User" role sees the tab but may not open it: show an admin-only notice instead.
  const isAdminOnlyTab = (item) => user?.role === 'bda_manager' && item.to === '/operators-performance-report';

  const isActive = (path) => {
    if (path === '/monitor-clients') return pathname === '/monitor-clients' || pathname === '/monitor' || pathname === '/';
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  return (
    <nav aria-label="Portal" className="w-full border-b border-slate-200 bg-gradient-to-r from-blue-50 via-indigo-50 to-blue-50">
      <div className="p-3 flex flex-wrap gap-2.5 justify-center">
        {items.map((item) => {
          const active = isActive(item.to);
          return (
            <Link
              key={item.label}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              onClick={isAdminOnlyTab(item) ? (e) => { e.preventDefault(); setAdminOnlyOpen(true); } : undefined}
              className={`px-4 py-2.5 text-sm rounded-lg transition-all duration-300 font-semibold relative text-white ${item.tone} ${
                active ? 'shadow-xl scale-105 ring-2 ring-offset-2 ring-offset-blue-50 ring-white/40 border-2 border-white/50' : 'hover:shadow-md'
              }`}
            >
              {active && <span className={`absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full border-2 ${item.dot}`} />}
              {item.label}
            </Link>
          );
        })}
      </div>
      {adminOnlyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-only-title"
          onClick={() => setAdminOnlyOpen(false)}
        >
          <div className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 id="admin-only-title" className="text-lg font-semibold text-gray-900">Admins only</h2>
            <p className="mt-2 text-sm text-gray-600">Operators Performance is only available to admins. Please contact an admin if you need access.</p>
            <button
              type="button"
              autoFocus
              onClick={() => setAdminOnlyOpen(false)}
              className="mt-5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
