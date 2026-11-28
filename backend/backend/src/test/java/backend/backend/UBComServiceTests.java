package backend.backend;

import backend.backend.dto.UBCom.UBComAddDTO;
import backend.backend.dto.UBCom.UBComUpdateDTO;
import backend.backend.entity.User;
import backend.backend.entity.User_BusCom;
import backend.backend.enums.UserRole;
import backend.backend.mapper.UBComMapper;
import backend.backend.repository.BusCompanyRepository;
import backend.backend.repository.UBComRepository;
import backend.backend.repository.UserRepository;
import backend.backend.service.UBComService;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UBComServiceTests {
    @Mock
    private UBComRepository ubComRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private BusCompanyRepository busCompanyRepository;

    @Mock
    private UBComMapper ubComMapper;

    @InjectMocks
    private UBComService ubComService;

    @Test
    void addRejectsUsersWithoutStaffRole() {
        User user = new User();
        user.setRole(UserRole.CUSTOMER);
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        UBComAddDTO dto = new UBComAddDTO();
        dto.setUserId(1L);
        dto.setBusCompanyId(2L);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> ubComService.add(dto));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        verifyNoInteractions(busCompanyRepository, ubComMapper);
        verify(ubComRepository, never()).save(org.mockito.ArgumentMatchers.any());
    }

    @Test
    void updateRejectsUsersWithoutStaffRole() {
        User_BusCom assignment = new User_BusCom();
        when(ubComRepository.findById(3L)).thenReturn(Optional.of(assignment));
        User user = new User();
        user.setRole(UserRole.ADMIN);
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        UBComUpdateDTO dto = new UBComUpdateDTO();
        dto.setUserId(1L);
        dto.setBusCompanyId(2L);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> ubComService.update(3L, dto));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        verifyNoInteractions(busCompanyRepository, ubComMapper);
        verify(ubComRepository, never()).save(org.mockito.ArgumentMatchers.any());
    }
}
