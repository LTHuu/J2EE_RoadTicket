package backend.backend.service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import backend.backend.entity.Seat;
import backend.backend.entity.Vehicle;
import backend.backend.repository.SeatRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VehicleSeatService {
    private final SeatRepository seatRepository;

    @Transactional
    public void ensureSeatsForCapacity(Vehicle vehicle) {
        List<Seat> existingSeats = seatRepository
                .findAllByVehicle_IdOrderByFloorAscSeatNumberAsc(vehicle.getId());
        int seatsToAdd = Math.max(0, vehicle.getSeatCapacity() - existingSeats.size());
        Set<String> existingSeatNumbers = new HashSet<>();
        existingSeats.forEach(seat -> existingSeatNumbers.add(seat.getSeatNumber()));
        List<Seat> newSeats = new ArrayList<>();

        for (int seatNumber = 1; newSeats.size() < seatsToAdd; seatNumber++) {
            String number = String.valueOf(seatNumber);
            if (!existingSeatNumbers.add(number)) {
                continue;
            }

            Seat seat = new Seat();
            seat.setVehicle(vehicle);
            seat.setSeatNumber(number);
            seat.setFloor(1);
            seat.setActive(true);
            newSeats.add(seat);
        }

        if (!newSeats.isEmpty()) {
            seatRepository.saveAll(newSeats);
        }
    }
}
