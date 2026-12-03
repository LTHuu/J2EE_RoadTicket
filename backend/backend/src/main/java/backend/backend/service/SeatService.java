package backend.backend.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import backend.backend.dto.ComboboxResponse;
import backend.backend.entity.Seat;
import backend.backend.entity.TripInfo;
import backend.backend.enums.TripStatus;
import backend.backend.repository.SeatRepository;
import backend.backend.repository.TripInfoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class SeatService {
    private final SeatRepository seatRepository;
    private final TripInfoRepository tripInfoRepository;

    public List<ComboboxResponse> getAvailableSeats(Long tripId) {
        return getAvailableSeatEntities(tripId)
                .stream()
                .map(seat -> new ComboboxResponse(
                        seat.getId().toString(),
                        seat.getSeatNumber()))
                .toList();
    }

    public List<Seat> getAvailableSeatEntities(Long tripId) {
        TripInfo trip = tripInfoRepository.findById(tripId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Trip not found"));
        LocalDateTime now = LocalDateTime.now();
        if ((trip.getStatus() != TripStatus.SCHEDULED
                && trip.getStatus() != TripStatus.BOARDING)
                || !trip.getDepartureTime().isAfter(now)
                || !trip.getVehicle().getActive()
                || !trip.getRoute().getActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Trip is not available");
        }

        return seatRepository.findAvailableSeats(
                        trip.getVehicle().getId(),
                        tripId,
                        now
                );
    }
}
