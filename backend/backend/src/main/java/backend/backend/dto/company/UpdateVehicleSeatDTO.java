package backend.backend.dto.company;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateVehicleSeatDTO {
    @NotBlank
    @Size(max = 10)
    private String seatNumber;

    @NotNull
    @Min(1)
    private Integer floor;

    @NotNull
    private Boolean active;
}
