package com.beadando.Ticketing.dto;

public record SeatStatusDto(
    String seatLabel, 
    String seatRow, 
    int seatNumber, 
    boolean reserved
) {
}
