
package backend.backend.config;

import java.util.Arrays;
import java.util.List;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
@EnableConfigurationProperties(CorsProperties.class)
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
                .cors(Customizer.withDefaults())
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session
                        .sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/auth/register",
                                "/api/auth/login",
                                "/api/auth/google")
                        .permitAll()
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/auth/verify-email")
                        .permitAll()
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/trips/public/available",
                                "/api/trips/public/*/stop-points",
                                "/api/seats/available")
                        .permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/bookings/checkout")
                        .permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/ubcoms", "/api/ubcoms/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/ubcoms", "/api/ubcoms/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/ubcoms", "/api/ubcoms/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/ubcoms/my")
                        .authenticated()
                        .requestMatchers("/api/ubcoms", "/api/ubcoms/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/vehicles", "/api/vehicles/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/vehicles", "/api/vehicles/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/vehicles", "/api/vehicles/**")
                        .hasRole("ADMIN")
                        .requestMatchers("/api/company/**").hasRole("BUSCOMPANY")
                        .requestMatchers("/api/users", "/api/users/**").hasRole("ADMIN")
                        // Thêm quyền cho phép truy cập tất cả các API bus-companies (cả GET, POST, PUT, DELETE)
                        .requestMatchers("/api/bus-companies/**").permitAll()
                        .requestMatchers("/api/bus-company/**").hasRole("BUSCOMPANY")
                        .requestMatchers(HttpMethod.PUT, "/api/tickets/*/status").hasRole("ADMIN")
                        //.requestMatchers("/api/bus-companies/**").permitAll()
                        // Cho phép truy cập công khai cả đường dẫn gốc /api/bus-companies và các đường dẫn con /api/bus-companies/**
                        .requestMatchers(HttpMethod.GET, "/api/bus-companies", "/api/bus-companies/**").permitAll()
                        .anyRequest().authenticated())
                .oauth2ResourceServer(resourceServer -> resourceServer
                        .jwt(jwt -> jwt.jwtAuthenticationConverter(
                                jwtAuthenticationConverter())));

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource(
            CorsProperties corsProperties) {

        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.stream(
                        corsProperties.getAllowedOrigins().split(","))
                .map(String::trim)
                .filter(origin -> !origin.isEmpty())
                .toList());
        configuration.setAllowedMethods(
                List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(
                List.of("Authorization", "Content-Type"));
        configuration.setAllowCredentials(false);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtGrantedAuthoritiesConverter authoritiesConverter =
                new JwtGrantedAuthoritiesConverter();
        authoritiesConverter.setAuthoritiesClaimName("role");
        authoritiesConverter.setAuthorityPrefix("ROLE_");

        JwtAuthenticationConverter converter =
                new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(authoritiesConverter);
        return converter;
    }
}
