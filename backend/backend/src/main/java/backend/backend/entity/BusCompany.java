package backend.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "bus_companies")
@Getter
@Setter
public class BusCompany {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    // Profile nhà xe
    private String code;
    private String hotline;
    private String email;

    @Column(columnDefinition = "TEXT")
    private String address;

    private String logoUrl;
    private String status;

    // TODO: Add an explicit database migration for these profile columns before production deployment.
    @Column(name = "cover_url", length = 500)
    private String coverUrl;

    @Column(name = "legal_name")
    private String legalName;

    // TODO: Validate the year format at the API boundary; consider a numeric type if the API contract allows it.
    @Column(name = "founded_year", length = 10)
    private String foundedYear;

    // TODO: Standardize the comma-separated format used by the UI or model these values as collections.
    @Column(name = "fleet_types", columnDefinition = "TEXT")
    private String fleetTypes;

    @Column(name = "main_corridors", columnDefinition = "TEXT")
    private String mainCorridors;

    @Column(name = "amenities", columnDefinition = "TEXT")
    private String amenities;

    @Column(name = "shuttle_policy", columnDefinition = "TEXT")
    private String shuttlePolicy;

    @Column(name = "cancellation_policy", columnDefinition = "TEXT")
    private String cancellationPolicy;

    @Column(name = "luggage_policy", columnDefinition = "TEXT")
    private String luggagePolicy;
}