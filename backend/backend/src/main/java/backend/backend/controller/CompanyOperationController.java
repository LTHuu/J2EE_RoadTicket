package backend.backend.controller;

import backend.backend.dto.company.CounterAssignSeatDTO;
import backend.backend.dto.company.CreateTripDTO;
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
            @RequestParam(required = false) Long companyId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(operationService.getTripsByDate(getOperatorEmail(auth), companyId, date));
    }

    @GetMapping({"/trips/{tripId}/seat-map", "/trips/{tripId}/seats"})
    public ResponseEntity<?> getTripSeats(
            Authentication auth,
            @RequestParam(required = false) Long companyId,
            @PathVariable Long tripId) {
        return ResponseEntity.ok(operationService.getSeatMap(getOperatorEmail(auth), companyId, tripId));
    }

    @PostMapping("/trips/{tripId}/assign-seat")
    public ResponseEntity<?> assignSeat(
            Authentication auth,
            @RequestParam(required = false) Long companyId,
            @PathVariable Long tripId,
            @RequestBody CounterAssignSeatDTO request) {
        operationService.assignSeat(getOperatorEmail(auth), companyId, tripId, request);
        return ResponseEntity.ok(Map.of("message", "Phân vé thành công"));
    }

    @PutMapping("/tickets/{ticketId}/move-seat")
    public ResponseEntity<?> moveSeat(
            Authentication auth,
            @RequestParam(required = false) Long companyId,
            @PathVariable Long ticketId,
            @RequestBody Map<String, Long> body) {
        Long targetId = body.get("targetSeatId") != null ? body.get("targetSeatId") : body.get("newSeatId");
        operationService.moveSeat(getOperatorEmail(auth), companyId, ticketId, targetId);
        return ResponseEntity.ok(Map.of("message", "Đổi ghế thành công"));
    }

    @DeleteMapping("/tickets/{ticketId}")
    public ResponseEntity<?> cancelTicket(
            Authentication auth,
            @RequestParam(required = false) Long companyId,
            @PathVariable Long ticketId) {
        operationService.cancelTicket(getOperatorEmail(auth), companyId, ticketId);
        return ResponseEntity.ok(Map.of("message", "Đã hủy vé và trả ghế trống"));
    }

    @GetMapping("/trip-options")
    public ResponseEntity<?> getTripFormOptions(
            Authentication auth,
            @RequestParam(required = false) Long companyId) {
        return ResponseEntity.ok(operationService.getTripFormOptions(getOperatorEmail(auth), companyId));
    }

    @PostMapping("/trips")
    public ResponseEntity<?> createTrip(
            Authentication auth,
            @RequestParam(required = false) Long companyId,
            @RequestBody CreateTripDTO request) {
        operationService.createTrip(getOperatorEmail(auth), companyId, request);
        return ResponseEntity.ok(Map.of("message", "Tạo chuyến xe thành công"));
    }
}