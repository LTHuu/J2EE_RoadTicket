package backend.backend.repository;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import backend.backend.entity.Booking;
import jakarta.persistence.LockModeType;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findAllByUser_IdOrderByCreatedAtDesc(Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Booking b WHERE b.id = :id")
    Optional<Booking> findByIdWithLock(@Param("id") Long id);
    Optional<Booking> findByBookingCode(String bookingCode);

    // Khóa booking khi xử lý callback để tránh hai IPN đồng thời xác nhận hai lần.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Booking b WHERE b.bookingCode = :code")
    Optional<Booking> findByBookingCodeWithLock(@Param("code") String code);

    @Query("""
        SELECT b FROM Booking b
        WHERE b.status = 'PENDING'
        AND b.expiresAt > :now
    """)
    List<Booking> findAvailableBookings(LocalDateTime now);

    @Modifying
    @Query("UPDATE Booking b SET b.user = NULL WHERE b.user.id = :userId")
    void detachUser(@Param("userId") Long userId);
}
