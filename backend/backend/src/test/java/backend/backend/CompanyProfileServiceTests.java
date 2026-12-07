package backend.backend;

import backend.backend.dto.buscompany.BusCompanyDTO;
import backend.backend.dto.buscompany.BusCompanyProfileUpdateDTO;
import backend.backend.entity.BusCompany;
import backend.backend.entity.User;
import backend.backend.enums.UserRole;
import backend.backend.mapper.BusCompanyMapper;
import backend.backend.repository.BusCompanyRepository;
import backend.backend.repository.UserCompanyRepository;
import backend.backend.repository.UserRepository;
import backend.backend.service.CompanyOperationService;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CompanyProfileServiceTests {
    @Mock
    private UserRepository userRepository;

    @Mock
    private UserCompanyRepository userCompanyRepository;

    @Mock
    private BusCompanyRepository busCompanyRepository;

    @Mock
    private BusCompanyMapper busCompanyMapper;

    @InjectMocks
    private CompanyOperationService companyOperationService;

    @Test
    void updateMyProfileUsesLinkedCompanyAndPreservesAdministrativeFields() {
        User operator = new User();
        operator.setId(5L);
        operator.setRole(UserRole.BUSCOMPANY);

        BusCompany company = new BusCompany();
        company.setId(12L);
        company.setCode("NX12");
        company.setStatus("ACTIVE");

        BusCompanyProfileUpdateDTO request = new BusCompanyProfileUpdateDTO();
        request.setName("  Nhà xe mới  ");
        request.setDescription("Thông tin giới thiệu");
        BusCompanyDTO response = new BusCompanyDTO();
        response.setName("Nhà xe mới");

        when(userRepository.findByEmail("operator@example.test"))
                .thenReturn(Optional.of(operator));
        when(userCompanyRepository.findCompanyIdByUserId(5L)).thenReturn(Optional.of(12L));
        when(busCompanyRepository.findById(12L)).thenReturn(Optional.of(company));
        when(busCompanyRepository.save(company)).thenReturn(company);
        when(busCompanyMapper.toDTO(company)).thenReturn(response);

        BusCompanyDTO result = companyOperationService.updateMyCompanyProfile(
                "operator@example.test", request);

        assertEquals(response, result);
        assertEquals("Nhà xe mới", company.getName());
        assertEquals("Thông tin giới thiệu", company.getDescription());
        assertEquals("NX12", company.getCode());
        assertEquals("ACTIVE", company.getStatus());
        verify(busCompanyRepository).save(company);
    }

    @Test
    void profileReadRejectsOperatorWithoutLinkedCompany() {
        User operator = new User();
        operator.setId(5L);
        operator.setRole(UserRole.BUSCOMPANY);

        when(userRepository.findByEmail("operator@example.test"))
                .thenReturn(Optional.of(operator));
        when(userCompanyRepository.findCompanyIdByUserId(5L)).thenReturn(Optional.empty());

        assertThrows(
                AccessDeniedException.class,
                () -> companyOperationService.getMyCompanyProfile("operator@example.test"));

        verify(busCompanyRepository, never()).findById(org.mockito.ArgumentMatchers.any());
    }

    @Test
    void updateMyProfileRejectsDuplicateCompanyName() {
        User operator = new User();
        operator.setId(5L);
        operator.setRole(UserRole.BUSCOMPANY);

        BusCompany company = new BusCompany();
        company.setId(12L);

        BusCompanyProfileUpdateDTO request = new BusCompanyProfileUpdateDTO();
        request.setName("Existing name");

        when(userRepository.findByEmail("operator@example.test"))
                .thenReturn(Optional.of(operator));
        when(userCompanyRepository.findCompanyIdByUserId(5L)).thenReturn(Optional.of(12L));
        when(busCompanyRepository.findById(12L)).thenReturn(Optional.of(company));
        when(busCompanyRepository.existsByNameAndIdNot("Existing name", 12L)).thenReturn(true);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> companyOperationService.updateMyCompanyProfile(
                        "operator@example.test", request));

        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
        verify(busCompanyRepository, never()).save(company);
    }
}
