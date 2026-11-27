package backend.backend.dto.ticket;

import backend.backend.enums.TicketStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TicketStatusUpdateDTO {
    @NotNull(message = "Ticket status is required")
    private TicketStatus status;
}
