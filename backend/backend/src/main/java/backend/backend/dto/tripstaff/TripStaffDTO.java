package backend.backend.dto.tripstaff;

import backend.backend.enums.StaffPosition;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TripStaffDTO {
    private Long id;
    private Long tripId;
    private Long userCompanyId;
    private Long userId;
    private String username;
    private Long companyId;
    private String companyName;
    private StaffPosition position;
}
