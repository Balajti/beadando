import { Link } from 'react-router-dom';
import type { Screening } from '../types';

interface ScreeningDetailsProps {
  screening: Screening;
}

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

const ScreeningDetails = ({ screening }: ScreeningDetailsProps) => {
  const price = screening.ticketPrice ?? 12;
  return (
    <Link
      to={`/screenings/${screening.id}`}
      className="flex flex-col justify-between rounded-xl bg-slate-900/70 p-4 shadow-lg shadow-black/40 transition-transform hover:-translate-y-1 hover:shadow-black/60"
    >
      <div>
        <p className="text-sm text-slate-400">{formatDateTime(screening.screeningTime)}</p>
        <p className="mt-2 text-lg font-medium text-yellow-400">Szabad helyek: {screening.availableSeats}</p>
      </div>
      <div className="mt-4 flex items-center justify-between text-sm text-slate-300">
        <span>Jegy ára</span>
        <span className="font-semibold text-yellow-400">€{price.toFixed(2)}</span>
      </div>
      <div className="mt-3 inline-flex items-center text-sm text-yellow-400">Ülőhelyek kiválasztása →</div>
    </Link>
  );
};

export default ScreeningDetails;
