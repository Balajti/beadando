import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { getScreenings } from '../api/screenings';
import { createTicket, deleteTicket, getTickets } from '../api/tickets';
import type { Screening, Ticket } from '../types';

interface TicketFormState {
  screeningId: number | '';
  seatNumber: string;
  price: number;
}

const initialFormState: TicketFormState = {
  screeningId: '',
  seatNumber: '',
  price: 12,
};

const AdminTickets = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [screenings, setScreenings] = useState<Screening[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<TicketFormState>(initialFormState);

  const loadData = async () => {
    try {
      setLoading(true);
      const [screeningData, ticketData] = await Promise.all([getScreenings(), getTickets()]);
      setScreenings(screeningData);
      setTickets(ticketData);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('A jegyek lekérése sikertelen.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.screeningId || !form.seatNumber) {
      setError('A vetítés és az ülőhely száma kötelező.');
      return;
    }

    try {
      setLoading(true);
      await createTicket({
        screeningId: form.screeningId,
        seatNumber: form.seatNumber,
        price: form.price,
      });
      setForm({ ...initialFormState });
      await loadData();
    } catch (err) {
      console.error(err);
      setError('A jegy létrehozása sikertelen.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      setLoading(true);
      await deleteTicket(id);
      await loadData();
    } catch (err) {
      console.error(err);
      setError('A jegy törlése sikertelen.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <h2 className="text-2xl font-semibold text-yellow-400">Jegyek Kezelése</h2>
      <form onSubmit={handleSubmit} className="mt-4 grid gap-4 rounded-xl bg-slate-900/60 p-4 shadow-lg shadow-black/40 sm:grid-cols-3">
        <div className="flex flex-col gap-1 sm:col-span-2">
          <label className="text-sm text-slate-300" htmlFor="screening">Vetítés *</label>
          <select
            id="screening"
            value={form.screeningId}
            onChange={(event) => setForm((prev) => ({ ...prev, screeningId: Number(event.target.value) || '' }))}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-yellow-400 focus:outline-none"
            required
          >
            <option value="">Válasszon vetítést</option>
            {screenings.map((screening) => (
              <option key={screening.id} value={screening.id}>
                {screening.movie.title} • {new Date(screening.screeningTime).toLocaleString()}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-slate-300" htmlFor="seatNumber">Ülőhely *</label>
          <input
            id="seatNumber"
            type="text"
            value={form.seatNumber}
            onChange={(event) => setForm((prev) => ({ ...prev, seatNumber: event.target.value.toUpperCase() }))}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-yellow-400 focus:outline-none"
            placeholder="pl. A5"
            required
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-slate-300" htmlFor="price">Ár (€)</label>
          <input
            id="price"
            type="number"
            min={1}
            step="0.01"
            value={form.price}
            onChange={(event) => setForm((prev) => ({ ...prev, price: Number(event.target.value) }))}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-yellow-400 focus:outline-none"
          />
        </div>
        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={loading || screenings.length === 0}
            className="w-full rounded-lg bg-yellow-400 px-4 py-2 font-semibold text-black transition-opacity hover:bg-yellow-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Mentés...' : 'Jegy Hozzáadása'}
          </button>
        </div>
      </form>

      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

      <div className="mt-6 space-y-4">
        {loading && tickets.length === 0 ? (
          <p className="text-sm text-slate-400">Jegyek betöltése...</p>
        ) : tickets.length === 0 ? (
          <p className="text-sm text-slate-400">Még nincs eladott jegy.</p>
        ) : (
          tickets.map((ticket) => {
            const priceValue = Number(ticket.price);
            return (
              <div key={ticket.id} className="flex flex-col justify-between gap-3 rounded-lg border border-slate-700 bg-slate-900/40 p-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-lg font-medium text-yellow-400">Ülőhely {ticket.seatNumber}</p>
                  <p className="text-sm text-slate-300">{ticket.screening.movie.title}</p>
                  <p className="text-xs text-slate-400">{new Date(ticket.screening.screeningTime).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-yellow-400">€{priceValue.toFixed(2)}</span>
                  <button
                    type="button"
                    onClick={() => handleDelete(ticket.id)}
                    className="self-start rounded-lg border border-red-500 px-3 py-2 text-sm font-medium text-red-300 transition-colors hover:bg-red-500/10"
                  >
                    Törlés
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};

export default AdminTickets;
