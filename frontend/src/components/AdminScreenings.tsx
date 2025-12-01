import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { createScreening, deleteScreening, getScreenings } from '../api/screenings';
import { getMovies } from '../api/movies';
import type { Movie, Screening } from '../types';

interface ScreeningFormState {
  movieId: number | '';
  screeningTime: string;
  totalSeats: number;
}

const initialFormState: ScreeningFormState = {
  movieId: '',
  screeningTime: '',
  totalSeats: 50,
};

const formatDateTime = (value: string) => {
  try {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
  } catch {
    return value;
  }
};

const AdminScreenings = () => {
  const [screenings, setScreenings] = useState<Screening[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<ScreeningFormState>(initialFormState);

  const loadData = async () => {
    try {
      setLoading(true);
      const [movieData, screeningData] = await Promise.all([getMovies(), getScreenings()]);
      setMovies(movieData);
      setScreenings(screeningData);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('A vetítések lekérése sikertelen.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.movieId || !form.screeningTime) {
      setError('A film és a vetítés időpontja kötelező.');
      return;
    }

    try {
      setLoading(true);
      await createScreening({
        movieId: form.movieId,
        screeningTime: new Date(form.screeningTime).toISOString(),
        totalSeats: form.totalSeats,
      });
      setForm({ ...initialFormState });
      await loadData();
    } catch (err) {
      console.error(err);
      setError('A vetítés létrehozása sikertelen.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      setLoading(true);
      await deleteScreening(id);
      await loadData();
    } catch (err) {
      console.error(err);
      setError('A vetítés törlése sikertelen.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <h2 className="text-2xl font-semibold text-yellow-400">Vetítések Kezelése</h2>
      <form onSubmit={handleSubmit} className="mt-4 grid gap-4 rounded-xl bg-slate-900/60 p-4 shadow-lg shadow-black/40 sm:grid-cols-2">
        <div className="flex flex-col gap-1 sm:col-span-2">
          <label className="text-sm text-slate-300" htmlFor="movie">Film *</label>
          <select
            id="movie"
            value={form.movieId}
            onChange={(event) => setForm((prev) => ({ ...prev, movieId: Number(event.target.value) || '' }))}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-yellow-400 focus:outline-none"
            required
          >
            <option value="">Válasszon filmet</option>
            {movies.map((movie) => (
              <option key={movie.id} value={movie.id}>
                {movie.title}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-slate-300" htmlFor="screeningTime">Vetítés időpontja *</label>
          <input
            id="screeningTime"
            type="datetime-local"
            value={form.screeningTime}
            onChange={(event) => setForm((prev) => ({ ...prev, screeningTime: event.target.value }))}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-yellow-400 focus:outline-none"
            required
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-slate-300" htmlFor="totalSeats">Összes hely</label>
          <input
            id="totalSeats"
            type="number"
            min={10}
            value={form.totalSeats}
            onChange={(event) => setForm((prev) => ({ ...prev, totalSeats: Number(event.target.value) }))}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-yellow-400 focus:outline-none"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={loading || movies.length === 0}
            className="w-full rounded-lg bg-yellow-400 px-4 py-2 font-semibold text-black transition-opacity hover:bg-yellow-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Mentés...' : 'Vetítés Hozzáadása'}
          </button>
        </div>
      </form>

      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

      <div className="mt-6 space-y-4">
        {loading && screenings.length === 0 ? (
          <p className="text-sm text-slate-400">Vetítések betöltése...</p>
        ) : screenings.length === 0 ? (
          <p className="text-sm text-slate-400">Nincs ütemezett vetítés.</p>
        ) : (
          screenings.map((screening) => (
            <div key={screening.id} className="flex flex-col justify-between gap-3 rounded-lg border border-slate-700 bg-slate-900/40 p-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-lg font-medium text-yellow-400">{screening.movie.title}</p>
                <p className="text-sm text-slate-300">{formatDateTime(screening.screeningTime)}</p>
                <p className="text-xs text-slate-400">Szabad helyek: {screening.availableSeats}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(screening.id)}
                className="self-start rounded-lg border border-red-500 px-3 py-2 text-sm font-medium text-red-300 transition-colors hover:bg-red-500/10"
              >
                Törlés
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default AdminScreenings;
