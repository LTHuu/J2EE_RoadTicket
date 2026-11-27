package backend.backend.dto.stopPoint;

public record StopPointDTO(
        Long id,
        String name,
        String address,
        Integer sequenceNumber) {
}
