package backend.backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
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

}
