import { useEffect, useState } from "react";
import { cancelMyBooking, getMyBookings, mockPayment } from "../../booking/api";

export default function MyTicketsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadBookings() {
    setLoading(true);
    setError("");
    try {
      setBookings(await getMyBookings());
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function cancelBooking(booking) {
    if (!window.confirm(`Hủy booking ${booking.bookingCode}?`)) return;
    try {
      await cancelMyBooking(booking.id);
      await loadBookings();
    } catch (cancelError) {
      window.alert(cancelError.message);
    }

    async function payBooking(booking) {
      try {
        await mockPayment(booking.id);
        await loadBookings();
      } catch (paymentError) {
        window.alert(paymentError.message);
      }
    }
  }

  return (
    <section style={{ maxWidth: "980px", margin: "32px auto", padding: "24px" }}>
      <h1>Vé của tôi</h1>
      {loading && <p>Đang tải booking...</p>}
      {error && <p role="alert" style={{ color: "#b91c1c" }}>{error}</p>}
      {!loading && !error && bookings.length === 0 && <p>Bạn chưa có booking nào.</p>}
      <div style={{ display: "grid", gap: "16px" }}>
        {bookings.map((booking) => (
          <article key={booking.id} style={{ border: "1px solid #e2e8f0", borderRadius: "12px", padding: "18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "16px" }}>
              <div>
                <strong>{booking.bookingCode}</strong>
                <p>Trạng thái: {booking.status}</p>
              </div>
              {booking.status === "PENDING" && (
                <>
                  <button type="button" onClick={() => payBooking(booking)}>Thanh toán giả lập</button>
                  <button type="button" onClick={() => cancelBooking(booking)}>Hủy booking</button>
                </>
              )}
            </div>
            {(booking.tickets || []).map((ticket) => (
              <div key={ticket.id} style={{ marginTop: "10px", borderTop: "1px solid #eee", paddingTop: "10px" }}>
                <strong>{ticket.departureLocation} → {ticket.arrivalLocation}</strong>
                <div>Mã vé: {ticket.ticketCode} · Ghế {ticket.seatNumber} · {ticket.status}</div>
              </div>
            ))}
          </article>
        ))}
      </div>
    </section>
  );
}
