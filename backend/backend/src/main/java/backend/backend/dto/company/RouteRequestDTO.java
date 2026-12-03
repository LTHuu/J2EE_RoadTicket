package backend.backend.dto.company;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RouteRequestDTO {
    @NotBlank
    private String departureLocation;

    @NotBlank
    private String arrivalLocation;

    @DecimalMin("0.01")
    private BigDecimal distanceKm;

    @Min(1)
    private Integer estimatedDurationMinutes;

    @NotNull
    private Boolean active = true;
}
