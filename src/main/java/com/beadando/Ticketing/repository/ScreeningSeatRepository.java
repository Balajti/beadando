package com.beadando.Ticketing.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.beadando.Ticketing.model.ScreeningSeat;

import jakarta.persistence.LockModeType;

@Repository
public interface ScreeningSeatRepository extends JpaRepository<ScreeningSeat, Long> {

    List<ScreeningSeat> findByScreeningIdOrderBySeatRowAscSeatNumberAsc(Long screeningId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select ss from ScreeningSeat ss where ss.screening.id = :screeningId and ss.seatLabel = :seatLabel")
    Optional<ScreeningSeat> findByScreeningIdAndSeatLabelForUpdate(@Param("screeningId") Long screeningId,
            @Param("seatLabel") String seatLabel);

    long countByScreeningIdAndReservedFalse(Long screeningId);

    void deleteByScreeningId(Long screeningId);
}
