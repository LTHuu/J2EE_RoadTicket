package backend.backend;

import backend.backend.enums.BusCompanyImageType;
import backend.backend.service.BusCompanyImageStorageService;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class BusCompanyImageStorageServiceTests {
    @TempDir
    Path tempDirectory;

    private BusCompanyImageStorageService imageStorageService;

    @BeforeEach
    void setUp() {
        imageStorageService = new BusCompanyImageStorageService(tempDirectory.toString());
    }

    @Test
    void storesPngUsingGeneratedFileNameInsteadOfClientFileName() throws Exception {
        byte[] pngSignature = {
                (byte) 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a
        };
        MockMultipartFile file = new MockMultipartFile(
                "file", "..\\outside.png", "image/png", pngSignature);

        String imageUrl = imageStorageService.store(24L, BusCompanyImageType.COVER, file);
        String filename = imageUrl.substring(BusCompanyImageStorageService.PUBLIC_PATH.length());

        assertTrue(filename.startsWith("company-24-cover-"));
        assertTrue(filename.endsWith(".png"));
        assertTrue(Files.exists(imageStorageService.getCompanyImageDirectory().resolve(filename)));
    }

    @Test
    void rejectsNonImageFiles() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "script.svg", "image/svg+xml", "<svg/>".getBytes());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> imageStorageService.store(24L, BusCompanyImageType.LOGO, file));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
    }

    @Test
    void rejectsFilesLargerThanFiveMegabytes() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "large.png",
                "image/png",
                new byte[5 * 1024 * 1024 + 1]);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> imageStorageService.store(24L, BusCompanyImageType.LOGO, file));

        assertEquals(HttpStatus.PAYLOAD_TOO_LARGE, exception.getStatusCode());
    }
}
