import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { createVnpayPayment, getVnpayPaymentStatus } from "@/features/booking/api.js";

export default function PaymentResultPage() {
  const [searchParams] = useSearchParams();
  const bookingCode = searchParams.get("bookingCode") || "";
  const [payment, setPayment] = useState(null);
  const [error, setError] = useState("");
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (!bookingCode) {
      setError("Thiếu mã booking để tra cứu kết quả.");
      return undefined;
    }

    let active = true;
    let attempts = 0;
    let timer;
    const refresh = async () => {
      try {
        const result = await getVnpayPaymentStatus(bookingCode);
        if (!active) return;
        setPayment(result);
        // IPN có thể đến sau redirect, nên hỏi backend thêm một lúc khi giao dịch còn pending.
        if (result.paymentStatus === "PENDING" && attempts++ < 15) {
          timer = window.setTimeout(refresh, 2000);
        }
      } catch (statusError) {
        if (active) setError(statusError.message || "Không thể tải trạng thái thanh toán.");
      }
    };
    refresh();
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [bookingCode]);

  const paid = payment?.paymentStatus === "SUCCESS" && payment?.bookingStatus === "CONFIRMED";
  const paidNeedsHelp = payment?.paymentStatus === "SUCCESS" && payment?.bookingStatus !== "CONFIRMED";
  const failed = payment?.paymentStatus === "FAILED";

  async function retryPayment() {
    if (!payment?.bookingId || !bookingCode) return;
    setRetrying(true);
    setError("");
    try {
      const result = await createVnpayPayment(payment.bookingId, bookingCode);
      window.location.assign(result.paymentUrl);
    } catch (retryError) {
      setError(retryError.message || "Không thể bắt đầu lại thanh toán.");
      setRetrying(false);
    }
  }

  return (
    <section style={{ maxWidth: 680, margin: "48px auto", padding: 24, textAlign: "center" }}>
      <h1>{paid ? "Thanh toán thành công" : paidNeedsHelp ? "Đã nhận tiền, cần hỗ trợ booking" : failed ? "Thanh toán chưa thành công" : "Đang kiểm tra thanh toán"}</h1>
      {error ? <p role="alert">{error}</p> : null}
      {payment ? (
        <>
          <p>Mã booking: {payment.bookingCode}</p>
          <p>Trạng thái giao dịch: {payment.paymentStatus}</p>
          {!paid && !failed && <p>VNPAY đang gửi xác nhận về hệ thống. Trang sẽ tự cập nhật.</p>}
          {paidNeedsHelp && <p>Khoản thanh toán đã được ghi nhận nhưng booking không còn hiệu lực. Vui lòng liên hệ nhà xe để được đối soát hoặc hoàn tiền.</p>}
          {failed && payment.bookingStatus === "PENDING" && (
            <button type="button" onClick={retryPayment} disabled={retrying}>
              {retrying ? "Đang chuyển đến VNPAY..." : "Thử thanh toán lại"}
            </button>
          )}
        </>
      ) : !error ? <p>Đang lấy trạng thái mới nhất từ máy chủ...</p> : null}
      <p><Link to="/my-tickets">Xem vé của tôi</Link> · <Link to="/">Về trang chủ</Link></p>
    </section>
  );
}
