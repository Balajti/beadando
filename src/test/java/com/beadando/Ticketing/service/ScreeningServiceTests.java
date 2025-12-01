package com.beadando.Ticketing.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import com.beadando.Ticketing.dto.SeatStatusDto;
import com.beadando.Ticketing.exception.SeatCapacityException;
import com.beadando.Ticketing.model.Movie;
import com.beadando.Ticketing.model.Screening;
import com.beadando.Ticketing.model.ScreeningSeat;
import com.beadando.Ticketing.model.Ticket;
import com.beadando.Ticketing.repository.MovieRepository;
import com.beadando.Ticketing.repository.ScreeningRepository;
import com.beadando.Ticketing.repository.ScreeningSeatRepository;

@SpringBootTest
class ScreeningServiceTests {

    @Autowired
    private ScreeningService screeningService;

    @Autowired
    private TicketService ticketService;

    @Autowired
    private MovieRepository movieRepository;

    @Autowired
    private ScreeningRepository screeningRepository;

    @Autowired
    private ScreeningSeatRepository screeningSeatRepository;

    @Test
    @Transactional
    void shouldPreventReducingSeatsBelowTicketsSold() {
        Screening persistedScreening = persistScreening("Test Movie", 5);
        Long screeningId = Objects.requireNonNull(persistedScreening.getId());

        Ticket ticket = new Ticket();
        Screening screeningRef = new Screening();
        screeningRef.setId(screeningId);
        ticket.setScreening(screeningRef);
        ticket.setSeatNumber("A1");
        ticket.setPrice(BigDecimal.TEN);
        ticketService.createTicket(ticket);

        Screening updatePayload = new Screening();
        updatePayload.setTotalSeats(0);

        assertThatThrownBy(() -> screeningService.updateScreening(screeningId, updatePayload))
                .isInstanceOf(SeatCapacityException.class);
    }

    @Test
    @Transactional
    void shouldCreateSeatLayoutAndAvailabilityFromTotalSeats() {
        Screening screening = persistScreening("Layout", 12);
        Long screeningId = Objects.requireNonNull(screening.getId());

        long freeSeats = screeningSeatRepository.countByScreeningIdAndReservedFalse(screeningId);
        Screening refreshed = screeningRepository.findById(screeningId).orElseThrow();

        assertThat(freeSeats).isEqualTo(12);
        assertThat(refreshed.getAvailableSeats()).isEqualTo(12);
    }

    @Test
    @Transactional
    void shouldExpandAndTrimSeatLayoutWhenUpdating() {
        Screening screening = persistScreening("Resize", 5);
        Long screeningId = Objects.requireNonNull(screening.getId());

        Screening expandPayload = new Screening();
        expandPayload.setTotalSeats(12);
        screeningService.updateScreening(screeningId, expandPayload);

        List<ScreeningSeat> expanded = screeningSeatRepository
            .findByScreeningIdOrderBySeatRowAscSeatNumberAsc(screeningId);
        assertThat(expanded).hasSize(12);
        assertThat(expanded.get(10).getSeatLabel()).isEqualTo("B1");

        Screening shrinkPayload = new Screening();
        shrinkPayload.setTotalSeats(4);
        screeningService.updateScreening(screeningId, shrinkPayload);

        List<ScreeningSeat> shrunk = screeningSeatRepository
            .findByScreeningIdOrderBySeatRowAscSeatNumberAsc(screeningId);
        assertThat(shrunk).hasSize(4);
        assertThat(shrunk.get(shrunk.size() - 1).getSeatLabel()).isEqualTo("A4");
    }

    @Test
    @Transactional
    void shouldReturnSeatMapWithReservationState() {
        Screening screening = persistScreening("Seat Map", 3);
        Long screeningId = Objects.requireNonNull(screening.getId());
        createTicket(screeningId, "A1");

        List<SeatStatusDto> seatMap = screeningService.getSeatMap(screeningId);

        assertThat(seatMap).hasSize(3);
        assertThat(seatMap.get(0).seatLabel()).isEqualTo("A1");
        assertThat(seatMap.get(0).reserved()).isTrue();
        assertThat(seatMap.get(1).reserved()).isFalse();
    }

    @Test
    @Transactional
    void shouldPreventDeletingScreeningWithTickets() {
        Screening screening = persistScreening("Delete Block", 2);
        Long screeningId = Objects.requireNonNull(screening.getId());
        createTicket(screeningId, "A1");

        assertThatThrownBy(() -> screeningService.deleteScreening(screeningId))
                .isInstanceOf(SeatCapacityException.class);
    }

    @Test
    @Transactional
    void shouldDeleteScreeningAndSeatLayoutWhenNoTickets() {
        Screening screening = persistScreening("Delete Free", 2);
        Long screeningId = Objects.requireNonNull(screening.getId());

        screeningService.deleteScreening(screeningId);

        assertThat(screeningRepository.findById(screeningId)).isEmpty();
        assertThat(screeningSeatRepository
            .findByScreeningIdOrderBySeatRowAscSeatNumberAsc(screeningId)).isEmpty();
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

    private Ticket createTicket(Long screeningId, String seatLabel) {
        Ticket ticket = new Ticket();
        Screening screeningRef = new Screening();
        screeningRef.setId(screeningId);
        ticket.setScreening(screeningRef);
        ticket.setSeatNumber(seatLabel);
        ticket.setPrice(BigDecimal.ONE);
        return ticketService.createTicket(ticket);
    }
}
