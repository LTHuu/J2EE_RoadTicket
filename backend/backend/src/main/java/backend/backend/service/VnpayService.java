package backend.backend.service;

import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.TreeMap;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import backend.backend.config.VnpayProperties;

@Service
public class VnpayService {
    private static final DateTimeFormatter VNPAY_DATE = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
    private final VnpayProperties properties;

    public VnpayService(VnpayProperties properties) {
        this.properties = properties;
    }

    // Tạo query theo quy tắc VNPay và ký toàn bộ tham số bằng secret phía server
    // không đưa secret hoặc chữ ký sang frontend để tự tạo URL
    public String createPaymentUrl(String txnRef, BigDecimal amount, String bookingCode,
            String ipAddress, LocalDateTime bookingExpiry) {
        requireConfigured();
        // Thời gian giao dịch của VNPAY
        ZoneId vietnam = ZoneId.of("Asia/Ho_Chi_Minh");
        LocalDateTime now = LocalDateTime.now(vietnam);
        Map<String, String> params = new TreeMap<>();
        params.put("vnp_Version", "2.1.0");
        params.put("vnp_Command", "pay");
        params.put("vnp_TmnCode", properties.getTmnCode());
        // VNPAY nhận đơn vị 1/100 VND, dùng long để không sai số
        params.put("vnp_Amount", amount.movePointRight(2).longValueExact() + "");
        params.put("vnp_CurrCode", "VND");
        params.put("vnp_TxnRef", txnRef);
        params.put("vnp_OrderInfo", "Thanh toan ve " + bookingCode);
        params.put("vnp_OrderType", "other");
        params.put("vnp_Locale", "vn");
        params.put("vnp_ReturnUrl", properties.getReturnUrl());
        params.put("vnp_IpAddr", ipAddress == null || ipAddress.isBlank() ? "127.0.0.1" : ipAddress);
        params.put("vnp_CreateDate", now.format(VNPAY_DATE));
        // Hạn thanh toán VNPAY không được vượt quá thời điểm ghế được nhả trong
        // booking.
        LocalDateTime expireAtVietnam = bookingExpiry.atZone(ZoneId.systemDefault())
                .withZoneSameInstant(vietnam).toLocalDateTime();
        params.put("vnp_ExpireDate", expireAtVietnam.format(VNPAY_DATE));

        String hashData = toQuery(params);
        String query = toQuery(params);
        return properties.getPayUrl() + "?" + query + "&vnp_SecureHash="
                + hmacSha512(properties.getHashSecret(), hashData);
    }

    // Xác minh callback bằng so sánh constant-time, tránh lộ thông tin qua thời
    // gian so sánh.
    public boolean verify(Map<String, String> params) {
        // Chưa cấu hình secret thì callback không thể được xác nhận hợp lệ.
        if (isBlank(properties.getHashSecret()))
            return false;
        String received = params.get("vnp_SecureHash");
        if (received == null || received.isBlank())
            return false;
        Map<String, String> signed = new TreeMap<>(params);
        signed.remove("vnp_SecureHash");
        signed.remove("vnp_SecureHashType");
        byte[] expected = hmacSha512(properties.getHashSecret(), toQuery(signed))
                .getBytes(StandardCharsets.US_ASCII);
        return MessageDigest.isEqual(expected, received.toLowerCase().getBytes(StandardCharsets.US_ASCII));
    }

    private String toQuery(Map<String, String> params) {
        return params.entrySet().stream()
                .map(e -> e.getKey() + "=" + encode(e.getValue()))
                .reduce((a, b) -> a + "&" + b).orElse("");
    }

    private String encode(String value) {
        // URLEncoder dùng dấu + cho khoảng trắng, theo quy tắc ký query của VNPAY.
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    private String hmacSha512(String secret, String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA512");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
            byte[] bytes = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder(bytes.length * 2);
            for (byte b : bytes)
                hex.append(String.format("%02x", b));
            return hex.toString();
        } catch (Exception ex) {
            throw new IllegalStateException("Không thể tạo chữ ký VNPAY", ex);
        }
    }

    private void requireConfigured() {
        if (isBlank(properties.getTmnCode()) || isBlank(properties.getHashSecret())
                || isBlank(properties.getPayUrl()) || isBlank(properties.getReturnUrl())) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "VNPAY chưa được cấu hình. Hãy kiểm tra biến môi trường backend.");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    public String newTransactionReference() {
        return UUID.randomUUID().toString().replace("-", "");
    }
}
