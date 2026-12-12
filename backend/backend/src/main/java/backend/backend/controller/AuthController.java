
package backend.backend.controller;

import backend.backend.dto.auth.LoginRequest;
import backend.backend.dto.auth.LoginResponse;
import backend.backend.dto.auth.PasswordChangeRequest;
import backend.backend.dto.auth.RegisterRequest;
import backend.backend.dto.auth.CurrentUserResponse;
import backend.backend.service.AuthService;
import backend.backend.service.EmailVerificationService;
import backend.backend.service.GoogleAuthService;
import backend.backend.dto.GoogleRegisterDTO;
import backend.backend.dto.user.UserDTO;
import backend.backend.dto.user.UserUpdateDTO;
import backend.backend.service.UserService;
import backend.backend.service.PasswordChangeService;
import backend.backend.mapper.UserMapper;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

        private final AuthService authService;
        private final GoogleAuthService googleAuthService;
        private final UserService userService;
        private final PasswordChangeService passwordChangeService;

        @PostMapping("/register")
        public ResponseEntity<Map<String, String>> register(
                        @Valid @RequestBody RegisterRequest request) {

                authService.register(request);

                return ResponseEntity
                                .status(HttpStatus.CREATED)
                                .body(Map.of(
                                                "message",
                                                "Đăng ký thành công. Vui lòng xác thực email."));
        }

        private final EmailVerificationService emailVerificationService;

        @GetMapping("/verify-email")
        public ResponseEntity<Map<String, String>> verifyEmail(
                        @RequestParam String token) {

                emailVerificationService.verifyEmail(token);

                return ResponseEntity.ok(Map.of(
                                "message",
                                "Xác thực email thành công. Bạn có thể đăng nhập."));
        }

        @PostMapping("/login")
        public ResponseEntity<LoginResponse> login(
                        @Valid @RequestBody LoginRequest request) {

                LoginResponse response = authService.login(request);

                return ResponseEntity.ok(response);
        }

        @PostMapping("/google")
        public ResponseEntity<LoginResponse> googleLogin(
                        @Valid @RequestBody GoogleRegisterDTO request) {

                return ResponseEntity.ok(
                                googleAuthService.login(request.getCredential()));
        }

        @GetMapping("/me")
        public UserDTO currentUser(
                        @AuthenticationPrincipal Jwt jwt) {
                Object userIdClaim = jwt.getClaim("userId");
                if (!(userIdClaim instanceof Number number)) {
                        throw new org.springframework.web.server.ResponseStatusException(
                                        org.springframework.http.HttpStatus.UNAUTHORIZED,
                                        "Invalid access token");
                }
                return userService.getUserById(number.longValue());
        }

        @PutMapping("/me")
        public UserDTO updateCurrentUser(
                        @AuthenticationPrincipal Jwt jwt,
                        @Valid @RequestBody UserUpdateDTO request) {
                Object userIdClaim = jwt.getClaim("userId");
                if (!(userIdClaim instanceof Number number)) {
                        throw new org.springframework.web.server.ResponseStatusException(
                                        org.springframework.http.HttpStatus.UNAUTHORIZED,
                                        "Invalid access token");
                }
                return userService.updateUser(number.longValue(), request);
        }

        @PostMapping("/me/password-change")
        public ResponseEntity<Map<String, String>> requestPasswordChange(
                        @AuthenticationPrincipal Jwt jwt,
                        @Valid @RequestBody PasswordChangeRequest request) {
                Object userIdClaim = jwt.getClaim("userId");
                if (!(userIdClaim instanceof Number number)) {
                        throw new org.springframework.web.server.ResponseStatusException(
                                        org.springframework.http.HttpStatus.UNAUTHORIZED,
                                        "Invalid access token");
                }
                passwordChangeService.requestPasswordChange(
                                number.longValue(), request.getNewPassword());
                return ResponseEntity.ok(Map.of(
                                "message", "Đã gửi email xác nhận đổi mật khẩu."));
        }

        @PostMapping("/confirm-password-change")
        public ResponseEntity<Void> confirmPasswordChange(
                        @RequestParam String token) {
                passwordChangeService.confirmPasswordChange(token);
                return ResponseEntity.noContent().build();
        }

}
