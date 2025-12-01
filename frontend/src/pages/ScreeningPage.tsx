import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, CreditCard, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import SeatGrid from '../components/SeatGrid';
import { getScreeningById, getSeatMap } from '../api/screenings';
import { createTicket } from '../api/tickets';
import type { Screening, SeatStatus } from '../types';

const ScreeningPage = () => {
  const { id } = useParams<{ id: string }>();
  const screeningId = Number(id);
  const [screening, setScreening] = useState<Screening | null>(null);
  const [seats, setSeats] = useState<SeatStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [success, setSuccess] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [confirmedSeat, setConfirmedSeat] = useState<string | null>(null);

  useEffect(() => {
    if (Number.isNaN(screeningId)) {
      setError('Érvénytelen vetítés azonosító.');
      setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        const [screeningData, seatData] = await Promise.all([
          getScreeningById(screeningId),
          getSeatMap(screeningId),
        ]);
        setScreening(screeningData);
        setSeats(seatData);
        setError(null);
      } catch (err) {
        console.error(err);
        setError('A vetítés részleteinek betöltése sikertelen.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [screeningId]);

  const handleSeatSelect = (seat: SeatStatus) => {
    if (seat.reserved) {
      return;
    }
    setSelectedSeat((current) => (current === seat.seatLabel ? null : seat.seatLabel));
    setSuccess(false);
    setPaymentError(null);
    setConfirmedSeat(null);
  };

  const handlePayment = async () => {
    if (!selectedSeat || !screening) {
      return;
    }
    const seatToPurchase = selectedSeat;
    const ticketPriceValue = screening.ticketPrice ?? 12;
    setIsPaying(true);
    setSuccess(false);
    setPaymentError(null);
    try {
      await createTicket({
        screeningId: screening.id,
        seatNumber: seatToPurchase,
        price: ticketPriceValue,
      });

      const [updatedScreening, updatedSeats] = await Promise.all([
        getScreeningById(screening.id),
        getSeatMap(screening.id),
      ]);

      setScreening(updatedScreening);
      setSeats(updatedSeats);
      setConfirmedSeat(seatToPurchase);
      setSelectedSeat(null);
      setSuccess(true);
    } catch (err) {
      console.error(err);
      const message = isAxiosError(err)
        ? err.response?.data?.message ?? 'A fizetés sikertelen. Kérjük, próbálja újra.'
        : 'A fizetés sikertelen. Kérjük, próbálja újra.';
      setPaymentError(message);
    } finally {
      setIsPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="glass-card p-8 text-center">
          <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-300">Vetítés részleteinek betöltése...</p>
        </div>
      </div>
    );
  }

  if (error || !screening) {
    return (
      <div className="space-y-6">
        <Link
          to="/"
          className="inline-flex items-center space-x-2 text-slate-300 hover:text-amber-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Vissza a Filmekhez</span>
        </Link>

        <div className="glass-card p-8 text-center max-w-md mx-auto">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-400 mb-6 text-lg">{error ?? 'A vetítés nem található.'}</p>
          <Link to="/" className="glass-button-secondary">
            Vissza a Filmekhez
          </Link>
        </div>
      </div>
    );
  }

  const ticketPrice = screening.ticketPrice ?? 12;

  return (
    <div className="space-y-8">
      {/* Back Navigation */}
      <Link
        to={`/movies/${screening.movie.id}`}
        className="inline-flex items-center space-x-2 text-slate-300 hover:text-amber-400 transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-300" />
        <span>Vissza a(z) {screening.movie.title} filmhez</span>
      </Link>

      {/* Screening Info Header */}
      <div className="glass-card p-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-white to-amber-200 bg-clip-text text-transparent">
            {screening.movie.title}
          </h1>

          <div className="flex flex-wrap items-center justify-center gap-6 text-slate-300">
            <div className="flex items-center space-x-2 px-4 py-2 bg-white/5 rounded-xl">
              <Calendar className="w-5 h-5 text-amber-400" />
              <span className="font-medium">
                {new Date(screening.screeningTime).toLocaleDateString()}
              </span>
            </div>

            <div className="flex items-center space-x-2 px-4 py-2 bg-white/5 rounded-xl">
              <Clock className="w-5 h-5 text-amber-400" />
              <span className="font-medium">
                {new Date(screening.screeningTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            <div className="flex items-center space-x-2 px-4 py-2 bg-emerald-500/10 rounded-xl">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span className="font-medium text-emerald-400">
                {screening.availableSeats} szabad hely
              </span>
            </div>
          </div>

          <div className="pt-4">
            <span className="text-2xl font-bold text-amber-400">
              €{ticketPrice.toFixed(2)}
            </span>
            <span className="text-slate-400 ml-2">jegyenként</span>
          </div>
        </div>
      </div>

      {/* Seat Selection */}
      <SeatGrid
        seats={seats}
        selectedSeat={selectedSeat}
        onSelect={handleSeatSelect}
        totalSeats={screening.totalSeats ?? 50}
      />

      {/* Checkout Section */}
      <div className="glass-card p-8">
        <div className="max-w-md mx-auto space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center justify-center space-x-2">
              <CreditCard className="w-6 h-6 text-amber-400" />
              <span>Fizetés</span>
            </h2>
            <p className="text-slate-300">
              {selectedSeat
                ? `${selectedSeat} ülőhely kiválasztva a(z) ${screening.movie.title} filmhez`
                : 'Válasszon ülőhelyet a folytatáshoz'
              }
            </p>
          </div>

          {selectedSeat && (
            <div className="bg-white/5 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-slate-300">
                <span>Film:</span>
                <span className="font-medium text-white">{screening.movie.title}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Ülőhely:</span>
                <span className="font-medium text-amber-400">{selectedSeat}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Vetítés időpontja:</span>
                <span className="font-medium text-white">
                  {new Date(screening.screeningTime).toLocaleString()}
                </span>
              </div>
              <div className="border-t border-white/10 pt-2 mt-3">
                <div className="flex justify-between text-lg font-bold">
                  <span className="text-white">Összesen:</span>
                  <span className="text-amber-400">€{ticketPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={!selectedSeat || isPaying}
            onClick={handlePayment}
            className="w-full glass-button py-4 text-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isPaying ? (
              <div className="flex items-center justify-center space-x-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Fizetés feldolgozása...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2">
                <CreditCard className="w-5 h-5" />
                <span>Vásárlás Befejezése</span>
              </div>
            )}
          </button>

          {paymentError && (
            <div className="flex items-center space-x-2 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <p className="text-red-400 text-sm">{paymentError}</p>
            </div>
          )}

          {success && confirmedSeat && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-6 text-center space-y-4">
              <div className="flex justify-center">
                <div className="w-16 h-16 bg-emerald-400 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-8 h-8 text-black" />
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-emerald-400 mb-2">Sikeres fizetés! 🎉</h3>
                <p className="text-slate-300">A jegye megerősítésre került</p>
              </div>

              <div className="bg-black/20 rounded-lg p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Film:</span>
                  <span className="text-white font-medium">{screening.movie.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Ülőhely:</span>
                  <span className="text-emerald-400 font-bold">{confirmedSeat}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Vetítés időpontja:</span>
                  <span className="text-white font-medium">
                    {new Date(screening.screeningTime).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Fizetett összeg:</span>
                  <span className="text-emerald-400 font-bold">€{ticketPrice.toFixed(2)}</span>
                </div>
              </div>

              <p className="text-xs text-slate-400">
                Kérjük, érkezzen 15 perccel a vetítés előtt. Kellemes filmnézést! 🍿
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ScreeningPage;
