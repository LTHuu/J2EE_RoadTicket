package backend.backend;

import backend.backend.entity.BusCompany;
import backend.backend.entity.Booking;
import backend.backend.entity.Passenger;
import backend.backend.entity.Route;
import backend.backend.entity.Seat;
import backend.backend.entity.Ticket;
import backend.backend.entity.TripInfo;
import backend.backend.entity.User;
import backend.backend.entity.Vehicle;
import backend.backend.enums.AuthProvider;
import backend.backend.enums.BookingStatus;
import backend.backend.enums.TicketStatus;
import backend.backend.enums.TripStatus;
import backend.backend.enums.UserRole;
import backend.backend.enums.VehicleType;
import backend.backend.repository.BusCompanyRepository;
import backend.backend.repository.BookingRepository;
import backend.backend.repository.PassengerRepository;
import backend.backend.repository.RouteRepository;
import backend.backend.repository.SeatRepository;
import backend.backend.repository.TicketRepository;
import backend.backend.repository.TripInfoRepository;
import backend.backend.repository.UserRepository;
import backend.backend.repository.VehicleRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component
@ConditionalOnProperty(
        name = "app.seed.sample-data",
        havingValue = "true")
public class SampleDataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final BusCompanyRepository busCompanyRepository;
    private final RouteRepository routeRepository;
    private final VehicleRepository vehicleRepository;
    private final TripInfoRepository tripInfoRepository;
    private final BookingRepository bookingRepository;
    private final PassengerRepository passengerRepository;
    private final SeatRepository seatRepository;
    private final TicketRepository ticketRepository;
    private final PasswordEncoder passwordEncoder;

    public SampleDataInitializer(
            UserRepository userRepository,
            BusCompanyRepository busCompanyRepository,
            RouteRepository routeRepository,
            VehicleRepository vehicleRepository,
            TripInfoRepository tripInfoRepository,
            BookingRepository bookingRepository,
            PassengerRepository passengerRepository,
            SeatRepository seatRepository,
            TicketRepository ticketRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.busCompanyRepository = busCompanyRepository;
        this.routeRepository = routeRepository;
        this.vehicleRepository = vehicleRepository;
        this.tripInfoRepository = tripInfoRepository;
        this.bookingRepository = bookingRepository;
        this.passengerRepository = passengerRepository;
        this.seatRepository = seatRepository;
        this.ticketRepository = ticketRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedUsers();

        BusCompany saoViet = findOrCreateCompany(
                "Nhà xe Sao Việt", "SAMPLE-SV", "19001234",
                "contact@saoviet.example", "Hà Nội");
        BusCompany thanhBuoi = findOrCreateCompany(
                "Nhà xe Thành Bưởi", "SAMPLE-TB", "19001905",
                "contact@thanhbuoi.example", "TP. Hồ Chí Minh");

        Route hanoiHaiPhong = findOrCreateRoute("Hà Nội", "Hải Phòng", 120, 120);
        Route hcmDaLat = findOrCreateRoute("TP. Hồ Chí Minh", "Đà Lạt", 300, 420);

        Vehicle saoVietCoach = findOrCreateVehicle(
                saoViet, "29A-123.45", "Sao Việt Express",
                VehicleType.SLEEPER, 34);
        Vehicle thanhBuoiCoach = findOrCreateVehicle(
                thanhBuoi, "50B-678.90", "Thành Bưởi Limousine",
                VehicleType.LIMOUSINE, 18);

        findOrCreateTrip(hanoiHaiPhong, saoVietCoach,
                LocalDateTime.of(2027, 1, 15, 8, 0),
                LocalDateTime.of(2027, 1, 15, 10, 0),
                new BigDecimal("180000.00"));
        findOrCreateTrip(hanoiHaiPhong, saoVietCoach,
                LocalDateTime.of(2027, 1, 15, 15, 0),
                LocalDateTime.of(2027, 1, 15, 17, 0),
                new BigDecimal("180000.00"));
        findOrCreateTrip(hcmDaLat, thanhBuoiCoach,
                LocalDateTime.of(2027, 1, 16, 22, 0),
                LocalDateTime.of(2027, 1, 17, 5, 0),
                new BigDecimal("350000.00"));

        seedSampleTickets(saoVietCoach, thanhBuoiCoach);

        log.info("Sample data is ready (test user: sample.customer@roadticket.local).");
    }

    private void seedSampleTickets(Vehicle saoVietCoach, Vehicle thanhBuoiCoach) {
        User customer = userRepository.findByEmail("sample.customer@roadticket.local")
                .orElseThrow(() -> new IllegalStateException("Sample customer was not created"));
        TripInfo hanoiMorningTrip = findTrip(saoVietCoach, LocalDateTime.of(2027, 1, 15, 8, 0));
        TripInfo hanoiAfternoonTrip = findTrip(saoVietCoach, LocalDateTime.of(2027, 1, 15, 15, 0));
        TripInfo hcmDaLatTrip = findTrip(thanhBuoiCoach, LocalDateTime.of(2027, 1, 16, 22, 0));

        createSampleBookingWithTicket("SAMPLE-TICKET-BOOKING-1", customer, hanoiMorningTrip,
                "sample-passenger-1", "Nguyễn Minh Anh", "0901000001", "A01");
        createSampleBookingWithTicket("SAMPLE-TICKET-BOOKING-2", customer, hanoiAfternoonTrip,
                "sample-passenger-2", "Trần Quốc Bảo", "0901000002", "A01");
        createSampleBookingWithTicket("SAMPLE-TICKET-BOOKING-3", customer, hcmDaLatTrip,
                "sample-passenger-3", "Lê Thu Hà", "0901000003", "A01");
    }

    private TripInfo findTrip(Vehicle vehicle, LocalDateTime departureTime) {
        return tripInfoRepository.findAllByVehicle_Id(vehicle.getId()).stream()
                .filter(trip -> trip.getDepartureTime().equals(departureTime))
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("Sample trip was not created"));
    }

    private void createSampleBookingWithTicket(
            String bookingCode, User customer, TripInfo trip,
            String passengerUsername, String passengerName, String phone, String seatNumber) {
        Booking booking = bookingRepository.findAll().stream()
                .filter(existing -> bookingCode.equals(existing.getBookingCode()))
                .findFirst()
                .orElse(null);
        if (booking != null && !ticketRepository.findAllByBooking_Id(booking.getId()).isEmpty()) {
            return;
        }

        if (booking == null) {
            booking = new Booking();
            booking.setBookingCode(bookingCode);
            booking.setUser(customer);
            booking.setContactName(passengerName);
            booking.setContactPhone(phone);
            booking.setContactEmail(customer.getEmail());
            booking.setTotalAmount(trip.getTicketPrice());
            booking.setStatus(BookingStatus.CONFIRMED);
            booking = bookingRepository.save(booking);
        }

        Passenger passenger = passengerRepository.findAll().stream()
                .filter(existing -> passengerName.equals(existing.getFullName())
                        && phone.equals(existing.getPhone()))
                .findFirst()
                .orElseGet(() -> {
                    Passenger created = new Passenger();
                    created.setFullName(passengerName);
                    created.setPhone(phone);
                    created.setEmail(customer.getEmail());
                    created.setIdentityNumber(passengerUsername);
                    return passengerRepository.save(created);
                });
        Seat seat = seatRepository.findAll().stream()
                .filter(existing -> existing.getVehicle().getId().equals(trip.getVehicle().getId())
                        && seatNumber.equals(existing.getSeatNumber()))
                .findFirst()
                .orElseGet(() -> {
                    Seat created = new Seat();
                    created.setVehicle(trip.getVehicle());
                    created.setSeatNumber(seatNumber);
                    created.setFloor(1);
                    created.setActive(true);
                    return seatRepository.save(created);
                });

        Ticket ticket = new Ticket();
        ticket.setBooking(booking);
        ticket.setTrip(trip);
        ticket.setSeat(seat);
        ticket.setPassenger(passenger);
        ticket.setPrice(trip.getTicketPrice());
        ticket.setStatus(TicketStatus.CONFIRMED);
        ticket.setPickupLocation(trip.getRoute().getDepartureLocation());
        ticket.setDropoffLocation(trip.getRoute().getArrivalLocation());
        ticketRepository.save(ticket);
    }

    private void seedUsers() {
        createUserIfMissing(
                "sample.customer@roadticket.local",
                "sample-customer",
                UserRole.CUSTOMER);
        createUserIfMissing(
                "sample.staff@roadticket.local",
                "sample-staff",
                UserRole.STAFF);
    }

    private void createUserIfMissing(String email, String username, UserRole role) {
        if (userRepository.existsByEmail(email)) {
            return;
        }
        if (userRepository.existsByUsername(username)) {
            throw new IllegalStateException(
                    "Cannot create sample user: username is already in use: " + username);
        }

        User user = new User();
        user.setEmail(email);
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode("Test1234!"));
        user.setRole(role);
        user.setProvider(AuthProvider.LOCAL);
        user.setEmailVerified(true);
        userRepository.save(user);
    }

    private BusCompany findOrCreateCompany(
            String name, String code, String hotline, String email, String address) {
        List<BusCompany> existingCompanies = busCompanyRepository.findAll();
        BusCompany existing = existingCompanies.stream()
                .filter(company -> code.equals(company.getCode())
                        || name.equals(company.getName()))
                .findFirst()
                .orElse(null);
        if (existing != null) {
            return existing;
        }

        BusCompany company = new BusCompany();
        company.setName(name);
        company.setCode(code);
        company.setHotline(hotline);
        company.setEmail(email);
        company.setAddress(address);
        company.setDescription("Dữ liệu mẫu phục vụ kiểm thử giao diện.");
        company.setStatus("ACTIVE");
        return busCompanyRepository.save(company);
    }

    private Route findOrCreateRoute(
            String departure, String arrival, int distanceKm, int durationMinutes) {
        Route existing = routeRepository.findAll().stream()
                .filter(route -> departure.equals(route.getDepartureLocation())
                        && arrival.equals(route.getArrivalLocation()))
                .findFirst()
                .orElse(null);
        if (existing != null) {
            return existing;
        }

        Route route = new Route();
        route.setDepartureLocation(departure);
        route.setArrivalLocation(arrival);
        route.setDistanceKm(BigDecimal.valueOf(distanceKm));
        route.setEstimatedDurationMinutes(durationMinutes);
        route.setActive(true);
        return routeRepository.save(route);
    }

    private Vehicle findOrCreateVehicle(
            BusCompany company, String licensePlate, String name,
            VehicleType type, int seatCapacity) {
        return vehicleRepository.findByLicensePlate(licensePlate)
                .orElseGet(() -> {
                    Vehicle vehicle = new Vehicle();
                    vehicle.setBusCompany(company);
                    vehicle.setLicensePlate(licensePlate);
                    vehicle.setName(name);
                    vehicle.setType(type);
                    vehicle.setSeatCapacity(seatCapacity);
                    vehicle.setActive(true);
                    return vehicleRepository.save(vehicle);
                });
    }

    private void findOrCreateTrip(
            Route route, Vehicle vehicle,
            LocalDateTime departureTime, LocalDateTime arrivalTime,
            BigDecimal ticketPrice) {
        boolean exists = tripInfoRepository.findAllByVehicle_Id(vehicle.getId()).stream()
                .anyMatch(trip -> trip.getRoute().getId().equals(route.getId())
                        && trip.getDepartureTime().equals(departureTime));
        if (exists) {
            return;
        }

        TripInfo trip = new TripInfo();
        trip.setRoute(route);
        trip.setVehicle(vehicle);
        trip.setDepartureTime(departureTime);
        trip.setArrivalTime(arrivalTime);
        trip.setTicketPrice(ticketPrice);
        trip.setStatus(TripStatus.SCHEDULED);
        tripInfoRepository.save(trip);
    }
}
