package backend.backend.controller;

import backend.backend.service.SeatService;
import backend.backend.dto.ComboboxResponse;
import java.util.List;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/seats")
@RequiredArgsConstructor
public class SeatController {
    private final SeatService seatService;

    @GetMapping("/available")
    public ResponseEntity<List<ComboboxResponse>> getAvailableSeats(
            @RequestParam Long tripId) {
        return ResponseEntity.ok(seatService.getAvailableSeats(tripId));
    }
    
}
