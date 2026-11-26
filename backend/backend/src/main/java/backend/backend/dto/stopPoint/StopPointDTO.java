package backend.backend.dto.stoppoint;

public record StopPointDTO(
        Long id,
        String name,
        String address,
        Integer sequenceNumber) {
}
