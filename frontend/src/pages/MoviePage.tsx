import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, Calendar, Play, ArrowLeft, Ticket } from 'lucide-react';
import { getMovieById } from '../api/movies';
import { getScreenings } from '../api/screenings';
import type { Movie, Screening } from '../types';

const MoviePage = () => {
  const { id } = useParams<{ id: string }>();
  const movieId = Number(id);
  const [movie, setMovie] = useState<Movie | null>(null);
  const [screenings, setScreenings] = useState<Screening[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (Number.isNaN(movieId)) {
      setError('Érvénytelen film azonosító');
      setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        const [movieData, allScreenings] = await Promise.all([
          getMovieById(movieId),
          getScreenings(),
        ]);

        setMovie(movieData);
        setScreenings(allScreenings.filter(s => s.movie.id === movieId));
        setError(null);
      } catch (err) {
        console.error(err);
        setError('A film részleteinek betöltése sikertelen');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [movieId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="glass-card p-8 text-center">
          <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-300">Film részleteinek betöltése...</p>
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="glass-card p-8 text-center max-w-md mx-auto">
        <p className="text-red-400 mb-4">{error || 'A film nem található'}</p>
        <Link to="/" className="glass-button-secondary inline-flex items-center space-x-2">
          <ArrowLeft className="w-4 h-4" />
          <span>Vissza a Filmekhez</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Back button */}
      <Link
        to="/"
        className="inline-flex items-center space-x-2 text-slate-300 hover:text-amber-400 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Vissza a Filmekhez</span>
      </Link>

      {/* Movie Header */}
      <div className="glass-card p-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Movie poster placeholder */}
          <div className="w-full lg:w-80 h-96 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl flex items-center justify-center border border-white/10">
            <Play className="w-16 h-16 text-amber-400" />
          </div>

          {/* Movie details */}
          <div className="flex-1 space-y-6">
            <div>
              <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-white to-amber-200 bg-clip-text text-transparent mb-2">
                {movie.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-slate-300">
                <span className="px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full text-sm font-medium">
                  {movie.genre}
                </span>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4" />
                  <span>{movie.durationMinutes} perc</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4" />
                  <span>Megjelent {new Date(movie.releaseDate).getFullYear()}</span>
                </div>
              </div>
            </div>

            <div className="prose prose-invert max-w-none">
              <p className="text-slate-300 text-lg leading-relaxed">
                Tapasztalja meg a mozi varázsát ezzel a(z) {movie.genre.toLowerCase()} remekeművel.
                Merüljön el a történetmesélés világában, amely lefoglalja a képzeletét
                és újabb élményekre vágyik majd.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Screenings */}
      <div className="glass-card p-8">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center space-x-2">
          <Ticket className="w-6 h-6 text-amber-400" />
          <span>Elérhető Vetítések</span>
        </h2>

        {screenings.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Ticket className="w-8 h-8 text-slate-500" />
            </div>
            <p className="text-slate-400 text-lg">Nincs elérhető vetítés ehhez a filmhez</p>
            <p className="text-slate-500 text-sm mt-2">Nézzen vissza később új vetítési időpontokért</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {screenings.map((screening) => (
              <Link
                key={screening.id}
                to={`/screenings/${screening.id}`}
                className="group relative bg-white/5 hover:bg-white/10 border border-white/10 hover:border-amber-400/50 rounded-xl p-6 transition-all duration-300 hover:transform hover:scale-105 hover:shadow-xl hover:shadow-amber-500/20"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-amber-400 font-semibold text-lg">
                      {new Date(screening.screeningTime).toLocaleDateString()}
                    </span>
                    <span className="text-2xl font-bold text-white">
                      {new Date(screening.screeningTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-300">
                    <span>Szabad helyek</span>
                    <span className="font-semibold text-emerald-400">
                      {screening.availableSeats}/{screening.totalSeats}
                    </span>
                  </div>

                  <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-amber-500 transition-all duration-500"
                      style={{ width: `${(screening.availableSeats / (screening.totalSeats || 1)) * 100}%` }}
                    />
                  </div>

                  <div className="pt-2">
                    <div className="glass-button w-full text-center font-semibold">
                      Ülőhelyek Kiválasztása
                    </div>
                  </div>
                </div>

                {/* Hover effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MoviePage;