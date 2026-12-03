package backend.backend.dto.booking;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CheckoutRequestDTO {
    @NotNull
    @Positive
    private Long tripId;

    @NotNull
    @Positive
    private Integer seatCount;

    @NotNull(message = "Pickup stop point is required")
    @Positive(message = "Pickup stop point ID must be positive")
    private Long pickupStopPointId;

    @NotBlank
    @Size(max = 120)
    private String fullName;

    @NotBlank
    @Size(max = 20)
    private String phone;

    @Email
    @Size(max = 255)
    private String email;
}
