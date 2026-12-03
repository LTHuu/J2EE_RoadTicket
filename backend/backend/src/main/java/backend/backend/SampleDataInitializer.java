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
import backend.backend.entity.StopPoint;
import backend.backend.entity.User_BusCom;
import backend.backend.entity.TripStaff;
import backend.backend.enums.AuthProvider;
import backend.backend.enums.BookingStatus;
import backend.backend.enums.TicketStatus;
import backend.backend.enums.TripStatus;
import backend.backend.enums.UserRole;
import backend.backend.enums.VehicleType;
import backend.backend.enums.StaffPosition;
import backend.backend.repository.BusCompanyRepository;
import backend.backend.repository.BookingRepository;
import backend.backend.repository.PassengerRepository;
import backend.backend.repository.RouteRepository;
import backend.backend.repository.SeatRepository;
import backend.backend.repository.TicketRepository;
import backend.backend.repository.TripInfoRepository;
import backend.backend.repository.UserRepository;
import backend.backend.repository.VehicleRepository;
import backend.backend.repository.StopPointRepository;
import backend.backend.repository.UBComRepository;
import backend.backend.repository.TripStaffRepository;
import backend.backend.service.VehicleSeatService;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.beans.factory.annotation.Value;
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
    private final VehicleSeatService vehicleSeatService;
    private final StopPointRepository stopPointRepository;
    private final UBComRepository ubComRepository;
    private final TripStaffRepository tripStaffRepository;
    private final String samplePassword;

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
            PasswordEncoder passwordEncoder,
            VehicleSeatService vehicleSeatService,
            StopPointRepository stopPointRepository,
            UBComRepository ubComRepository,
            TripStaffRepository tripStaffRepository,
            @Value("${app.seed.sample-password:}") String samplePassword) {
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
        this.vehicleSeatService = vehicleSeatService;
        this.stopPointRepository = stopPointRepository;
        this.ubComRepository = ubComRepository;
        this.tripStaffRepository = tripStaffRepository;
        this.samplePassword = samplePassword;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (samplePassword.isBlank()) {
            throw new IllegalStateException(
                    "SEED_SAMPLE_PASSWORD must be configured when sample data is enabled.");
        }
        seedUsers();

        BusCompany saoViet = findOrCreateCompany(
                "Nhà xe Sao Việt", "SAMPLE-SV", "19001234",
                "contact@saoviet.example", "Bến xe Mỹ Đình, Hà Nội");
        BusCompany thanhBuoi = findOrCreateCompany(
                "Nhà xe Thành Bưởi", "SAMPLE-TB", "19001905",
                "contact@thanhbuoi.example", "Quận 5, TP. Hồ Chí Minh");
        BusCompany phuongTrang = findOrCreateCompany(
                "Nhà xe Phương Trang", "SAMPLE-FUTA", "19006067",
                "contact@phuongtrang.example", "TP. Hồ Chí Minh");

        seedCompanyUser("sample.sv@roadticket.local", "sv-company", saoViet);
        seedCompanyUser("sample.tb@roadticket.local", "tb-company", thanhBuoi);
        seedCompanyUser("sample.futa@roadticket.local", "futa-company", phuongTrang);

        Route hanoiHaiPhong = findOrCreateRoute(saoViet,
                "Hà Nội", "Hải Phòng", 120, 120);
        Route hanoiQuangNinh = findOrCreateRoute(saoViet,
                "Hà Nội", "Quảng Ninh", 170, 180);
        Route hcmDaLat = findOrCreateRoute(thanhBuoi,
                "TP. Hồ Chí Minh", "Đà Lạt", 300, 420);
        Route hcmCanTho = findOrCreateRoute(thanhBuoi,
                "TP. Hồ Chí Minh", "Cần Thơ", 170, 210);
        Route daNangHue = findOrCreateRoute(phuongTrang,
                "Đà Nẵng", "Huế", 105, 150);
        Route daNangQuyNhon = findOrCreateRoute(phuongTrang,
                "Đà Nẵng", "Quy Nhơn", 325, 390);

        seedStops(hanoiHaiPhong,
                "Bến xe Mỹ Đình", "Phạm Hùng, Nam Từ Liêm, Hà Nội",
                "Ngã 3 Tiên Cựu", "Quốc lộ 5B, Hải Dương",
                "Bến xe Niệm Nghĩa", "Nguyễn Công Trứ, Hải Phòng");
        seedStops(hanoiQuangNinh,
                "Bến xe Mỹ Đình", "Phạm Hùng, Nam Từ Liêm, Hà Nội",
                "TP. Bắc Ninh", "Ngã 6 Trần Hưng Đạo, Bắc Ninh",
                "Bến xe Bãi Cháy", "Hạ Long, Quảng Ninh");
        seedStops(hcmDaLat,
                "Bến xe Miền Đông", "292 Đinh Bộ Lĩnh, Bình Thạnh",
                "Trạm Tân Sơn Nhất", "Sân bay Tân Sơn Nhất",
                "Bến xe Liên tỉnh Đà Lạt", "Đà Lạt, Lâm Đồng");
        seedStops(hcmCanTho,
                "Bến xe Miền Tây", "395 Kinh Dương Vương",
                "Trạm Cần Thơ 1", "Quốc lộ 1A, Vĩnh Long",
                "Bến xe Trung tâm Cần Thơ", "91B Nguyễn Văn Linh");
        seedStops(daNangHue,
                "Bến xe trung tâm Đà Nẵng", "Tôn Đức Thắng",
                "Lăng Cô", "Phú Lộc, Thừa Thiên Huế",
                "Bến xe An Hòa", "Nguyễn Sinh Cung, Huế");
        seedStops(daNangQuyNhon,
                "Bến xe trung tâm Đà Nẵng", "Tôn Đức Thắng",
                "Trạm Bồng Sơn", "Quốc lộ 1A, Bình Định",
                "Bến xe Quy Nhơn", "Nguyễn Tất Thành");

        Vehicle sv1 = findOrCreateVehicle(saoViet, "29A-12345",
                "Sao Việt 01", VehicleType.SLEEPER, 34);
        Vehicle sv2 = findOrCreateVehicle(saoViet, "29B-23456",
                "Sao Việt 02", VehicleType.SEATER, 45);
        Vehicle tb1 = findOrCreateVehicle(thanhBuoi, "50B-67890",
                "Thành Bưởi Limousine 01", VehicleType.LIMOUSINE, 18);
        Vehicle tb2 = findOrCreateVehicle(thanhBuoi, "51A-78901",
                "Thành Bưởi 02", VehicleType.SLEEPER, 32);
        Vehicle futa1 = findOrCreateVehicle(phuongTrang, "43A-34567",
                "Phương Trang 01", VehicleType.SLEEPER, 40);
        Vehicle futa2 = findOrCreateVehicle(phuongTrang, "43B-45678",
                "Phương Trang 02", VehicleType.LIMOUSINE, 22);

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime base = now.plusDays(1).withHour(6).withMinute(0).withSecond(0).withNano(0);

        seedTrip(hanoiHaiPhong, sv1, base, new BigDecimal("180000"));
        seedTrip(hanoiHaiPhong, sv2, base.plusHours(4), new BigDecimal("175000"));
        seedTrip(hanoiQuangNinh, sv1, base.plusDays(1).plusHours(7), new BigDecimal("220000"));
        seedTrip(hanoiQuangNinh, sv2, base.plusDays(2).plusHours(14), new BigDecimal("210000"));
        seedTrip(hcmDaLat, tb1, base.plusHours(18), new BigDecimal("350000"));
        seedTrip(hcmDaLat, tb2, base.plusDays(1).plusHours(22), new BigDecimal("340000"));
        seedTrip(hcmCanTho, tb1, base.plusDays(2).plusHours(6), new BigDecimal("150000"));
        seedTrip(hcmCanTho, tb2, base.plusDays(3).plusHours(13), new BigDecimal("145000"));
        seedTrip(daNangHue, futa1, base.plusDays(1).plusHours(8), new BigDecimal("90000"));
        seedTrip(daNangHue, futa2, base.plusDays(3).plusHours(16), new BigDecimal("95000"));
        seedTrip(daNangQuyNhon, futa1, base.plusDays(2).plusHours(20), new BigDecimal("280000"));
        seedTrip(daNangQuyNhon, futa2, base.plusDays(4).plusHours(5), new BigDecimal("275000"));

        seedStaffLink(saoViet, "sample.staff1@roadticket.local", StaffPosition.DRIVER);
        seedStaffLink(saoViet, "sample.staff2@roadticket.local", StaffPosition.BUS_ASSISTANT);
        seedStaffLink(thanhBuoi, "sample.staff3@roadticket.local", StaffPosition.DRIVER);
        seedStaffLink(thanhBuoi, "sample.staff4@roadticket.local", StaffPosition.BUS_ASSISTANT);
        seedStaffLink(phuongTrang, "sample.staff5@roadticket.local", StaffPosition.DRIVER);
        seedStaffLink(phuongTrang, "sample.staff6@roadticket.local", StaffPosition.BUS_ASSISTANT);
        seedStaffAssignments(saoViet);
        seedStaffAssignments(thanhBuoi);
        seedStaffAssignments(phuongTrang);
        seedSampleTickets();

        log.info("Sample data is ready. Customer: sample.customer@roadticket.local");
    }

    private void seedSampleTickets() {
        User customer = userRepository.findByEmail("sample.customer@roadticket.local")
                .orElseThrow(() -> new IllegalStateException("Sample customer was not created"));
        List<TripInfo> trips = tripInfoRepository.findAll();
        String[] names = {"Nguyễn Minh Anh", "Trần Quốc Bảo", "Lê Thu Hà", "Phạm Gia Huy",
                "Hoàng Bảo Vy", "Võ Khánh Linh", "Đặng Thanh Tùng", "Ngô Mai Chi"};
        String[] phones = {"0901000001", "0901000002", "0901000003", "0901000004",
                "0901000005", "0901000006", "0901000007", "0901000008"};

        for (int i = 0; i < Math.min(trips.size(), 12); i++) {
            TripInfo trip = trips.get(i);
            String seatNumber = "A" + String.format("%02d", (i % 4) + 1);
            createSampleBookingWithTicket(
                    "SAMPLE-BOOKING-" + (i + 1),
                    customer,
                    trip,
                    "sample-passenger-" + (i + 1),
                    names[i % names.length],
                    phones[i % phones.length],
                    seatNumber);
        }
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
        createUserIfMissing("sample.staff1@roadticket.local", "sample-staff-1", UserRole.STAFF);
        createUserIfMissing("sample.staff2@roadticket.local", "sample-staff-2", UserRole.STAFF);
        createUserIfMissing("sample.staff3@roadticket.local", "sample-staff-3", UserRole.STAFF);
        createUserIfMissing("sample.staff4@roadticket.local", "sample-staff-4", UserRole.STAFF);
        createUserIfMissing("sample.staff5@roadticket.local", "sample-staff-5", UserRole.STAFF);
        createUserIfMissing("sample.staff6@roadticket.local", "sample-staff-6", UserRole.STAFF);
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
        user.setPassword(passwordEncoder.encode(samplePassword));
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
            BusCompany company, String departure, String arrival,
            int distanceKm, int durationMinutes) {
        Route existing = routeRepository.findAll().stream()
                .filter(route -> departure.equals(route.getDepartureLocation())
                        && arrival.equals(route.getArrivalLocation()))
                .findFirst()
                .orElse(null);
        if (existing != null) {
            if (existing.getBusCompany() == null) {
                existing.setBusCompany(company);
                existing = routeRepository.save(existing);
            }
            return existing;
        }

        Route route = new Route();
        route.setDepartureLocation(departure);
        route.setArrivalLocation(arrival);
        route.setDistanceKm(BigDecimal.valueOf(distanceKm));
        route.setEstimatedDurationMinutes(durationMinutes);
        route.setActive(true);
        route.setBusCompany(company);
        return routeRepository.save(route);
    }

    private Vehicle findOrCreateVehicle(
            BusCompany company, String licensePlate, String name,
            VehicleType type, int seatCapacity) {
        Vehicle vehicle = vehicleRepository.findByLicensePlate(licensePlate)
                .orElseGet(() -> {
                    Vehicle created = new Vehicle();
                    created.setBusCompany(company);
                    created.setLicensePlate(licensePlate);
                    created.setName(name);
                    created.setType(type);
                    created.setSeatCapacity(seatCapacity);
                    created.setActive(true);
                    return vehicleRepository.save(created);
                });
        vehicleSeatService.ensureSeatsForCapacity(vehicle);
        return vehicle;
    }

    private void seedTrip(
            Route route, Vehicle vehicle,
            LocalDateTime departureTime,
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
        trip.setArrivalTime(departureTime.plusMinutes(route.getEstimatedDurationMinutes()));
        trip.setTicketPrice(ticketPrice);
        trip.setStatus(TripStatus.SCHEDULED);
        tripInfoRepository.save(trip);
    }

    private void seedStops(
            Route route,
            String name1, String address1,
            String name2, String address2,
            String name3, String address3) {
        seedStop(route, name1, address1, 1);
        seedStop(route, name2, address2, 2);
        seedStop(route, name3, address3, 3);
    }

    private void seedStop(Route route, String name, String address, int sequence) {
        boolean exists = stopPointRepository
                .findAllByRoute_IdOrderBySequenceNumberAsc(route.getId()).stream()
                .anyMatch(stop -> stop.getName().equals(name)
                        || stop.getSequenceNumber().equals(sequence));
        if (exists) return;

        StopPoint stop = new StopPoint();
        stop.setRoute(route);
        stop.setName(name);
        stop.setAddress(address);
        stop.setSequenceNumber(sequence);
        stop.setActive(true);
        stopPointRepository.save(stop);
    }

    private void seedCompanyUser(
            String email, String username, BusCompany company) {
        createUserIfMissing(email, username, UserRole.BUSCOMPANY);
        User user = userRepository.findByEmail(email).orElseThrow();
        if (!ubComRepository.existsByUser_IdAndBusCompany_Id(user.getId(), company.getId())) {
            User_BusCom link = new User_BusCom();
            link.setUser(user);
            link.setBusCompany(company);
            link.setPosition(StaffPosition.MANAGER);
            link.setActive(true);
            ubComRepository.save(link);
        }
    }

    private void seedStaffLink(
            BusCompany company, String email, StaffPosition position) {
        User user = userRepository.findByEmail(email).orElseThrow();
        if (ubComRepository.existsByUser_IdAndBusCompany_Id(user.getId(), company.getId())) {
            return;
        }
        User_BusCom link = new User_BusCom();
        link.setUser(user);
        link.setBusCompany(company);
        link.setPosition(position);
        link.setActive(true);
        ubComRepository.save(link);
    }

    private void seedStaffAssignments(BusCompany company) {
        List<User_BusCom> companyLinks = ubComRepository
                .findAllByBusCompany_IdAndUser_Role(company.getId(), UserRole.STAFF);
        if (companyLinks.isEmpty()) {
            return;
        }

        List<TripInfo> companyTrips = tripInfoRepository.findAll().stream()
                .filter(trip -> trip.getVehicle().getBusCompany().getId().equals(company.getId()))
                .toList();

        for (int i = 0; i < companyTrips.size(); i++) {
            TripInfo trip = companyTrips.get(i);
            User_BusCom staff = companyLinks.get(i % companyLinks.size());
            if (!tripStaffRepository.existsByTrip_IdAndStaff_Id(trip.getId(), staff.getId())) {
                TripStaff assignment = new TripStaff();
                assignment.setTrip(trip);
                assignment.setStaff(staff);
                assignment.setPosition(i % 2 == 0
                        ? StaffPosition.DRIVER
                        : StaffPosition.BUS_ASSISTANT);
                tripStaffRepository.save(assignment);
            }
        }
    }
}
