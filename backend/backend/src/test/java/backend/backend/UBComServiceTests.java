package backend.backend;

import backend.backend.dto.UBCom.UBComAddDTO;
import backend.backend.dto.UBCom.UBComUpdateDTO;
import backend.backend.entity.User;
import backend.backend.entity.User_BusCom;
import backend.backend.entity.BusCompany;
import backend.backend.dto.UBCom.UBComDTO;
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

    @Test
    void addAcceptsBusCompanyRoleAndCreatesCompanyLink() {
        User user = new User();
        user.setId(1L);
        user.setRole(UserRole.BUSCOMPANY);
        BusCompany busCompany = new BusCompany();
        busCompany.setId(2L);
        User_BusCom assignment = new User_BusCom();
        UBComAddDTO dto = new UBComAddDTO();
        dto.setUserId(1L);
        dto.setBusCompanyId(2L);
        UBComDTO response = new UBComDTO();

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(busCompanyRepository.findById(2L)).thenReturn(Optional.of(busCompany));
        when(ubComRepository.existsByUser_IdAndBusCompany_Id(1L, 2L)).thenReturn(false);
        when(ubComRepository.existsByUser_Id(1L)).thenReturn(false);
        when(ubComMapper.toEntity(dto)).thenReturn(assignment);
        when(ubComRepository.save(assignment)).thenReturn(assignment);
        when(ubComMapper.toDTO(assignment)).thenReturn(response);

        UBComDTO result = ubComService.add(dto);

        assertEquals(response, result);
        verify(ubComRepository).save(assignment);
    }

    @Test
    void updateAcceptsBusCompanyRoleForItsExistingCompanyLink() {
        User_BusCom assignment = new User_BusCom();
        User user = new User();
        user.setId(1L);
        user.setRole(UserRole.BUSCOMPANY);
        BusCompany busCompany = new BusCompany();
        busCompany.setId(2L);
        UBComUpdateDTO dto = new UBComUpdateDTO();
        dto.setUserId(1L);
        dto.setBusCompanyId(2L);
        UBComDTO response = new UBComDTO();

        when(ubComRepository.findById(3L)).thenReturn(Optional.of(assignment));
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(busCompanyRepository.findById(2L)).thenReturn(Optional.of(busCompany));
        when(ubComRepository.existsByUser_IdAndBusCompany_IdAndIdNot(1L, 2L, 3L))
                .thenReturn(false);
        when(ubComRepository.existsByUser_IdAndIdNot(1L, 3L)).thenReturn(false);
        when(ubComRepository.save(assignment)).thenReturn(assignment);
        when(ubComMapper.toDTO(assignment)).thenReturn(response);

        UBComDTO result = ubComService.update(3L, dto);

        assertEquals(response, result);
        verify(ubComRepository).save(assignment);
    }

    @Test
    void addRejectsBusCompanyAccountAlreadyLinkedToACompany() {
        User user = new User();
        user.setId(1L);
        user.setRole(UserRole.BUSCOMPANY);
        BusCompany busCompany = new BusCompany();
        busCompany.setId(2L);
        UBComAddDTO dto = new UBComAddDTO();
        dto.setUserId(1L);
        dto.setBusCompanyId(2L);

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(busCompanyRepository.findById(2L)).thenReturn(Optional.of(busCompany));
        when(ubComRepository.existsByUser_IdAndBusCompany_Id(1L, 2L)).thenReturn(false);
        when(ubComRepository.existsByUser_Id(1L)).thenReturn(true);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> ubComService.add(dto));

        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
        verify(ubComRepository, never()).save(org.mockito.ArgumentMatchers.any());
    }
}
