package backend.backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import backend.backend.entity.Payment;
import jakarta.persistence.LockModeType;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    // Khóa giao dịch trong lúc IPN xử lý để đảm bảo callback lặp là idempotent.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Payment p WHERE p.transactionReference = :reference")
    Optional<Payment> findByTransactionReferenceWithLock(@Param("reference") String reference);
    Optional<Payment> findByTransactionReference(String transactionReference);

    Optional<Payment> findFirstByBooking_IdOrderByCreatedAtDesc(Long bookingId);
    Optional<Payment> findFirstByBooking_BookingCodeOrderByCreatedAtDesc(String bookingCode);
}
