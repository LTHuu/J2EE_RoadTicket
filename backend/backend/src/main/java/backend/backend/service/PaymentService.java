package backend.backend.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import backend.backend.entity.Booking;
import backend.backend.entity.Payment;
import backend.backend.enums.BookingStatus;
import backend.backend.enums.PaymentMethod;
import backend.backend.enums.PaymentStatus;
import backend.backend.enums.TicketStatus;
import backend.backend.repository.BookingRepository;
import backend.backend.repository.PaymentRepository;
import backend.backend.repository.TicketRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PaymentService {
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final TicketRepository ticketRepository;
    private final VnpayService vnpayService;

    // Booking code là mã UUID trả cho khách sau checkout, đóng vai trò token sở hữu booking.
    // Tạo giao dịch chờ thanh toán và URL VNPay. Mã booking được kiểm tra để
    // khách không thể khởi tạo thanh toán cho đơn của người khác.
    @Transactional
    public Map<String, Object> createVnpayPayment(Long bookingId, String bookingCode, String ipAddress) {
        Booking booking = bookingRepository.findByIdWithLock(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy booking"));
        verifyBookingCode(booking, bookingCode);
        if (booking.getStatus() != BookingStatus.PENDING
                || booking.getExpiresAt() == null || !booking.getExpiresAt().isAfter(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Booking đã hết hạn hoặc không còn chờ thanh toán");
        }
        if (booking.getTotalAmount() == null || booking.getTotalAmount().signum() <= 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Số tiền booking không hợp lệ");
        }

        // Tái sử dụng giao dịch đang chờ thay vì tạo nhiều order VNPAY cho cùng một booking.
        Payment payment = paymentRepository.findFirstByBooking_IdOrderByCreatedAtDesc(bookingId)
                .filter(existing -> existing.getStatus() == PaymentStatus.PENDING
                        && existing.getMethod() == PaymentMethod.VNPAY)
                .orElseGet(() -> {
                    Payment fresh = new Payment();
                    fresh.setBooking(booking);
                    fresh.setAmount(booking.getTotalAmount());
                    fresh.setMethod(PaymentMethod.VNPAY);
                    fresh.setStatus(PaymentStatus.PENDING);
                    fresh.setTransactionReference(vnpayService.newTransactionReference());
                    return paymentRepository.save(fresh);
                });

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("paymentUrl", vnpayService.createPaymentUrl(
                payment.getTransactionReference(), payment.getAmount(), booking.getBookingCode(),
                ipAddress, booking.getExpiresAt()));
        result.put("transactionReference", payment.getTransactionReference());
        result.put("bookingId", booking.getId());
        return result;
    }

    // IPN là nguồn xác nhận thanh toán; cập nhật payment, booking và vé atomically.
    @Transactional
    public Map<String, String> handleVnpayIpn(Map<String, String> params) {
        if (!vnpayService.verify(params)) return ipn("97", "Invalid signature");
        Payment payment = paymentRepository.findByTransactionReferenceWithLock(params.get("vnp_TxnRef"))
                .orElse(null);
        if (payment == null) return ipn("01", "Order not found");
        if (payment.getStatus() != PaymentStatus.PENDING) return ipn("02", "Order already confirmed");

        long expectedAmount;
        try {
            expectedAmount = payment.getAmount().movePointRight(2).longValueExact();
        } catch (ArithmeticException ex) {
            return ipn("04", "Invalid order amount");
        }
        if (!String.valueOf(expectedAmount).equals(params.get("vnp_Amount"))) {
            return ipn("04", "Invalid amount");
        }

        Booking booking = bookingRepository.findByBookingCodeWithLock(payment.getBooking().getBookingCode())
                .orElse(null);
        if (booking == null) return ipn("01", "Booking not found");
        boolean paid = "00".equals(params.get("vnp_ResponseCode"))
                && "00".equals(params.get("vnp_TransactionStatus"));
        if (paid) {
            payment.setStatus(PaymentStatus.SUCCESS);
            payment.setPaidAt(LocalDateTime.now());
            // Ghi nhận tiền đã thu nhưng không phát vé nếu ghế đã được nhả; cần đối soát/hoàn tiền thủ công.
            if (booking.getStatus() != BookingStatus.PENDING || booking.getExpiresAt() == null
                    || !booking.getExpiresAt().isAfter(LocalDateTime.now())) {
                return ipn("00", "Payment received; booking requires manual review");
            }
            booking.setStatus(BookingStatus.CONFIRMED);
            ticketRepository.findAllByBooking_Id(booking.getId()).forEach(ticket -> ticket.setStatus(TicketStatus.CONFIRMED));
        } else {
            payment.setStatus(PaymentStatus.FAILED);
        }
        return ipn("00", "Confirm Success");
    }

    // Return chỉ được dùng để ghi nhận kết quả thất bại đã ký; thành công vẫn phải chờ IPN server-to-server.
    @Transactional
    public String getBookingCodeForReturn(Map<String, String> params) {
        if (!vnpayService.verify(params)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chữ ký VNPAY không hợp lệ");
        Payment payment = paymentRepository.findByTransactionReference(params.get("vnp_TxnRef"))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy giao dịch"));
        boolean success = "00".equals(params.get("vnp_ResponseCode"))
                && "00".equals(params.get("vnp_TransactionStatus"));
        if (!success && payment.getStatus() == PaymentStatus.PENDING) {
            // Callback Return cũng có chữ ký VNPAY; ghi nhận hủy/thất bại để khách có thể thử thanh toán lại.
            payment.setStatus(PaymentStatus.FAILED);
        }
        return payment.getBooking().getBookingCode();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getPaymentStatus(String bookingCode) {
        // Mã booking UUID đóng vai trò mã tra cứu khó đoán cho khách checkout ẩn danh.
        Payment payment = paymentRepository.findFirstByBooking_BookingCodeOrderByCreatedAtDesc(bookingCode)
                .orElse(null);
        if (payment == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy thanh toán");
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("bookingCode", bookingCode);
        result.put("bookingId", payment.getBooking().getId());
        result.put("paymentStatus", payment.getStatus());
        result.put("bookingStatus", payment.getBooking().getStatus());
        result.put("amount", payment.getAmount());
        result.put("expiresAt", payment.getBooking().getExpiresAt());
        return result;
    }

    private void verifyBookingCode(Booking booking, String code) {
        if (code == null || !booking.getBookingCode().equals(code)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Mã booking không hợp lệ");
        }
    }

    private Map<String, String> ipn(String code, String message) {
        return Map.of("RspCode", code, "Message", message);
    }
}
