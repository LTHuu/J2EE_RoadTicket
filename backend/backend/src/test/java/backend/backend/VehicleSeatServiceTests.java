package backend.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import backend.backend.entity.Seat;
import backend.backend.entity.Vehicle;
import backend.backend.repository.SeatRepository;
import backend.backend.service.VehicleSeatService;

@ExtendWith(MockitoExtension.class)
class VehicleSeatServiceTests {
    @Mock
    private SeatRepository seatRepository;

    @InjectMocks
    private VehicleSeatService vehicleSeatService;

    @Test
    void createsSequentialFirstFloorSeatsForNewVehicle() {
        Vehicle vehicle = vehicle(7L, 3);
        AtomicReference<List<Seat>> savedSeats = new AtomicReference<>();
        when(seatRepository.findAllByVehicle_IdOrderByFloorAscSeatNumberAsc(7L))
                .thenReturn(List.of());
        when(seatRepository.saveAll(any())).thenAnswer(invocation -> {
            Iterable<Seat> seats = invocation.getArgument(0);
            List<Seat> generated = new ArrayList<>();
            seats.forEach(generated::add);
            savedSeats.set(generated);
            return generated;
        });

        vehicleSeatService.ensureSeatsForCapacity(vehicle);

        List<Seat> generated = savedSeats.get();
        assertEquals(3, generated.size());
        assertEquals(List.of("1", "2", "3"),
                generated.stream().map(Seat::getSeatNumber).toList());
        assertTrue(generated.stream().allMatch(seat ->
                seat.getVehicle() == vehicle && seat.getFloor() == 1 && seat.getActive()));
    }

    @Test
    void addsOnlyMissingSeatsWhenCapacityIncreases() {
        Vehicle vehicle = vehicle(8L, 4);
        when(seatRepository.findAllByVehicle_IdOrderByFloorAscSeatNumberAsc(8L))
                .thenReturn(List.of(seat(vehicle, "1"), seat(vehicle, "4")));
        when(seatRepository.saveAll(any())).thenAnswer(invocation -> {
            Iterable<Seat> seats = invocation.getArgument(0);
            List<Seat> generated = new ArrayList<>();
            seats.forEach(generated::add);
            return generated;
        });

        vehicleSeatService.ensureSeatsForCapacity(vehicle);

        verify(seatRepository).saveAll(org.mockito.ArgumentMatchers.argThat(seats -> {
            List<String> numbers = new ArrayList<>();
            seats.forEach(seat -> numbers.add(seat.getSeatNumber()));
            return numbers.equals(List.of("2", "3"));
        }));
    }

    @Test
    void doesNotDeleteSeatsWhenCapacityIsReduced() {
        Vehicle vehicle = vehicle(9L, 2);
        when(seatRepository.findAllByVehicle_IdOrderByFloorAscSeatNumberAsc(9L))
                .thenReturn(List.of(
                        seat(vehicle, "1"),
                        seat(vehicle, "2"),
                        seat(vehicle, "3")));

        vehicleSeatService.ensureSeatsForCapacity(vehicle);

        verify(seatRepository, never()).saveAll(any());
    }

    private Vehicle vehicle(Long id, int capacity) {
        Vehicle vehicle = new Vehicle();
        vehicle.setId(id);
        vehicle.setSeatCapacity(capacity);
        return vehicle;
    }

    private Seat seat(Vehicle vehicle, String number) {
        Seat seat = new Seat();
        seat.setVehicle(vehicle);
        seat.setSeatNumber(number);
        seat.setFloor(1);
        seat.setActive(true);
        return seat;
    }
}
