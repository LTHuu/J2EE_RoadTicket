package backend.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import backend.backend.config.VnpayProperties;
import backend.backend.service.VnpayService;

class VnpayServiceTests {
    private static final String HASH_SECRET = "test-vnpay-hash-secret";

    @Test
    void createsUrlWithValidAmountAndSignature() {
        VnpayService service = new VnpayService(configuredProperties());
        String url = service.createPaymentUrl(
                "transaction-123",
                new BigDecimal("125000.00"),
                "booking-123",
                "203.0.113.10",
                LocalDateTime.now().plusMinutes(15));

        Map<String, String> params = Arrays.stream(url.substring(url.indexOf('?') + 1).split("&"))
                .map(pair -> pair.split("=", 2))
                .collect(Collectors.toMap(
                        pair -> pair[0],
                        pair -> URLDecoder.decode(pair[1], StandardCharsets.UTF_8),
                        (first, second) -> second,
                        TreeMap::new));

        assertEquals("12500000", params.get("vnp_Amount"));
        assertEquals("transaction-123", params.get("vnp_TxnRef"));
        assertEquals(expectedSignature(params), params.get("vnp_SecureHash"));
        assertTrue(service.verify(params));

        params.put("vnp_Amount", "1");
        assertFalse(service.verify(params));
    }

    @Test
    void refusesToCreatePaymentWhenMerchantCredentialsAreMissing() {
        VnpayProperties properties = new VnpayProperties();
        properties.setPayUrl("https://sandbox.vnpayment.vn/paymentv2/vpcpay.html");
        properties.setReturnUrl("http://localhost:8080/api/payment/vnpay/return");
        VnpayService service = new VnpayService(properties);

        ResponseStatusException exception = org.junit.jupiter.api.Assertions.assertThrows(
                ResponseStatusException.class,
                () -> service.createPaymentUrl(
                        "transaction-123",
                        new BigDecimal("125000.00"),
                        "booking-123",
                        "203.0.113.10",
                        LocalDateTime.now().plusMinutes(15)));

        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, exception.getStatusCode());
    }

    private VnpayProperties configuredProperties() {
        VnpayProperties properties = new VnpayProperties();
        properties.setTmnCode("TESTCODE");
        properties.setHashSecret(HASH_SECRET);
        properties.setPayUrl("https://sandbox.vnpayment.vn/paymentv2/vpcpay.html");
        properties.setReturnUrl("http://localhost:8080/api/payment/vnpay/return");
        return properties;
    }

    private String expectedSignature(Map<String, String> params) {
        Map<String, String> signed = new TreeMap<>(params);
        signed.remove("vnp_SecureHash");
        signed.remove("vnp_SecureHashType");
        String hashData = signed.entrySet().stream()
                .map(entry -> entry.getKey() + "=" + java.net.URLEncoder.encode(
                        entry.getValue(), StandardCharsets.UTF_8))
                .collect(Collectors.joining("&"));
        try {
            Mac mac = Mac.getInstance("HmacSHA512");
            mac.init(new SecretKeySpec(HASH_SECRET.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
            byte[] digest = mac.doFinal(hashData.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder(digest.length * 2);
            for (byte value : digest) hex.append(String.format("%02x", value));
            return hex.toString();
        } catch (Exception exception) {
            throw new AssertionError("Could not calculate test signature", exception);
        }
    }
}
