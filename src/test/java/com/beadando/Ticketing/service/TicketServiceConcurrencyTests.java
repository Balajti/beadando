package com.beadando.Ticketing.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import com.beadando.Ticketing.exception.SeatUnavailableException;
import com.beadando.Ticketing.model.Movie;
import com.beadando.Ticketing.model.Screening;
import com.beadando.Ticketing.model.Ticket;
import com.beadando.Ticketing.repository.MovieRepository;
import com.beadando.Ticketing.repository.ScreeningRepository;
import com.beadando.Ticketing.repository.ScreeningSeatRepository;
import com.beadando.Ticketing.repository.TicketRepository;

@SpringBootTest
class TicketServiceConcurrencyTests {

    @Autowired
    private TicketService ticketService;

    @Autowired
    private MovieRepository movieRepository;

    @Autowired
    private ScreeningRepository screeningRepository;

    @Autowired
    private ScreeningSeatRepository screeningSeatRepository;

    @Autowired
    private ScreeningService screeningService;

    @Autowired
    private TicketRepository ticketRepository;

    @Test
    void shouldPreventOversellingWhenPurchasingConcurrently() throws Exception {
        Movie movie = movieRepository.save(new Movie(null, "Concurrency", "Sci-Fi", 100, LocalDate.now()));

        Screening screening = new Screening();
        screening.setMovie(movie);
        screening.setScreeningTime(LocalDateTime.now().plusDays(2));
        screening.setTotalSeats(2);
        screening.setAvailableSeats(2);
        Screening persistedScreening = screeningService.createScreening(screening);
        Long screeningId = persistedScreening.getId();

        int purchaseAttempts = 5;
        CountDownLatch startGate = new CountDownLatch(1);
        AtomicInteger successfulPurchases = new AtomicInteger();
        AtomicInteger rejectedPurchases = new AtomicInteger();
        List<Future<?>> futures = new ArrayList<>();
        ExecutorService executor = Executors.newFixedThreadPool(purchaseAttempts);
        List<String> seatRequests = List.of("A1", "A2", "A1", "A2", "A1");

        try {
            for (int i = 0; i < purchaseAttempts; i++) {
                final int index = i;
                futures.add(executor.submit(() -> {
                    startGate.await();
                    try {
                        Ticket ticket = new Ticket();
                        Screening ref = new Screening();
                        ref.setId(screeningId);
                        ticket.setScreening(ref);
                        ticket.setSeatNumber(seatRequests.get(index));
                        ticket.setPrice(BigDecimal.valueOf(9.99));
                        ticketService.createTicket(ticket);
                        successfulPurchases.incrementAndGet();
                    } catch (SeatUnavailableException ex) {
                        rejectedPurchases.incrementAndGet();
                    }
                    return null;
                }));
            }

            startGate.countDown();
            for (Future<?> future : futures) {
                future.get();
            }

            assertThat(successfulPurchases.get()).isEqualTo(2);
            assertThat(rejectedPurchases.get()).isEqualTo(purchaseAttempts - 2);

            Screening refreshed = screeningRepository.findById(Objects.requireNonNull(screeningId)).orElseThrow();
            assertThat(refreshed.getAvailableSeats()).isEqualTo(0);
        } finally {
            executor.shutdownNow();
            ticketRepository.deleteAll();
            screeningSeatRepository.deleteAll();
            screeningRepository.deleteAll();
            movieRepository.deleteAll();
        }
    }
}
