package backend.backend.service;

import backend.backend.enums.BusCompanyImageType;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.Locale;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class BusCompanyImageStorageService {
    public static final String PUBLIC_PATH = "/uploads/company-images/";
    private static final long MAX_FILE_SIZE = 5L * 1024 * 1024;
    private static final Logger logger =
            LoggerFactory.getLogger(BusCompanyImageStorageService.class);

    private final Path companyImageDirectory;

    public BusCompanyImageStorageService(
            @Value("${app.upload-dir:./uploads}") String uploadDirectory) {
        this.companyImageDirectory = Path.of(uploadDirectory)
                .toAbsolutePath()
                .normalize()
                .resolve("company-images")
                .normalize();
    }

    public Path getCompanyImageDirectory() {
        return companyImageDirectory;
    }

    public String store(
            Long companyId, BusCompanyImageType imageType, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chưa chọn ảnh");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.PAYLOAD_TOO_LARGE, "Ảnh không được vượt quá 5 MB");
        }

        byte[] content;
        try {
            content = file.getBytes();
        } catch (IOException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Không thể đọc tệp ảnh", exception);
        }

        String extension = detectImageExtension(content);
        if (extension == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Chỉ chấp nhận ảnh PNG, JPEG, GIF hoặc WebP");
        }

        String filename = "company-" + companyId + "-"
                + imageType.name().toLowerCase(Locale.ROOT) + "-"
                + UUID.randomUUID() + extension;
        Path destination = companyImageDirectory.resolve(filename).normalize();
        if (!destination.startsWith(companyImageDirectory)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Tên tệp ảnh không hợp lệ");
        }

        try {
            Files.createDirectories(companyImageDirectory);
            Files.write(
                    destination,
                    content,
                    StandardOpenOption.CREATE_NEW,
                    StandardOpenOption.WRITE);
        } catch (IOException exception) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR, "Không thể lưu ảnh", exception);
        }

        return PUBLIC_PATH + filename;
    }

    public void deleteStored(String imageUrl) {
        if (imageUrl == null || !imageUrl.startsWith(PUBLIC_PATH)) {
            return;
        }

        String filename = imageUrl.substring(PUBLIC_PATH.length());
        if (filename.isBlank() || filename.contains("/") || filename.contains("\\")) {
            return;
        }

        Path file = companyImageDirectory.resolve(filename).normalize();
        if (!file.startsWith(companyImageDirectory)) {
            return;
        }

        try {
            Files.deleteIfExists(file);
        } catch (IOException exception) {
            logger.warn("Could not remove replaced bus company image {}", filename, exception);
        }
    }

    private String detectImageExtension(byte[] content) {
        if (startsWith(content, new byte[] {
                (byte) 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a
        })) {
            return ".png";
        }
        if (startsWith(content, new byte[] { (byte) 0xff, (byte) 0xd8, (byte) 0xff })) {
            return ".jpg";
        }
        if (startsWith(content, new byte[] { 0x47, 0x49, 0x46, 0x38 })
                && content.length >= 6
                && (content[4] == 0x37 || content[4] == 0x39)
                && content[5] == 0x61) {
            return ".gif";
        }
        if (content.length >= 12
                && content[0] == 0x52
                && content[1] == 0x49
                && content[2] == 0x46
                && content[3] == 0x46
                && content[8] == 0x57
                && content[9] == 0x45
                && content[10] == 0x42
                && content[11] == 0x50) {
            return ".webp";
        }
        return null;
    }

    private boolean startsWith(byte[] content, byte[] signature) {
        if (content.length < signature.length) {
            return false;
        }
        for (int index = 0; index < signature.length; index++) {
            if (content[index] != signature[index]) {
                return false;
            }
        }
        return true;
    }
}
