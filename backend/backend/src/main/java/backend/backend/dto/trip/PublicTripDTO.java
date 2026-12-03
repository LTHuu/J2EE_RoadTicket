package backend.backend.dto.trip;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import backend.backend.enums.TripStatus;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PublicTripDTO {
    private Long id;
    private String departureLocation;
    private String arrivalLocation;
    private LocalDateTime departureTime;
    private LocalDateTime arrivalTime;
    private BigDecimal ticketPrice;
    private TripStatus status;
    private String vehicleName;
    private String vehicleType;
    private String licensePlate;
    private String companyName;
    private String companyLogoUrl;
    private String companyCoverUrl;
    private String companyHotline;
    private int totalSeats;
    private int availableSeats;
}
