package backend.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;

import backend.backend.entity.StopPoint;

public interface StopPointRepository extends JpaRepository<StopPoint, Long> {
    List<StopPoint> findAllByRoute_IdOrderBySequenceNumberAsc(Long routeId);

    boolean existsByRoute_IdAndSequenceNumberAndIdNot(Long routeId, Integer sequenceNumber, Long id);

    @Query("""
        SELECT sp
        FROM StopPoint sp
        WHERE sp.route.id = :routeId
          AND sp.active = true
        ORDER BY sp.sequenceNumber ASC
    """)
    List<StopPoint> findActiveStopsByRouteId(@Param("routeId") Long routeId);
}
