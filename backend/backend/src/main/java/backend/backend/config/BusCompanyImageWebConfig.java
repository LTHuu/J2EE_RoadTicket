package backend.backend.config;

import backend.backend.service.BusCompanyImageStorageService;
import java.net.URI;
import java.nio.file.Path;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
@RequiredArgsConstructor
public class BusCompanyImageWebConfig implements WebMvcConfigurer {
    private final BusCompanyImageStorageService imageStorageService;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        Path imageDirectory = imageStorageService.getCompanyImageDirectory();
        URI imageDirectoryUri = imageDirectory.toUri();
        String location = imageDirectoryUri.toString();
        if (!location.endsWith("/")) {
            location += "/";
        }
        registry.addResourceHandler("/uploads/company-images/**")
                .addResourceLocations(location)
                .setCachePeriod(3600);
    }
}
