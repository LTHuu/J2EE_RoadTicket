package backend.backend.service;

import backend.backend.dto.company.CounterAssignSeatDTO;
import backend.backend.dto.company.SeatSlotDTO;
import backend.backend.entity.*;
import backend.backend.enums.BookingStatus;
import backend.backend.enums.TicketStatus;
import backend.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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
    private TripRepository tripRepository;
    @Autowired
    private SeatRepository seatRepository;
    @Autowired
    private TicketRepository ticketRepository;
    @Autowired
    private BookingRepository bookingRepository;
    @Autowired
    private PassengerRepository passengerRepository;

    private Long resolveCompanyId(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy user: " + email));
        return userCompanyRepository.findCompanyIdByUserId(user.getId())
                .orElseThrow(() -> new AccessDeniedException("Tài khoản chưa được liên kết nhà xe"));
    }

    private TripInfo validateTripOwnership(String email, Long tripId) {
        Long companyId = resolveCompanyId(email);
        TripInfo trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy chuyến xe"));
        if (!trip.getVehicle().getBusCompany().getId().equals(companyId)) {
            throw new AccessDeniedException("Chuyến xe này thuộc nhà xe khác");
        }
        return trip;
    }

    public List<Map<String, Object>> getTripsByDate(String email, LocalDate date) {
        Long companyId = resolveCompanyId(email);
        List<TripInfo> trips = tripRepository.findByCompanyIdAndDate(companyId, date);

        return trips.stream().map(trip -> {
            int totalSeats = seatRepository.findActiveSeatsByVehicleId(trip.getVehicle().getId()).size();
            int soldSeats = ticketRepository.findActiveTicketsByTripId(trip.getId()).size();

            Map<String, Object> map = new HashMap<>();
            map.put("id", trip.getId());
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

    public List<SeatSlotDTO> getSeatMap(String email, Long tripId) {
        TripInfo trip = validateTripOwnership(email, tripId);
        List<Seat> seats = seatRepository.findActiveSeatsByVehicleId(trip.getVehicle().getId());
        List<Ticket> tickets = ticketRepository.findActiveTicketsByTripId(tripId);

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

    @Transactional
    public void assignSeat(String email, Long tripId, CounterAssignSeatDTO req) {
        TripInfo trip = validateTripOwnership(email, tripId);

        if (ticketRepository.lockActiveTicketByTripAndSeat(tripId, req.getSeatId()).isPresent()) {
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

    @Transactional
    public void moveSeat(String email, Long ticketId, Long targetSeatId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy vé"));
        validateTripOwnership(email, ticket.getTrip().getId());

        if (ticketRepository.lockActiveTicketByTripAndSeat(ticket.getTrip().getId(), targetSeatId).isPresent()) {
            throw new RuntimeException("Ghế mới đã có người đặt!");
        }

        Seat targetSeat = seatRepository.findById(targetSeatId)
                .orElseThrow(() -> new RuntimeException("Ghế mới không tồn tại"));
        ticket.setSeat(targetSeat);
        ticketRepository.save(ticket);
    }

    @Transactional
    public void cancelTicket(String email, Long ticketId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy vé"));
        validateTripOwnership(email, ticket.getTrip().getId());

        ticket.setStatus(TicketStatus.CANCELLED);
        ticketRepository.save(ticket);
    }
}