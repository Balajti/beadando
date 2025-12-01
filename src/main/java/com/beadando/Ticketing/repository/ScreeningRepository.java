package com.beadando.Ticketing.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.beadando.Ticketing.model.Screening;

import jakarta.persistence.LockModeType;

@Repository
public interface ScreeningRepository extends JpaRepository<Screening, Long> {

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select s from Screening s where s.id = :id")
	Optional<Screening> findByIdForUpdate(@Param("id") Long id);
}
