package backend.backend.dto.booking;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import backend.backend.enums.BookingStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CheckoutResponseDTO {
    private Long bookingId;
    private String bookingCode;
    private BookingStatus status;
    private LocalDateTime expiresAt;
    private BigDecimal totalAmount;
    private List<CheckoutTicketDTO> tickets;
}
