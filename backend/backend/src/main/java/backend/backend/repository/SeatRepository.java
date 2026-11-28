package backend.backend.repository;

import backend.backend.entity.Seat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SeatRepository extends JpaRepository<Seat, Long> {

    @Query(value = "SELECT * FROM seats WHERE vehicle_id = :vehicleId AND active = 1 ORDER BY floor ASC, seat_number ASC", nativeQuery = true)
    List<Seat> findActiveSeatsByVehicleId(@Param("vehicleId") Long vehicleId);
}
