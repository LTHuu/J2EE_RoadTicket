package backend.backend.service;

import backend.backend.dto.buscompany.BusCompanyCreateDTO;
import backend.backend.dto.buscompany.BusCompanyDTO;
import backend.backend.dto.buscompany.BusCompanyUpdateDTO;
import backend.backend.entity.BusCompany;
import backend.backend.entity.Route;
import backend.backend.entity.TripInfo;
import backend.backend.enums.BusCompanyImageType;
import backend.backend.enums.TripStatus;
import backend.backend.mapper.BusCompanyMapper;
import backend.backend.repository.BusCompanyRepository;
import backend.backend.repository.TripRepository;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.LocalDateTime;
import java.math.BigDecimal;
import java.util.*;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
@Transactional
public class BusCompanyService {

    private final BusCompanyRepository busCompanyRepository;
    private final TripRepository tripRepository;
    private final BusCompanyMapper busCompanyMapper;
    private final BusCompanyImageStorageService imageStorageService;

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
        List<TripInfo> companyTrips = tripRepository.findUpcomingByCompanyId(
                companyId,
                LocalDateTime.now(),
                List.of(TripStatus.SCHEDULED, TripStatus.BOARDING));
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

    public BusCompanyDTO uploadImage(
            Long id, BusCompanyImageType imageType, MultipartFile file) {
        BusCompany company = findBusCompany(id);
        String oldImageUrl = imageType == BusCompanyImageType.LOGO
                ? company.getLogoUrl()
                : company.getCoverUrl();
        String newImageUrl = imageStorageService.store(id, imageType, file);

        if (imageType == BusCompanyImageType.LOGO) {
            company.setLogoUrl(newImageUrl);
        } else {
            company.setCoverUrl(newImageUrl);
        }

        TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {
                    @Override
                    public void afterCompletion(int status) {
                        if (status == STATUS_COMMITTED) {
                            imageStorageService.deleteStored(oldImageUrl);
                        } else {
                            imageStorageService.deleteStored(newImageUrl);
                        }
                    }
                });

        return busCompanyMapper.toDTO(busCompanyRepository.save(company));
    }

    public void deleteBusCompany(Long id) {
        BusCompany company = findBusCompany(id);
        String logoUrl = company.getLogoUrl();
        String coverUrl = company.getCoverUrl();
        TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {
                    @Override
                    public void afterCompletion(int status) {
                        if (status == STATUS_COMMITTED) {
                            imageStorageService.deleteStored(logoUrl);
                            imageStorageService.deleteStored(coverUrl);
                        }
                    }
                });
        busCompanyRepository.delete(company);
    }

    private BusCompany findBusCompany(Long id) {
        return busCompanyRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy nhà xe với ID: " + id));
    }
}