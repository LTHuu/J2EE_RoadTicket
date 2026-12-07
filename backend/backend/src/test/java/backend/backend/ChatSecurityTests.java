package backend.backend;

import backend.backend.chatbot.dto.ChatResponse;
import backend.backend.chatbot.service.ChatService;
import backend.backend.config.SecurityConfig;
import backend.backend.service.BusCompanyImageStorageService;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = backend.backend.chatbot.controller.ChatController.class)
@Import({ SecurityConfig.class, BusCompanyImageStorageService.class })
@TestPropertySource(properties = {
        "app.cors.allowed-origins=http://localhost:5173",
        "app.upload-dir=target/test-uploads"
})
class ChatSecurityTests {
    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ChatService chatService;

    @MockitoBean
    private JwtDecoder jwtDecoder;

    @Test
    void anonymousCannotUseChatbot() throws Exception {
        mockMvc.perform(post("/api/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"Tìm chuyến xe\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void nonCustomerCannotUseChatbot() throws Exception {
        mockMvc.perform(post("/api/chat")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_ADMIN")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"Tìm chuyến xe\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void customerCanUseChatbot() throws Exception {
        when(chatService.chat("Tìm chuyến xe")).thenReturn(
                new ChatResponse("Bạn muốn đi đâu?", List.of(), List.of()));

        mockMvc.perform(post("/api/chat")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_CUSTOMER")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"Tìm chuyến xe\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.answer").value("Bạn muốn đi đâu?"));
    }
}
