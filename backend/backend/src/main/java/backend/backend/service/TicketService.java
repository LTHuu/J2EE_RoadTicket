package backend.backend.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import backend.backend.dto.ticket.TicketCreateDTO;
import backend.backend.dto.ticket.TicketDTO;
import backend.backend.dto.ticket.TicketSearchDTO;
import backend.backend.dto.ticket.TicketUpdateDTO;
import backend.backend.entity.Booking;
import backend.backend.entity.Passenger;
import backend.backend.entity.Seat;
import backend.backend.entity.Ticket;
import backend.backend.entity.TripInfo;
import backend.backend.enums.BookingStatus;
import backend.backend.enums.TicketStatus;
import backend.backend.enums.TripStatus;
import backend.backend.mapper.TicketMapper;
import backend.backend.repository.BookingRepository;
import backend.backend.repository.PassengerRepository;
import backend.backend.repository.SeatRepository;
import backend.backend.repository.TicketRepository;
import backend.backend.repository.TripInfoRepository;
import backend.backend.repository.UBComRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class TicketService {
    private final TicketRepository ticketRepository;
    private final BookingRepository bookingRepository;
    private final TripInfoRepository tripInfoRepository;
    private final SeatRepository seatRepository;
    private final PassengerRepository passengerRepository;
    private final TicketMapper ticketMapper;
    private final UBComRepository ubComRepository;

    @Transactional(readOnly = true)
    public List<TicketDTO> getAllTickets() {
        return ticketRepository.findAll()
                .stream()
                .map(ticketMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public TicketDTO getTicketById(Long id) {
        return ticketMapper.toDTO(findTicket(id));
    }

    @Transactional(readOnly = true)
    public List<TicketDTO> getTicketsForBusCompanyUser(Long userId) {
        List<Long> busCompanyIds = getActiveBusCompanyIds(userId);
        if (busCompanyIds.isEmpty()) {
            return List.of();
        }

        return ticketRepository.findAllByBusCompanyIds(busCompanyIds)
                .stream()
                .map(ticketMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public TicketDTO getTicketForBusCompanyUser(Long userId, Long ticketId) {
        return ticketMapper.toDTO(findTicketForBusCompanyUser(userId, ticketId));
    }

    public TicketDTO updateTicketStatusForBusCompanyUser(
            Long userId,
            Long ticketId,
            TicketStatus status) {
        Ticket ticket = findTicketForBusCompanyUser(userId, ticketId);
        ticket.setStatus(status);
        return ticketMapper.toDTO(ticketRepository.save(ticket));
    }

    public List<TicketDTO> confirmTicketsForBusCompanyUser(Long userId, List<Long> ticketIds) {
        if (ticketIds == null || ticketIds.isEmpty() || ticketIds.contains(null)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select at least one ticket");
        }
        List<Long> busCompanyIds = getActiveBusCompanyIds(userId);
        if (busCompanyIds.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found");
        }

        List<Ticket> tickets = new ArrayList<>();
        for (Long ticketId : ticketIds.stream().distinct().toList()) {
            Ticket ticket = ticketRepository.findByIdAndBusCompanyIds(ticketId, busCompanyIds)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Ticket not found"));
            if (ticket.getStatus() != TicketStatus.RESERVED) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT, "Only reserved tickets can be confirmed");
            }
            tickets.add(ticket);
        }

        tickets.forEach(ticket -> ticket.setStatus(TicketStatus.CONFIRMED));
        return ticketRepository.saveAll(tickets).stream()
                .map(ticketMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TicketDTO> getTicketsByBookingId(Long bookingId) {
        return ticketRepository.findAllByBooking_Id(bookingId)
                .stream()
                .map(ticketMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TicketDTO> getTicketsByTripId(Long tripId) {
        return ticketRepository.findAllByTrip_Id(tripId)
                .stream()
                .map(ticketMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TicketDTO> searchTickets(TicketSearchDTO dto) {
        return ticketRepository.searchTickets(
                        dto.getBookingId(),
                        dto.getTripId(),
                        dto.getSeatId(),
                        dto.getPassengerId(),
                        dto.getStatus(),
                        normalizeSearchText(dto.getTicketCode()),
                        normalizeSearchText(dto.getPickupLocation()),
                        normalizeSearchText(dto.getDropoffLocation()))
                .stream()
                .map(ticketMapper::toDTO)
                .toList();
    }

    @Transactional
    public TicketDTO createTicket(TicketCreateDTO dto) {

        Ticket ticket = ticketMapper.toEntity(dto);
        assignReferences(ticket, dto.getBookingId(), dto.getTripId(), dto.getSeatId(), dto.getPassengerId());
        if (dto.getStatus() != null) {
            ticket.setStatus(dto.getStatus());
        }
        
        Ticket savedTicket = ticketRepository.save(ticket);

        Booking booking = ticket.getBooking();

        booking.setTotalAmount(
                booking.getTotalAmount().add(savedTicket.getPrice())
        );


        return ticketMapper.toDTO(savedTicket);
    }

    public TicketDTO updateTicket(Long id, TicketUpdateDTO dto) {
        Ticket ticket = findTicket(id);
        assignReferences(ticket, dto.getBookingId(), dto.getTripId(), dto.getSeatId(), dto.getPassengerId());
        ticket.setPrice(dto.getPrice());
        ticket.setStatus(dto.getStatus());
        ticket.setPickupLocation(dto.getPickupLocation());
        ticket.setDropoffLocation(dto.getDropoffLocation());
        return ticketMapper.toDTO(ticketRepository.save(ticket));
    }

    public TicketDTO updateTicketStatus(Long id, TicketStatus status) {
        Ticket ticket = findTicket(id);
        ticket.setStatus(status);
        return ticketMapper.toDTO(ticketRepository.save(ticket));
    }

    public void deleteTicket(Long id) {
        ticketRepository.delete(findTicket(id));
    }

    // Kiểm tra toàn bộ quan hệ và điều kiện nghiệp vụ trước khi gắn booking,
    // chuyến, ghế, hành khách vào vé; đặc biệt ghế phải thuộc xe của chuyến.
    private void assignReferences(Ticket ticket, Long bookingId, Long tripId, Long seatId, Long passengerId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Booking not found"
                ));

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Booking is not pending"
            );
        }

        if (booking.getExpiresAt() != null &&
            !booking.getExpiresAt().isAfter(LocalDateTime.now())) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Booking has expired"
            );
        }

        TripInfo trip = tripInfoRepository.findById(tripId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Trip not found"
                ));

        if (!trip.getStatus().equals(TripStatus.SCHEDULED) &&
            !trip.getStatus().equals(TripStatus.BOARDING)) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Trip is not available"
            );
        }

        if (!trip.getDepartureTime().isAfter(LocalDateTime.now())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Trip has already departed"
            );
        }

        if (!trip.getVehicle().getActive() || !trip.getRoute().getActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Trip is not available");
        }

        Seat seat = seatRepository.findByIdWithLock(seatId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Seat not found"
                ));

        if (!seat.getActive()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Seat is inactive"
            );
        }

        Passenger passenger = passengerRepository.findById(passengerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Passenger not found"
                ));

        if (!seat.getVehicle().getId().equals(trip.getVehicle().getId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Seat does not belong to the trip vehicle"
            );
        }

        boolean occupied = ticketRepository
                .lockActiveTicketByTripAndSeat(
                        trip.getId(), seat.getId(), LocalDateTime.now())
                .isPresent();

        if (occupied) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT, "Seat is already booked"
            );
        }

        ticket.setTicketCode(UUID.randomUUID().toString());
        ticket.setPrice(trip.getTicketPrice());
        ticket.setStatus(TicketStatus.RESERVED);
        ticket.setBooking(booking);
        ticket.setTrip(trip);
        ticket.setSeat(seat);
        ticket.setPassenger(passenger);
    }

    private Ticket findTicket(Long id) {
        return ticketRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));
    }

    private Ticket findTicketForBusCompanyUser(Long userId, Long ticketId) {
        List<Long> busCompanyIds = getActiveBusCompanyIds(userId);
        if (busCompanyIds.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found");
        }

        return ticketRepository.findByIdAndBusCompanyIds(ticketId, busCompanyIds)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));
    }

    private List<Long> getActiveBusCompanyIds(Long userId) {
        return ubComRepository.findAllByUser_IdAndActiveTrue(userId)
                .stream()
                .map(userBusCompany -> userBusCompany.getBusCompany().getId())
                .distinct()
                .toList();
    }

    private String normalizeSearchText(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
