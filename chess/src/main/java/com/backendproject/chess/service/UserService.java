package com.backendproject.chess.service;

import com.backendproject.chess.entity.User;
import com.backendproject.chess.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /** 이메일로 유저 조회 */
    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    /** 유저명으로 조회 */
    public Optional<User> findByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    /** 이메일 중복 확인 */
    public boolean isEmailTaken(String email) {
        return userRepository.existsByEmail(email);
    }

    /** 유저명 중복 확인 */
    public boolean isUsernameTaken(String username) {
        return userRepository.existsByUsername(username);
    }

    /** 리더보드 조회 (ELO 타입별) */
    public List<User> getLeaderboard(String eloType, int limit) {
        return switch (eloType) {
            case "rapid"     -> userRepository.findTopByEloRapid(limit);
            case "classical" -> userRepository.findTopByEloClassical(limit);
            case "bullet"    -> userRepository.findTopByEloBullet(limit);
            default          -> userRepository.findTopByEloBlitz(limit);
        };
    }

    /** 유저 저장 (회원가입) */
    @Transactional
    public User save(User user) {
        return userRepository.save(user);
    }

    /** 소프트 삭제 */
    @Transactional
    public void softDelete(Long userId) {
        userRepository.findById(userId).ifPresent(u -> {
            u.setStatus("deleted");
            userRepository.save(u);
        });
    }

    /** 유저 정지 */
    @Transactional
    public void ban(Long userId) {
        userRepository.findById(userId).ifPresent(u -> {
            u.setStatus("banned");
            userRepository.save(u);
        });
    }
}
