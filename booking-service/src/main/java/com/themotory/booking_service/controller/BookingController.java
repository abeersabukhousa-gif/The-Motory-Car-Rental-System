package com.themotory.booking_service.controller;

import com.themotory.booking_service.entity.Booking;
import com.themotory.booking_service.service.BookingService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // Create a booking for the authenticated user
    @PostMapping
    public ResponseEntity<Booking> createBooking(
            @RequestBody Booking booking,
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        Booking savedBooking =
                bookingService.createBooking(booking, userId);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(savedBooking);
    }

    // Get all bookings - ADMIN only
    @GetMapping
    public List<Booking> getAllBookings() {
        return bookingService.getAllBookings();
    }

    // Get bookings belonging to the logged-in user
    @GetMapping("/mine")
    public List<Booking> getMyBookings(
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        return bookingService.getBookingsByUserId(userId);
    }

    // Get one booking
    @GetMapping("/{id}")
    public Booking getBookingById(
            @PathVariable Long id,
            Authentication authentication) {

        if (isAdmin(authentication)) {

            return bookingService.getBookingById(id)
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "Booking not found: " + id
                            )
                    );
        }

        Long userId = getAuthenticatedUserId(authentication);

        return bookingService.getBookingByIdForUser(id, userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Booking not found: " + id
                        )
                );
    }

    // Cancel a booking
    @PutMapping("/{id}/cancel")
    public Booking cancelBooking(
            @PathVariable Long id,
            Authentication authentication) {

        if (isAdmin(authentication)) {
            return bookingService.cancelBooking(id);
        }

        Long userId = getAuthenticatedUserId(authentication);

        return bookingService.cancelBooking(id, userId);
    }

    private Long getAuthenticatedUserId(Authentication authentication) {

        if (authentication == null
                || !(authentication.getPrincipal() instanceof Number)) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User authentication is required"
            );
        }

        return ((Number) authentication.getPrincipal()).longValue();
    }

    private boolean isAdmin(Authentication authentication) {

        return authentication != null
                && authentication.getAuthorities()
                        .stream()
                        .map(GrantedAuthority::getAuthority)
                        .anyMatch("ROLE_ADMIN"::equals);
    }
}