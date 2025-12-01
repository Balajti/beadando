package com.beadando.Ticketing.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.beadando.Ticketing.dto.SeatStatusDto;
import com.beadando.Ticketing.model.Screening;
import com.beadando.Ticketing.service.ScreeningService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/screenings")
@Validated
public class ScreeningController {

    private final ScreeningService screeningService;

    public ScreeningController(ScreeningService screeningService) {
        this.screeningService = screeningService;
    }

    @GetMapping
    public List<Screening> getAllScreenings() {
        return screeningService.getAllScreenings();
    }

    @GetMapping("/{id}")
    public Screening getScreening(@PathVariable Long id) {
        return screeningService.getScreeningById(id);
    }

    @GetMapping("/{id}/seats")
    public List<SeatStatusDto> getSeatMap(@PathVariable Long id) {
        return screeningService.getSeatMap(id);
    }

    @PostMapping
    public ResponseEntity<Screening> createScreening(@Valid @RequestBody Screening screening) {
        Screening created = screeningService.createScreening(screening);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public Screening updateScreening(@PathVariable Long id, @Valid @RequestBody Screening screening) {
        return screeningService.updateScreening(id, screening);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteScreening(@PathVariable Long id) {
        screeningService.deleteScreening(id);
        return ResponseEntity.noContent().build();
    }
}
