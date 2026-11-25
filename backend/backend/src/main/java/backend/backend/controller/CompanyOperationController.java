package backend.backend.controller;

import backend.backend.dto.company.CounterAssignSeatDTO;
import backend.backend.service.CompanyOperationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/company")
@CrossOrigin(origins = "http://localhost:5173")
public class CompanyOperationController {

    @Autowired
    private CompanyOperationService operationService;

    private String getOperatorEmail(Authentication auth) {
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getName())) {
            return auth.getName();
        }
        return "futa@roadticket.vn";
    }

    @GetMapping("/trips")
    public ResponseEntity<?> getTrips(
            Authentication auth,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity
                .ok(operationService.getTripsByDate(getOperatorEmail(auth), date != null ? date : LocalDate.now()));
    }

    @GetMapping("/trips/{tripId}/seat-map")
    public ResponseEntity<?> getSeatMap(Authentication auth, @PathVariable Long tripId) {
        return ResponseEntity.ok(operationService.getSeatMap(getOperatorEmail(auth), tripId));
    }

    @PostMapping("/trips/{tripId}/assign-seat")
    public ResponseEntity<?> assignSeat(
            Authentication auth,
            @PathVariable Long tripId,
            @RequestBody CounterAssignSeatDTO request) {
        operationService.assignSeat(getOperatorEmail(auth), tripId, request);
        return ResponseEntity.ok(Map.of("message", "Phân vé thành công"));
    }

    @PutMapping("/tickets/{ticketId}/move-seat")
    public ResponseEntity<?> moveSeat(
            Authentication auth,
            @PathVariable Long ticketId,
            @RequestBody Map<String, Long> body) {
        operationService.moveSeat(getOperatorEmail(auth), ticketId, body.get("targetSeatId"));
        return ResponseEntity.ok(Map.of("message", "Đổi ghế thành công"));
    }

    @DeleteMapping("/tickets/{ticketId}")
    public ResponseEntity<?> cancelTicket(Authentication auth, @PathVariable Long ticketId) {
        operationService.cancelTicket(getOperatorEmail(auth), ticketId);
        return ResponseEntity.ok(Map.of("message", "Đã hủy vé và trả ghế"));
    }
}