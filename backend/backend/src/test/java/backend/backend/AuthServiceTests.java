package backend.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import backend.backend.dto.auth.RegisterRequest;
import backend.backend.entity.User;
import backend.backend.repository.UserRepository;
import backend.backend.service.AuthService;
import backend.backend.service.EmailVerificationService;
import backend.backend.service.JwtService;
import backend.backend.mapper.UserMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

@ExtendWith(MockitoExtension.class)
class AuthServiceTests {
    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private EmailVerificationService emailVerificationService;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtService jwtService;

    @Mock
    private UserMapper userMapper;

    @InjectMocks
    private AuthService authService;

    @Test
    void duplicateRegistrationEmailReturnsConflictWithUsefulMessage() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("new-user");
        request.setEmail(" Existing@Example.com ");
        request.setPassword("Password123");
        when(userRepository.existsByEmail("existing@example.com")).thenReturn(true);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> authService.register(request));

        assertEquals(HttpStatus.CONFLICT.value(), exception.getStatusCode().value());
        assertEquals("Email này đã được sử dụng", exception.getReason());
        verify(userRepository, never()).save(org.mockito.ArgumentMatchers.any(User.class));
    }
}
