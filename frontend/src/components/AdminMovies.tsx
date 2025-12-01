import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { createMovie, deleteMovie, getMovies } from '../api/movies';
import type { Movie } from '../types';

const initialFormState = {
  title: '',
  genre: '',
  durationMinutes: 90,
  releaseDate: '',
};

const AdminMovies = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(initialFormState);

  const loadMovies = async () => {
    try {
      setLoading(true);
      const data = await getMovies();
      setMovies(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('A filmek betöltése sikertelen.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMovies();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.title || !form.genre || !form.releaseDate) {
      setError('Kérjük, töltse ki az összes kötelező mezőt.');
      return;
    }

    try {
      setLoading(true);
      await createMovie(form);
      setForm({ ...initialFormState });
      await loadMovies();
    } catch (err) {
      console.error(err);
      setError('A film létrehozása sikertelen.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      setLoading(true);
      await deleteMovie(id);
      await loadMovies();
    } catch (err) {
      console.error(err);
      setError('A film törlése sikertelen.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <h2 className="text-2xl font-semibold text-yellow-400">Filmek Kezelése</h2>
      <form onSubmit={handleSubmit} className="mt-4 grid gap-4 rounded-xl bg-slate-900/60 p-4 shadow-lg shadow-black/40 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label className="text-sm text-slate-300" htmlFor="title">Cím *</label>
          <input
            id="title"
            type="text"
            value={form.title}
            onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-yellow-400 focus:outline-none"
            placeholder="Film címe"
            required
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-slate-300" htmlFor="genre">Műfaj *</label>
          <input
            id="genre"
            type="text"
            value={form.genre}
            onChange={(event) => setForm((prev) => ({ ...prev, genre: event.target.value }))}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-yellow-400 focus:outline-none"
            placeholder="pl. Sci-Fi"
            required
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-slate-300" htmlFor="duration">Időtartam (perc)</label>
          <input
            id="duration"
            type="number"
            min={30}
            value={form.durationMinutes}
            onChange={(event) => setForm((prev) => ({ ...prev, durationMinutes: Number(event.target.value) }))}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-yellow-400 focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-slate-300" htmlFor="releaseDate">Megjelenés dátuma *</label>
          <input
            id="releaseDate"
            type="date"
            value={form.releaseDate}
            onChange={(event) => setForm((prev) => ({ ...prev, releaseDate: event.target.value }))}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-yellow-400 focus:outline-none"
            required
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-yellow-400 px-4 py-2 font-semibold text-black transition-opacity hover:bg-yellow-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Mentés...' : 'Film Hozzáadása'}
          </button>
        </div>
      </form>

      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

      <div className="mt-6 space-y-4">
        {loading && movies.length === 0 ? (
          <p className="text-sm text-slate-400">Filmek betöltése...</p>
        ) : movies.length === 0 ? (
          <p className="text-sm text-slate-400">Nem található film.</p>
        ) : (
          movies.map((movie) => (
            <div key={movie.id} className="flex flex-col justify-between gap-3 rounded-lg border border-slate-700 bg-slate-900/40 p-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-lg font-medium text-yellow-400">{movie.title}</p>
                <p className="text-sm text-slate-300">{movie.genre} • {movie.durationMinutes} perc</p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(movie.id)}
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

export default AdminMovies;
