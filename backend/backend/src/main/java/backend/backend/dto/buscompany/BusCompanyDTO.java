package backend.backend.dto.buscompany;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class BusCompanyDTO {
    private Long id;
    private String name;
    private String description;
    private String code;
    private String hotline;
    private String email;
    private String address;
    private String logoUrl;
    private String status;
    private String coverUrl;
    private String legalName;
    private String foundedYear;
    private String fleetTypes;
    private String mainCorridors;
    private String amenities;
    private String shuttlePolicy;
    private String cancellationPolicy;
    private String luggagePolicy;
}
