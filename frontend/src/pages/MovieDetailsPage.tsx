import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import MovieDetails from '../components/MovieDetails';
import ScreeningDetails from '../components/ScreeningDetails';
import { getMovieById } from '../api/movies';
import { getScreenings } from '../api/screenings';
import type { Movie, Screening } from '../types';

const MovieDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const movieId = Number(id);
  const [movie, setMovie] = useState<Movie | null>(null);
  const [screenings, setScreenings] = useState<Screening[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (Number.isNaN(movieId)) {
      setError('Érvénytelen film azonosító.');
      setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        const [movieData, screeningData] = await Promise.all([
          getMovieById(movieId),
          getScreenings(),
        ]);
        setMovie(movieData);
        setScreenings(screeningData.filter((screening) => screening.movie.id === movieId));
        setError(null);
      } catch (err) {
        console.error(err);
        setError('A film részleteinek betöltése sikertelen.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [movieId]);

  if (loading) {
    return <p className="mt-6 text-sm text-slate-400">Film betöltése...</p>;
  }

  if (error || !movie) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-red-400">{error ?? 'A film nem található.'}</p>
        <Link to="/" className="inline-flex text-sm text-yellow-400 hover:text-yellow-500">
          ← Vissza a filmekhez
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/" className="inline-flex text-sm text-yellow-400 hover:text-yellow-500">
        ← Vissza a filmekhez
      </Link>
      <MovieDetails movie={movie} />

      <section>
        <h2 className="text-2xl font-semibold text-yellow-400">Közelgő Vetítések</h2>
        {screenings.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">Még nincs ütemezett vetítés.</p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {screenings.map((screening) => (
              <ScreeningDetails key={screening.id} screening={screening} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default MovieDetailsPage;
