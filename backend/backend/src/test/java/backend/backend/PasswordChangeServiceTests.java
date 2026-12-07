package backend.backend;

import backend.backend.entity.PasswordChangeToken;
import backend.backend.entity.User;
import backend.backend.repository.PasswordChangeTokenRepository;
import backend.backend.repository.UserRepository;
import backend.backend.service.EmailService;
import backend.backend.service.PasswordChangeService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PasswordChangeServiceTests {

    @Mock
    private PasswordChangeTokenRepository tokenRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private EmailService emailService;

    @InjectMocks
    private PasswordChangeService passwordChangeService;

    @Test
    void passwordIsUpdatedOnlyAfterEmailTokenIsConfirmed() {
        User user = new User();
        user.setId(12L);
        user.setEmail("account@example.com");
        user.setPassword("old-hash");
        when(userRepository.findById(12L)).thenReturn(Optional.of(user));
        when(tokenRepository.findAllByUser_IdAndUsedAtIsNull(12L))
                .thenReturn(List.of());
        when(passwordEncoder.encode("NewPassword123"))
                .thenReturn("pending-password-hash");

        passwordChangeService.requestPasswordChange(12L, "NewPassword123");

        ArgumentCaptor<PasswordChangeToken> tokenCaptor =
                ArgumentCaptor.forClass(PasswordChangeToken.class);
        verify(tokenRepository).save(tokenCaptor.capture());
        PasswordChangeToken token = tokenCaptor.getValue();
        ArgumentCaptor<String> rawTokenCaptor = ArgumentCaptor.forClass(String.class);
        verify(emailService).sendPasswordChangeConfirmation(
                org.mockito.ArgumentMatchers.eq("account@example.com"),
                rawTokenCaptor.capture());
        String rawToken = rawTokenCaptor.getValue();

        assertEquals("old-hash", user.getPassword());
        assertEquals("pending-password-hash", token.getPendingPasswordHash());
        assertNotEquals(rawToken, token.getTokenHash());

        when(tokenRepository.findByTokenHashForUpdate(anyString()))
                .thenReturn(Optional.of(token));
        passwordChangeService.confirmPasswordChange(rawToken);

        assertEquals("pending-password-hash", user.getPassword());
        assertNotNull(token.getUsedAt());
        verify(userRepository).save(user);
        verify(tokenRepository, times(2)).save(token);
    }

    @Test
    void expiredPasswordChangeTokenCannotUpdatePassword() {
        User user = new User();
        user.setPassword("old-hash");
        PasswordChangeToken token = new PasswordChangeToken();
        token.setUser(user);
        token.setPendingPasswordHash("new-hash");
        token.setExpiresAt(Instant.now().minusSeconds(1));
        when(tokenRepository.findByTokenHashForUpdate(anyString()))
                .thenReturn(Optional.of(token));

        assertThrows(
                ResponseStatusException.class,
                () -> passwordChangeService.confirmPasswordChange("expired-token"));

        assertEquals("old-hash", user.getPassword());
        verify(userRepository, never()).save(user);
    }
}
