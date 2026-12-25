package com.themotory.booking_service.repository;

import com.themotory.booking_service.entity.Booking;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query("""
        SELECT COUNT(b) > 0
        FROM Booking b
        WHERE b.vehicleId = :vehicleId
        AND b.status = 'CONFIRMED'
        AND b.startDate < :endDate
        AND b.endDate > :startDate
    """)
    boolean existsOverlappingBooking(
            @Param("vehicleId") Long vehicleId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    // Get bookings belonging to a specific user
    List<Booking> findByUserIdOrderByIdDesc(Long userId);
}