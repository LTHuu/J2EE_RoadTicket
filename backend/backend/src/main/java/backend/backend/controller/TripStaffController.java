package backend.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import backend.backend.dto.tripstaff.TripStaffCreateDTO;
import backend.backend.dto.tripstaff.TripStaffDTO;
import backend.backend.dto.tripstaff.TripStaffUpdateDTO;
import backend.backend.service.TripStaffService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/trip-staff")
@RequiredArgsConstructor
public class TripStaffController {
    private final TripStaffService tripStaffService;

    @GetMapping
    public ResponseEntity<List<TripStaffDTO>> getAllTripStaff() {
        return ResponseEntity.ok(tripStaffService.getAllTripStaff());
    }

    @GetMapping("/trip/{tripId}")
    public ResponseEntity<List<TripStaffDTO>> getTripStaffByTripId(@PathVariable Long tripId) {
        return ResponseEntity.ok(tripStaffService.getTripStaffByTripId(tripId));
    }

    @GetMapping("/user-company/{userCompanyId}")
    public ResponseEntity<List<TripStaffDTO>> getTripStaffByUserCompanyId(
            @PathVariable Long userCompanyId) {
        return ResponseEntity.ok(tripStaffService.getTripStaffByUserCompanyId(userCompanyId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TripStaffDTO> getTripStaffById(@PathVariable Long id) {
        return ResponseEntity.ok(tripStaffService.getTripStaffById(id));
    }

    @PostMapping
    public ResponseEntity<TripStaffDTO> createTripStaff(
            @Valid @RequestBody TripStaffCreateDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(tripStaffService.createTripStaff(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TripStaffDTO> updateTripStaff(
            @PathVariable Long id,
            @Valid @RequestBody TripStaffUpdateDTO dto) {
        return ResponseEntity.ok(tripStaffService.updateTripStaff(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTripStaff(@PathVariable Long id) {
        tripStaffService.deleteTripStaff(id);
        return ResponseEntity.noContent().build();
    }
}
