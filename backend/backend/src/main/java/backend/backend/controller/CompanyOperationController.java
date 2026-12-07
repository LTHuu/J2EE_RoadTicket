package backend.backend.controller;

import backend.backend.dto.company.CounterAssignSeatDTO;
import backend.backend.dto.company.CreateTripDTO;
import backend.backend.dto.company.RouteRequestDTO;
import backend.backend.dto.company.StopPointRequestDTO;
import backend.backend.dto.company.UpdateVehicleSeatDTO;
import backend.backend.dto.company.VehicleSeatDTO;
import backend.backend.dto.UBCom.UBComDTO;
import backend.backend.dto.buscompany.BusCompanyDTO;
import backend.backend.dto.buscompany.BusCompanyProfileUpdateDTO;
import backend.backend.dto.vehicle.VehicleCreateDTO;
import backend.backend.dto.vehicle.VehicleDTO;
import backend.backend.dto.vehicle.VehicleUpdateDTO;
import backend.backend.service.CompanyOperationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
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
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Yêu cầu đăng nhập");
    }

    @GetMapping("/profile")
    public ResponseEntity<BusCompanyDTO> getMyProfile(Authentication auth) {
        return ResponseEntity.ok(operationService.getMyCompanyProfile(getOperatorEmail(auth)));
    }

    @PutMapping("/profile")
    public ResponseEntity<BusCompanyDTO> updateMyProfile(
            Authentication auth,
            @RequestBody @Valid BusCompanyProfileUpdateDTO request) {
        return ResponseEntity.ok(operationService.updateMyCompanyProfile(
                getOperatorEmail(auth), request));
    }

    @GetMapping("/routes")
    public ResponseEntity<?> getRoutes(
            Authentication auth,
            @RequestParam(required = false) Long companyId) {
        return ResponseEntity.ok(
                operationService.getCompanyRoutes(getOperatorEmail(auth), companyId));
    }

    @PostMapping("/routes")
    public ResponseEntity<?> createRoute(
            Authentication auth,
            @RequestParam(required = false) Long companyId,
            @RequestBody @Valid RouteRequestDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                operationService.createCompanyRoute(
                        getOperatorEmail(auth), companyId, request));
    }

    @PutMapping("/routes/{routeId}")
    public ResponseEntity<?> updateRoute(
            Authentication auth,
            @RequestParam(required = false) Long companyId,
            @PathVariable Long routeId,
            @RequestBody @Valid RouteRequestDTO request) {
        return ResponseEntity.ok(operationService.updateCompanyRoute(
                getOperatorEmail(auth), companyId, routeId, request));
    }

    @DeleteMapping("/routes/{routeId}")
    public ResponseEntity<?> deleteRoute(
            Authentication auth,
            @RequestParam(required = false) Long companyId,
            @PathVariable Long routeId) {
        operationService.deleteCompanyRoute(
                getOperatorEmail(auth), companyId, routeId);
        return ResponseEntity.ok(Map.of("message", "Đã xóa tuyến đường"));
    }

    @GetMapping("/routes/{routeId}/stop-points")
    public ResponseEntity<?> getRouteStopPoints(
            Authentication auth,
            @RequestParam(required = false) Long companyId,
            @PathVariable Long routeId) {
        return ResponseEntity.ok(operationService.getCompanyRouteStopPoints(
                getOperatorEmail(auth), companyId, routeId));
    }

    @PostMapping("/routes/{routeId}/stop-points")
    public ResponseEntity<?> createRouteStopPoint(
            Authentication auth,
            @RequestParam(required = false) Long companyId,
            @PathVariable Long routeId,
            @RequestBody @Valid StopPointRequestDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                operationService.createCompanyRouteStopPoint(
                        getOperatorEmail(auth), companyId, routeId, request));
    }

    @PutMapping("/routes/{routeId}/stop-points/{stopPointId}")
    public ResponseEntity<?> updateRouteStopPoint(
            Authentication auth,
            @RequestParam(required = false) Long companyId,
            @PathVariable Long routeId,
            @PathVariable Long stopPointId,
            @RequestBody @Valid StopPointRequestDTO request) {
        return ResponseEntity.ok(operationService.updateCompanyRouteStopPoint(
                getOperatorEmail(auth), companyId, routeId, stopPointId, request));
    }

    @DeleteMapping("/routes/{routeId}/stop-points/{stopPointId}")
    public ResponseEntity<?> deleteRouteStopPoint(
            Authentication auth,
            @RequestParam(required = false) Long companyId,
            @PathVariable Long routeId,
            @PathVariable Long stopPointId) {
        operationService.deleteCompanyRouteStopPoint(
                getOperatorEmail(auth), companyId, routeId, stopPointId);
        return ResponseEntity.ok(Map.of("message", "Đã xóa điểm dừng"));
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
            @RequestBody @Valid CreateTripDTO request) {
        operationService.createTrip(getOperatorEmail(auth), companyId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("message", "Tạo chuyến xe thành công"));
    }

    @PutMapping("/trips/{tripId}")
    public ResponseEntity<?> updateTrip(
            Authentication auth,
            @RequestParam(required = false) Long companyId,
            @PathVariable Long tripId,
            @RequestBody @Valid CreateTripDTO request) {
        operationService.updateTrip(getOperatorEmail(auth), companyId, tripId, request);
        return ResponseEntity.ok(Map.of("message", "Cập nhật chuyến xe thành công"));
    }

    @GetMapping("/vehicles")
    public ResponseEntity<List<VehicleDTO>> getVehicles(Authentication auth) {
        return ResponseEntity.ok(
                operationService.getCompanyVehicles(getOperatorEmail(auth)));
    }

    @GetMapping("/statistics")
    public ResponseEntity<?> getStatistics(Authentication auth) {
        return ResponseEntity.ok(
                operationService.getCompanyStatistics(getOperatorEmail(auth)));
    }

    @GetMapping("/staff-members")
    public ResponseEntity<List<UBComDTO>> getCompanyStaffMembers(Authentication auth) {
        return ResponseEntity.ok(
                operationService.getCompanyStaffMembers(getOperatorEmail(auth)));
    }

    @PostMapping("/vehicles")
    public ResponseEntity<VehicleDTO> createVehicle(
            Authentication auth,
            @RequestBody @Valid VehicleCreateDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(operationService.createCompanyVehicle(getOperatorEmail(auth), request));
    }

    @PutMapping("/vehicles/{vehicleId}")
    public ResponseEntity<VehicleDTO> updateVehicle(
            Authentication auth,
            @PathVariable Long vehicleId,
            @RequestBody @Valid VehicleUpdateDTO request) {
        return ResponseEntity.ok(
                operationService.updateCompanyVehicle(getOperatorEmail(auth), vehicleId, request));
    }

    @GetMapping("/vehicles/{vehicleId}/seats")
    public ResponseEntity<List<VehicleSeatDTO>> getVehicleSeats(
            Authentication auth, @PathVariable Long vehicleId) {
        return ResponseEntity.ok(
                operationService.getVehicleSeats(getOperatorEmail(auth), vehicleId));
    }

    @PostMapping("/vehicles/{vehicleId}/seats/sync")
    public ResponseEntity<List<VehicleSeatDTO>> syncVehicleSeats(
            Authentication auth, @PathVariable Long vehicleId) {
        return ResponseEntity.ok(
                operationService.syncVehicleSeats(getOperatorEmail(auth), vehicleId));
    }

    @PutMapping("/vehicles/{vehicleId}/seats/{seatId}")
    public ResponseEntity<VehicleSeatDTO> updateVehicleSeat(
            Authentication auth,
            @PathVariable Long vehicleId,
            @PathVariable Long seatId,
            @RequestBody @Valid UpdateVehicleSeatDTO request) {
        return ResponseEntity.ok(operationService.updateVehicleSeat(
                getOperatorEmail(auth), vehicleId, seatId, request));
    }
}