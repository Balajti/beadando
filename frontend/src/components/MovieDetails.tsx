import type { Movie } from '../types';

interface MovieDetailsProps {
  movie: Movie;
}

const formatReleaseDate = (value: string) => {
  try {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
    }).format(new Date(value));
  } catch {
    return value;
  }
};

const MovieDetails = ({ movie }: MovieDetailsProps) => {
  return (
    <section className="rounded-xl bg-slate-900/70 p-6 shadow-xl shadow-black/40">
      <h1 className="text-3xl font-semibold text-yellow-400">{movie.title}</h1>
      <div className="mt-4 grid gap-4 text-sm text-slate-300 sm:grid-cols-2">
        <p><span className="text-slate-400">Műfaj:</span> {movie.genre}</p>
        <p><span className="text-slate-400">Időtartam:</span> {movie.durationMinutes} perc</p>
        <p>
          <span className="text-slate-400">Megjelent:</span> {formatReleaseDate(movie.releaseDate)}
        </p>
      </div>
    </section>
  );
};

export default MovieDetails;
