package backend.backend.dto.booking;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CheckoutTicketDTO {
    private String ticketCode;
    private String seatNumber;
    private BigDecimal price;
}
