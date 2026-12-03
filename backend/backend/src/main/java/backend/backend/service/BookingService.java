package backend.backend.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.math.BigDecimal;
import java.util.Map;
import java.util.HashMap;

import backend.backend.dto.ComboboxResponse;
import backend.backend.dto.booking.CheckoutRequestDTO;
import backend.backend.dto.booking.CheckoutResponseDTO;
import backend.backend.dto.booking.CheckoutTicketDTO;
import backend.backend.dto.ticket.TicketCreateDTO;
import backend.backend.dto.ticket.TicketDTO;
import backend.backend.entity.Booking;
import backend.backend.entity.Passenger;
import backend.backend.entity.Seat;
import backend.backend.entity.Ticket;
import backend.backend.entity.TripInfo;
import backend.backend.entity.StopPoint;
import backend.backend.entity.User;
import backend.backend.enums.BookingStatus;
import backend.backend.enums.TicketStatus;
import backend.backend.enums.UserRole;
import backend.backend.repository.BookingRepository;
import backend.backend.repository.PassengerRepository;
import backend.backend.repository.UserRepository;
import backend.backend.repository.TicketRepository;
import backend.backend.repository.TripInfoRepository;
import backend.backend.repository.StopPointRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class BookingService {
    private final BookingRepository bookingRepository;
    private final PassengerRepository passengerRepository;
    private final UserRepository userRepository;
    private final TicketService ticketService;
    private final SeatService seatService;
    private final TicketRepository ticketRepository;
    private final TripInfoRepository tripInfoRepository;
    private final StopPointRepository stopPointRepository;

    public List<ComboboxResponse> getAvailableBookings() {
        return bookingRepository.findAvailableBookings(LocalDateTime.now())
                .stream()
                .map(b -> new ComboboxResponse(
                        b.getId().toString(),
                        b.getBookingCode() + " - " + b.getContactName()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getMyBookings(Long userId) {
        return bookingRepository.findAllByUser_IdOrderByCreatedAtDesc(userId).stream()
                .map(this::toBookingMap)
                .toList();
    }

    public void cancelMyBooking(Long userId, Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy booking"));
        if (booking.getUser() == null || !booking.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Booking không thuộc tài khoản này");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED
                || booking.getStatus() == BookingStatus.EXPIRED) {
            return;
        }
        if (booking.getStatus() == BookingStatus.CONFIRMED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Booking đã xác nhận, không thể tự hủy");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);
        ticketRepository.findAllByBooking_Id(bookingId).forEach(ticket -> {
            ticket.setStatus(TicketStatus.CANCELLED);
            ticketRepository.save(ticket);
        });
    }

    public Map<String, Object> mockPayment(Long userId, Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
        .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Không tìm thấy booking"));
        if (booking.getUser() == null || !booking.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(
            HttpStatus.FORBIDDEN, "Booking không thuộc tài khoản này");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED
        || booking.getStatus() == BookingStatus.EXPIRED) {
            throw new ResponseStatusException(
            HttpStatus.CONFLICT, "Booking đã hủy hoặc đã hết hạn");
        }
        if (booking.getStatus() == BookingStatus.CONFIRMED) {
            return toBookingMap(booking);
        }

        booking.setStatus(BookingStatus.CONFIRMED);
        bookingRepository.save(booking);
        ticketRepository.findAllByBooking_Id(bookingId).forEach(ticket -> {
            ticket.setStatus(TicketStatus.CONFIRMED);
            ticketRepository.save(ticket);
        });
        return toBookingMap(booking);
    }

    @Scheduled(fixedDelay = 60000)
    public void expirePendingBookings() {
        LocalDateTime now = LocalDateTime.now();
        bookingRepository.findAll().stream()
                .filter(booking -> booking.getStatus() == BookingStatus.PENDING)
                .filter(booking -> booking.getExpiresAt() != null)
                .filter(booking -> !booking.getExpiresAt().isAfter(now))
                .forEach(booking -> {
                    booking.setStatus(BookingStatus.EXPIRED);
                    bookingRepository.save(booking);
                    ticketRepository.findAllByBooking_Id(booking.getId()).forEach(ticket -> {
                        ticket.setStatus(TicketStatus.CANCELLED);
                        ticketRepository.save(ticket);
                    });
                });
    }

    private Map<String, Object> toBookingMap(Booking booking) {
        Map<String, Object> item = new HashMap<>();
        item.put("id", booking.getId());
        item.put("bookingCode", booking.getBookingCode());
        item.put("status", booking.getStatus());
        item.put("createdAt", booking.getCreatedAt());
        item.put("expiresAt", booking.getExpiresAt());
        item.put("totalAmount", booking.getTotalAmount());
        item.put("tickets", ticketRepository.findAllByBooking_Id(booking.getId()).stream()
                .map(this::toBookingTicketMap)
                .toList());
        return item;
    }

    private Map<String, Object> toBookingTicketMap(Ticket ticket) {
        Map<String, Object> item = new HashMap<>();
        item.put("id", ticket.getId());
        item.put("ticketCode", ticket.getTicketCode());
        item.put("tripId", ticket.getTrip().getId());
        item.put("departureLocation", ticket.getTrip().getRoute().getDepartureLocation());
        item.put("arrivalLocation", ticket.getTrip().getRoute().getArrivalLocation());
        item.put("departureTime", ticket.getTrip().getDepartureTime());
        item.put("arrivalTime", ticket.getTrip().getArrivalTime());
        item.put("seatNumber", ticket.getSeat().getSeatNumber());
        item.put("passengerName", ticket.getPassenger().getFullName());
        item.put("price", ticket.getPrice());
        item.put("status", ticket.getStatus());
        return item;
    }

    public CheckoutResponseDTO checkout(CheckoutRequestDTO request, Long userId) {
        if (request.getSeatCount() == null || request.getSeatCount() < 1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Số lượng ghế phải lớn hơn 0");
        }

        TripInfo trip = tripInfoRepository.findById(request.getTripId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy chuyến xe"));
        StopPoint pickupStop = stopPointRepository.findById(request.getPickupStopPointId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Không tìm thấy điểm đón"));
        if (!Boolean.TRUE.equals(pickupStop.getActive())
                || !pickupStop.getRoute().getId().equals(trip.getRoute().getId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Điểm đón không thuộc tuyến của chuyến xe");
        }

        User user = null;
        if (userId != null) {
            user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.UNAUTHORIZED, "Invalid access token"));
            if (user.getRole() != UserRole.CUSTOMER) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Only customers can book tickets");
            }
        }

        List<Seat> availableSeats =
                seatService.getAvailableSeatEntities(request.getTripId());
        if (availableSeats.size() < request.getSeatCount()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ còn " + availableSeats.size()
                            + " ghế trống cho chuyến này");
        }

        Passenger passenger = new Passenger();
        passenger.setFullName(request.getFullName().trim());
        passenger.setPhone(request.getPhone().trim());
        passenger.setEmail(normalizeOptional(request.getEmail()));
        Passenger savedPassenger = passengerRepository.save(passenger);

        LocalDateTime now = LocalDateTime.now();
        Booking booking = new Booking();
        booking.setUser(user);
        booking.setContactName(savedPassenger.getFullName());
        booking.setContactPhone(savedPassenger.getPhone());
        booking.setContactEmail(savedPassenger.getEmail());
        booking.setTotalAmount(BigDecimal.ZERO);
        booking.setStatus(BookingStatus.PENDING);
        booking.setExpiresAt(now.plusMinutes(15));
        Booking savedBooking = bookingRepository.save(booking);

        List<CheckoutTicketDTO> tickets = new ArrayList<>();
        for (Seat seat : availableSeats.subList(0, request.getSeatCount())) {
            TicketCreateDTO ticketRequest = new TicketCreateDTO();
            ticketRequest.setBookingId(savedBooking.getId());
            ticketRequest.setTripId(request.getTripId());
            ticketRequest.setSeatId(seat.getId());
            ticketRequest.setPassengerId(savedPassenger.getId());
            ticketRequest.setPickupLocation(
                    pickupStop.getName() + " - " + pickupStop.getAddress());
            TicketDTO savedTicket = ticketService.createTicket(ticketRequest);
            tickets.add(new CheckoutTicketDTO(
                    savedTicket.getTicketCode(),
                    savedTicket.getSeatNumber(),
                    savedTicket.getPrice()));
        }

        return new CheckoutResponseDTO(
                savedBooking.getId(),
                savedBooking.getBookingCode(),
                savedBooking.getStatus(),
                savedBooking.getExpiresAt(),
                savedBooking.getTotalAmount(),
                tickets);
    }

    private String normalizeOptional(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
