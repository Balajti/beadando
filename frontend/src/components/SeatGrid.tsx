import { MapPin, Users, CheckCircle2 } from 'lucide-react';
import type { SeatStatus } from '../types';

interface SeatGridProps {
  seats: SeatStatus[];
  selectedSeat: string | null;
  onSelect: (seat: SeatStatus) => void;
  totalSeats?: number;
}

const createFallbackSeats = (total: number): SeatStatus[] => {
  const fallback: SeatStatus[] = [];
  const columns = 10;
  for (let index = 0; index < total; index += 1) {
    const rowIndex = Math.floor(index / columns);
    const seatIndex = (index % columns) + 1;
    const rowLabel = String.fromCharCode(65 + rowIndex);
    const seatLabel = `${rowLabel}${seatIndex}`;
    fallback.push({
      seatLabel,
      seatRow: rowLabel,
      seatNumber: seatIndex,
      reserved: false,
    });
  }
  return fallback;
};

const SeatGrid = ({ seats, selectedSeat, onSelect, totalSeats = 50 }: SeatGridProps) => {
  const layout = seats.length > 0 ? seats : createFallbackSeats(totalSeats);

  // Group seats by row
  const seatsByRow = layout.reduce((acc, seat) => {
    if (!acc[seat.seatRow]) {
      acc[seat.seatRow] = [];
    }
    acc[seat.seatRow].push(seat);
    return acc;
  }, {} as Record<string, SeatStatus[]>);

  // Sort rows alphabetically and seats numerically within each row
  const sortedRows = Object.keys(seatsByRow).sort();
  sortedRows.forEach(row => {
    seatsByRow[row].sort((a, b) => a.seatNumber - b.seatNumber);
  });

  const availableCount = layout.filter(seat => !seat.reserved).length;
  const reservedCount = layout.filter(seat => seat.reserved).length;

  return (
    <div className="glass-card p-8 space-y-8">
      {/* Theater Screen */}
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-full max-w-2xl mx-auto h-4 bg-gradient-to-r from-transparent via-amber-400/80 to-transparent rounded-full shadow-lg shadow-amber-400/50" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent rounded-full blur-sm" />
        </div>
        <p className="text-amber-300 font-semibold text-lg">
          🎬 VÁSZON
        </p>
      </div>

      {/* Seat Map */}
      <div className="space-y-4">
        <h3 className="text-2xl font-bold text-white text-center mb-6 flex items-center justify-center space-x-2">
          <MapPin className="w-6 h-6 text-amber-400" />
          <span>Válassza Ki Az Ülőhelyét</span>
        </h3>

        <div className="flex justify-center">
          <div className="space-y-3">
            {sortedRows.map((rowLabel) => (
              <div key={rowLabel} className="flex items-center space-x-3">
                {/* Row label */}
                <div className="w-8 h-8 flex items-center justify-center text-amber-300 font-bold text-lg">
                  {rowLabel}
                </div>

                {/* Seats in row */}
                <div className="flex space-x-2">
                  {seatsByRow[rowLabel].map((seat) => {
                    const isSelected = selectedSeat === seat.seatLabel;
                    const isReserved = seat.reserved;

                    return (
                      <button
                        key={seat.seatLabel}
                        type="button"
                        disabled={isReserved}
                        onClick={() => onSelect(seat)}
                        className={`
                          relative w-10 h-10 rounded-lg text-xs font-bold transition-all duration-300 
                          flex items-center justify-center border-2
                          ${isReserved
                            ? 'seat-reserved'
                            : isSelected
                              ? 'seat-selected'
                              : 'seat-available'
                          }
                        `}
                        title={`Ülőhely ${seat.seatLabel} ${isReserved ? '(Foglalt)' : isSelected ? '(Kiválasztva)' : '(Elérhető)'}`}
                      >
                        {seat.seatNumber}
                        {isSelected && (
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full flex items-center justify-center">
                            <CheckCircle2 className="w-2 h-2 text-black" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Row label (right side) */}
                <div className="w-8 h-8 flex items-center justify-center text-amber-300 font-bold text-lg">
                  {rowLabel}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="border-t border-white/10 pt-6">
        <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded border-2 seat-available" />
            <span className="text-slate-300">Elérhető ({availableCount})</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded border-2 seat-selected" />
            <span className="text-slate-300">Kiválasztva</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded border-2 seat-reserved" />
            <span className="text-slate-300">Foglalt ({reservedCount})</span>
          </div>
        </div>

        <div className="mt-4 text-center">
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-slate-800/50 rounded-lg">
            <Users className="w-4 h-4 text-amber-400" />
            <span className="text-slate-300 text-sm">
              {availableCount} / {layout.length} hely elérhető
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatGrid;
