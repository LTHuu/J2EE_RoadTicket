package backend.backend.service;

import backend.backend.dto.company.CounterAssignSeatDTO;
import backend.backend.dto.company.CreateTripDTO;
import backend.backend.dto.company.SeatSlotDTO;
import backend.backend.dto.company.RouteRequestDTO;
import backend.backend.dto.company.StopPointRequestDTO;
import backend.backend.dto.company.UpdateVehicleSeatDTO;
import backend.backend.dto.company.VehicleSeatDTO;
import backend.backend.dto.UBCom.UBComDTO;
import backend.backend.dto.buscompany.BusCompanyDTO;
import backend.backend.dto.buscompany.BusCompanyProfileUpdateDTO;
import backend.backend.dto.vehicle.VehicleCreateDTO;
import backend.backend.dto.vehicle.VehicleDTO;
import backend.backend.dto.vehicle.VehicleUpdateDTO;
import backend.backend.entity.*;
import backend.backend.enums.BookingStatus;
import backend.backend.enums.TicketStatus;
import backend.backend.enums.TripStatus;
import backend.backend.enums.UserRole;
import backend.backend.repository.*;
import backend.backend.mapper.VehicleMapper;
import backend.backend.mapper.UBComMapper;
import backend.backend.mapper.BusCompanyMapper;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CompanyOperationService {

    @Autowired
    private UserRepository userRepository;
    @Autowired
    private UserCompanyRepository userCompanyRepository;
    @Autowired
    private UBComRepository ubComRepository;
    @Autowired
    private TripRepository tripRepository;
    @Autowired
    private TripInfoRepository tripInfoRepository;
    @Autowired
    private SeatRepository seatRepository;
    @Autowired
    private TicketRepository ticketRepository;
    @Autowired
    private BookingRepository bookingRepository;
    @Autowired
    private PassengerRepository passengerRepository;
    @Autowired
    private RouteRepository routeRepository;
    @Autowired
    private VehicleRepository vehicleRepository;
    @Autowired
    private BusCompanyRepository busCompanyRepository;
    @Autowired
    private StopPointRepository stopPointRepository;
    @Autowired
    private VehicleMapper vehicleMapper;
    @Autowired
    private UBComMapper ubComMapper;
    @Autowired
    private VehicleSeatService vehicleSeatService;
    @Autowired
    private BusCompanyMapper busCompanyMapper;

    @Transactional(readOnly = true)
    public BusCompanyDTO getMyCompanyProfile(String email) {
        Long companyId = resolveCompanyId(email, null);
        BusCompany company = busCompanyRepository.findById(companyId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy nhà xe"));
        return busCompanyMapper.toDTO(company);
    }

    public BusCompanyDTO updateMyCompanyProfile(
            String email, BusCompanyProfileUpdateDTO request) {
        Long companyId = resolveCompanyId(email, null);
        BusCompany company = busCompanyRepository.findById(companyId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy nhà xe"));

        String updatedName = request.getName().trim();
        if (busCompanyRepository.existsByNameAndIdNot(updatedName, companyId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Tên nhà xe đã được sử dụng");
        }

        company.setName(updatedName);
        company.setDescription(request.getDescription());
        company.setHotline(request.getHotline());
        company.setEmail(request.getEmail());
        company.setAddress(request.getAddress());
        company.setLogoUrl(request.getLogoUrl());
        company.setCoverUrl(request.getCoverUrl());
        company.setLegalName(request.getLegalName());
        company.setFoundedYear(request.getFoundedYear());
        company.setFleetTypes(request.getFleetTypes());
        company.setMainCorridors(request.getMainCorridors());
        company.setAmenities(request.getAmenities());
        company.setShuttlePolicy(request.getShuttlePolicy());
        company.setCancellationPolicy(request.getCancellationPolicy());
        company.setLuggagePolicy(request.getLuggagePolicy());

        return busCompanyMapper.toDTO(busCompanyRepository.save(company));
    }

    // Quyết định nhà xe mà tài khoản được thao tác. Với tài khoản BUSCOMPANY,
    // companyId từ request chỉ được chấp nhận nếu trùng với nhà xe đã liên kết.
    private Long resolveCompanyId(String email, Long companyId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản"));
        Long linkedCompanyId = userCompanyRepository.findCompanyIdByUserId(user.getId())
                .orElse(null);

        if (user.getRole() == UserRole.BUSCOMPANY) {
            if (linkedCompanyId == null) {
                throw new AccessDeniedException("Tài khoản chưa được liên kết nhà xe");
            }
            if (companyId != null && !companyId.equals(linkedCompanyId)) {
                throw new AccessDeniedException("Không có quyền truy cập nhà xe này");
            }
            return linkedCompanyId;
        }

        if (companyId != null) {
            return companyId;
        }
        if (linkedCompanyId == null) {
            throw new AccessDeniedException("Tài khoản chưa được liên kết nhà xe");
        }
        return linkedCompanyId;
    }

    private TripInfo validateTripOwnership(String email, Long companyId, Long tripId) {
        Long resolvedCompanyId = resolveCompanyId(email, companyId);
        TripInfo trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy chuyến xe"));
        if (!trip.getVehicle().getBusCompany().getId().equals(resolvedCompanyId)) {
            throw new AccessDeniedException("Chuyến xe này thuộc nhà xe khác");
        }
        return trip;
    }

    public List<Map<String, Object>> getTripsByDate(String email, Long companyId, LocalDate date) {
        Long resolvedCompanyId = resolveCompanyId(email, companyId);
        List<TripInfo> trips = tripRepository.findByCompanyIdAndDate(resolvedCompanyId, date);

        return trips.stream().map(trip -> {
            int totalSeats = seatRepository.findActiveSeatsByVehicleId(trip.getVehicle().getId()).size();
            int soldSeats = ticketRepository
                    .findActiveTicketsByTripId(trip.getId(), LocalDateTime.now()).size();

            Map<String, Object> map = new HashMap<>();
            map.put("id", trip.getId());
            map.put("routeId", trip.getRoute().getId());
            map.put("vehicleId", trip.getVehicle().getId());
            map.put("departureTime", trip.getDepartureTime());
            map.put("arrivalTime", trip.getArrivalTime());
            map.put("ticketPrice", trip.getTicketPrice());
            map.put("tripStatus", String.valueOf(trip.getStatus()));
            map.put("routeName", trip.getRoute().getDepartureLocation() + " → " + trip.getRoute().getArrivalLocation());
            map.put("licensePlate", trip.getVehicle().getLicensePlate());
            map.put("totalSeats", totalSeats);
            map.put("soldSeats", soldSeats);
            return map;
        }).collect(Collectors.toList());
    }

    // Ghép danh sách ghế của xe với vé còn hiệu lực của chuyến để mỗi ghế có
    // trạng thái AVAILABLE hoặc thông tin vé/hành khách đang chiếm ghế.
    public List<SeatSlotDTO> getSeatMap(String email, Long companyId, Long tripId) {
        TripInfo trip = validateTripOwnership(email, companyId, tripId);
        List<Seat> seats = seatRepository.findActiveSeatsByVehicleId(trip.getVehicle().getId());
        List<Ticket> tickets = ticketRepository
                .findActiveTicketsByTripId(tripId, LocalDateTime.now());

        Map<Long, Ticket> ticketMap = tickets.stream()
                .collect(Collectors.toMap(t -> t.getSeat().getId(), t -> t, (a, b) -> a));

        return seats.stream().map(seat -> {
            Ticket t = ticketMap.get(seat.getId());
            if (t == null) {
                return new SeatSlotDTO(
                        seat.getId(), seat.getSeatNumber(), seat.getFloor(), "AVAILABLE",
                        null, null, null, null, null, null, null, trip.getTicketPrice());
            }
            Booking b = t.getBooking();
            Passenger p = t.getPassenger();
            String name = (p != null && p.getFullName() != null) ? p.getFullName() : b.getContactName();
            String phone = (p != null && p.getPhone() != null) ? p.getPhone() : b.getContactPhone();

            return new SeatSlotDTO(
                    seat.getId(), seat.getSeatNumber(), seat.getFloor(), String.valueOf(t.getStatus()),
                    t.getId(), t.getTicketCode(), b.getBookingCode(),
                    name, phone, t.getPickupLocation(), t.getDropoffLocation(), t.getPrice());
        }).collect(Collectors.toList());
    }

    // Gán vé tại quầy trong một transaction: kiểm tra ghế đang bị giữ/bán trước,
    // rồi mới tạo hành khách, booking đã xác nhận và vé tương ứng.
    @Transactional
    public void assignSeat(String email, Long companyId, Long tripId, CounterAssignSeatDTO req) {
        TripInfo trip = validateTripOwnership(email, companyId, tripId);

        if (ticketRepository.lockActiveTicketByTripAndSeat(
                tripId, req.getSeatId(), LocalDateTime.now()).isPresent()) {
            throw new RuntimeException("Ghế này vừa có người đặt! Vui lòng chọn ghế khác.");
        }

        Seat seat = seatRepository.findById(req.getSeatId())
                .orElseThrow(() -> new RuntimeException("Ghế không tồn tại"));

        Passenger passenger = new Passenger();
        passenger.setFullName(req.getPassengerName());
        passenger.setPhone(req.getPassengerPhone());
        passenger = passengerRepository.save(passenger);

        Booking booking = new Booking();
        booking.setBookingCode("BK" + System.currentTimeMillis());
        booking.setContactName(req.getPassengerName());
        booking.setContactPhone(req.getPassengerPhone());
        booking.setCreatedAt(LocalDateTime.now());
        booking.setTotalAmount(trip.getTicketPrice());
        booking.setStatus(BookingStatus.CONFIRMED);
        booking = bookingRepository.save(booking);

        Ticket ticket = new Ticket();
        ticket.setTicketCode("TK" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        ticket.setBooking(booking);
        ticket.setTrip(trip);
        ticket.setSeat(seat);
        ticket.setPassenger(passenger);
        ticket.setPickupLocation(req.getPickupLocation());
        ticket.setDropoffLocation(req.getDropoffLocation());
        ticket.setPrice(trip.getTicketPrice());
        ticket.setStatus("RESERVED".equals(req.getStatus()) ? TicketStatus.RESERVED : TicketStatus.CONFIRMED);
        ticketRepository.save(ticket);
    }

    // Chuyển ghế cần kiểm tra quyền với chuyến và tình trạng ghế đích trong cùng
    // transaction để không chuyển vào ghế đã có vé hiệu lực.
    @Transactional
    public void moveSeat(String email, Long companyId, Long ticketId, Long targetSeatId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy vé"));
        validateTripOwnership(email, companyId, ticket.getTrip().getId());

        if (ticketRepository.lockActiveTicketByTripAndSeat(
                ticket.getTrip().getId(), targetSeatId, LocalDateTime.now()).isPresent()) {
            throw new RuntimeException("Ghế mới đã có người đặt!");
        }

        Seat targetSeat = seatRepository.findById(targetSeatId)
                .orElseThrow(() -> new RuntimeException("Ghế mới không tồn tại"));
        ticket.setSeat(targetSeat);
        ticketRepository.save(ticket);
    }

    // Hủy bằng cách đổi trạng thái để giữ lịch sử vé; dữ liệu vé không bị xóa.
    @Transactional
    public void cancelTicket(String email, Long companyId, Long ticketId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy vé"));
        validateTripOwnership(email, companyId, ticket.getTrip().getId());

        ticket.setStatus(TicketStatus.CANCELLED);
        ticketRepository.save(ticket);
    }

    // Lấy danh sách Tuyến đường và Xe của nhà xe để đổ vào dropdown form tạo chuyến
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getCompanyRoutes(String email, Long companyId) {
        Long resolvedCompanyId = resolveCompanyId(email, companyId);
        return routeRepository.findAll().stream()
                .filter(route -> route.getBusCompany() == null
                        || route.getBusCompany().getId().equals(resolvedCompanyId))
                .map(route -> {
                    Map<String, Object> item = new HashMap<>();
                    item.put("id", route.getId());
                    item.put("departureLocation", route.getDepartureLocation());
                    item.put("arrivalLocation", route.getArrivalLocation());
                    item.put("distanceKm", route.getDistanceKm());
                    item.put("estimatedDurationMinutes", route.getEstimatedDurationMinutes());
                    item.put("active", route.getActive());
                    return item;
                })
                .sorted(Comparator.comparing(route -> (String) route.get("departureLocation")))
                .toList();
    }

    @Transactional
    public Map<String, Object> createCompanyRoute(
            String email, Long companyId, RouteRequestDTO request) {
        Long resolvedCompanyId = resolveCompanyId(email, companyId);
        BusCompany busCompany = busCompanyRepository.findById(resolvedCompanyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy nhà xe"));

        Route route = new Route();
        route.setDepartureLocation(request.getDepartureLocation().trim());
        route.setArrivalLocation(request.getArrivalLocation().trim());
        route.setDistanceKm(request.getDistanceKm());
        route.setEstimatedDurationMinutes(request.getEstimatedDurationMinutes());
        route.setActive(request.getActive());
        route.setBusCompany(busCompany);
        return toRouteMap(routeRepository.save(route));
    }

    @Transactional
    public Map<String, Object> updateCompanyRoute(
            String email, Long companyId, Long routeId, RouteRequestDTO request) {
        Long resolvedCompanyId = resolveCompanyId(email, companyId);
        Route route = findOwnedRoute(routeId, resolvedCompanyId);
        route.setDepartureLocation(request.getDepartureLocation().trim());
        route.setArrivalLocation(request.getArrivalLocation().trim());
        route.setDistanceKm(request.getDistanceKm());
        route.setEstimatedDurationMinutes(request.getEstimatedDurationMinutes());
        route.setActive(request.getActive());
        return toRouteMap(routeRepository.save(route));
    }

    @Transactional
    public void deleteCompanyRoute(String email, Long companyId, Long routeId) {
        Long resolvedCompanyId = resolveCompanyId(email, companyId);
        Route route = findOwnedRoute(routeId, resolvedCompanyId);
        boolean hasTrips = tripRepository.findAll().stream()
                .anyMatch(trip -> trip.getRoute().getId().equals(routeId));
        if (hasTrips) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Không thể xóa tuyến đang có chuyến xe");
        }
        stopPointRepository.findAllByRoute_IdOrderBySequenceNumberAsc(routeId)
                .forEach(stopPointRepository::delete);
        routeRepository.delete(route);
    }

    @Transactional(readOnly = true)
    public List<StopPoint> getCompanyRouteStopPoints(
            String email, Long companyId, Long routeId) {
        Long resolvedCompanyId = resolveCompanyId(email, companyId);
        findOwnedRoute(routeId, resolvedCompanyId);
        return stopPointRepository.findAllByRoute_IdOrderBySequenceNumberAsc(routeId);
    }

    @Transactional
    public StopPoint createCompanyRouteStopPoint(
            String email, Long companyId, Long routeId, StopPointRequestDTO request) {
        Long resolvedCompanyId = resolveCompanyId(email, companyId);
        Route route = findOwnedRoute(routeId, resolvedCompanyId);
        if (stopPointRepository.existsByRoute_IdAndSequenceNumberAndIdNot(
                routeId, request.getSequenceNumber(), 0L)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Thứ tự điểm dừng đã tồn tại trên tuyến");
        }
        StopPoint stopPoint = new StopPoint();
        stopPoint.setRoute(route);
        stopPoint.setName(request.getName().trim());
        stopPoint.setAddress(request.getAddress().trim());
        stopPoint.setSequenceNumber(request.getSequenceNumber());
        stopPoint.setActive(request.getActive());
        return stopPointRepository.save(stopPoint);
    }

    @Transactional
    public StopPoint updateCompanyRouteStopPoint(
            String email, Long companyId, Long routeId,
            Long stopPointId, StopPointRequestDTO request) {
        Long resolvedCompanyId = resolveCompanyId(email, companyId);
        findOwnedRoute(routeId, resolvedCompanyId);
        StopPoint stopPoint = stopPointRepository.findById(stopPointId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy điểm dừng"));
        if (!stopPoint.getRoute().getId().equals(routeId)) {
            throw new AccessDeniedException("Điểm dừng không thuộc tuyến này");
        }
        if (stopPointRepository.existsByRoute_IdAndSequenceNumberAndIdNot(
                routeId, request.getSequenceNumber(), stopPointId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Thứ tự điểm dừng đã tồn tại trên tuyến");
        }
        stopPoint.setName(request.getName().trim());
        stopPoint.setAddress(request.getAddress().trim());
        stopPoint.setSequenceNumber(request.getSequenceNumber());
        stopPoint.setActive(request.getActive());
        return stopPointRepository.save(stopPoint);
    }

    @Transactional
    public void deleteCompanyRouteStopPoint(
            String email, Long companyId, Long routeId, Long stopPointId) {
        Long resolvedCompanyId = resolveCompanyId(email, companyId);
        findOwnedRoute(routeId, resolvedCompanyId);
        StopPoint stopPoint = stopPointRepository.findById(stopPointId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy điểm dừng"));
        if (!stopPoint.getRoute().getId().equals(routeId)) {
            throw new AccessDeniedException("Điểm dừng không thuộc tuyến này");
        }
        stopPointRepository.delete(stopPoint);
    }

    private Route findOwnedRoute(Long routeId, Long companyId) {
        Route route = routeRepository.findById(routeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy tuyến đường"));
        if (route.getBusCompany() != null
                && !route.getBusCompany().getId().equals(companyId)) {
            throw new AccessDeniedException("Tuyến đường thuộc nhà xe khác");
        }
        if (route.getBusCompany() == null) {
            route.setBusCompany(busCompanyRepository.findById(companyId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                            "Không tìm thấy nhà xe")));
        }
        return route;
    }

    private Map<String, Object> toRouteMap(Route route) {
        Map<String, Object> item = new HashMap<>();
        item.put("id", route.getId());
        item.put("departureLocation", route.getDepartureLocation());
        item.put("arrivalLocation", route.getArrivalLocation());
        item.put("distanceKm", route.getDistanceKm());
        item.put("estimatedDurationMinutes", route.getEstimatedDurationMinutes());
        item.put("active", route.getActive());
        return item;
    }

    public Map<String, Object> getTripFormOptions(String email, Long companyId) {
        Long resolvedCompanyId = resolveCompanyId(email, companyId);

        List<Map<String, Object>> routes = routeRepository.findAll().stream()
                .filter(route -> Boolean.TRUE.equals(route.getActive()))
                .filter(route -> route.getBusCompany() == null
                        || route.getBusCompany().getId().equals(resolvedCompanyId))
                .map(r -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", r.getId());
            m.put("name", r.getDepartureLocation() + " → " + r.getArrivalLocation());
            m.put("estimatedDurationMinutes", r.getEstimatedDurationMinutes());
            return m;
        }).collect(Collectors.toList());

        List<Map<String, Object>> vehicles = vehicleRepository
                .findByBusCompanyId(resolvedCompanyId).stream()
                .filter(vehicle -> Boolean.TRUE.equals(vehicle.getActive()))
                .map(v -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", v.getId());
            m.put("licensePlate", v.getLicensePlate());
            m.put("name", v.getName());
            return m;
        }).collect(Collectors.toList());

        return Map.of("routes", routes, "vehicles", vehicles);
    }

    // Tạo chuyến xe mới cho nhà xe
    // Tạo chuyến chỉ sau khi xác minh tuyến/xe thuộc nhà xe và đang hoạt động,
    // đồng bộ ghế theo sức chứa, tính giờ đến, rồi loại trừ lịch xe bị trùng.
    @Transactional
    public void createTrip(String email, Long companyId, CreateTripDTO req) {
        Long resolvedCompanyId = resolveCompanyId(email, companyId);

        if (req.getDepartureTime() == null
                || !req.getDepartureTime().isAfter(LocalDateTime.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Thời gian khởi hành phải ở tương lai");
        }

        Route route = findRoute(req.getRouteId());
        Vehicle vehicle = findCompanyVehicle(req.getVehicleId(), resolvedCompanyId);
        validateActiveTripAssets(route, vehicle);
        vehicleSeatService.ensureSeatsForCapacity(vehicle);

        LocalDateTime arrivalTime = calculateArrivalTime(route, req.getDepartureTime());
        validateVehicleSchedule(vehicle.getId(), req.getDepartureTime(), arrivalTime, null);

        TripInfo trip = new TripInfo();
        trip.setRoute(route);
        trip.setVehicle(vehicle);
        trip.setDepartureTime(req.getDepartureTime());
        trip.setArrivalTime(arrivalTime);
        trip.setTicketPrice(req.getTicketPrice());
        trip.setStatus(TripStatus.BOARDING);
        tripRepository.save(trip);
    }

    // Khi sửa chuyến, loại chính chuyến hiện tại khỏi kiểm tra trùng lịch;
    // nếu không, chuyến sẽ luôn bị coi là xung đột với chính nó.
    @Transactional
    public void updateTrip(String email, Long companyId, Long tripId, CreateTripDTO req) {
        TripInfo trip = validateTripOwnership(email, companyId, tripId);
        Long resolvedCompanyId = trip.getVehicle().getBusCompany().getId();
        Route route = findRoute(req.getRouteId());
        Vehicle vehicle = findCompanyVehicle(req.getVehicleId(), resolvedCompanyId);
        validateActiveTripAssets(route, vehicle);
        vehicleSeatService.ensureSeatsForCapacity(vehicle);

        LocalDateTime arrivalTime = calculateArrivalTime(route, req.getDepartureTime());
        validateVehicleSchedule(vehicle.getId(), req.getDepartureTime(), arrivalTime, tripId);

        trip.setRoute(route);
        trip.setVehicle(vehicle);
        trip.setDepartureTime(req.getDepartureTime());
        trip.setArrivalTime(arrivalTime);
        trip.setTicketPrice(req.getTicketPrice());
        tripRepository.save(trip);
    }

    @Transactional(readOnly = true)
    public List<VehicleDTO> getCompanyVehicles(String email) {
        Long companyId = resolveCompanyId(email, null);
        return vehicleRepository.findByBusCompanyId(companyId)
                .stream()
                .map(vehicle -> {
                    VehicleDTO dto = vehicleMapper.toDTO(vehicle);
                    List<Seat> seats = seatRepository
                            .findAllByVehicle_IdOrderByFloorAscSeatNumberAsc(vehicle.getId());
                    dto.setActiveSeatCount((int) seats.stream().filter(Seat::getActive).count());
                    dto.setTotalSeatCount(seats.size());
                    return dto;
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getCompanyStatistics(String email) {
        Long companyId = resolveCompanyId(email, null);
        List<TripInfo> trips = tripRepository.findAllByCompanyId(companyId);
        List<Vehicle> vehicles = vehicleRepository.findByBusCompanyId(companyId);
        List<Ticket> tickets = trips.stream()
                .flatMap(trip -> ticketRepository.findAllByTrip_Id(trip.getId()).stream())
                .toList();

        Map<String, Object> result = new HashMap<>();
        result.put("totalTrips", trips.size());
        result.put("totalVehicles", vehicles.size());
        result.put("totalTickets", tickets.size());
        result.put("confirmedTickets", tickets.stream()
                .filter(ticket -> ticket.getStatus() == TicketStatus.CONFIRMED
                        || ticket.getStatus() == TicketStatus.USED)
                .count());
        result.put("checkedInTickets", tickets.stream()
                .filter(ticket -> ticket.getStatus() == TicketStatus.USED)
                .count());
        result.put("cancelledTickets", tickets.stream()
                .filter(ticket -> ticket.getStatus() == TicketStatus.CANCELLED)
                .count());
        result.put("revenue", tickets.stream()
                .filter(ticket -> ticket.getStatus() == TicketStatus.CONFIRMED
                        || ticket.getStatus() == TicketStatus.USED)
                .map(Ticket::getPrice)
                .filter(Objects::nonNull)
                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add));
        return result;
    }

    @Transactional(readOnly = true)
    public List<UBComDTO> getCompanyStaffMembers(String email) {
        Long companyId = resolveCompanyId(email, null);
        return ubComRepository.findAllByBusCompany_IdAndUser_Role(companyId, UserRole.STAFF)
                .stream()
                .map(ubComMapper::toDTO)
                .toList();
    }

    @Transactional
    public VehicleDTO createCompanyVehicle(String email, VehicleCreateDTO request) {
        Long companyId = resolveCompanyId(email, null);
        BusCompany busCompany = busCompanyRepository.findById(companyId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy nhà xe"));

        Vehicle vehicle = vehicleMapper.toEntity(request);
        vehicle.setBusCompany(busCompany);
        Vehicle savedVehicle = vehicleRepository.save(vehicle);
        vehicleSeatService.ensureSeatsForCapacity(savedVehicle);
        return vehicleMapper.toDTO(savedVehicle);
    }

    @Transactional
    public VehicleDTO updateCompanyVehicle(
            String email, Long vehicleId, VehicleUpdateDTO request) {
        Long companyId = resolveCompanyId(email, null);
        Vehicle vehicle = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy xe"));
        if (!vehicle.getBusCompany().getId().equals(companyId)) {
            throw new AccessDeniedException("Xe này không thuộc quyền quản lý của nhà xe");
        }

        vehicle.setLicensePlate(request.getLicensePlate());
        vehicle.setName(request.getName());
        vehicle.setType(request.getType());
        vehicle.setSeatCapacity(request.getSeatCapacity());
        vehicle.setActive(request.isActive());
        Vehicle updatedVehicle = vehicleRepository.save(vehicle);
        vehicleSeatService.ensureSeatsForCapacity(updatedVehicle);
        return vehicleMapper.toDTO(updatedVehicle);
    }

    @Transactional(readOnly = true)
    public List<VehicleSeatDTO> getVehicleSeats(String email, Long vehicleId) {
        Long companyId = resolveCompanyId(email, null);
        Vehicle vehicle = findCompanyVehicle(vehicleId, companyId);
        return toVehicleSeatDTOs(vehicle);
    }

    @Transactional
    public List<VehicleSeatDTO> syncVehicleSeats(String email, Long vehicleId) {
        Long companyId = resolveCompanyId(email, null);
        Vehicle vehicle = findCompanyVehicle(vehicleId, companyId);
        vehicleSeatService.ensureSeatsForCapacity(vehicle);
        return toVehicleSeatDTOs(vehicle);
    }

    @Transactional
    public VehicleSeatDTO updateVehicleSeat(
            String email, Long vehicleId, Long seatId, UpdateVehicleSeatDTO request) {
        Long companyId = resolveCompanyId(email, null);
        Vehicle vehicle = findCompanyVehicle(vehicleId, companyId);
        Seat seat = seatRepository.findById(seatId)
                .filter(existingSeat -> existingSeat.getVehicle().getId().equals(vehicle.getId()))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Ghế không thuộc xe này"));

        if (seatRepository.existsByVehicle_IdAndSeatNumberAndIdNot(
                vehicle.getId(), request.getSeatNumber().trim(), seat.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Số ghế đã tồn tại trên xe");
        }
        if (Boolean.FALSE.equals(request.getActive())
                && ticketRepository.existsFutureTicketForSeat(
                        seat.getId(),
                        List.of(TicketStatus.RESERVED, TicketStatus.CONFIRMED),
                        LocalDateTime.now())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Không thể khóa ghế đang có vé đặt hoặc xác nhận cho chuyến sắp tới");
        }

        seat.setSeatNumber(request.getSeatNumber().trim());
        seat.setFloor(request.getFloor());
        seat.setActive(request.getActive());
        return toVehicleSeatDTO(seatRepository.save(seat));
    }

    private VehicleSeatDTO toVehicleSeatDTO(Seat seat) {
        VehicleSeatDTO dto = new VehicleSeatDTO();
        dto.setId(seat.getId());
        dto.setVehicleId(seat.getVehicle().getId());
        dto.setSeatNumber(seat.getSeatNumber());
        dto.setFloor(seat.getFloor());
        dto.setActive(seat.getActive());
        return dto;
    }

    private List<VehicleSeatDTO> toVehicleSeatDTOs(Vehicle vehicle) {
        return seatRepository.findAllByVehicle_IdOrderByFloorAscSeatNumberAsc(vehicle.getId())
                .stream()
                .map(this::toVehicleSeatDTO)
                .toList();
    }

    private Route findRoute(Long routeId) {
        return routeRepository.findById(routeId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tuyến đường"));
    }

    // Thời gian đến được suy ra từ thời gian dự kiến của tuyến, không lấy giờ
    // đến do client gửi lên làm dữ liệu quyết định.
    private LocalDateTime calculateArrivalTime(Route route, LocalDateTime departureTime) {
        Integer durationMinutes = route.getEstimatedDurationMinutes();
        if (durationMinutes == null || durationMinutes <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tuyến đường chưa có thời gian dự kiến hợp lệ để tính giờ đến");
        }
        LocalDateTime arrivalTime = departureTime.plusMinutes(durationMinutes);
        if (!arrivalTime.isAfter(departureTime)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Thời gian đến phải sau thời gian khởi hành");
        }
        return arrivalTime;
    }

    // Hai chuyến xung đột khi khoảng thời gian của chúng giao nhau; chuyến hủy
    // được bỏ qua và excludedTripId dùng khi cập nhật một chuyến có sẵn.
    private void validateVehicleSchedule(
            Long vehicleId,
            LocalDateTime departureTime,
            LocalDateTime arrivalTime,
            Long excludedTripId) {
        boolean overlaps = tripInfoRepository.findAllByVehicle_Id(vehicleId).stream()
                .filter(trip -> excludedTripId == null
                        || !trip.getId().equals(excludedTripId))
                .filter(trip -> trip.getStatus() != TripStatus.CANCELLED)
                .anyMatch(trip ->
                        departureTime.isBefore(trip.getArrivalTime())
                                && trip.getDepartureTime().isBefore(arrivalTime));

        if (overlaps) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Xe đã có chuyến khác trong khoảng thời gian này");
        }
    }

    private Vehicle findCompanyVehicle(Long vehicleId, Long companyId) {
        Vehicle vehicle = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy xe"));
        if (!vehicle.getBusCompany().getId().equals(companyId)) {
            throw new AccessDeniedException("Xe này không thuộc quyền quản lý của nhà xe");
        }
        return vehicle;
    }

    private void validateActiveTripAssets(Route route, Vehicle vehicle) {
        if (!Boolean.TRUE.equals(route.getActive())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Tuyến đường hiện không hoạt động");
        }
        if (!Boolean.TRUE.equals(vehicle.getActive())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Xe hiện không hoạt động");
        }
    }
}
