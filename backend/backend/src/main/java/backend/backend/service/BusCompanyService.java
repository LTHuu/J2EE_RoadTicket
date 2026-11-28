package backend.backend.service;

import backend.backend.dto.buscompany.BusCompanyCreateDTO;
import backend.backend.dto.buscompany.BusCompanyDTO;
import backend.backend.dto.buscompany.BusCompanyUpdateDTO;
import backend.backend.entity.BusCompany;
import backend.backend.entity.Route;
import backend.backend.entity.TripInfo;
import backend.backend.mapper.BusCompanyMapper;
import backend.backend.repository.BusCompanyRepository;
import backend.backend.repository.TripRepository;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.math.BigDecimal;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional
public class BusCompanyService {

    private final BusCompanyRepository busCompanyRepository;
    private final TripRepository tripRepository;
    private final BusCompanyMapper busCompanyMapper;

    @Transactional(readOnly = true)
    public List<BusCompanyDTO> getAllBusCompanies() {
        return busCompanyRepository.findAll()
                .stream()
                .map(busCompanyMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public BusCompanyDTO getBusCompanyById(Long id) {
        return busCompanyMapper.toDTO(findBusCompany(id));
    }

    // Tổng hợp các tuyến đường khai thác từ bảng trips của nhà xe
    public List<Map<String, Object>> getOperatingRoutesByCompanyId(Long companyId) {
        List<TripInfo> companyTrips = tripRepository.findAllByCompanyId(companyId);
        Map<Long, Map<String, Object>> routeMap = new LinkedHashMap<>();

        for (TripInfo trip : companyTrips) {
            Route r = trip.getRoute();
            if (r == null)
                continue;

            if (!routeMap.containsKey(r.getId())) {
                Long durationMinutes = null;
                if (trip.getDepartureTime() != null && trip.getArrivalTime() != null) {
                    durationMinutes = Duration.between(trip.getDepartureTime(), trip.getArrivalTime()).toMinutes();
                }

                Map<String, Object> item = new HashMap<>();
                item.put("id", r.getId());
                item.put("routeId", r.getId());
                item.put("departureLocation", r.getDepartureLocation());
                item.put("arrivalLocation", r.getArrivalLocation());
                item.put("distanceKm", r.getDistanceKm());
                item.put("durationMinutes", durationMinutes);
                item.put("estimatedDuration", durationMinutes);
                item.put("ticketPrice", trip.getTicketPrice());
                item.put("minPrice", trip.getTicketPrice());
                item.put("tripCount", 1);
                routeMap.put(r.getId(), item);
            } else {
                Map<String, Object> existing = routeMap.get(r.getId());
                existing.put("tripCount", (int) existing.get("tripCount") + 1);

                BigDecimal currentMin = (BigDecimal) existing.get("minPrice");
                if (trip.getTicketPrice() != null
                        && (currentMin == null || trip.getTicketPrice().compareTo(currentMin) < 0)) {
                    existing.put("minPrice", trip.getTicketPrice());
                    existing.put("ticketPrice", trip.getTicketPrice());
                }
            }
        }

        return new ArrayList<>(routeMap.values());
    }

    public BusCompanyDTO createBusCompany(BusCompanyCreateDTO dto) {
        BusCompany busCompany = busCompanyMapper.toEntity(dto);
        return busCompanyMapper.toDTO(busCompanyRepository.save(busCompany));
    }

    public BusCompanyDTO updateBusCompany(Long id, BusCompanyUpdateDTO companyDetails) {
        BusCompany company = busCompanyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy nhà xe với ID: " + id));

        company.setName(companyDetails.getName());
        company.setDescription(companyDetails.getDescription());
        company.setHotline(companyDetails.getHotline());
        company.setEmail(companyDetails.getEmail());
        company.setAddress(companyDetails.getAddress());
        company.setLogoUrl(companyDetails.getLogoUrl());
        company.setCoverUrl(companyDetails.getCoverUrl());

        company.setLegalName(companyDetails.getLegalName());
        company.setFoundedYear(companyDetails.getFoundedYear());
        company.setFleetTypes(companyDetails.getFleetTypes());
        company.setMainCorridors(companyDetails.getMainCorridors());
        company.setAmenities(companyDetails.getAmenities());
        company.setShuttlePolicy(companyDetails.getShuttlePolicy());
        company.setCancellationPolicy(companyDetails.getCancellationPolicy());
        company.setLuggagePolicy(companyDetails.getLuggagePolicy());
        if (companyDetails.getCode() != null) {
            company.setCode(companyDetails.getCode());
        }
        if (companyDetails.getStatus() != null) {
            company.setStatus(companyDetails.getStatus());
        }

        return busCompanyMapper.toDTO(busCompanyRepository.save(company));
    }

    public void deleteBusCompany(Long id) {
        busCompanyRepository.delete(findBusCompany(id));
    }

    private BusCompany findBusCompany(Long id) {
        return busCompanyRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy nhà xe với ID: " + id));
    }
}