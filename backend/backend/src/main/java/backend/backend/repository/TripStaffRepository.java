package backend.backend.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import backend.backend.entity.TripInfo;
import backend.backend.entity.TripStaff;
import backend.backend.enums.StaffPosition;

public interface TripStaffRepository extends JpaRepository<TripStaff, Long> {
    List<TripStaff> findAllByTrip_Id(Long tripId);

    List<TripStaff> findAllByStaff_Id(Long userCompanyId);

    boolean existsByTrip_IdAndStaff_Id(Long tripId, Long userCompanyId);

    boolean existsByTrip_IdAndStaff_IdAndIdNot(Long tripId, Long userCompanyId, Long id);

    @Query("""
            SELECT CASE WHEN COUNT(ts) > 0 THEN true ELSE false END
            FROM TripStaff ts
            WHERE ts.trip.id = :tripId
              AND ts.staff.user.id = :userId
              AND ts.staff.active = true
              AND ts.position IN :positions
            """)
    boolean hasActiveAssignment(
            @Param("tripId") Long tripId,
            @Param("userId") Long userId,
            @Param("positions") Collection<StaffPosition> positions);

    @Query("""
            SELECT DISTINCT ts.trip
            FROM TripStaff ts
            WHERE ts.staff.user.id = :userId
              AND ts.staff.active = true
              AND ts.position IN :positions
            ORDER BY ts.trip.departureTime
            """)
    List<TripInfo> findAssignedTrips(
            @Param("userId") Long userId,
            @Param("positions") Collection<StaffPosition> positions);
}
