package backend.backend.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import backend.backend.dto.ComboboxResponse;
import backend.backend.dto.trip.TripCreateDTO;
import backend.backend.dto.trip.TripDTO;
import backend.backend.dto.trip.PublicTripDTO;
import backend.backend.dto.trip.TripSearchDTO;
import backend.backend.dto.trip.TripUpdateDTO;
import backend.backend.entity.Route;
import backend.backend.entity.TripInfo;
import backend.backend.entity.Vehicle;
import backend.backend.entity.Ticket;
import backend.backend.enums.StaffPosition;
import backend.backend.enums.TicketStatus;
import backend.backend.mapper.TripInfoMapper;
import backend.backend.repository.RouteRepository;
import backend.backend.repository.SeatRepository;
import backend.backend.repository.TripInfoRepository;
import backend.backend.repository.TripStaffRepository;
import backend.backend.repository.VehicleRepository;
import backend.backend.repository.TicketRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class TripInfoService {
    private static final List<StaffPosition> TRIP_STAFF_POSITIONS =
            List.of(StaffPosition.DRIVER, StaffPosition.BUS_ASSISTANT);

    private final TripInfoRepository tripInfoRepository;
    private final TripStaffRepository tripStaffRepository;
    private final RouteRepository routeRepository;
    private final VehicleRepository vehicleRepository;
    private final SeatRepository seatRepository;
    private final TicketRepository ticketRepository;
    private final TripInfoMapper tripInfoMapper;

    @Transactional(readOnly = true)
    public List<TripDTO> getAllTrips() {
        return tripInfoRepository.findAll()
                .stream()
                .map(tripInfoMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TripDTO> getAssignedTrips(Long userId) {
        return tripStaffRepository.findAssignedTrips(userId, TRIP_STAFF_POSITIONS)
                .stream()
                .map(tripInfoMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAssignedTripPassengers(Long userId, Long tripId) {
        validateAssignedTrip(userId, tripId);
        return ticketRepository.findAllByTrip_Id(tripId).stream()
                .filter(ticket -> ticket.getStatus() != TicketStatus.CANCELLED)
                .map(this::toPassengerMap)
                .toList();
    }

    public Map<String, Object> updatePassengerCheckIn(
            Long userId, Long tripId, Long ticketId, boolean checkedIn) {
        validateAssignedTrip(userId, tripId);
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy vé"));
        if (!ticket.getTrip().getId().equals(tripId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Vé không thuộc chuyến này");
        }
        if (ticket.getStatus() == TicketStatus.CANCELLED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Vé đã bị hủy");
        }
        ticket.setStatus(checkedIn ? TicketStatus.USED : TicketStatus.CONFIRMED);
        ticketRepository.save(ticket);
        return toPassengerMap(ticket);
    }

    private void validateAssignedTrip(Long userId, Long tripId) {
        boolean assigned = tripStaffRepository.hasActiveAssignment(
                tripId, userId, TRIP_STAFF_POSITIONS);
        if (!assigned) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Bạn không được phân công vào chuyến này");
        }
    }

    private Map<String, Object> toPassengerMap(Ticket ticket) {
        Map<String, Object> item = new HashMap<>();
        item.put("ticketId", ticket.getId());
        item.put("ticketCode", ticket.getTicketCode());
        item.put("passengerName", ticket.getPassenger().getFullName());
        item.put("passengerPhone", ticket.getPassenger().getPhone());
        item.put("seatNumber", ticket.getSeat().getSeatNumber());
        item.put("pickupLocation", ticket.getPickupLocation());
        item.put("dropoffLocation", ticket.getDropoffLocation());
        item.put("status", ticket.getStatus());
        item.put("checkedIn", ticket.getStatus() == TicketStatus.USED);
        return item;
    }

    @Transactional(readOnly = true)
    public TripDTO getTripById(Long id) {
        return tripInfoMapper.toDTO(findTrip(id));
    }

    @Transactional(readOnly = true)
    public List<TripDTO> getTripsByRouteId(Long routeId) {
        return tripInfoRepository.findAllByRoute_Id(routeId)
                .stream()
                .map(tripInfoMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TripDTO> getTripsByVehicleId(Long vehicleId) {
        return tripInfoRepository.findAllByVehicle_Id(vehicleId)
                .stream()
                .map(tripInfoMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TripDTO> searchTrips(TripSearchDTO dto) {
        String departureLocation = normalizeSearchText(dto.getDepartureLocation());
        String arrivalLocation = normalizeSearchText(dto.getArrivalLocation());

        return tripInfoRepository.searchTrips(
                dto.getRouteId(),
                dto.getVehicleId(),
                dto.getStatus(),
                departureLocation,
                arrivalLocation,
                dto.getDepartureFrom(),
                dto.getDepartureTo(),
                dto.getArrivalFrom(),
                dto.getArrivalTo())
                .stream()
                .map(tripInfoMapper::toDTO)
                .toList();
    }

    public TripDTO createTrip(TripCreateDTO dto) {
        TripInfo trip = tripInfoMapper.toEntity(dto);
        trip.setRoute(findRoute(dto.getRouteId()));
        trip.setVehicle(findVehicle(dto.getVehicleId()));
        if (dto.getStatus() != null) {
            trip.setStatus(dto.getStatus());
        }
        return tripInfoMapper.toDTO(tripInfoRepository.save(trip));
    }

    public TripDTO updateTrip(Long id, TripUpdateDTO dto) {
        TripInfo trip = findTrip(id);
        trip.setRoute(findRoute(dto.getRouteId()));
        trip.setVehicle(findVehicle(dto.getVehicleId()));
        trip.setDepartureTime(dto.getDepartureTime());
        trip.setArrivalTime(dto.getArrivalTime());
        trip.setTicketPrice(dto.getTicketPrice());
        trip.setStatus(dto.getStatus());
        return tripInfoMapper.toDTO(tripInfoRepository.save(trip));
    }

    public List<ComboboxResponse> getAvailableTrips() {
        return tripInfoRepository.findAvailableTrips(LocalDateTime.now())
                .stream()
                .map(trip -> new ComboboxResponse(
                        trip.getId().toString(),
                        trip.getRoute().getId() + " - " + trip.getDepartureTime()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PublicTripDTO> getPublicAvailableTrips() {
        LocalDateTime now = LocalDateTime.now();
        return tripInfoRepository.findAvailableTrips(now)
                .stream()
                .map(trip -> {
                    Vehicle vehicle = trip.getVehicle();
                    var company = vehicle.getBusCompany();
                    int availableSeats = seatRepository.findAvailableSeats(
                            vehicle.getId(), trip.getId(), now).size();
                    int totalSeats = seatRepository
                            .findActiveSeatsByVehicleId(vehicle.getId()).size();

                    PublicTripDTO dto = new PublicTripDTO();
                    dto.setId(trip.getId());
                    dto.setDepartureLocation(trip.getRoute().getDepartureLocation());
                    dto.setArrivalLocation(trip.getRoute().getArrivalLocation());
                    dto.setDepartureTime(trip.getDepartureTime());
                    dto.setArrivalTime(trip.getArrivalTime());
                    dto.setTicketPrice(trip.getTicketPrice());
                    dto.setStatus(trip.getStatus());
                    dto.setVehicleName(vehicle.getName());
                    dto.setVehicleType(vehicle.getType().name());
                    dto.setLicensePlate(vehicle.getLicensePlate());
                    dto.setCompanyName(company.getName());
                    dto.setCompanyLogoUrl(company.getLogoUrl());
                    dto.setCompanyCoverUrl(company.getCoverUrl());
                    dto.setCompanyHotline(company.getHotline());
                    dto.setTotalSeats(totalSeats);
                    dto.setAvailableSeats(availableSeats);
                    return dto;
                })
                .toList();
    }

    public void deleteTrip(Long id) {
        tripInfoRepository.delete(findTrip(id));
    }

    private TripInfo findTrip(Long id) {
        return tripInfoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Trip not found"));
    }

    private Route findRoute(Long id) {
        return routeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Route not found"));
    }

    private Vehicle findVehicle(Long id) {
        return vehicleRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vehicle not found"));
    }

    private String normalizeSearchText(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
