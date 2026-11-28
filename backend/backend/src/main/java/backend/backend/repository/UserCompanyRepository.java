package backend.backend.repository;

import backend.backend.entity.User_BusCom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserCompanyRepository extends JpaRepository<User_BusCom, Long> {

    @Query(value = "SELECT company_id FROM user_companies WHERE user_id = :userId AND active = 1 LIMIT 1", nativeQuery = true)
    Optional<Long> findCompanyIdByUserId(@Param("userId") Long userId);
}