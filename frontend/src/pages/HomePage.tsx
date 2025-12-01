import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Film, Star, Ticket, TrendingUp } from 'lucide-react';
import { getMovies } from '../api/movies';
import { getScreenings } from '../api/screenings';
import type { Movie, Screening } from '../types';

const HomePage = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [screenings, setScreenings] = useState<Screening[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [movieData, screeningData] = await Promise.all([
          getMovies(),
          getScreenings(),
        ]);
        setMovies(movieData);
        setScreenings(screeningData);
        setError(null);
      } catch (err) {
        console.error(err);
        setError('Az adatok betöltése sikertelen');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="glass-card p-8 text-center">
          <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-300">Mozi élmény betöltése...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card p-8 text-center max-w-md mx-auto">
        <p className="text-red-400 mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="glass-button"
        >
          Újra Próbálom
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900/80 to-slate-800/80 backdrop-blur-xl border border-white/10">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 to-orange-500/10" />
        <div className="relative z-10 px-8 py-16 text-center">
          <div className="mx-auto max-w-4xl">
            <div className="mb-6 flex justify-center">
              <div className="flex items-center space-x-3 rounded-full bg-amber-500/20 px-6 py-3 backdrop-blur-sm">
                <Star className="w-5 h-5 text-amber-400 fill-current" />
                <span className="text-amber-300 font-semibold">Prémium Mozi Élmény</span>
                <Star className="w-5 h-5 text-amber-400 fill-current" />
              </div>
            </div>

            <h1 className="mb-6 text-5xl lg:text-7xl font-bold bg-gradient-to-r from-white via-amber-200 to-orange-300 bg-clip-text text-transparent">
              Üdvözöljük a CinemaX-ben
            </h1>

            <p className="mb-8 text-xl text-slate-300 leading-relaxed">
              Merüljön el a filmek varázsában korszerű termeinkben,
              prémium ülésekkel és felejthetetlen mozi élménnyel.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="#movies" className="glass-button text-lg px-8 py-4 inline-flex items-center justify-center">
                <Film className="w-5 h-5 mr-2" />
                Filmek Böngészése
              </a>
              <Link to="/admin" className="glass-button-secondary text-lg px-8 py-4 inline-flex items-center justify-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                Adminisztráció
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 text-center group hover:scale-105 transition-transform duration-300">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:rotate-12 transition-transform duration-300">
            <Film className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">{movies.length}</h3>
          <p className="text-slate-400">Elérhető Filmek</p>
        </div>

        <div className="glass-card p-6 text-center group hover:scale-105 transition-transform duration-300">
          <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:rotate-12 transition-transform duration-300">
            <Calendar className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">{screenings.length}</h3>
          <p className="text-slate-400">Mai Vetítések</p>
        </div>

        <div className="glass-card p-6 text-center group hover:scale-105 transition-transform duration-300">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:rotate-12 transition-transform duration-300">
            <Ticket className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">
            {screenings.reduce((total, s) => total + s.availableSeats, 0)}
          </h3>
          <p className="text-slate-400">Szabad Helyek</p>
        </div>
      </section>

      {/* Movies Section */}
      <section id="movies" className="space-y-8">
        <div className="text-center">
          <h2 className="text-4xl font-bold bg-gradient-to-r from-white to-amber-200 bg-clip-text text-transparent mb-4">
            Most Játsszák
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Fedezze fel gondosan válogatott legújabb kasszasikereinket és filmremekműveinket
          </p>
        </div>

        {movies.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Film className="w-8 h-8 text-slate-500" />
            </div>
            <p className="text-slate-400 text-lg">Nincs elérhető film</p>
            <p className="text-slate-500 text-sm mt-2">Nézzen vissza később új megjelenésekért</p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie) => {
              const movieScreenings = screenings.filter(s => s.movie.id === movie.id);
              const totalSeats = movieScreenings.reduce((sum, s) => sum + (s.totalSeats || 0), 0);
              const availableSeats = movieScreenings.reduce((sum, s) => sum + s.availableSeats, 0);

              return (
                <Link
                  key={movie.id}
                  to={`/movies/${movie.id}`}
                  className="movie-card group"
                >
                  {/* Movie poster */}
                  <div className="relative h-64 mb-6 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Film className="w-16 h-16 text-amber-400 group-hover:scale-110 transition-transform duration-300" />
                    </div>
                    <div className="absolute top-4 right-4">
                      <span className="px-3 py-1 bg-amber-500/90 text-black text-sm font-semibold rounded-full">
                        {movie.genre}
                      </span>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>

                  {/* Movie details */}
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-bold text-white group-hover:text-amber-300 transition-colors duration-300 mb-2">
                        {movie.title}
                      </h3>
                      <div className="flex items-center space-x-4 text-slate-400 text-sm">
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{movie.durationMinutes} perc</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(movie.releaseDate).getFullYear()}</span>
                        </div>
                      </div>
                    </div>

                    {movieScreenings.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-400">Elérhetőség</span>
                          <span className="text-emerald-400 font-semibold">
                            {availableSeats}/{totalSeats} hely
                          </span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-emerald-500 to-amber-500 transition-all duration-500"
                            style={{ width: `${totalSeats > 0 ? (availableSeats / totalSeats) * 100 : 0}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="pt-2">
                      <div className="w-full text-center py-3 px-4 bg-gradient-to-r from-amber-400/20 to-orange-500/20 hover:from-amber-400/30 hover:to-orange-500/30 text-amber-300 font-semibold rounded-xl border border-amber-500/30 transition-all duration-300 group-hover:scale-105">
                        Vetítések Megtekintése
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
