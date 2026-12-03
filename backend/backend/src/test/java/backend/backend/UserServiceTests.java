package backend.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import backend.backend.dto.user.UserAddDTO;
import backend.backend.dto.user.UserDTO;
import backend.backend.entity.User;
import backend.backend.enums.AuthProvider;
import backend.backend.enums.UserRole;
import backend.backend.mapper.UserMapper;
import backend.backend.repository.UserRepository;
import backend.backend.service.UserService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class UserServiceTests {
    @Mock
    private UserRepository userRepository;

    @Mock
    private UserMapper userMapper;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    @Test
    void adminCreationNormalizesIdentityHashesPasswordAndUsesSelectedRole() {
        UserAddDTO request = new UserAddDTO();
        request.setUsername("  bus-staff  ");
        request.setEmail("  STAFF@EXAMPLE.COM ");
        request.setPassword("Password123");
        request.setPhone("  ");
        request.setRole(UserRole.STAFF);
        User user = new User();
        UserDTO response = new UserDTO();

        when(userRepository.existsByEmail("staff@example.com")).thenReturn(false);
        when(userRepository.existsByUsername("bus-staff")).thenReturn(false);
        when(userMapper.toEntity(request)).thenReturn(user);
        when(passwordEncoder.encode("Password123")).thenReturn("bcrypt-hash");
        when(userRepository.save(user)).thenReturn(user);
        when(userMapper.toDTO(user)).thenReturn(response);

        UserDTO result = userService.AddUser(request);

        assertEquals(response, result);
        assertEquals("bus-staff", user.getUsername());
        assertEquals("staff@example.com", user.getEmail());
        assertNull(user.getPhone());
        assertEquals("bcrypt-hash", user.getPassword());
        assertEquals(UserRole.STAFF, user.getRole());
        assertEquals(AuthProvider.LOCAL, user.getProvider());
        org.junit.jupiter.api.Assertions.assertTrue(user.isEmailVerified());
        verify(userRepository).save(user);
    }
}
