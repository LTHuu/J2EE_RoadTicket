package backend.backend.repository;

import backend.backend.entity.TripInfo;
import backend.backend.enums.TripStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TripRepository extends JpaRepository<TripInfo, Long> {

    @Query(value = """
            SELECT t.* FROM trips t
            INNER JOIN vehicles v ON t.vehicle_id = v.id
            WHERE v.company_id = :companyId
              AND DATE(t.departure_time) = :date
            ORDER BY t.departure_time ASC
            """, nativeQuery = true)
    List<TripInfo> findByCompanyIdAndDate(@Param("companyId") Long companyId, @Param("date") LocalDate date);

    @Query("SELECT t FROM TripInfo t WHERE t.vehicle.busCompany.id = :companyId ORDER BY t.departureTime DESC")
    List<TripInfo> findAllByCompanyId(@Param("companyId") Long companyId);

    @Query("""
            SELECT t FROM TripInfo t
            WHERE t.vehicle.busCompany.id = :companyId
              AND t.departureTime > :now
              AND t.status IN :statuses
            ORDER BY t.departureTime ASC
            """)
    List<TripInfo> findUpcomingByCompanyId(
            @Param("companyId") Long companyId,
            @Param("now") LocalDateTime now,
            @Param("statuses") List<TripStatus> statuses);
}