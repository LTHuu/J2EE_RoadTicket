package backend.backend.service;

import backend.backend.entity.PasswordChangeToken;
import backend.backend.entity.User;
import backend.backend.repository.PasswordChangeTokenRepository;
import backend.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;

@Service
@RequiredArgsConstructor
public class PasswordChangeService {

    private final PasswordChangeTokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final SecureRandom secureRandom = new SecureRandom();

    @Transactional
    public void requestPasswordChange(Long userId, String newPassword) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản"));

        Instant now = Instant.now();
        tokenRepository.findAllByUser_IdAndUsedAtIsNull(userId)
                .forEach(token -> token.setUsedAt(now));

        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);
        String rawToken = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);

        PasswordChangeToken token = new PasswordChangeToken();
        token.setUser(user);
        token.setTokenHash(hashToken(rawToken));
        token.setPendingPasswordHash(passwordEncoder.encode(newPassword));
        token.setExpiresAt(now.plus(15, ChronoUnit.MINUTES));
        tokenRepository.save(token);

        emailService.sendPasswordChangeConfirmation(user.getEmail(), rawToken);
    }

    @Transactional
    public void confirmPasswordChange(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            throw invalidToken();
        }

        PasswordChangeToken token = tokenRepository.findByTokenHashForUpdate(
                        hashToken(rawToken))
                .orElseThrow(this::invalidToken);

        if (token.getUsedAt() != null || !Instant.now().isBefore(token.getExpiresAt())) {
            throw invalidToken();
        }

        User user = token.getUser();
        user.setPassword(token.getPendingPasswordHash());
        token.setUsedAt(Instant.now());
        userRepository.save(user);
        tokenRepository.save(token);
    }

    private ResponseStatusException invalidToken() {
        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Liên kết đổi mật khẩu không hợp lệ hoặc đã hết hạn");
    }

    private String hashToken(String rawToken) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256")
                    .digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("Không thể tạo hash cho token", exception);
        }
    }
}
