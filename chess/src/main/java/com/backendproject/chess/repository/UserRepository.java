package com.backendproject.chess.repository;

import com.backendproject.chess.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByUsername(String username);

    boolean existsByEmail(String email);

    boolean existsByUsername(String username);

    /** 활성 유저만 조회 (소프트 삭제 제외) */
    List<User> findByStatusNot(String status);

    /** ELO 블리츠 기준 상위 N명 */
    @Query("SELECT u FROM User u WHERE u.status = 'active' ORDER BY u.eloBlitz DESC LIMIT :limit")
    List<User> findTopByEloBlitz(@Param("limit") int limit);

    /** ELO 래피드 기준 상위 N명 */
    @Query("SELECT u FROM User u WHERE u.status = 'active' ORDER BY u.eloRapid DESC LIMIT :limit")
    List<User> findTopByEloRapid(@Param("limit") int limit);

    /** ELO 클래시컬 기준 상위 N명 */
    @Query("SELECT u FROM User u WHERE u.status = 'active' ORDER BY u.eloClassical DESC LIMIT :limit")
    List<User> findTopByEloClassical(@Param("limit") int limit);

    /** ELO 불릿 기준 상위 N명 */
    @Query("SELECT u FROM User u WHERE u.status = 'active' ORDER BY u.eloBullet DESC LIMIT :limit")
    List<User> findTopByEloBullet(@Param("limit") int limit);
}
