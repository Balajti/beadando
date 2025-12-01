import AdminDashboard from '../components/AdminDashboard';

const AdminPage = () => {
  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-gradient-to-br from-slate-900/80 to-slate-800/40 p-6 shadow-xl shadow-black/40">
        <h1 className="text-3xl font-semibold text-yellow-400">Adminisztrációs Vezérlőpult</h1>
        <p className="mt-2 text-sm text-slate-300">
          Filmek, vetítések és jegyek kezelése a mozi élményéhez.
        </p>
      </section>
      <AdminDashboard />
    </div>
  );
};

export default AdminPage;
