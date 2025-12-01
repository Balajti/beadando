package com.beadando.Ticketing.service;

import java.util.List;
import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.beadando.Ticketing.exception.ResourceNotFoundException;
import com.beadando.Ticketing.exception.SeatUnavailableException;
import com.beadando.Ticketing.model.Screening;
import com.beadando.Ticketing.model.ScreeningSeat;
import com.beadando.Ticketing.model.Ticket;
import com.beadando.Ticketing.repository.ScreeningRepository;
import com.beadando.Ticketing.repository.ScreeningSeatRepository;
import com.beadando.Ticketing.repository.TicketRepository;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;
    private final ScreeningRepository screeningRepository;
    private final ScreeningSeatRepository screeningSeatRepository;

    public TicketService(TicketRepository ticketRepository, ScreeningRepository screeningRepository,
            ScreeningSeatRepository screeningSeatRepository) {
        this.ticketRepository = ticketRepository;
        this.screeningRepository = screeningRepository;
        this.screeningSeatRepository = screeningSeatRepository;
    }

    @Transactional(readOnly = true)
    public List<Ticket> getAllTickets() {
        return ticketRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Ticket getTicketById(Long id) {
        return resolveTicket(id);
    }

    @Transactional
    public Ticket createTicket(Ticket ticket) {
        Screening screening = resolveScreeningForUpdate(ticket.getScreening());
        ScreeningSeat seat = resolveSeatForUpdate(screening.getId(), ticket.getSeatNumber());
        reserveSeat(seat, screening);
        ticket.setScreening(screening);
        ticket.setSeatNumber(seat.getSeatLabel());
        return ticketRepository.save(ticket);
    }

    @Transactional
    public Ticket updateTicket(Long id, Ticket updatedTicket) {
        Ticket existing = resolveTicketForUpdate(id);
        Screening originalScreening = resolveScreeningForUpdate(existing.getScreening());
        ScreeningSeat currentSeat = resolveSeatForUpdate(originalScreening.getId(), existing.getSeatNumber());

        Screening targetScreening = originalScreening;
        if (updatedTicket.getScreening() != null && updatedTicket.getScreening().getId() != null
                && !originalScreening.getId().equals(updatedTicket.getScreening().getId())) {
            targetScreening = resolveScreeningForUpdate(updatedTicket.getScreening());
        }

        String requestedSeatLabel = updatedTicket.getSeatNumber();
        if (!targetScreening.getId().equals(originalScreening.getId())) {
            if (requestedSeatLabel == null || requestedSeatLabel.isBlank()) {
                throw new SeatUnavailableException(
                        "Seat selection is required when moving to a different screening");
            }
            ScreeningSeat targetSeat = resolveSeatForUpdate(targetScreening.getId(), requestedSeatLabel);
            if (targetSeat.isReserved()) {
                throw new SeatUnavailableException(
                        "Seat %s is already reserved".formatted(targetSeat.getSeatLabel()));
            }
            releaseSeat(currentSeat, originalScreening);
            reserveSeat(targetSeat, targetScreening);
            existing.setScreening(targetScreening);
            existing.setSeatNumber(targetSeat.getSeatLabel());
        } else if (requestedSeatLabel != null
                && !requestedSeatLabel.isBlank()
                && !currentSeat.getSeatLabel().equals(requestedSeatLabel)) {
            ScreeningSeat targetSeat = resolveSeatForUpdate(originalScreening.getId(), requestedSeatLabel);
            if (targetSeat.isReserved()) {
                throw new SeatUnavailableException(
                        "Seat %s is already reserved".formatted(targetSeat.getSeatLabel()));
            }
            releaseSeat(currentSeat, originalScreening);
            reserveSeat(targetSeat, originalScreening);
            existing.setSeatNumber(targetSeat.getSeatLabel());
        }

        existing.setPrice(updatedTicket.getPrice());
        return ticketRepository.save(existing);
    }

    @Transactional
    public void deleteTicket(Long id) {
        Ticket ticket = resolveTicketForUpdate(id);
        Screening screening = resolveScreeningForUpdate(ticket.getScreening());
        ScreeningSeat seat = resolveSeatForUpdate(screening.getId(), ticket.getSeatNumber());
        releaseSeat(seat, screening);
        ticketRepository.delete(ticket);
    }

    private Ticket resolveTicket(Long id) {
        Long ticketId = Objects.requireNonNull(id);
        return ticketRepository.findById(ticketId)
        .orElseThrow(() -> new ResourceNotFoundException("Ticket %d not found".formatted(ticketId)));
    }

    private Screening resolveScreeningForUpdate(Screening screening) {
        if (screening == null || screening.getId() == null) {
            throw new ResourceNotFoundException("Screening reference is required for ticket");
        }
        Long screeningId = Objects.requireNonNull(screening.getId());
        return screeningRepository.findByIdForUpdate(screeningId)
                .orElseThrow(() -> new ResourceNotFoundException("Screening %d not found".formatted(screeningId)));
    }

    private Ticket resolveTicketForUpdate(Long id) {
        Long ticketId = Objects.requireNonNull(id);
        return ticketRepository.findByIdForUpdate(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket %d not found".formatted(ticketId)));
    }

    private ScreeningSeat resolveSeatForUpdate(Long screeningId, String seatLabel) {
    Long resolvedScreeningId = Objects.requireNonNull(screeningId);
    if (seatLabel == null || seatLabel.isBlank()) {
            throw new SeatUnavailableException("Seat selection is required for screening %d".formatted(resolvedScreeningId));
        }
    String normalizedLabel = seatLabel.trim().toUpperCase();
    return screeningSeatRepository.findByScreeningIdAndSeatLabelForUpdate(resolvedScreeningId, normalizedLabel)
                .orElseThrow(() -> new ResourceNotFoundException(
            "Seat %s not found for screening %d".formatted(normalizedLabel, resolvedScreeningId)));
    }

    private void reserveSeat(ScreeningSeat seat, Screening screening) {
        if (seat.isReserved()) {
            throw new SeatUnavailableException(
                    "Seat %s is already reserved".formatted(seat.getSeatLabel()));
        }
        seat.setReserved(true);
        screeningSeatRepository.save(seat);
        refreshAvailability(screening);
    }

    private void releaseSeat(ScreeningSeat seat, Screening screening) {
        if (!seat.isReserved()) {
            return;
        }
        seat.setReserved(false);
        screeningSeatRepository.save(seat);
        refreshAvailability(screening);
    }

    private void refreshAvailability(Screening screening) {
        long freeSeats = screeningSeatRepository.countByScreeningIdAndReservedFalse(screening.getId());
        screening.setAvailableSeats(Math.toIntExact(freeSeats));
        screeningRepository.save(screening);
    }
}
