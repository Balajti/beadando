import { useState } from 'react';
import AdminMovies from './AdminMovies';
import AdminScreenings from './AdminScreenings';
import AdminTickets from './AdminTickets';

type Tab = 'movies' | 'screenings' | 'tickets';

const tabLabels: Record<Tab, string> = {
  movies: 'Filmek',
  screenings: 'Vetítések',
  tickets: 'Jegyek',
};

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState<Tab>('movies');

  return (
    <div className="rounded-xl bg-slate-900/40 p-6 shadow-xl shadow-black/40">
      <div className="flex flex-wrap gap-3">
        {Object.entries(tabLabels).map(([tab, label]) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab as Tab)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${activeTab === tab
                ? 'bg-yellow-400 text-black shadow-lg shadow-black/40'
                : 'border border-slate-700 bg-slate-900 text-slate-200 hover:border-yellow-400 hover:text-yellow-400'
              }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-6">
        {activeTab === 'movies' && <AdminMovies />}
        {activeTab === 'screenings' && <AdminScreenings />}
        {activeTab === 'tickets' && <AdminTickets />}
      </div>
    </div>
  );
};

export default AdminDashboard;
