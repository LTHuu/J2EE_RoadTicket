package backend.backend.service;

import java.util.List;
import java.util.Locale;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import backend.backend.dto.user.UserAddDTO;
import backend.backend.dto.user.UserDTO;
import backend.backend.dto.user.UserRoleUpdateDTO;
import backend.backend.dto.user.UserSearchDTO;
import backend.backend.dto.user.UserUpdateDTO;
import backend.backend.entity.User;
import backend.backend.enums.AuthProvider;
import backend.backend.enums.UserRole;
import backend.backend.mapper.UserMapper;
import backend.backend.repository.BookingRepository;
import backend.backend.repository.EmailVerificationTokenRepository;
import backend.backend.repository.PasswordChangeTokenRepository;
import backend.backend.repository.UBComRepository;
import backend.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    private final PasswordChangeTokenRepository passwordChangeTokenRepository;
    private final UBComRepository ubComRepository;
    private final BookingRepository bookingRepository;

    @Transactional(readOnly = true)
    public List<UserDTO> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(userMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public UserDTO getUserById(Long id) {
        User user = userRepository.findUserById(id);
        return userMapper.toDTO(user);
    }

    public UserDTO AddUser(UserAddDTO dto) {
        String email = normalizeEmail(dto.getEmail());
        String username = dto.getUsername().trim();
        String phone = normalizePhone(dto.getPhone());

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
        }

        if (userRepository.existsByUsername(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already exists");
        }
        if (phone != null && userRepository.existsByPhone(phone)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Phone number already exists");
        }

        User user = userMapper.toEntity(dto);
        user.setEmail(email);
        user.setUsername(username);
        user.setPhone(phone);
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setRole(dto.getRole());
        user.setProvider(AuthProvider.LOCAL);
        user.setEmailVerified(true);

        User savedUser = userRepository.save(user);

        return userMapper.toDTO(savedUser);
    }

    public UserDTO updateUser(Long id, UserUpdateDTO dto) {
        User existingUser = userRepository.findUserById(id);

        if (existingUser == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }

        // Kiểm tra email và username có bị trùng với người dùng khác không
        String email = normalizeEmail(dto.getEmail());
        String username = dto.getUsername().trim();
        String phone = normalizePhone(dto.getPhone());

        if (userRepository.existsByEmailAndIdNot(email, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
        }

        if (userRepository.existsByUsernameAndIdNot(username, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already exists");
        }
        if (phone != null && userRepository.existsByPhoneAndIdNot(phone, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Phone number already exists");
        }

        existingUser.setUsername(username);
        existingUser.setEmail(email);
        existingUser.setPhone(phone);
        if (dto.getPassword() != null && !dto.getPassword().isBlank()) {
            existingUser.setPassword(passwordEncoder.encode(dto.getPassword()));
            passwordChangeTokenRepository.deleteAllByUserId(id);
        }

        User updatedUser = userRepository.save(existingUser);

        return userMapper.toDTO(updatedUser);
    }

    public UserDTO updateUserRole(Long id, UserRoleUpdateDTO dto) {
        User existingUser = userRepository.findUserById(id);

        if (existingUser == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }

        existingUser.setRole(dto.getRole());
        User updatedUser = userRepository.save(existingUser);

        return userMapper.toDTO(updatedUser);
    }

    public void deleteUser(Long id) {
        User existingUser = userRepository.findUserById(id);

        if (existingUser == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }

        // Remove rows that reference the user; keep bookings but detach them.
        emailVerificationTokenRepository.deleteAllByUserId(id);
        passwordChangeTokenRepository.deleteAllByUserId(id);
        ubComRepository.deleteAllByUserId(id);
        bookingRepository.detachUser(id);

        userRepository.delete(existingUser);
    }

    public List<UserDTO> searchUsers(UserSearchDTO dto) {
        String searchText = dto.getSearchText();
        if (searchText != null && searchText.isBlank()) {
            searchText = null;
        } else if (searchText != null) {
            searchText = searchText.trim();
        }

        List<User> users = userRepository.SearchUser(
                searchText, dto.getRole(), dto.getEmailVerified(), dto.getProvider());
        return users.stream()
                .map(userMapper::toDTO)
                .toList();
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String normalizePhone(String phone) {
        if (phone == null || phone.isBlank()) {
            return null;
        }
        return phone.trim();
    }

}
