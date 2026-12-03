package backend.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

import backend.backend.dto.booking.CheckoutRequestDTO;
import backend.backend.dto.booking.CheckoutResponseDTO;
import backend.backend.dto.ticket.TicketCreateDTO;
import backend.backend.dto.ticket.TicketDTO;
import backend.backend.entity.Booking;
import backend.backend.entity.Passenger;
import backend.backend.entity.Seat;
import backend.backend.entity.User;
import backend.backend.entity.Route;
import backend.backend.entity.TripInfo;
import backend.backend.entity.StopPoint;
import backend.backend.enums.BookingStatus;
import backend.backend.enums.UserRole;
import backend.backend.repository.BookingRepository;
import backend.backend.repository.PassengerRepository;
import backend.backend.repository.UserRepository;
import backend.backend.repository.TripInfoRepository;
import backend.backend.repository.StopPointRepository;
import backend.backend.service.BookingService;
import backend.backend.service.SeatService;
import backend.backend.service.TicketService;
import org.mockito.ArgumentCaptor;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class BookingServiceTests {
    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private PassengerRepository passengerRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private TicketService ticketService;

    @Mock
    private SeatService seatService;

    @Mock
    private TripInfoRepository tripInfoRepository;

    @Mock
    private StopPointRepository stopPointRepository;

    @InjectMocks
    private BookingService bookingService;

    @BeforeEach
    void setupCheckoutDependencies() {
        Route route = new Route();
        route.setId(8L);
        TripInfo trip = new TripInfo();
        trip.setId(3L);
        trip.setRoute(route);
        StopPoint stopPoint = new StopPoint();
        stopPoint.setId(11L);
        stopPoint.setRoute(route);
        stopPoint.setName("Bến xe");
        stopPoint.setAddress("Địa chỉ");
        stopPoint.setActive(true);

        when(tripInfoRepository.findById(3L))
                .thenReturn(java.util.Optional.of(trip));
        when(stopPointRepository.findById(11L))
                .thenReturn(java.util.Optional.of(stopPoint));
    }

    @Test
    void checkoutCreatesPendingBookingForCustomerThatExpiresInFifteenMinutes() {
        User customer = new User();
        customer.setId(42L);
        customer.setRole(UserRole.CUSTOMER);
        when(userRepository.findById(42L)).thenReturn(java.util.Optional.of(customer));
        when(passengerRepository.save(any(Passenger.class))).thenAnswer(invocation -> {
            Passenger passenger = invocation.getArgument(0);
            passenger.setId(7L);
            return passenger;
        });
        when(bookingRepository.save(any(Booking.class))).thenAnswer(invocation -> {
            Booking booking = invocation.getArgument(0);
            booking.setId(9L);
            return booking;
        });
        when(seatService.getAvailableSeatEntities(3L))
                .thenReturn(List.of(seat(4L, "12"), seat(5L, "13")));
        when(ticketService.createTicket(any())).thenAnswer(invocation -> {
            TicketCreateDTO ticketRequest = invocation.getArgument(0);
            TicketDTO ticket = new TicketDTO();
            ticket.setTicketCode("ticket-" + ticketRequest.getSeatId());
            ticket.setSeatNumber(ticketRequest.getSeatId().equals(4L) ? "12" : "13");
            ticket.setPrice(new BigDecimal("20000"));
            return ticket;
        });

        CheckoutRequestDTO request = request();
        request.setSeatCount(2);
        LocalDateTime before = LocalDateTime.now();
        CheckoutResponseDTO result = bookingService.checkout(
                request, 42L);
        LocalDateTime after = LocalDateTime.now();

        assertEquals(BookingStatus.PENDING, result.getStatus());
        assertEquals(2, result.getTickets().size());
        assertEquals(List.of("12", "13"), result.getTickets().stream()
                .map(ticket -> ticket.getSeatNumber()).toList());
        assertNotNull(result.getExpiresAt());
        assertTrue(Duration.between(before.plusMinutes(15), result.getExpiresAt())
                .abs().compareTo(Duration.ofSeconds(2)) < 0);
        assertTrue(Duration.between(after.plusMinutes(15), result.getExpiresAt())
                .abs().compareTo(Duration.ofSeconds(2)) < 0);
        verify(bookingRepository).save(any(Booking.class));
        ArgumentCaptor<TicketCreateDTO> ticketRequests =
                ArgumentCaptor.forClass(TicketCreateDTO.class);
        verify(ticketService, times(2)).createTicket(ticketRequests.capture());
        assertEquals(List.of(4L, 5L), ticketRequests.getAllValues().stream()
                .map(TicketCreateDTO::getSeatId).toList());
        assertEquals(List.of(7L, 7L), ticketRequests.getAllValues().stream()
                .map(TicketCreateDTO::getPassengerId).toList());
    }

    @Test
    void guestCheckoutDoesNotRequireAnAccount() {
        when(passengerRepository.save(any(Passenger.class))).thenAnswer(invocation -> {
            Passenger passenger = invocation.getArgument(0);
            passenger.setId(7L);
            return passenger;
        });
        when(bookingRepository.save(any(Booking.class))).thenAnswer(invocation -> {
            Booking booking = invocation.getArgument(0);
            booking.setId(9L);
            return booking;
        });
        when(seatService.getAvailableSeatEntities(3L))
                .thenReturn(List.of(seat(4L, "12")));
        when(ticketService.createTicket(any())).thenReturn(new TicketDTO());

        bookingService.checkout(request(), null);

        verify(userRepository, never()).findById(any());
        verify(bookingRepository).save(any(Booking.class));
    }

    @Test
    void checkoutRejectsQuantityAboveAvailableSeatsWithoutCreatingBooking() {
        when(seatService.getAvailableSeatEntities(3L))
                .thenReturn(List.of(seat(4L, "12")));
        CheckoutRequestDTO request = request();
        request.setSeatCount(2);

        org.springframework.web.server.ResponseStatusException exception =
                org.junit.jupiter.api.Assertions.assertThrows(
                        org.springframework.web.server.ResponseStatusException.class,
                        () -> bookingService.checkout(request, null));

        assertEquals(409, exception.getStatusCode().value());
        verify(passengerRepository, never()).save(any(Passenger.class));
        verify(bookingRepository, never()).save(any(Booking.class));
    }

    private CheckoutRequestDTO request() {
        CheckoutRequestDTO request = new CheckoutRequestDTO();
        request.setTripId(3L);
        request.setSeatCount(1);
        request.setPickupStopPointId(11L);
        request.setFullName("Passenger");
        request.setPhone("0900000000");
        request.setEmail("passenger@example.com");
        return request;
    }

    private Seat seat(Long id, String number) {
        Seat seat = new Seat();
        seat.setId(id);
        seat.setSeatNumber(number);
        return seat;
    }
}
