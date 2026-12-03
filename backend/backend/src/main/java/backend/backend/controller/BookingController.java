package backend.backend.controller;

import java.util.List;

import backend.backend.dto.booking.CheckoutRequestDTO;
import backend.backend.dto.booking.CheckoutResponseDTO;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import lombok.RequiredArgsConstructor;

import backend.backend.dto.ComboboxResponse;
import backend.backend.service.BookingService;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {
    private final BookingService bookingService;
    
    @GetMapping("/available")
    public ResponseEntity<List<ComboboxResponse>> getAvailableBookings() {
        return ResponseEntity.ok(bookingService.getAvailableBookings());
    }

    @PostMapping("/checkout")
    public ResponseEntity<CheckoutResponseDTO> checkout(
            @Valid @RequestBody CheckoutRequestDTO request,
            @AuthenticationPrincipal Jwt jwt) {
        Long userId = null;
        if (jwt != null) {
            Object userIdClaim = jwt.getClaim("userId");
            if (!(userIdClaim instanceof Number number)) {
                throw new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Invalid access token");
            }
            userId = number.longValue();
        }

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookingService.checkout(request, userId));
    }

    @GetMapping("/my")
    public ResponseEntity<?> getMyBookings(@AuthenticationPrincipal Jwt jwt) {
        Long userId = requireUserId(jwt);
        return ResponseEntity.ok(bookingService.getMyBookings(userId));
    }

    @DeleteMapping("/{bookingId}")
    public ResponseEntity<?> cancelMyBooking(
            @PathVariable Long bookingId,
            @AuthenticationPrincipal Jwt jwt) {
        bookingService.cancelMyBooking(requireUserId(jwt), bookingId);
        return ResponseEntity.ok(java.util.Map.of("message", "Đã hủy booking"));
    }

    @PostMapping("/{bookingId}/mock-payment")
    public ResponseEntity<?> mockPayment(
            @PathVariable Long bookingId,
            @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(
                bookingService.mockPayment(requireUserId(jwt), bookingId));
    }

    private Long requireUserId(Jwt jwt) {
        if (jwt == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Invalid access token");
        }
        Object userIdClaim = jwt.getClaim("userId");
        if (!(userIdClaim instanceof Number number)) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Invalid access token");
        }
        return number.longValue();
    }
}
