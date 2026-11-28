package backend.backend.service;

import org.springframework.stereotype.Service;

import backend.backend.dto.ComboboxResponse;
import backend.backend.entity.TripInfo;
import backend.backend.repository.SeatRepository;
import backend.backend.repository.TripInfoRepository;

import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class SeatService {
    private final SeatRepository seatRepository;
    private final TripInfoRepository tripInfoRepository;

    public List<ComboboxResponse> getAvailableSeats(Long tripId) {
        TripInfo trip = tripInfoRepository.findById(tripId)
                .orElseThrow(() -> new RuntimeException("Trip not found"));

        return seatRepository.findAvailableSeats(
                        trip.getVehicle().getId(),
                        tripId
                )
                .stream()
                .map(seat -> new ComboboxResponse(
                        seat.getId().toString(),
                        seat.getSeatNumber()
                ))
                .toList();
    }
}
