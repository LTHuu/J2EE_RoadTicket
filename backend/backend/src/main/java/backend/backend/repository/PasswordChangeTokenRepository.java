package backend.backend.repository;

import org.springframework.data.jpa.repository.Modifying;
import backend.backend.entity.PasswordChangeToken;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PasswordChangeTokenRepository
        extends JpaRepository<PasswordChangeToken, Long> {

    List<PasswordChangeToken> findAllByUser_IdAndUsedAtIsNull(Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT token FROM PasswordChangeToken token WHERE token.tokenHash = :tokenHash")
    Optional<PasswordChangeToken> findByTokenHashForUpdate(
            @Param("tokenHash") String tokenHash);

    @Modifying
    @Query("DELETE FROM PasswordChangeToken t WHERE t.user.id = :userId")
    void deleteAllByUserId(@Param("userId") Long userId);
}
