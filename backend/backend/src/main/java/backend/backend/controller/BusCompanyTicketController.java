package backend.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import backend.backend.dto.ticket.TicketDTO;
import backend.backend.dto.ticket.TicketStatusUpdateDTO;
import backend.backend.service.TicketService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/bus-company/tickets")
@RequiredArgsConstructor
public class BusCompanyTicketController {
    private final TicketService ticketService;

    @GetMapping
    public ResponseEntity<List<TicketDTO>> getMyTickets(
            @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(ticketService.getTicketsForBusCompanyUser(getUserId(jwt)));
    }

    @GetMapping("/{ticketId}")
    public ResponseEntity<TicketDTO> getMyTicketById(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long ticketId) {
        return ResponseEntity.ok(
                ticketService.getTicketForBusCompanyUser(getUserId(jwt), ticketId));
    }

    @PutMapping("/{ticketId}/status")
    public ResponseEntity<TicketDTO> updateMyTicketStatus(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long ticketId,
            @Valid @RequestBody TicketStatusUpdateDTO dto) {
        return ResponseEntity.ok(ticketService.updateTicketStatusForBusCompanyUser(
                getUserId(jwt), ticketId, dto.getStatus()));
    }

    @PutMapping("/bulk-confirm")
    public ResponseEntity<List<TicketDTO>> confirmMyTickets(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody List<Long> ticketIds) {
        return ResponseEntity.ok(
                ticketService.confirmTicketsForBusCompanyUser(getUserId(jwt), ticketIds));
    }

    private Long getUserId(Jwt jwt) {
        Object userIdClaim = jwt.getClaim("userId");
        if (!(userIdClaim instanceof Number userId)) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Invalid access token");
        }
        return userId.longValue();
    }
}
