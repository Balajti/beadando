import { Link } from 'react-router-dom';
import type { Movie } from '../types';

interface MovieCardProps {
  movie: Movie;
}

const formatReleaseDate = (value: string) => {
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(value));
  } catch {
    return value;
  }
};

const MovieCard = ({ movie }: MovieCardProps) => {
  return (
    <Link
      to={`/movies/${movie.id}`}
      className="group flex flex-col rounded-xl bg-slate-900/90 p-4 shadow-lg shadow-black/40 transition-transform duration-200 hover:-translate-y-1 hover:shadow-black/60"
    >
      <div className="flex-1">
        <h3 className="text-xl font-semibold text-yellow-400 group-hover:text-yellow-500">
          {movie.title}
        </h3>
        <p className="mt-2 text-sm text-slate-300">Műfaj: {movie.genre}</p>
        <p className="mt-1 text-sm text-slate-300">Időtartam: {movie.durationMinutes} perc</p>
        <p className="mt-1 text-xs uppercase tracking-wide text-slate-400">
          Megjelent: {formatReleaseDate(movie.releaseDate)}
        </p>
      </div>
      <span className="mt-4 inline-flex items-center text-sm font-medium text-yellow-400">
        Vetítések megtekintése →
      </span>
    </Link>
  );
};

export default MovieCard;
