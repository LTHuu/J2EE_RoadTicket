package backend.backend.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import backend.backend.dto.stopPoint.StopPointDTO;
import backend.backend.entity.TripInfo;
import backend.backend.enums.StaffPosition;
import backend.backend.repository.StopPointRepository;
import backend.backend.repository.TripInfoRepository;
import backend.backend.repository.TripStaffRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class StopPointService {
    private static final List<StaffPosition> TRIP_STAFF_POSITIONS =
            List.of(StaffPosition.DRIVER, StaffPosition.BUS_ASSISTANT);

    private final StopPointRepository stopPointRepository;
    private final TripInfoRepository tripInfoRepository;
    private final TripStaffRepository tripStaffRepository;

    @Transactional(readOnly = true)
    public List<StopPointDTO> getStopsForAssignedTrip(Long tripId, Long userId) {
        TripInfo trip = tripInfoRepository.findById(tripId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Trip not found"));

        boolean assigned = tripStaffRepository.hasActiveAssignment(
                tripId, userId, TRIP_STAFF_POSITIONS);
        if (!assigned) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "You are not assigned to this trip");
        }

        return stopPointRepository.findActiveStopsByRouteId(trip.getRoute().getId())
                .stream()
                .map(stop -> new StopPointDTO(
                        stop.getId(),
                        stop.getName(),
                        stop.getAddress(),
                        stop.getSequenceNumber()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<StopPointDTO> getPublicStopsForTrip(Long tripId) {
        TripInfo trip = tripInfoRepository.findById(tripId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Trip not found"));

        return stopPointRepository.findActiveStopsByRouteId(trip.getRoute().getId())
                .stream()
                .map(stop -> new StopPointDTO(
                        stop.getId(),
                        stop.getName(),
                        stop.getAddress(),
                        stop.getSequenceNumber()))
                .toList();
    }
}
