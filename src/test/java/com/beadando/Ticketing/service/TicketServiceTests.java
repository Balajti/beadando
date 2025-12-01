package com.beadando.Ticketing.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import com.beadando.Ticketing.exception.SeatUnavailableException;
import com.beadando.Ticketing.model.Movie;
import com.beadando.Ticketing.model.Screening;
import com.beadando.Ticketing.model.ScreeningSeat;
import com.beadando.Ticketing.model.Ticket;
import com.beadando.Ticketing.repository.MovieRepository;
import com.beadando.Ticketing.repository.ScreeningRepository;
import com.beadando.Ticketing.repository.ScreeningSeatRepository;

@SpringBootTest
class TicketServiceTests {

    @Autowired
    private TicketService ticketService;

    @Autowired
    private ScreeningService screeningService;

    @Autowired
    private MovieRepository movieRepository;

    @Autowired
    private ScreeningRepository screeningRepository;

    @Autowired
    private ScreeningSeatRepository screeningSeatRepository;

    @Test
    @Transactional
    void shouldCreateTicketReserveSeatAndNormalizeLabel() {
        Screening screening = persistScreening("Create Ticket", 5);
        int totalSeats = screening.getTotalSeats();

        Ticket ticket = new Ticket();
        Screening screeningRef = new Screening();
        screeningRef.setId(screening.getId());
        ticket.setScreening(screeningRef);
        ticket.setSeatNumber("  a1  ");
        ticket.setPrice(BigDecimal.valueOf(12));

        Ticket saved = ticketService.createTicket(ticket);

        assertThat(saved.getSeatNumber()).isEqualTo("A1");
        ScreeningSeat reservedSeat = screeningSeatRepository
                .findByScreeningIdAndSeatLabelForUpdate(screening.getId(), "A1")
                .orElseThrow();
        assertThat(reservedSeat.isReserved()).isTrue();
        Screening refreshed = screeningRepository.findById(screening.getId()).orElseThrow();
        assertThat(refreshed.getAvailableSeats()).isEqualTo(totalSeats - 1);
    }

    @Test
    @Transactional
    void shouldUpdateTicketWithinSameScreeningAndMoveSeat() {
        Screening screening = persistScreening("Seat Move", 3);
        Ticket created = createTicket(screening, "A1");

        Ticket updatePayload = new Ticket();
        updatePayload.setSeatNumber("A2");
        updatePayload.setPrice(BigDecimal.valueOf(18));

        Ticket updated = ticketService.updateTicket(created.getId(), updatePayload);

        ScreeningSeat originalSeat = screeningSeatRepository
                .findByScreeningIdAndSeatLabelForUpdate(screening.getId(), "A1")
                .orElseThrow();
        ScreeningSeat targetSeat = screeningSeatRepository
                .findByScreeningIdAndSeatLabelForUpdate(screening.getId(), "A2")
                .orElseThrow();
        assertThat(originalSeat.isReserved()).isFalse();
        assertThat(targetSeat.isReserved()).isTrue();
        assertThat(updated.getSeatNumber()).isEqualTo("A2");
    }

    @Test
    @Transactional
    void shouldRequireSeatSelectionWhenChangingScreening() {
        Screening original = persistScreening("Original", 2);
        Screening target = persistScreening("Target", 2);
        Ticket created = createTicket(original, "A1");

        Ticket updatePayload = new Ticket();
        Screening targetRef = new Screening();
        targetRef.setId(target.getId());
        updatePayload.setScreening(targetRef);
        updatePayload.setPrice(BigDecimal.valueOf(25));

        assertThatThrownBy(() -> ticketService.updateTicket(created.getId(), updatePayload))
                .isInstanceOf(SeatUnavailableException.class)
                .hasMessageContaining("Seat selection is required");
    }

    @Test
    @Transactional
    void shouldReleaseSeatWhenDeletingTicket() {
        Screening screening = persistScreening("Delete Ticket", 2);
        Ticket created = createTicket(screening, "A1");

        ticketService.deleteTicket(created.getId());

        ScreeningSeat seat = screeningSeatRepository
                .findByScreeningIdAndSeatLabelForUpdate(screening.getId(), "A1")
                .orElseThrow();
        Screening refreshed = screeningRepository.findById(screening.getId()).orElseThrow();
        assertThat(seat.isReserved()).isFalse();
        assertThat(refreshed.getAvailableSeats()).isEqualTo(screening.getTotalSeats());
    }

    private Screening persistScreening(String title, int totalSeats) {
        Movie movie = movieRepository.save(new Movie(null, title, "Drama", 120, LocalDate.now()));
        Screening screening = new Screening();
        screening.setMovie(movie);
        screening.setScreeningTime(LocalDateTime.now().plusDays(1));
        screening.setTotalSeats(totalSeats);
        screening.setAvailableSeats(totalSeats);
        return screeningService.createScreening(screening);
    }

    private Ticket createTicket(Screening screening, String seatLabel) {
        Ticket ticket = new Ticket();
        Screening ref = new Screening();
        ref.setId(screening.getId());
        ticket.setScreening(ref);
        ticket.setSeatNumber(seatLabel);
        ticket.setPrice(BigDecimal.TEN);
        return ticketService.createTicket(ticket);
    }
}
