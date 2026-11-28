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

    @Column(name = "cover_url", length = 500)
    private String coverUrl;

    public String getCoverUrl() {
        return coverUrl;
    }

    public void setCoverUrl(String coverUrl) {
        this.coverUrl = coverUrl;
    }

    @Column(name = "legal_name")
    private String legalName;

    public String getLegalName() {
        return legalName;
    }

    public void setLegalName(String legalName) {
        this.legalName = legalName;
    }

    @Column(name = "founded_year", length = 10)
    private String foundedYear;

    public String getFoundedYear() {
        return foundedYear;
    }

    public void setFoundedYear(String foundedYear) {
        this.foundedYear = foundedYear;
    }

    @Column(name = "fleet_types", columnDefinition = "TEXT")
    private String fleetTypes;

    public String getFleetTypes() {
        return fleetTypes;
    }

    public void setFleetTypes(String fleetTypes) {
        this.fleetTypes = fleetTypes;
    }

    @Column(name = "main_corridors", columnDefinition = "TEXT")
    private String mainCorridors;

    public String getMainCorridors() {
        return mainCorridors;
    }

    public void setMainCorridors(String mainCorridors) {
        this.mainCorridors = mainCorridors;
    }

    @Column(name = "amenities", columnDefinition = "TEXT")
    private String amenities;

    public String getAmenities() {
        return amenities;
    }

    public void setAmenities(String amenities) {
        this.amenities = amenities;
    }

    @Column(name = "shuttle_policy", columnDefinition = "TEXT")
    private String shuttlePolicy;

    public String getShuttlePolicy() {
        return shuttlePolicy;
    }

    public void setShuttlePolicy(String shuttlePolicy) {
        this.shuttlePolicy = shuttlePolicy;
    }

    @Column(name = "cancellation_policy", columnDefinition = "TEXT")
    private String cancellationPolicy;

    public String getCancellationPolicy() {
        return cancellationPolicy;
    }

    public void setCancellationPolicy(String cancellationPolicy) {
        this.cancellationPolicy = cancellationPolicy;
    }

    @Column(name = "luggage_policy", columnDefinition = "TEXT")
    private String luggagePolicy;

    public String getLuggagePolicy() {
        return luggagePolicy;
    }

    public void setLuggagePolicy(String luggagePolicy) {
        this.luggagePolicy = luggagePolicy;
    }
}