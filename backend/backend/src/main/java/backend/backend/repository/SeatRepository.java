package backend.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import backend.backend.entity.Seat;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.util.List;

public interface SeatRepository extends JpaRepository<Seat, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM Seat s WHERE s.id = :id")
    Optional<Seat> findByIdWithLock(@Param("id") Long id);

    @Query("""
            SELECT s FROM Seat s
            WHERE s.vehicle.id = :vehicleId
            AND s.active = true
            AND NOT EXISTS (
                SELECT t FROM Ticket t
                WHERE t.seat.id = s.id
                AND t.trip.id = :tripId
                AND t.status IN ('RESERVED', 'CONFIRMED')
            )
        """)
        List<Seat> findAvailableSeats(Long vehicleId, Long tripId);
           
           @Query(value = "SELECT * FROM seats WHERE vehicle_id = :vehicleId AND active = 1 ORDER BY floor ASC, seat_number ASC", nativeQuery = true)
    List<Seat> findActiveSeatsByVehicleId(@Param("vehicleId") Long vehicleId);
}
