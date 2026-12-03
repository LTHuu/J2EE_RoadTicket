package backend.backend.dto.company;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class VehicleSeatDTO {
    private Long id;
    private Long vehicleId;
    private String seatNumber;
    private Integer floor;
    private Boolean active;
}
