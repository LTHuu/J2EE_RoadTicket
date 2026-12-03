package backend.backend.dto.tripstaff;

import backend.backend.enums.StaffPosition;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TripStaffCreateDTO {
    @NotNull(message = "Trip ID is required")
    @Positive(message = "Trip ID must be a positive number")
    private Long tripId;

    @NotNull(message = "User company ID is required")
    @Positive(message = "User company ID must be a positive number")
    private Long userCompanyId;

    @NotNull(message = "Staff position is required")
    private StaffPosition position;
}
