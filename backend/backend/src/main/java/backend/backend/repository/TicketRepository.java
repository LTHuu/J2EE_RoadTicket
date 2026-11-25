package backend.backend.repository;

import backend.backend.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {

    @Query(value = "SELECT * FROM tickets WHERE trip_id = :tripId AND status <> 'CANCELLED'", nativeQuery = true)
    List<Ticket> findActiveTicketsByTripId(@Param("tripId") Long tripId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT t FROM Ticket t WHERE t.trip.id = :tripId AND t.seat.id = :seatId AND t.status <> 'CANCELLED'")
    Optional<Ticket> lockActiveTicketByTripAndSeat(@Param("tripId") Long tripId, @Param("seatId") Long seatId);
}