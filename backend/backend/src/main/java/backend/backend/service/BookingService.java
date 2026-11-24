package backend.backend.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import backend.backend.dto.ComboboxResponse;
import backend.backend.repository.BookingRepository;

@Service
@RequiredArgsConstructor
@Transactional
public class BookingService {
    private final BookingRepository bookingRepository;

    public List<ComboboxResponse> getAvailableBookings() {
        return bookingRepository.findAvailableBookings(LocalDateTime.now())
                .stream()
                .map(b -> new ComboboxResponse(
                        b.getId().toString(),
                        b.getBookingCode() + " - " + b.getContactName()
                ))
                .toList();
    }
}
