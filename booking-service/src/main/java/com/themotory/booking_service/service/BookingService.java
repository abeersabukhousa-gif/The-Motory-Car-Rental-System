package com.themotory.booking_service.service;

import com.themotory.booking_service.entity.Booking;
import com.themotory.booking_service.repository.BookingRepository;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final RestClient vehicleServiceClient;

    public BookingService(BookingRepository bookingRepository) {

        this.bookingRepository = bookingRepository;

        this.vehicleServiceClient = RestClient.builder()
                .baseUrl("http://vehicle-service:8080")
                .build();
    }

    // Create booking for the authenticated user
    public Booking createBooking(Booking booking, Long authenticatedUserId) {

        if (authenticatedUserId == null || authenticatedUserId <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid user authentication"
            );
        }

        // Never trust the user ID sent by the frontend.
        booking.setUserId(authenticatedUserId);

        if (booking.getVehicleId() == null
                || booking.getStartDate() == null
                || booking.getEndDate() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vehicle ID and booking dates are required"
            );
        }

        if (!booking.getEndDate().isAfter(booking.getStartDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "End date must be after start date"
            );
        }

        Map vehicle = getVehicle(booking.getVehicleId());

        String status = String.valueOf(vehicle.get("status"));

        if (!"AVAILABLE".equalsIgnoreCase(status)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Vehicle is not available"
            );
        }

        boolean overlapping = bookingRepository.existsOverlappingBooking(
                booking.getVehicleId(),
                booking.getStartDate(),
                booking.getEndDate()
        );

        if (overlapping) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Vehicle is already booked for these dates"
            );
        }

        Object priceValue = vehicle.get("dailyPrice");

        if (priceValue == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vehicle daily price is missing"
            );
        }

        BigDecimal dailyPrice = new BigDecimal(priceValue.toString());

        long days = ChronoUnit.DAYS.between(
                booking.getStartDate(),
                booking.getEndDate()
        );

        booking.setTotalPrice(
                dailyPrice.multiply(BigDecimal.valueOf(days))
        );

        booking.setStatus("CONFIRMED");

        return bookingRepository.save(booking);
    }

    private Map getVehicle(Long vehicleId) {

        try {
            return vehicleServiceClient.get()
                    .uri("/api/vehicles/{id}", vehicleId)
                    .retrieve()
                    .body(Map.class);

        } catch (HttpClientErrorException.NotFound ex) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Vehicle not found: " + vehicleId
            );
        }
    }

    // Get all bookings (ADMIN)
    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    // Get bookings belonging to one user
    public List<Booking> getBookingsByUserId(Long userId) {
        return bookingRepository.findByUserIdOrderByIdDesc(userId);
    }

    // Get booking by ID
    public Optional<Booking> getBookingById(Long id) {
        return bookingRepository.findById(id);
    }

    // Get booking only if it belongs to the authenticated user
    public Optional<Booking> getBookingByIdForUser(Long id, Long userId) {

        return bookingRepository.findById(id)
                .filter(booking -> userId.equals(booking.getUserId()));
    }

    // Cancel booking (ADMIN)
    public Booking cancelBooking(Long id) {

        Booking booking = findBooking(id);

        return updateBookingStatus(booking);
    }

    // Cancel booking only if it belongs to the authenticated user
    public Booking cancelBooking(Long id, Long userId) {

        Booking booking = findBooking(id);

        if (!userId.equals(booking.getUserId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot cancel another user's booking"
            );
        }

        return updateBookingStatus(booking);
    }

    private Booking findBooking(Long id) {

        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Booking not found: " + id
                ));
    }

    private Booking updateBookingStatus(Booking booking) {

        if ("CANCELLED".equalsIgnoreCase(booking.getStatus())) {
            return booking;
        }

        if (!"CONFIRMED".equalsIgnoreCase(booking.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only confirmed bookings can be cancelled"
            );
        }

        booking.setStatus("CANCELLED");

        return bookingRepository.save(booking);
    }
}