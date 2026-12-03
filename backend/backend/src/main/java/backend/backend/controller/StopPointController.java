package backend.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import backend.backend.dto.stopPoint.StopPointDTO;
import backend.backend.service.StopPointService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/trips")
@RequiredArgsConstructor
public class StopPointController {
    private final StopPointService stopPointService;

    @GetMapping("/public/{tripId}/stop-points")
    public ResponseEntity<List<StopPointDTO>> getPublicStopPoints(
            @PathVariable Long tripId) {
        return ResponseEntity.ok(
                stopPointService.getPublicStopsForTrip(tripId));
    }

    @GetMapping("/{tripId}/stop-points")
    public ResponseEntity<List<StopPointDTO>> getStopPointsForAssignedTrip(
            @PathVariable Long tripId,
            @AuthenticationPrincipal Jwt jwt) {
        Object userIdClaim = jwt.getClaim("userId");
        if (!(userIdClaim instanceof Number userId)) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Invalid access token");
        }

        return ResponseEntity.ok(
                stopPointService.getStopsForAssignedTrip(tripId, userId.longValue()));
    }
}
