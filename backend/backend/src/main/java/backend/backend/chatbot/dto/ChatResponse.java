package backend.backend.chatbot.dto;

import java.util.List;
import java.util.Map;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ChatResponse {
    private String answer;
    private List<Map<String, Object>> trips;
    private List<String> sources;
}
