package backend.backend.dto.company;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class StopPointRequestDTO {
    @NotBlank
    private String name;

    @NotBlank
    private String address;

    @NotNull
    @Min(1)
    private Integer sequenceNumber;

    @NotNull
    private Boolean active = true;
}
