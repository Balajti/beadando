package com.beadando.Ticketing.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.beadando.Ticketing.dto.SeatStatusDto;
import com.beadando.Ticketing.exception.ResourceNotFoundException;
import com.beadando.Ticketing.exception.SeatCapacityException;
import com.beadando.Ticketing.model.Movie;
import com.beadando.Ticketing.model.Screening;
import com.beadando.Ticketing.model.ScreeningSeat;
import com.beadando.Ticketing.repository.MovieRepository;
import com.beadando.Ticketing.repository.ScreeningRepository;
import com.beadando.Ticketing.repository.ScreeningSeatRepository;
import com.beadando.Ticketing.repository.TicketRepository;

@Service
public class ScreeningService {

    private final ScreeningRepository screeningRepository;
    private final MovieRepository movieRepository;
    private final TicketRepository ticketRepository;
    private final ScreeningSeatRepository screeningSeatRepository;

    public ScreeningService(ScreeningRepository screeningRepository, MovieRepository movieRepository,
            TicketRepository ticketRepository, ScreeningSeatRepository screeningSeatRepository) {
        this.screeningRepository = screeningRepository;
        this.movieRepository = movieRepository;
        this.ticketRepository = ticketRepository;
        this.screeningSeatRepository = screeningSeatRepository;
    }

    public List<Screening> getAllScreenings() {
        return screeningRepository.findAll();
    }

    public Screening getScreeningById(Long id) {
        Long screeningId = Objects.requireNonNull(id);
        return screeningRepository.findById(screeningId)
                .orElseThrow(() -> new ResourceNotFoundException("Screening %d not found".formatted(screeningId)));
    }

    @Transactional
    public Screening createScreening(Screening screening) {
        Movie movie = resolveMovie(screening.getMovie());
        screening.setMovie(movie);
    int requestedTotalSeats = screening.getTotalSeats() != null ? screening.getTotalSeats()
        : screening.getAvailableSeats();
    screening.setTotalSeats(requestedTotalSeats);
        screening.setAvailableSeats(requestedTotalSeats);
        Screening saved = screeningRepository.save(screening);
        synchronizeSeatLayout(saved, requestedTotalSeats);
        refreshAvailability(saved);
        return saved;
    }

    @Transactional
    public Screening updateScreening(Long id, Screening updatedScreening) {
        Long screeningId = Objects.requireNonNull(id);
        Screening existing = getScreeningById(screeningId);
        if (updatedScreening.getMovie() != null) {
            Movie movie = resolveMovie(updatedScreening.getMovie());
            existing.setMovie(movie);
        }
        if (updatedScreening.getScreeningTime() != null) {
            existing.setScreeningTime(updatedScreening.getScreeningTime());
        }

    int targetTotalSeats = updatedScreening.getTotalSeats() != null ? updatedScreening.getTotalSeats()
        : existing.getTotalSeats();
        long ticketsSold = ticketRepository.countByScreeningId(screeningId);
        if (targetTotalSeats < ticketsSold) {
            throw new SeatCapacityException(
                    "Cannot reduce total seats below tickets sold (%d)".formatted(ticketsSold));
        }

        if (targetTotalSeats != existing.getTotalSeats()) {
            existing.setTotalSeats(targetTotalSeats);
            synchronizeSeatLayout(existing, targetTotalSeats);
        }

        refreshAvailability(existing);
        return existing;
    }

    public void deleteScreening(Long id) {
        Long screeningId = Objects.requireNonNull(id);
        if (!screeningRepository.existsById(screeningId)) {
            throw new ResourceNotFoundException("Screening %d not found".formatted(screeningId));
        }
        if (ticketRepository.countByScreeningId(screeningId) > 0) {
            throw new SeatCapacityException("Cannot delete screening with existing tickets");
        }
        screeningSeatRepository.deleteByScreeningId(screeningId);
        screeningRepository.deleteById(screeningId);
    }

    public List<SeatStatusDto> getSeatMap(Long screeningId) {
        Screening screening = getScreeningById(screeningId);
        return screeningSeatRepository.findByScreeningIdOrderBySeatRowAscSeatNumberAsc(screening.getId())
                .stream()
                .map(seat -> new SeatStatusDto(seat.getSeatLabel(), seat.getSeatRow(), seat.getSeatNumber(),
                        seat.isReserved()))
                .toList();
    }

    private Movie resolveMovie(Movie movie) {
        if (movie == null || movie.getId() == null) {
            throw new ResourceNotFoundException("Movie reference is required for screening");
        }
        Long movieId = Objects.requireNonNull(movie.getId());
        return movieRepository.findById(movieId)
                .orElseThrow(() -> new ResourceNotFoundException("Movie %d not found".formatted(movieId)));
    }

    private void synchronizeSeatLayout(Screening screening, int targetTotalSeats) {
        List<ScreeningSeat> seats = new ArrayList<>(
                screeningSeatRepository.findByScreeningIdOrderBySeatRowAscSeatNumberAsc(screening.getId()));
        int currentSize = seats.size();

        if (currentSize < targetTotalSeats) {
            for (int index = currentSize; index < targetTotalSeats; index++) {
                SeatCoordinate coordinate = SeatCoordinate.fromIndex(index);
                ScreeningSeat seat = new ScreeningSeat();
                seat.setScreening(screening);
                seat.setSeatRow(coordinate.row());
                seat.setSeatNumber(coordinate.number());
                seat.setSeatLabel(coordinate.label());
                seat.setReserved(false);
                screeningSeatRepository.save(seat);
            }
        } else if (currentSize > targetTotalSeats) {
            int surplus = currentSize - targetTotalSeats;
            List<ScreeningSeat> removable = seats.stream()
                    .filter(seat -> !seat.isReserved())
                    .toList();
            if (removable.size() < surplus) {
                throw new SeatCapacityException("Cannot remove seats that are already reserved");
            }
            for (int i = 0; i < surplus; i++) {
                ScreeningSeat seat = Objects.requireNonNull(removable.get(removable.size() - 1 - i));
                screeningSeatRepository.delete(seat);
            }
        }
    }

    private void refreshAvailability(Screening screening) {
        long freeSeats = screeningSeatRepository.countByScreeningIdAndReservedFalse(screening.getId());
        screening.setAvailableSeats(Math.toIntExact(freeSeats));
        screeningRepository.save(screening);
    }

    private record SeatCoordinate(String row, int number, String label) {

        private static final int SEATS_PER_ROW = 10;

        static SeatCoordinate fromIndex(int index) {
            int rowIndex = index / SEATS_PER_ROW;
            int seatNumber = (index % SEATS_PER_ROW) + 1;
            String row = toAlphabetic(rowIndex);
            return new SeatCoordinate(row, seatNumber, row + seatNumber);
        }

        private static String toAlphabetic(int value) {
            StringBuilder builder = new StringBuilder();
            int current = value;
            while (true) {
                int remainder = current % 26;
                builder.insert(0, (char) ('A' + remainder));
                current = (current / 26) - 1;
                if (current < 0) {
                    break;
                }
            }
            return builder.toString();
        }
    }
}
