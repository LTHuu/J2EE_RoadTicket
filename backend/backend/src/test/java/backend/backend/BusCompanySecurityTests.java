package backend.backend;

import backend.backend.dto.buscompany.BusCompanyDTO;
import backend.backend.enums.BusCompanyImageType;
import backend.backend.service.BusCompanyImageStorageService;
import backend.backend.service.BusCompanyService;
import backend.backend.config.SecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = backend.backend.controller.BusCompanyController.class)
@Import({ SecurityConfig.class, BusCompanyImageStorageService.class })
@TestPropertySource(properties = {
        "app.cors.allowed-origins=http://localhost:5173",
        "app.upload-dir=target/test-uploads"
})
class BusCompanySecurityTests {
    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private BusCompanyService busCompanyService;

    @MockitoBean
    private JwtDecoder jwtDecoder;

    @Autowired
    private BusCompanyImageStorageService imageStorageService;

    @Test
    void publicCanReadCompanyProfiles() throws Exception {
        when(busCompanyService.getBusCompanyById(3L)).thenReturn(new BusCompanyDTO());

        mockMvc.perform(get("/api/bus-companies/3"))
                .andExpect(status().isOk());
    }

    @Test
    void anonymousCannotUpdateCompanyProfiles() throws Exception {
        mockMvc.perform(put("/api/bus-companies/3")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"New name\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void nonAdminCannotUpdateCompanyProfiles() throws Exception {
        mockMvc.perform(put("/api/bus-companies/3")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_BUSCOMPANY")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"New name\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCanUseAdministrativeCompanyUpdate() throws Exception {
        when(busCompanyService.updateBusCompany(eq(3L), any()))
                .thenReturn(new BusCompanyDTO());

        mockMvc.perform(put("/api/bus-companies/3")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_ADMIN")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"New name\"}"))
                .andExpect(status().isOk());
    }

    @Test
    void anonymousCanReadStoredCompanyImages() throws Exception {
        byte[] pngSignature = {
                (byte) 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a
        };
        String imageUrl = imageStorageService.store(
                3L,
                BusCompanyImageType.COVER,
                new MockMultipartFile("file", "cover.png", "image/png", pngSignature));

        try {
            mockMvc.perform(get(imageUrl))
                    .andExpect(status().isOk());
        } finally {
            imageStorageService.deleteStored(imageUrl);
        }
    }

    @Test
    void anonymousCannotUploadCompanyImages() throws Exception {
        mockMvc.perform(multipart("/api/bus-companies/3/images/LOGO")
                        .file(new MockMultipartFile("file", "logo.png", "image/png", new byte[] { 1 })))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void adminCanUploadCompanyImages() throws Exception {
        when(busCompanyService.uploadImage(
                eq(3L), eq(BusCompanyImageType.COVER), any()))
                .thenReturn(new BusCompanyDTO());

        mockMvc.perform(multipart("/api/bus-companies/3/images/COVER")
                        .file(new MockMultipartFile("file", "cover.png", "image/png", new byte[] { 1 }))
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_ADMIN"))))
                .andExpect(status().isOk());
    }
}
