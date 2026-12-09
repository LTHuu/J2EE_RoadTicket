package backend.backend.controller;

import java.net.URI;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import backend.backend.service.PaymentService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/payment/vnpay")
@RequiredArgsConstructor
public class VnpayController {
    private final PaymentService paymentService;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    public record CreatePaymentRequest(Long bookingId, String bookingCode) {}

    // Tạo giao dịch từ backend; số tiền luôn lấy từ booking trong DB, không tin frontend gửi lên.
    @PostMapping("/create")
    public ResponseEntity<Map<String, Object>> createPayment(
            @RequestBody CreatePaymentRequest request, HttpServletRequest servletRequest) {
        String ip = firstForwardedIp(servletRequest);
        return ResponseEntity.ok(paymentService.createVnpayPayment(
                request.bookingId(), request.bookingCode(), ip));
    }

    // IPN là callback server-to-server và phải trả đúng cấu trúc mã phản hồi VNPAY.
    @GetMapping("/ipn")
    public ResponseEntity<Map<String, String>> ipn(@RequestParam Map<String, String> params) {
        return ResponseEntity.ok(paymentService.handleVnpayIpn(params));
    }

    // Return chỉ xác minh callback rồi điều hướng; việc xác nhận tiền được thực hiện bởi IPN.
    @GetMapping("/return")
    public ResponseEntity<Void> paymentReturn(@RequestParam Map<String, String> params) {
        String bookingCode = paymentService.getBookingCodeForReturn(params);
        URI destination = URI.create(frontendUrl.replaceAll("/+$", "")
                + "/payment/result?bookingCode=" + bookingCode);
        return ResponseEntity.status(HttpStatus.FOUND).header(HttpHeaders.LOCATION, destination.toString()).build();
    }

    // Frontend dùng bookingCode để đọc trạng thái thật sau khi VNPAY chuyển người dùng quay lại.
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> status(@RequestParam String bookingCode) {
        return ResponseEntity.ok(paymentService.getPaymentStatus(bookingCode));
    }

    private String firstForwardedIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) return forwarded.split(",")[0].trim();
        return request.getRemoteAddr();
    }
}
